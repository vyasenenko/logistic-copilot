---
title: "Standard"
tags: [operations, development, release]
group: Architecture
status: current
source-of-truth: "Makefile, docker-compose.yaml, docker-compose.dev.yaml, scripts/check_env.py, scripts/ship.sh, .github/workflows"
created: 2026-12-06
updated: 2026-12-06
owner: "Vitalii Yasenenko"
---

# Standard

Projects use the same commands and document their own prerequisites, ports and deployment destinations. Logistics Copilot is the reference implementation.

| Command | Contract |
| --- | --- |
| `make help` | List commands by purpose. Include project-specific overrides and release requirements. |
| `make env-init` | Create the local environment file from a versioned template. Preserve an existing file. |
| `make env-check` | Validate required, optional and conditional settings. Return nonzero for blockers. Print missing assignments for copying and existing assignments to edit in place. Use safe template values and blank secret values. |
| `make up` | Build and start the local stack in the background. Run application code from images and wait for application health. |
| `make dev` | Use the same local services, data and ports with bind-mounted application code and hot reload. |
| `make down` | Stop and remove the current local stack while preserving named volumes. |
| `make ps`, `make logs` | Inspect the local stack in either mode. |
| `make check` | Run the same automated verification locally and in CI. Return nonzero on any required check. |
| `make ship-preview RELEASE_ENV=<environment>` | Show the repository, exact commit and release branch without contacting the remote. |
| `make ship RELEASE_ENV=<environment>` | Confirm the selected commit, push a new release branch and watch the matching CI/CD run. Print the run URL and return its result. |

## Local operation in Logistics Copilot

Use Docker Compose with support for `up --wait` and the `!reset` override tag. Run these commands from the repository root.

```bash
make env-init
make env-check
make up
make ps
make down
```

Paste missing assignments into `.env`. Replace existing assignments in place so each key appears once. A blank assignment for a required secret still needs the actual value. Keep the environment file and values out of Git and logs.

Use `make dev` to edit the backend and frontend with hot reload. Both modes use the same Compose project and named database volumes, so switching modes recreates only the services whose definitions change. Published ports bind to loopback. For a second checkout running concurrently, use a unique `COMPOSE_PROJECT_NAME` and a separate set of published ports in that checkout’s `.env`. `make up-d` is an alias for `make up`.

## Production release in Logistics Copilot

Use a short-lived `release/<name>` branch for each release. The first push and subsequent updates start Ship for the pushed SHA. Names contain letters, digits, hyphens or underscores. The source can be any local commit containing the release workflow and its dependencies. Use a reviewed commit from `origin/main` by default. Choose a different exact SHA when the release owner requests it.

### When the user says “make a release”

1. Confirm this is the Logistics Copilot repository. Inspect the working tree and fetch `origin/main`. Use the source explicitly selected by the user or select the full SHA of `origin/main`. A dirty working tree or ambiguous source needs resolving before shipping. Keep unrelated changes out of the release.
2. Choose a new release name and preview it. Report the full SHA, branch and environment to the release owner. A request to release to production authorizes opening the release branch for the selected, disclosed commit. A request to prepare a release ends at the preview.
3. Start Ship with the same full SHA in `RELEASE_REF` and `CONFIRM_SHA`. The latter selects the noninteractive confirmation path. Ship refuses to replace an existing release branch.
4. Follow the run URL printed by Ship. It runs the shared checks, publishes both images to GHCR, and presents the candidate for the configured `production` approval. Report a waiting or failed job with the run link. Production approval belongs to an authorized GitHub reviewer.
5. After approval, Ship checks that the branch still points to this commit, deploys both images by digest to Kubernetes namespace `ai-agent`, waits for both rollouts and tests the public API and site. Report success only after the run succeeds. Include the branch, SHA, run URL and the backend and frontend digests from the run summary.

Example of the agent entry point from a clean checkout with authenticated GitHub CLI access.

```bash
git fetch origin main
sha=$(git rev-parse origin/main)
name="$(date -u +%Y%m%d-%H%M%S)-${sha:0:12}"
make ship-preview RELEASE_ENV=production RELEASE_REF="$sha" RELEASE_NAME="$name"
make ship RELEASE_ENV=production RELEASE_REF="$sha" RELEASE_NAME="$name" CONFIRM_SHA="$sha"
```

For an interactive release, omit `CONFIRM_SHA` and type the displayed SHA. A direct Git push has the same trigger, for example `git push origin "$sha:refs/heads/release/$name"` for a new branch. After a disconnect, locate the existing run before retrying. Use `gh run watch RUN_ID --exit-status` to resume watching. If a candidate needs a fix, push the reviewed fix to the same release branch and approve the new run. Merge relevant fixes back into `main`.

### GitHub and cluster setup

- Configure the GitHub `production` environment with the `release/*` branch pattern and required reviewers, where supported by the repository plan. Allow protected `main` for the manual recovery workflow. Restrict who can push release branches and review their workflow changes before approving a deployment.
- Store the base64-encoded kubeconfig as `PRODUCTION_KUBE_CONFIG` in the `production` environment. Give the identity the permissions needed to patch and watch the deployments in `ai-agent`. The cluster must already have the deployments, runtime configuration and registry access.
- The image builder reads the repository’s `NEXT_PUBLIC_*` Actions variables. The API and site origins are also used for the post-rollout HTTP checks. A push to `main` publishes workflow code. A push to `release/*` starts the release pipeline.

### Failures and recovery

A failed check stops image publication and deployment. The existing backend test baseline currently blocks Ship (Flowtand LC-15). If publication partly succeeds, wait for a run with both digests before approving. If rollout or an HTTP check fails, inspect both deployments and check whether either one changed. To restore a previous working release, dispatch **Recover existing production release** from `main` with both digests from the last successful Ship run, obtain production approval and verify the site and API. Application recovery restores the deployment images. Database changes follow their own compatibility and recovery plan.

## What informed the contract

| Project | Pattern used |
| --- | --- |
| Flowtand (`Dashboard`) | Separate image-based `up` and hot-reload `dev`, shared local and CI checks, explicit release destination and confirmation in `ship`. |
| HaydaPort (`Community`) | Environment preflight, health-aware startup, persistent volumes and deliberate promotion of exact images. |
| BuildBid | Familiar Docker lifecycle and service diagnostics. Deployment infrastructure remains available through project-specific targets. |
| JustFor (`VoiceTrend`) | A separate Compose development override and release phases for build, migration and rollout. Its development-first `up` illustrates why the standard defines the command names. |
| Logistics Copilot | The annotated environment template supplies the copy-ready assignments. GitHub Actions owns the verified release, and Make owns the local entry points. |

## Prompt for adopting the standard

> Use the Logistics Copilot workflow standard as the reference. Read this project’s Makefile, environment templates, container configuration, CI and release runbook before editing. Implement the shared targets with their documented semantics. Map the release to this project’s actual environments, checks and deployment provider. Keep existing command aliases where callers depend on them. Print only safe template values in copy-ready environment fixes. Verify both startup modes, volume retention, and release failure handling. Run the normal checks and report observed results. Validate the release workflow without deploying during the implementation.

## Changelog

- 2026-12-06 · Added the standard command contract, split local image and reload modes, added copy-ready environment output and introduced a CI-gated release by image digest.
- 2026-12-06 · Switched Ship to short-lived release branches, documented the agent entry point and added post-rollout HTTP checks and digest-based recovery.
