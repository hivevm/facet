# The review skill and CONTRIBUTING.md cite more for a rework than clause 8 decides

**Observed:** Section 1 of the `review` skill and step 5 of *Integration branches* in
`CONTRIBUTING.md` say that a rework needs a review of the whole branch at its head, unless it keeps
the base and the tree of the reviewed head. Both cite
[NUC-main-only-via-pr §8](../adr/NUC-main-only-via-pr.md) for it. That clause says that a change
of the base needs a review of the whole branch, and that a review binds while the head keeps its
tree and base. It says nothing of a rework that keeps the base and changes the tree. So the two
texts state a rule the clause they cite does not hold. Either the clause takes up the rework, or
the two texts narrow to what it decides. The rule stands in eight places, which is where the drift
came from.

**Where:** `.agents/skills/review/SKILL.md`, section 1; `CONTRIBUTING.md`, *Integration branches*,
step 5; `docs/adr/NUC-main-only-via-pr.md`, clause 8.
