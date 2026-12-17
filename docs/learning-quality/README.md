# Course generation guide

Use this guide to update how the 72-day First Principles Engineering Studio generates lessons, labs, design exercises, and assessments. The [frozen v5.1 curriculum](../curriculum.v5.1.json) defines **what to teach**. This guide describes **how to teach it and how to verify the result**.

**Status** — Active course-wide standard. Shared instructions (`AGENTS.md`, `AGENT_SETUP.md`), builder and canvas skills, templates, scaffolder (`scripts/next-day.mjs`), validators (`scripts/validate-day.mjs`, `scripts/validate-repo.mjs`), and the local compare server (`scripts/lab-viz.mjs`) now read and enforce this guide. Use the prompt below for custom tasks or follow the [course-wide integration plan](#course-wide-integration-plan) when evolving the generator.

[Generation prompt](#generation-prompt) · [Lesson planning](#lesson-planning) · [Teaching modes](#teaching-modes) · [Three zones](#three-zones) · [Review checklist](#review-checklist) · [Worked example](day-01-example.md)

## Generation prompt

Append this block to the [OpenBot instructions](../../AGENT_SETUP.md). Replace the bracketed task and scope with the actual request, such as “review all 72 curriculum entries for gaps in the generation templates” or “build the next day.”

```text
Task and scope — [insert the requested work]

Follow AGENTS.md, the repository's builder and canvas skills, and
docs/learning-quality/README.md. Preserve the frozen curriculum,
course sequence, language requirements, and three-zone structure.

For a course-wide update, trace each requested change from the shared
instructions through templates, scaffolding, generated content, and
validation. Put reusable requirements in the shared generation inputs.
Check representative lessons across all modes and languages. Distinguish
changes to future generation from changes to existing lessons.

For each lesson in scope, read its complete curriculum entry. Map every
requirement to a learner action, a deliverable, and evidence of success.
Identify the prerequisite knowledge and the skill this lesson prepares
the learner to use later.

Start with a concrete problem. Derive the mechanism from a constraint,
trace a small example, then let the learner change one condition and
predict what follows. Explain assumptions, failure modes, and trade-offs.
Adapt the activity and evidence to the teaching mode and difficulty.

Carry one coherent example through the guide, explainer, reference
implementation, tests, and two progressive challenges. End with an
unfamiliar task the learner can attempt without following the example.

Verify the examples and required behaviors. Report the scope changed,
checks actually run, remaining gaps, and any work that requires a real
integration or learner-provided evidence. Follow the repository's
publication workflow when the requested task includes publishing a day.
```

## Lesson planning

Teach a working application developer who can read JavaScript and TypeScript and may be meeting the underlying mathematics, hardware, protocols, or design techniques for the first time. Introduce specialized terms at first use. When the assigned language changes, explain the language features needed for the exercise.

### Build a coverage map

Read the full day entry before choosing examples. Preserve the day ID, title, slug, week, phase, mode, difficulty, language, domain, repository target, and any existing challenge reference. Split compound specifications into independently checkable requirements.

| Curriculum input | Generation decision | Evidence to look for |
|---|---|---|
| `question` | Turn the question into a prediction or decision the learner revisits at the end. | A learner can answer it with evidence and state when the answer changes. |
| `primitives` | Identify prerequisites, define each concept, and show how they interact. | Each named concept has a concrete explanation, trace, or worked example. |
| `simulationSpec` | Extract every input, action, state change, comparison, and output. | A learner can trigger each required behavior and observe the result. |
| `practiceSpec` | Map each required task into one of the two challenges. | Code tasks have starters and acceptance tests. Written tasks have prompts and scoring criteria. |
| `codingTrack` | Preserve the assigned problem, technique, time limit, or completion status. | The learner can attempt the specified work and verify the result. |
| `mode`, `difficulty`, `language`, `repoTarget` | Select the activity, depth, runtime, and integration boundary. | The artifacts match the entry and the applicable repository rules. |

Use one row per requirement in the generation plan. A reusable row looks like this.

```text
Requirement | Learner action | File or control | Input or scenario | Expected observation | Verification
```

Keep the map useful for review. Fold the actual teaching material into the day's single README. See the [worked coverage map and experiments](day-01-example.md) for a complete example.

### Connect lessons across the course

- **Before the lesson**, identify an earlier skill the learner will use. If the prerequisite has not appeared yet, teach the minimum needed with a short worked example.
- **During the lesson**, reuse familiar vocabulary and conventions. Explain any change in assumptions, units, runtime, or system boundaries.
- **After the lesson**, name a later task that uses the skill. Revisit it there with a changed input or constraint. Link only to material that exists.
- **At review points**, use mistakes or weak areas recorded by the learner to select drills. Keep unobserved progress marked as unknown.

## Teaching modes

Every mode retains the three zones. The mode determines what the learner does first and what counts as evidence.

| Mode | Lead activity | Evidence of learning | Additional material |
|---|---|---|---|
| `interactive-lecture` | Predict a result, run the model, and inspect the decisive state change. | Explain a new trace and reproduce the mechanism. | Guided comparison and custom inputs |
| `code-first-lab` | Examine the interface and a failing case, then build the smallest working version. | Pass boundary tests, explain a failure, and apply the implementation to a new case. | Runnable demo and a diagnostic exercise |
| `fde-decomp-design` | Clarify an ambiguous brief, identify constraints, and compare viable options. | Defend a decision using assumptions, estimates, risks, and a condition that would reverse it. | `lab/DECOMP_BRIEF.md` and `lab/ADR_TEMPLATE.md` |
| `boss-fight` | Attempt an unseen task under the prescribed constraints before viewing hints. | Demonstrate the result, defend decisions, and diagnose a failure. | `lab/BOSS_FIGHT.md` with five adversarial questions and, from week 2, two spaced-recall prompts |

**Difficulty** controls how much guidance to provide. Foundational lessons model one full example before independent work. Intermediate lessons ask the learner to combine earlier skills and diagnose a failure. Advanced lessons require choosing between alternatives, defending assumptions, and handling uncertainty.

**Flagship work** adds `FLAGSHIP_INTEGRATION.md`. Specify the interface, setup, checks, and expected evidence in the assigned flagship repository. Keep full applications there. Distinguish locally simulated behavior from integration results that were actually observed.

**Portfolio, interview, and audit work** uses the specified worksheet, timed scenario, or scoring rubric. Ground claims in available artifacts. Leave missing metrics, experiences, deployments, or interview feedback for the learner to supply. Record what evidence would close each gap.

## Three zones

### Zone 1 — Explain and derive

Write one cohesive day README using the [guide template](../../templates/README.template.md). Use the following sequence as a teaching aid. Combine steps when that makes the explanation clearer.

1. **Pose a problem.** Describe a real constraint and ask what the learner expects. Label hypothetical incidents and cite primary sources for specific production claims.
2. **Expose the limitation.** Try the simplest approach on a small input and show exactly where it fails or becomes costly.
3. **Derive the mechanism.** Explain the design choice and the property that must remain true. If using an analogy, identify where it breaks down.
4. **Trace one example.** Show the starting state, each important operation, the resulting state, and why it changed. Connect each step to the actual implementation.
5. **Quantify the result.** Define units, derive any formula, and work through a small calculation. Separate guarantees, illustrative assumptions, estimates, and measurements.
6. **Test the limits.** Give a production use, a drawback, and a case where a different approach would be preferable.
7. **Invite transfer.** Change a constraint or the setting and ask the learner to choose an approach independently.

Use the inline animated SVG to show a change over time and Mermaid to show structure or dependencies. Include the live launch link, three reproducible inputs, code reading order, lab links, edge cases, and references.

### Zone 2 — Predict, run, and explain

Turn every required simulation behavior into an action. Let the learner explore custom inputs freely. In guided mode, ask for a prediction before revealing the outcome. Each preset should answer a distinct question.

| Preset | Purpose | Prompt to adapt |
|---|---|---|
| Typical | Establish a baseline with a small, understandable case. | What happens next, and which state tells you why? |
| Worst | Stress a specific assumption or resource limit. State which metric is being stressed. | Where does the first failure or bottleneck appear? |
| Edge | Cross a boundary or challenge a misconception. | What changes if we move just across this boundary? |

For each experiment, record the input, initial state, variable to change, conditions held constant, expected observation, explanation, and follow-up. For a design exercise, vary one stakeholder constraint and ask whether the original decision still holds.

| Example setting | Change | Hold constant | Inspect |
|---|---|---|---|
| Scheduling | Time quantum | Jobs and arrival times | First response and completion times |
| Reliable delivery | Packet loss pattern | Message sequence and retry policy | Retransmissions and delivered order |
| Retrieval evaluation | Rank of a relevant item | Query, relevance labels, and result count | First relevant rank and score |
| System design | Latency budget | Traffic and correctness requirements | Feasible options and rejected trade-offs |

Follow the [canvas skill](../../skills/fp-canvas-lecture/SKILL.md) for the self-contained explainer, playback controls, synchronized code, state inspector, narration, and local comparison. Use repeatable fixtures or seeds for variable behavior. Keep the active state, highlighted operation, and narration consistent when stepping backward or scrubbing.

**Compare Gap** should run equivalent inputs and check required outputs and invariants. Show the first meaningful divergence, the previous valid state, and a diagnostic question. Accept alternative valid implementations. Where multiple designs are defensible, compare stated constraints and evidence using a rubric.

### Zone 3 — Implement and practice

Use the assigned JavaScript, native Node 22 TypeScript, or standard-library Python runtime. Keep each reference module focused on one concept. Provide a runnable demo, deterministic tests, and cleanup for any resources opened.

Keep exactly two progressive challenges in the [practice brief](../../templates/PRACTICE.template.md).

1. **Reconstruct the core skill.** Give the interface, expected behavior, examples, and constraints. Ask the learner to implement the primitive or produce the required decision artifact.
2. **Apply it independently.** Introduce a production twist or the assigned coding track. Require the learner to justify the approach, handle a failure case, and explain trade-offs.

Use subtasks to accommodate multiple required deliverables. Keep starters free of solutions. Reveal hints gradually through a conceptual question, a relevant invariant, and a partial walkthrough. Include a visible way to check each subtask.

## Assessment and retention

Identify three to five plausible misconceptions. For each, ask for a prediction, show a counterexample, and have the learner explain what changed in their reasoning. Reuse the guided experiments, quiz, debugging tasks, and blank-sheet prompt.

For a full lesson, aim for three recall questions, two predictions, two diagnostic tasks, one calculation where relevant, one unfamiliar application, and one reconstruction from memory. Count activities already embedded in the lesson. Preserve any mode-specific assessment requirements.

| Self-assessment | Evidence the learner can produce |
|---|---|
| Recognize | Identify the mechanism or decision in an example. |
| Explain | Describe the constraint that motivated it. |
| Predict | Anticipate the outcome when one condition changes. |
| Build and debug | Implement or design a solution and diagnose a failure. |
| Transfer | Apply the idea to a different problem and defend the choice. |

Save progress locally by day. Use later recall prompts to revisit earlier weak points. Keep the learner's self-assessment separate from automated test results.

## Review checklist

Use this checklist alongside the repository's existing commands. Several checks below require behavioral testing or editorial review beyond what the current validator performs.

### Verify generated behavior

- [ ] Each curriculum requirement maps to a visible artifact and a check. All required mode-specific files exist.
- [ ] Documented inputs reproduce the expected observations. The browser and reference implementation agree on validation, transitions, and results.
- [ ] Reference tests and the demo pass. Untouched starters load and fail for the intended TODOs. The reference passes the same acceptance tests in isolation.
- [ ] A plausible faulty implementation fails a targeted test. Comparison highlights the relevant difference while accepting valid alternatives.
- [ ] The explainer works with custom inputs, presets, replay, scrubbing, and local learner code. Check layout and controls on narrow and wide screens.
- [ ] Written deliverables have explicit acceptance criteria. Claims about benchmarks, integrations, or completed work have supporting evidence.

### Review teaching quality

- [ ] A learner can follow the worked example without unexplained prerequisites.
- [ ] Each experiment has a prediction, a meaningful observation, and a follow-up. The explanation accounts for the result.
- [ ] Hints preserve independent problem-solving. A final unfamiliar task tests whether the learner can reuse the principle.
- [ ] Source links, units, terminology, and assumptions agree across all three zones.
- [ ] The lesson builds on earlier work and provides a concrete opportunity for later recall.

## Course-wide integration plan

Use this table to decide where a reusable change belongs. These mappings are wired across the repository's shared generation system.

| When changing… | Update… | Verify… |
|---|---|---|
| Learner profile and global instructions | [Agent setup](../../AGENT_SETUP.md) and [repository rules](../../AGENTS.md) | Both point to the same teaching standard. |
| Teaching sequence and mode requirements | [Builder skill](../../skills/fp-learning-lab-builder/SKILL.md) | Each mode produces the right activities and evidence. |
| Experiment design and feedback | [Canvas skill](../../skills/fp-canvas-lecture/SKILL.md), [HTML template](../../templates/explainer.template.html), [SVG template](../../templates/explainer.template.svg), and [local visualization server](../../scripts/lab-viz.mjs) | The same scenario works in the hosted reference and local comparison. |
| Curriculum inputs and placeholders | [Scaffolder](../../scripts/next-day.mjs), [templates](../../templates/), and [metadata schema](../../templates/DAY_META.schema.json) | Pass primitives, simulation requirements, and practice requirements explicitly. Verify that rendered content preserves each requirement. |
| Automated checks | [Day validator](../../scripts/validate-day.mjs), [repository validator](../../scripts/validate-repo.mjs), and [script tests](../../scripts/tests/) | Valid fixtures pass and deliberately incomplete fixtures fail for the expected reason. |
| Generated indexes and release workflow | [Portal generator](../../scripts/update-portal.mjs) and [day publisher](../../scripts/publish-day.mjs) | The generated course index, links, and metadata agree with the published days. |

### Rollout and verification

1. **Audit all entries.** Group the 72 days by mode, difficulty, language, and repository target. Identify shared omissions and exceptions before changing a template.
2. **Pilot representative cases.** Include all four modes, all three languages, a flagship integration, and a portfolio or interview task. Use isolated fixtures when testing scaffolding. The scaffolder rejects existing day directories.
3. **Review existing lessons separately.** A template update affects future scaffolds. Inventory published days that need revisions, preserve learner edits, and verify each updated lesson against its own entry.
4. **Run the repository checks** from the repository root and record any untested behavior. The repository suite includes day validation and portal consistency checks.

   ```bash
   npm test
   ```

5. **Publish requested lesson changes** through the [mandatory publishing workflow](../../AGENTS.md#mandatory-publishing-workflow). The publisher regenerates indexes, commits, and pushes by default. A documentation-only review does not require publishing a day.
6. **Report coverage.** List the shared inputs changed, existing lessons updated, pilot cases checked, checks passed or failed, and outstanding evidence. State which changes will first appear in future generations.
