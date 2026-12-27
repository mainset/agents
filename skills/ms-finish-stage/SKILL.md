---
name: ms-finish-stage
description: Finish the work of a chat - check it, open or update its pull request in each repository, squash and merge on the owner's word, sync main, clean up
argument-hint: '[merge]'
disable-model-invocation: true
---

Finish a stage, or all of the work we did, in every repository it touched. Arguments: $ARGUMENTS

1. **Check.** Everything `AGENTS.md` lists under "Before a pull request". Of the tests, only those of what changed, never the whole suite; what passed and hasn't changed since isn't run again. Each scenario of the stage has its test. Fix what fails. If you can't, stop here and show the output.
2. **Review the diff** as if someone else wrote it: security, leftovers, code that already existed elsewhere, the rules of `AGENTS.md`. If it touches sign-in, keys, roles, money, uploads, customers' code or anything else the security rules in `AGENTS.md` name, let an agent that didn't write it review it too, against those rules (in Claude Code: `/security-review`). In a public repository, nothing private is in the diff, the commits or the pull request.
3. **Update** the docs and the plan, in the places "Plans and docs" in `AGENTS.md` names: what is done, what was decided, what is left. After the last stage, check that every decision is in `docs/`, that the public docs are written, and that what we still want later has a plan of its own. Then delete the plan, in this pull request.
4. **Push, and open the pull requests,** one in each repository, as the GitHub App `mainset--dev`. When this work already has one, push to it and update its description. Each says what changes for the user, how it was checked, which scenarios it covers, what is done and what is left.
5. **Is it time to merge?** Only when everything in the plan is done, when the plan says that this stage is merged on its own, or when the owner asks for it. If not, say what is done and what is left, and stop here.
6. **Say that it's ready, and wait.** In one message: what is in each pull request, and what you would still do: the owner decides that now, not after the merge.

   Go on without waiting only when `merge` is in the arguments, or when this command is the owner's answer to that message.

7. **Merge** them, the one others depend on first. Bring in `main`, and stop if there is a conflict with someone else's work:

   ```bash
   git fetch origin && git merge origin/main
   git push
   ```

   If that brought in changes of others to a package you changed, run everything under "Before a pull request" again. Then write the text of the commit to a file outside of the repository: what changed for the user and why, in a few lines, and at the end a `Co-authored-by: <name> <address>` for each one who wrote a part of it.

   ```bash
   gh pr merge <number> --squash --match-head-commit "$(git rev-parse HEAD)" \
     --subject "feat(ms-email): … (#<number>)" --body-file <file>
   ```

   After it, `git fetch origin && git log -1 origin/main` shows one commit: the app is its author, and who wrote the code is named in its text.

8. **Sync.** Pull `main` in each local checkout, and check that it holds everything: `git diff <your branch> origin/main` shows only what others merged. If a checkout has someone's branch or changes, leave it and say so.
9. **Clean up,** on GitHub and here: branches, worktrees, dev servers and containers of this work, with those of your agents. Then `git worktree list` and `git branch -vv` in each repository, for what other chats left behind:
   - **Remove** a worktree and its branch when its pull request is merged (`gh pr list --head <branch> --state merged`), it has no commit that came after the merge, and `git status` in it is empty. It doesn't matter who made it.
   - **Leave, and name in the report,** everything else: work that isn't merged or committed, and a branch without commits or a pull request, because a chat may have just started there.
   - Use `git worktree remove` without `--force`: it refuses when something would be lost. The branch needs `git branch -D`: after a squash, Git doesn't see that it's merged.
10. **Report,** short:

- what works now;
- what you did not check;
- what the owner has to do, with the exact steps;
- what is left, and what you recommend next.

**Don't deploy, publish or release, and don't ask about it:** the owner often starts the next feature first. One line in the report says what is merged and not out yet.
