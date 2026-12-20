# Repository guidance

After `npm ci`, run `npm test` and `npm run build`. Confirm the changed interaction in the browser; a successful build alone does not verify it.
Define an observable completion criterion before a behavior change. Use a small regression test or a real interaction when it provides meaningful evidence. Report checks actually run and any blockers; do not weaken checks to obtain a pass.

Keep persistent instructions limited to project facts, constraints and commands that are not reliably discoverable. Put enforceable requirements in tests or CI, and read detailed documentation only when relevant.
