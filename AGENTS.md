<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Store optional branches on their owning client and reference stable branch UUIDs from sales; this preserves existing client access rules and keeps each branch's purchase history independent.
- Reuse the shared purchase-frequency calculation for branch-filtered sales; unassigned historical sales must never be guessed into a branch.
