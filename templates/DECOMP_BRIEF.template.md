# FDE Customer Decomposition Brief — {{DAY}} · {{TITLE}}

> **Mode:** 🎯 `fde-decomp-design` · **Difficulty:** {{DIFFICULTY}} · **Domain:** {{DOMAIN}}

## 1. Ambiguous Customer Brief

> **Core Problem:** *{{QUESTION}}*

TODO: Replace with a realistic, slightly ambiguous 4–6 sentence stakeholder brief containing competing velocity vs security/reliability pressures and messy enterprise constraints.

## 2. Clarifying Discovery Questions (Answer Before Designing)

1. What is the single operational bottleneck costing time or money today?
2. What data residency, compliance, latency, or availability constraints are hard non-negotiables vs negotiable?
3. What existing systems, ugly data formats, or flaky APIs must the 2-week thin-slice MVP integrate with?
4. What metric proves the thin-slice MVP succeeded before funding the 3-month v2 architecture?

## 3. Scope, Constraints & Viable Options

- **Required Primitives:** {{PRIMITIVES}}
- **Practice & Design Spec:** {{PRACTICE_SPEC}}
- **Compare at least 2–3 viable architectural options** across latency, reliability, operational effort, and security boundaries.

## 4. Stakeholder Twist (Reversal Test)

TODO: Replace with ONE changed stakeholder constraint (e.g., tighter latency budget, CISO zero-egress mandate, 10× peak load) and evaluate whether your chosen option still holds or must reverse.

## 5. Written Acceptance Rubric

- [ ] Stated assumptions, units, and back-of-the-envelope capacity estimates explicitly.
- [ ] Separated 2-week thin-slice MVP from 3-month target architecture.
- [ ] Compared viable alternatives and documented rejected trade-offs in [`ADR_TEMPLATE.md`](ADR_TEMPLATE.md).
- [ ] Named the concrete condition that would reverse the chosen decision.
