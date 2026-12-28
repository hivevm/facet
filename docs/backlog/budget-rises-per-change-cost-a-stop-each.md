# Each budget rise of a change is a stop for the human, however small

**Observed:** [NUC-rule-text-is-budgeted §3](../adr/NUC-rule-text-is-budgeted.md) has every raised
line of `docs/budget.txt` named in the hand-off and accepted by the human's merge. On #192, one
correction of a clause raised three lines (by 40, 1, and 17 words), and the budget first forced the
clause shorter, then the review put words back. nuc-tools leaves the form of the ratchet to the
template: a sensor that sums the rises against the base, and whether `budget/size` then fails only
on a rise, are out of the plan of nuc 0.16.1 and 0.16.2 (hivevm/nuc-tools#236, point 1). A
proposal for a later release: an allowance per release, or a tolerance below which a rise needs no
stop, with the sum named once in the release notes.

**Where:** [NUC-rule-text-is-budgeted §1](../adr/NUC-rule-text-is-budgeted.md) and
[NUC-rule-text-is-budgeted §3](../adr/NUC-rule-text-is-budgeted.md),
`docs/budget.txt`, and the rules `budget/list` and `budget/size` of `nuc`.
