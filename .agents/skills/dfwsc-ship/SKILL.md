---
name: dfwsc-ship
description: Use when the user asks to ship, open a PR for, or get a finished DFWSC branch ready to merge, including review, verification, push, and a single amended PR review comment.
---

# DFWSC Ship

Take committed work on a branch to a reviewed, verified, pushed pull request. Invoking this skill is the user's explicit request to push and open or update a PR; the `dfwsc` rule against commit and push does not apply to the steps below, and nothing beyond them.

## Steps

0. **Preconditions.** Require a branch other than the default and committed work (and a linked worktree if the project's config sets `safety.requireLinkedWorktree`). If the tree is dirty, stop and say so; ship does not choose what to commit.
1. **Preflight.** Run `git fetch origin`, then set base = `git merge-base HEAD origin/<default>` (default branch from `gh repo view --json defaultBranchRef` or `git symbolic-ref refs/remotes/origin/HEAD`). Load `dfwsc-review` in local mode on `<base>..HEAD`. Fix in-scope MUST-FIX and SHOULD-FIX findings and commit. If any fixes were made here, they count as fix round 1.
2. **Verify.** Run `dfwsc-stack verify`. If the command is not available, stop and report not ready; never fetch it with `npx` or a package manager. It needs a clean tree and writes a stamp tied to HEAD, so run it after every fix commit. If verify cannot run (no `verification.commands` configured) or fails, stop and report not ready.
3. **Push.** Run `git push -u origin <branch>`. Always use `-u` so the branch tracks its own remote branch, not the base it was cut from.
4. **Pull request.** Reuse the open PR for the branch (`gh pr list --head <branch>`); otherwise `gh pr create` using the repository's PR template.
5. **PR review.** Load `dfwsc-review` in PR mode with the PR number. It posts one comment, or amends the existing one.
6. **Fix loop.** For MUST-FIX and SHOULD-FIX findings: fix, commit, verify, push, re-run PR review (amends the same comment). A round is one batch of fixes followed by a re-review. Stop after 2 fix rounds in total and hand back what remains.
7. **Report.** Give the PR URL, verdict, open findings, and checks run.

## Ready

Ready means no MUST-FIX finding is open, the verify stamp matches HEAD, the branch is pushed, and the PR exists. Otherwise report not ready and list the open findings.

## Rules

- Never merge, never force-push, never push to the default branch.
- Never skip hooks or weaken a check to get a pass.
- If `gh` is missing, unauthenticated, or offline, stop after the last completed step and hand back.
- Do not widen scope: fix only findings in the branch's own change.
