# Logistic Copilot

**An Outlook-first workspace for freight brokers and dispatch teams.** Turn inbound quote requests, carrier replies, and shipping documents into a traceable workflow from quote to booking and delivery.

[Product website](https://logisticopilot.com) · [Quick start](#quick-start) · [Architecture](docs/architecture.md) · [API contract](docs/openapi.json) · [Project LC in Flowtand](https://flowtand.com/workspace)

## Current status

The core freight workflows and operator dashboard are implemented as a functional MVP.

| Workflow | What the application supports |
| --- | --- |
| Quote and bid management | Extract load details from Outlook, request missing information, send anonymized outreach, evaluate bids, and prepare a customer quote using margin rules. |
| Booking and documents | Process confirmations, hand off booked shipments through a generic TMS connector, and review extracted fields from rate confirmations, bills of lading, pickup documents, and proof of delivery. |
| Shipment status | Look up and reply to customer status requests, process carrier location and ETA updates, and receive status events from a TMS. |
| Operator control | Review ambiguous messages and document conflicts, verify senders, inspect workflow history, and retry supported actions. Organization roles govern access. |
| Copilot and Chrome | Ask about shipments, messages, documents, and workflow events from the web workspace or the Chrome side panel. |

The generic TMS connector requires mapping and sandbox validation for each target system. OCR for scanned documents depends on a configured OpenAI or Anthropic provider. Use the quality harness to measure extraction before enabling document-driven automation for real workloads.

## Quick start

Install Docker with Compose and run these commands from the repository root.

```bash
make env-init
# Configure the required values in .env using .env.example as the reference.
make env-check
make up
make ps
make curl-health
```

| Local service | Default URL |
| --- | --- |
| Website and workspace | [localhost:3000](http://localhost:3000) |
| Backend health | [localhost:8000/health](http://localhost:8000/health) |
| Interactive API docs | [localhost:8000/docs](http://localhost:8000/docs) |
| Qdrant dashboard | [localhost:6333/dashboard](http://localhost:6333/dashboard) |
| MinIO console | [localhost:9001](http://localhost:9001) |

Use `make dev` for hot reload with source mounts. `make env-check` prints copy-ready lines for missing keys and lines to edit in place.

Use the bootstrap owner settings in [the environment template](.env.example) for the first sign-in. Configure an LLM provider key before testing AI workflows. Use `make logs-backend` to investigate backend startup and `make down` to stop the stack while keeping named volumes. Run `make help` for the full command list.

## How freight processing works

1. **Receive and correlate.** Microsoft Graph sync or a webhook brings an Outlook message into the workflow. The backend associates it with the organization, mailbox, and shipment thread.
2. **Classify and extract.** The freight orchestrator identifies the email intent and extracts relevant fields. Sender trust, required data, confidence, and workflow state determine the available actions.
3. **Execute and record.** Backend services validate actions, apply policy and idempotency checks, and record workflow events. Operators see the outcome and resolve exceptions in the dashboard.

FastAPI and PostgreSQL handle operational records and workflows. Next.js, React, and TypeScript power the web UI. The shared Copilot runtime uses LangGraph and Qdrant for agent tools and vector memory. MinIO provides local S3-compatible storage.

| Area | Source |
| --- | --- |
| Freight workflows, API, and tests | [backend/](backend/) |
| Landing, dashboard, and Copilot UI | [frontend/](frontend/) |
| Browser side panel and sign-in bridge | [chrome-extension/](chrome-extension/) |
| Local services and release configuration | [Compose](docker-compose.yaml), [Makefile](Makefile), [Kubernetes](k8s/), [GitHub Actions](.github/workflows/) |

## Connect integrations

- **Outlook.** Configure the Microsoft Graph application and save its credentials in organization settings. Set `OUTLOOK_CREDENTIALS_FERNET_KEY` for encrypted storage, then enable the user's mailbox connection. Manual sync works for local development. Webhook delivery requires a public HTTPS backend configured through `MICROSOFT_WEBHOOK_PUBLIC_BASE_URL`.
- **TMS.** Configure the organization’s connector, map booking, document, and status fields to the target TMS, and point status callbacks at `/api/freight/tms/status-event`. Run the [status workflow UAT](docs/phase3-status-uat.md) against sandbox data before enabling automatic sends.
- **Chrome extension.** For development, open `chrome://extensions`, enable Developer mode, and load [`chrome-extension/`](chrome-extension/) as an unpacked extension. Open its side panel and authorize through the workspace sign-in.
- **Environment.** [`.env.example`](.env.example) documents API, storage, provider, Outlook, TMS, and frontend settings. Keep credentials and real shipment documents out of git.

## Development checks

With host dependencies installed, run the backend checks from the repository root. The backend package requires Python 3.11 or newer. The frontend container uses Node.js 20.

```bash
make install
make check
```

For frontend work, run these commands in `frontend/`.

```bash
npm ci
npm run dev
npm run build
```

The current `npm run lint` invokes Next.js’s interactive ESLint setup when no configuration exists. Run the synthetic document evaluation from `backend/` with `python -m app.evals.document_quality`. See the [evaluation guide](docs/document-quality-evaluation.md) for filters, report output, and metrics.

## Public site and deployment

The homepage and `/guides` are public routes. Add or edit articles in [the guide collection](frontend/src/app/guides/content.ts). Start each guide with a direct answer, then use follow-up questions to organize practical examples and cite the sources. The site uses that collection for the Guides index and sitemap. Set `NEXT_PUBLIC_SITE_URL` to the canonical website origin and `NEXT_PUBLIC_API_URL` to the public API origin before building the frontend. `NEXT_PUBLIC_GA_MEASUREMENT_ID` enables GA4 page-view tracking when configured at build time.

A push to `release/*` starts checks and image publication for the selected commit, then deploys through the GitHub `production` environment. Start with `make ship-preview RELEASE_ENV=production`, then use `make ship RELEASE_ENV=production` to open the release branch and watch the run. The [Standard](docs/standard.md#production-release-in-logistics-copilot) covers the exact agent commands, GitHub setup and recovery. The existing backend test baseline blocks Ship until Flowtand LC-15 is resolved.

Use the [Kubernetes secret template](k8s/secrets.example.yaml) as a reference and manage deployment secrets separately.

## References

| Reference | Contents |
| --- | --- |
| [System architecture](docs/architecture.md) | Component boundaries, freight execution, integrations, and source entry points |
| [OpenAPI contract](docs/openapi.json) | Static HTTP API snapshot |
| [PostgreSQL schema](docs/schema.dbml) | Tables and relationships |
| [Status workflow UAT](docs/phase3-status-uat.md) and [completion checklist](docs/phase3-completion-checklist.md) | Operator scenarios and verification steps |
| [Project LC in Flowtand](https://flowtand.com/workspace) | Ideas, roadmap, tasks, and implementation status |
