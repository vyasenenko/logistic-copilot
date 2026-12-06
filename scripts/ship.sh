#!/usr/bin/env bash
set -euo pipefail

if [[ "${RELEASE_ENV:-}" != production ]]; then
    echo "Select the release environment with RELEASE_ENV=production." >&2
    exit 2
fi
if [[ -n "$(git status --porcelain)" ]]; then
    echo "Ship requires a clean working tree. Commit the intended changes first." >&2
    exit 2
fi

origin=$(git remote get-url origin)
if [[ "$origin" =~ ^(https://github[.]com/|git@github[.]com:)([a-zA-Z0-9_.-]+/[a-zA-Z0-9_.-]+)/?$ ]]; then
    repo=${BASH_REMATCH[2]%.git}
else
    echo "Ship requires a GitHub origin in HTTPS or SSH form." >&2
    exit 2
fi

sha=$(git rev-parse --verify --end-of-options "${RELEASE_REF:-HEAD}^{commit}")
name=${RELEASE_NAME:-"$(date -u +%Y%m%d-%H%M%S)-${sha:0:12}"}
if [[ ! "$name" =~ ^[a-zA-Z0-9][a-zA-Z0-9_-]*$ ]]; then
    echo "RELEASE_NAME must start with a letter or digit and use only letters, digits, hyphens, and underscores." >&2
    exit 2
fi
branch="release/$name"
full_ref="refs/heads/$branch"
if ! git cat-file -e "$sha:.github/workflows/ship.yml" ||
    ! git show "$sha:.github/workflows/ship.yml" | grep -Fx "      - 'release/*'" >/dev/null; then
    echo "The selected commit must contain the release-branch Ship workflow." >&2
    exit 2
fi

printf 'Repository: %s\nEnvironment: production\nCommit: %s\nBranch: %s\n' "$repo" "$sha" "$branch"
if [[ "${1:-}" == --preview ]]; then
    exit 0
fi
if ! command -v gh >/dev/null; then
    echo "Install and authenticate the GitHub CLI before running make ship." >&2
    exit 2
fi

confirmation=${CONFIRM_SHA:-}
if [[ -z "$confirmation" ]]; then
    printf 'Type the full commit SHA to create the release branch.\n'
    read -r confirmation || confirmation=
fi
if [[ "$confirmation" != "$sha" ]]; then
    echo "Release cancelled. CONFIRM_SHA must match the selected commit." >&2
    exit 2
fi

remote_ref=$(git ls-remote --heads origin "$full_ref")
if [[ -n "$remote_ref" ]]; then
    echo "That release branch exists. Choose a new RELEASE_NAME or inspect its workflow run." >&2
    exit 2
fi
gh auth status --hostname github.com >/dev/null
git push --force-with-lease="$full_ref:" origin "$sha:$full_ref"

for ((attempt=1; attempt<=20; attempt++)); do
    run=$(gh run list --repo "$repo" --workflow ship.yml --branch "$branch" \
        --commit "$sha" --event push --limit 1 --json databaseId,url \
        --jq '.[0] | select(. != null) | [.databaseId, .url] | @tsv')
    if [[ -n "$run" ]]; then
        IFS=$'\t' read -r run_id url <<< "$run"
        printf '%s\n' "$url"
        gh run watch "$run_id" --repo "$repo" --exit-status
        exit
    fi
    sleep 3
done
printf 'Release branch was pushed. Find its run before retrying: https://github.com/%s/actions/workflows/ship.yml\n' "$repo" >&2
exit 1
