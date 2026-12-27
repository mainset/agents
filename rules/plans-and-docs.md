Every app, package and service keeps its plans and docs in its own folder, next to its `package.json`: `services/ms-hosting`, `packages/ui-core`, `apps/my/ms-hosting`.

| What                                                        | Where                                                       | How long                  |
| ----------------------------------------------------------- | ----------------------------------------------------------- | ------------------------- |
| The plan of a feature: what is agreed, done and left        | `<its folder>/roadmap/<feature>.md`                         | Until the feature is done |
| Why it is built this way: architecture, decisions, security | `<its folder>/docs/*.md`                                    | Stays                     |
| How to use it                                               | `apps/docs/src/pages/<name>/` in the public docs repository | Stays                     |

- **What concerns the whole repository** goes to `docs/` and `roadmap/` in its root.
- **One feature has one plan,** also when it changes several repositories. It's in the part that owns the feature, usually the service. The others get no copy.
- **The plan is committed** on the feature's branch, and changes with the work: it always shows what is done and what is left.
- **When the feature is done,** its decisions are in `docs/`, the public docs are written, and the plan is deleted in the same pull request. What we still want later becomes a plan of its own.
- **A small change without a plan updates the docs too.** If a page describes what you changed, change it in the same pull request, and the public docs in theirs, in every language they have. If no page does, nothing is needed.
- **Docs that stay never link to a plan.** One page per subject, linked from the `README.md` of its folder.
- **In a public repository the plan is public too:** no open vulnerability, customer, price or date that isn't announced. Tell the owner about those in the chat.
