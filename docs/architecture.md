---
title: "LogistiCopilot Architecture"
tags: [architecture, freight, operations]
group: Architecture
status: current
source-of-truth: "backend/app, frontend/src, chrome-extension, docker-compose.yaml, k8s"
created: 2026-12-05
updated: 2026-12-05
owner: "Vitalii Yasenenko"
---

# LogistiCopilot Architecture

LogistiCopilot handles operational freight email. It turns a rate request into a shipment record, collects carrier bids, prepares a customer quote, and hands the confirmed shipment off to a transportation management system (TMS). Operators resolve exceptions, verify documents, and track shipments from the web dashboard. See the [project status](../README.md#current-status) for the readiness of each workflow.

## Components and boundaries

```mermaid
flowchart LR
    Operator["Operator"] --> Web["Next.js dashboard and Copilot"]
    Extension["Chrome side panel"] --> API["FastAPI"]
    Web -->|HTTP and WebSocket| API
    Graph["Microsoft Graph"] -->|Notifications| API
    API -->|Read and send email| Graph
    API -->|Read and update status| TMS["TMS"]
    TMS -->|Inbound status event| API
    API --> PG["PostgreSQL records and events"]
    API --> LLM["LLM and OCR"]
    API --> Vector["Qdrant vector memory"]
    API --> Objects["MinIO / S3 object storage"]
```

| Component | Responsibility and entry point |
| --- | --- |
| [Next.js](../frontend/src/app) | Public site, invite acceptance, freight dashboard, Outlook settings, user management, administration, and Copilot. The [dashboard workspace](../frontend/src/components/FreightDashboardWorkspace.tsx) brings the operator views together. |
| [Chrome extension](../chrome-extension/manifest.json) | The manifest, service worker, and side panel form a companion client. The [web sign-in page](../frontend/src/app/extension/login/page.tsx) and [auth API](../backend/app/api/auth.py) exchange an authorization code for an extension session. |
| [FastAPI](../backend/app/main.py) | Registers HTTP routers, WebSocket events, CORS middleware, and application lifecycle hooks. Most application routes are under `/api`. Health and WebSocket routes are registered separately. |
| [Freight API](../backend/app/api/freight.py) | Checks request context and permissions, accepts operator commands, and builds shipment, queue, and summary views. [Pydantic models](../backend/app/schemas.py) define request and response contracts. |
| [Freight services](../backend/app/services) | Handle integrations, email correlation, classification and extraction, command execution, and document processing. |
| [Agent runtime](../backend/app/agent/runtime.py) | Runs streaming chat and tool calls through [LangGraph](../backend/app/agent/graph.py), the [LLM layer](../backend/app/agent/llm.py), and the [tool registry](../backend/app/tools/registry.py). Email automation enters through the freight inbox orchestrator. |

## From inbound email to shipment

1. **Receive the message.** Manual sync requests messages through Microsoft Graph. The webhook handler responds to Microsoft's subscription validation request. For notifications, it validates the context, resolves the subscription and mailbox connection, and fetches the message from Graph. Both entry points pass a normalized message into the same processing path. See the [Freight API](../backend/app/api/freight.py), [Graph client](../backend/app/services/outlook.py), and [organization Outlook settings](../backend/app/services/outlook_organization.py).
2. **Identify and correlate.** Sync looks up stored messages and threads using the organization and provider identifiers. Correlation uses message and thread IDs and the quote token. The original message stays linked to the thread. Classification can send it to email triage. See [ingest_outlook_message](../backend/app/services/mailbox_sync.py) and [email correlation](../backend/app/services/email_correlation.py).
3. **Choose the next action.** The [inbox orchestrator](../backend/app/services/freight_inbox_agent.py) loads thread, shipment, and sender context. [Freight AI](../backend/app/services/freight_ai.py) classifies intent and returns structured data. The next action depends on sender role and trust, confidence, required fields, and automation policy. Ambiguous cases go to an operator. [Email fraud checks](../backend/app/services/email_fraud.py) and the denylist help verify senders.
4. **Intake a rate request.** The system extracts the route, load details, equipment, and pickup readiness from the email. It saves partial data when fields are missing and can ask the customer for clarification or route the record for review. Complete requests can proceed to acknowledgement and carrier outreach. The [outreach service](../backend/app/services/freight_outreach.py) selects contacts, limits the customer details shared, and handles follow-ups and carrier award confirmation.
5. **Evaluate bids and quote the customer.** Carrier replies are matched to an existing shipment. Intake extracts the amount, currency, and other bid details. After the bid window closes, the backend evaluates bids, applies margin rules, and emails a quote when policy permits. Business operations are in [freight execution](../backend/app/services/freight_execution.py). The timer runs in the [application lifespan](../backend/app/main.py).
6. **Book and hand off.** Customer confirmation triggers checks on the selected bid and shipment state. The service tracks `booking_in_progress`, `booked`, and `booking_failed` and records the handoff outcome and warnings. The [TMS connector](../backend/app/services/tms_connector.py) builds requests for the organization's integration. Retries consult persisted states and events. Recovery after an external write succeeds but local recording fails depends on the TMS contract.
7. **Synchronize status.** A customer request can trigger a TMS lookup and reply preparation. A carrier email can propose an ETA or location change and trigger an update to the TMS. The inbound TMS endpoint accepts updates in the other direction. Ambiguous cases and operator retries appear in the status queue and shipment history. See the [status UAT guide](phase3-status-uat.md) and [Freight API](../backend/app/api/freight.py).

## Documents and exception handling

Attachment processing extracts text from supported formats and calls [OCR or vision providers](../backend/app/services/document_ocr.py) when needed. The workflow records document type, extracted fields, confidence, and conflicts with the shipment record. Operators can reprocess a document, apply its values, or dismiss a warning. Document health also contributes to booking warnings. The [document quality evaluation guide](document-quality-evaluation.md) describes the synthetic fixtures and quality metrics.

Email triage determines how to handle inbound messages. The review queue shows shipment exceptions and their associated events. The status queue identifies the next action on a status issue. When an external call fails, operators can cross-reference the shipment stage, integration outcome, and history using the shipment record, timeline, and relevant queue. See the [Freight API](../backend/app/api/freight.py) and [read helpers](../backend/app/services/freight_read.py) for the commands and view data.

## Copilot and supporting APIs

The [chat router](../backend/app/api/chat.py) builds conversation context and starts the shared agent. The [conversation router](../backend/app/api/conversations.py) handles conversation listing, history, and deletion. [Freight tools](../backend/app/tools/freight_tools.py) let the agent search shipments, read threads, and call freight services for actions permitted by the current session.

[Browser tools](../backend/app/tools/browser_tools.py) expose page context supplied by the client. [Memory tools](../backend/app/tools/memory_tools.py) store and retrieve vector-backed text. Supporting interfaces include [tool metadata](../backend/app/api/tools.py), [audio transcription](../backend/app/api/audio.py), [video upload](../backend/app/api/upload.py), and [media generation](../backend/app/tools/content_tools.py). These features use their own integration settings and are called through the relevant routes or tools.

## Data and access control

- The [PostgreSQL models and initializer](../backend/app/memory/database.py) define tables, keys, and indexes. `init_db()` creates ORM tables and applies startup SQL patches and backfills for existing databases. PostgreSQL stores organizations, users, sessions, email, clients, carriers, shipments, bids, and events. The [workflow event codec](../backend/app/services/workflow_event_codec.py) encodes structured event payloads.
- The [auth service](../backend/app/services/auth.py) resolves sessions into user and organization context. The Freight API uses that context to scope lookups and check write permissions and mailbox visibility. The [auth API](../backend/app/api/auth.py) checks permissions for user management and Outlook and TMS settings. Every protected operation also requires the appropriate authorization for the record.
- Each email connection associates a user, an organization, and a mailbox. Outlook and TMS integration credentials use the [Outlook encryption module](../backend/app/services/outlook_org_crypto.py) and [integration encryption module](../backend/app/services/integration_crypto.py). The [environment template](../.env.example) lists configuration variables.
- [Qdrant](../backend/app/memory/vector_store.py) provides vector memory. The [storage service](../backend/app/services/storage.py) handles S3-compatible objects. Vector collections and objects have their own storage models outside the PostgreSQL relationships.

## HTTP, streaming chat, and events

| Interface | Purpose |
| --- | --- |
| `/api/auth/*`, `/api/admin/*`, `/api/organizations/current/*` | Sessions, invitations, members, administrative actions, and integration settings. |
| `/api/freight/*` | Shipments, bids, documents, queues, email, TMS integration, and operator commands. |
| `/api/chat` | A [streaming response](../backend/app/api/chat.py) delivers text and tool events as the agent runs. |
| `/ws/events` | The [WebSocket handler](../backend/app/api/events_ws.py) validates the session token when the client connects. The [realtime hub](../backend/app/services/freight_realtime.py) registers the socket for its organization. The client receives hello and heartbeat events and uses a [frontend hook](../frontend/src/hooks/useFreightSocket.ts) to keep the dashboard current. |
| `/health` | The [health endpoint](../backend/app/api/health.py) returns a health response for application probes. It does not probe PostgreSQL or Qdrant directly. |

## Startup and operations

- [Docker Compose](../docker-compose.yaml) runs the frontend, backend, PostgreSQL, Qdrant, and MinIO locally. `make help` lists project commands. `make up` starts the stack. The default UI and API ports are 3000 and 8000, respectively. Compose and the environment control ports and service addresses.
- On startup, the [application lifespan](../backend/app/main.py) initializes PostgreSQL and Qdrant, then starts Graph subscription renewal and expired quote-window evaluation. Initialization failures prevent startup from completing. Shutdown cancels the background tasks.
- The [Kubernetes manifests](../k8s/app.yaml) define deployments, services, and probes. The [ingress](../k8s/ingress.yaml) routes frontend and backend traffic. The [build workflow](../.github/workflows/docker-build.yml) and [deployment workflow](../.github/workflows/k8s-deploy.yml) describe delivery from CI. Check the target cluster separately for its deployed configuration and health.
- The backend manifest specifies one replica. The WebSocket hub lives in process memory, so a client connected to one worker may miss events emitted by another. Scaling to multiple workers requires shared event delivery and verification of background-job behavior across instances.

## Source map for common changes

| Change | Entry points |
| --- | --- |
| API validation or shipment display | [schemas.py](../backend/app/schemas.py), [freight.py](../backend/app/api/freight.py), [dashboard workspace](../frontend/src/components/FreightDashboardWorkspace.tsx) |
| Processing a new email | [mailbox_sync.py](../backend/app/services/mailbox_sync.py), [freight_inbox_agent.py](../backend/app/services/freight_inbox_agent.py), [freight_ai.py](../backend/app/services/freight_ai.py) |
| Outbound email, booking, or status | [freight_execution.py](../backend/app/services/freight_execution.py), [freight_outreach.py](../backend/app/services/freight_outreach.py), [tms_connector.py](../backend/app/services/tms_connector.py) |
| Permissions or sessions | [auth router](../backend/app/api/auth.py), [auth service](../backend/app/services/auth.py), [AuthGate](../frontend/src/components/AuthGate.tsx) |
| Data model or existing databases | [database.py](../backend/app/memory/database.py), [backend tests](../backend/tests) |

## OpenAPI snapshot

[`openapi.json`](openapi.json) is the static HTTP contract for Flowtand. FastAPI derives it from the registered routers and Pydantic models. A running API serves the same contract at `/openapi.json` and interactive documentation at `/docs` and `/redoc`. The WebSocket protocol and the chat stream's event format are documented in their source modules.

After installing the backend dependencies in Python 3.11 or newer, run these commands from the repository root to regenerate and check the snapshot.

```bash
cd backend
python -m app.export_openapi
python -m app.export_openapi --check
```

The exporter imports the application and calls `app.openapi()` without running the ASGI lifespan or connecting to a network service or database. Use the same dependency versions when comparing the output byte for byte. FastAPI and Pydantic upgrades can change schema serialization. This snapshot was generated with FastAPI 0.165.2 and Pydantic 2.14.4.

## PostgreSQL schema

[`schema.dbml`](schema.dbml) shows the physical PostgreSQL tables after initialization by [database.py](../backend/app/memory/database.py). It covers 23 tables, 239 fields, and 38 foreign keys across the Identity, Integrations, Email, Freight, and Copilot groups. The `@purpose` and `@group` annotations and `// - field_name:` descriptions support the Flowtand Docs schema browser.

The diagram shows database foreign keys and keeps JSON values as columns. Attachment metadata lives in email payloads, and workflow events inform shipment history and some TMS and document projections. Dashboard queues are assembled from stored records and events. Qdrant collections are held in a separate store. Tenant references identify the owning organization, and the application enforces read and write permissions.

When comparing the diagram with an existing deployment, account for the database's initialization history. For example, startup replaces the ORM's global uniqueness constraint on `carriers.email` with a unique index on `(organization_id, email)`. Older databases can retain server-side defaults from SQL patches. Partial-index predicates are recorded in comments beside their declarations for readers that display only columns and relationships. Update the DBML when column types, defaults, or constraints change in the source.

Flowtand imports these references from `docs/` on `main`. After publishing the changes, run `npx -y @flowtand/agent@0.3 sync_documents` from the repository root and verify the API and Database references in the Docs tab.
