# Review rounds drive the cost of a change, and some rounds only fix the hand-off

**Observed:** Over the hand-offs of the ten projects on `nuc.toml` from 2026-12-26 to 2026-12-28,
the fresh tokens of a hand-off rise with its review rounds: about 96 k with one round (35
hand-offs), 287 k with two (24), and 2.1 M with three or more (4); one had no review. Of 184
rounds, 52 were repeats. On #192 a third round read only the hand-off's trailers, round count, and
budget figures. A rework of lesser findings may already go without a further round
([NUC-main-only-via-pr §8](../adr/NUC-main-only-via-pr.md)), but nothing caps the rounds below the
three of [NUC-changes-take-three-lanes §4](../adr/NUC-changes-take-three-lanes.md). Since template
release v0.18.0, `nuc branch handoff` checks the metadata of a hand-off before its commit
(hivevm/nuc-tools#266). A proposal for a later release:

- a correction of text alone takes the light review;
- two rounds are the default, a third only on a must-fix finding of the second.

**Where:** [NUC-changes-take-three-lanes §4](../adr/NUC-changes-take-three-lanes.md),
[NUC-main-only-via-pr §8](../adr/NUC-main-only-via-pr.md), and the `review` skill.
