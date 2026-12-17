# Day 02 · Processes, Threads, Context Switching & Race Conditions

**Week 1 · Execution physics**  /  Interactive lecture  /  Foundational  /  JavaScript

[▶ Launch the interactive explainer](https://vignesh-thangaraj.github.io/first-principles-learning-lab/days/d02-processes-threads-races/explainer/) · [Practice brief](lab/PRACTICE.md) · [Day 01](../d01-cpu-cache-memory/README.md)

## 1. Why We Are Learning This

> **How does a 4-core CPU run 300 apps "at once", and why does shared RAM break?**

Imagine a receipt service. Worker A prints a receipt. Worker B prints another. Each increments the same dashboard counter, initially zero. Both printers report success. **Predict before scrolling.** On a machine with just one CPU core, must the dashboard show 2? Write down the earliest instant when the answer could change.

From Day 01, recall that a **register** is a tiny working slot on the CPU. A **stack** holds active calls, including the information needed to return. Today the CPU must put one worker's progress aside and pick up another's. The dashboard stays where both can reach it.

![Animated trace of six alternating operations ending in two writes of one](assets/explainer.svg)

## 2. Where This Is Used in the Real World

| Setting | What to use | What can go wrong |
|---|---|---|
| An OS sharing a CPU | A scheduler chooses which ready thread runs next. [Linux SCHED_RR](https://man7.org/linux/man-pages/man7/sched.7.html) is one round-robin policy. | Frequent switches consume time and can cool the working set you studied yesterday. |
| A shared integer in [Node workers](https://nodejs.org/api/worker_threads.html) | Give workers a shared byte buffer and use an atomic add on an integer view. | Reading the old value and later storing an increment leaves a gap, even with separate atomic loads and stores. |
| A receipt queue and its total | A mutex gives one worker exclusive access while it changes both. | A long operation inside the guard delays other workers. Every participant must use the same guard. |

For a display refreshed once a minute, let workers send batches to a single counter owner. You avoid competing writes but accept stale data and must handle duplicate messages. For a durable payment ledger, memory alone cannot recover after a crash. You need durable records and a way to recognize retries.

## 3. First-Principles Derivation & Core Invariants

### How many things are actually running?

A **process** is a running program with resources and a virtual address space. Different processes normally have separate memory mappings. A **thread** is a path of execution inside a process, with a private execution context and its own stack. Threads can access the same process memory. Separate stacks do not prevent a thread from accessing an address another thread shares.

An app may have several processes and many threads. Most can be asleep waiting for input. **Concurrency** means their lifetimes overlap. **Parallelism** means simultaneous execution. Assume four cores with one hardware thread each, 300 always-ready single-thread apps, equal turns, and no overhead. At most four run simultaneously. A **time slice** or quantum is a turn's budget. After a turn, round robin puts unfinished work at the back of the ready queue.

- **Estimate.** 300 / 4 = 75 groups. At 4 ms per turn, one rotation takes 75 × 4 ms = 300 ms. The last group first runs at 296 ms. Priorities, sleeping, extra hardware threads and switching overhead change those times.
- **Memory budget.** Assume 1 MiB of virtual stack space reserved per thread, with 64 KiB actually touched and resident per stack. That is 300 MiB reserved and 300 × 64 KiB / 1024 = **18.75 MiB resident** for those stack pages. Add code, heaps and OS records separately. These are illustrative assumptions, not measurements of your machine.

A **process control block** (PCB) is the textbook name for the OS record of process identity, memory mappings and resources. Each thread also needs a record of its next instruction (program counter or PC), registers, stack pointer and scheduling state. OS implementations organize these records differently. During a **context switch** the OS saves the outgoing context and restores the incoming one. Think of two readers with separate bookmarks and a shared whiteboard. The bookmark restores your place, but the board can change while you are away. Real CPUs also have caches and memory ordering rules that the analogy omits.

```mermaid
flowchart TD
  Q[Ready threads] --> S[Scheduler]
  S --> C[One core in our model]
  C -->|save or restore| A[Thread A • PC, registers, stack]
  C -->|save or restore| B[Thread B • PC, registers, stack]
  P[Receipt process • PCB] --> A
  P --> B
  A --> R[Shared counter]
  B --> R
  P --> R
```

### Why one line can lose a receipt

Treat `count++` as three operations. Read a shared value into a private register, add one there, then write it back. A **race condition** occurs when correctness depends on timing or ordering. A **lost update** occurs when one write replaces the effect of another. Follow [simulate](learning/src/scheduler.js) with one tick per slice, one job per worker and no guard. A tick is one model operation. The register values below are snapshots **after** each tick.

| Tick | Worker and operation | A register | B register | Shared count | Jobs finished |
|---:|---|---:|---:|---:|---:|
| 0 | Ready | empty | empty | 0 | 0 |
| 1 | A reads | 0 | empty | 0 | 0 |
| 2 | B reads | 0 | 0 | 0 | 0 |
| 3 | A adds | 1 | 0 | 0 | 0 |
| 4 | B adds | 1 | 1 | 0 | 0 |
| 5 | A writes | 1 | 1 | 1 | 1 |
| 6 | B writes | 1 | 1 | 1 | 2 |

At tick 2 both workers have committed to using the same base. At tick 5 B's copy is stale. At tick 6 the dashboard falls behind by (2 − 1) / 2 = **50% of completed jobs**. RAM kept the last value it was given. The faulty assumption was that nobody could interrupt the update.

### Where must protection start?

The **critical section** is the whole sequence that must be protected. A **mutex** (mutual exclusion lock) admits one owner at a time. Acquire before the read and release after the store. A failed attempt yields the rest of this turn. An **atomic** operation has one indivisible effect as observed by the other workers. For this single counter, collapse all three phases into one atomic add.

| Invariant to check | Evidence in the studio |
|---|---|
| Switching saves private progress | A resumes at add after B reads. A's PC and register survive. |
| Only the mutex owner can advance inside the guard | B waits at ticks 2 and 4. A releases at 5. B reads 1 at 6 and writes 2 at 8. |
| With either fix, count equals completed jobs at every snapshot | Atomic mode records 1 then 2, with no intermediate read exposed. |

The model serializes individual ticks. Eight mutex ticks versus two atomic ticks **does not measure speed**. Real cost depends on contention and hardware. The simulator has no true parallelism or weak memory effects. Its plain JavaScript guard is safe only inside this single-threaded model. In real Node workers, ordinary JavaScript objects are separate. For example, share the same `SharedArrayBuffer` across workers, construct an `Int32Array` view in each and call `Atomics.add(view, 0, 1)`. That protects one element. Two such calls alone cannot make a multi-field update indivisible.

## 4. Try These 3 Custom Inputs in the Explainer

Start each run at zero, A first, one receipt each, unlocked. Select a preset, predict the final count and choose **Run Input**. Pause, step backward, and name the private value that explains the next store. Editing an input switches to free exploration.

**Typical · 3 ticks.** Does B see A's completed work? Inspect the first B tick.

<details><summary>Reveal the baseline</summary>

A finishes before the switch. B reads 1 at tick 4 and stores 2 at tick 6. Does a successful trace prove safety under a different slice?

</details>

**Worst · 1 tick.** Change only the slice. What is the maximum number of lost updates for these two jobs? Inspect the two registers at tick 2 and RAM at tick 6.

<details><summary>Reveal the collision</summary>

Both load 0, so one update is lost. At least one store of 1 must survive in this example. Keep the slice fixed and switch only the guard to Mutex, then Atomic. Both reach 2. Which one introduced waits?

</details>

**Edge · 2 ticks.** Does finishing the addition before a switch suffice? Inspect A's register and RAM at tick 2.

<details><summary>Reveal the boundary</summary>

A holds 1 privately but RAM still holds 0. B reads 0 next. Both store 1. Increase the slice by one tick and identify the first operation whose worker changes.

</details>

For a fresh trace try two jobs each with a four-tick slice. Mark every place a value can become stale, then play it. For local comparison, run `npm run lab:viz` from this day, open the printed URL and choose **Compare Gap**. Save your edit and rerun the same input. Use the last agreed state to explain the first difference.

## 5. Study Code Walkthrough (`learning/`)

After predicting, read in this order or keep the implementation closed until your first attempt.

1. [Scheduler](learning/src/scheduler.js) alternates A and B. `pc` is a simplified next phase, `reg` the saved value and `done` completed jobs. Each snapshot copies both slots. A shared array of live registers would silently rewrite earlier frames. The full PCB and stack sizes stay on paper.
2. [Mutex](learning/src/mutex.js) models the owner. Try releasing A's lock as B. Why must a failed release leave A in control?
3. [Retry links](learning/src/cycle.js) reuse Day 01 pointer chasing. A queue represented by `[1,2,1]` sends slot 0 to 1, then 2, then back to 1. A slow pointer hops once and a fast one twice. They visit (1,2), then (2,2). Once inside a loop of length L, the faster pointer gains one slot each round and closes any gap in at most L rounds. Check for the end first.
4. [Ready partition](learning/src/partition.js) uses one pointer to scan and another to mark the next ready slot. On `[-2,0,4,-1]`, 0 and 4 are ready. The cut advances from 0 to 2. After each step, everything before it is ready and everything from it through the scanned remainder is deferred. Swapping can reorder deferred jobs. Use a separate queue when arrival order must survive.
5. [Demo](learning/demo/demo.js) prints reproducible model traces. [Tests](learning/tests/learning.test.js) check individual steps and guarded totals. Both pointer algorithms use O(n) time and O(1) extra working space without visualization. Copying n full partition snapshots for playback costs O(n²) space.

## 6. Hands-On Practice, Edge Cases, Misconceptions & References (`lab/`)

[Open the two challenges](lab/PRACTICE.md) and edit [lab/starter](lab/starter/). First build the mutex and scheduler, then audit a retry loop and partition ready receipts. [Acceptance tests](lab/tests/lab.test.js) probe invalid slices, unauthorized releases, unreachable loops, empty queues, duplicates and zero.

```bash
npm run lab:test
npm run lab:viz
# Stop the local server with Ctrl+C, then check the reference.
npm test
npm run demo
```

**Predict each claim before revealing the counterexample.** Rewrite each mistaken rule in your own words.

<details><summary>Does one core rule out a race?</summary>

No. Tick 2 in Worst captures the old value before A can store. Overlap in time is enough.

</details>
<details><summary>Will a lock around only the final store fix the counter?</summary>

No. The two stores in Worst already occur separately. Both workers have computed 1.

</details>
<details><summary>Does a 1 MiB stack reservation immediately cost 1 MiB of physical RAM?</summary>

The budget above assumes only 64 KiB per thread is resident. Ask which pages were actually touched and remain resident.

</details>
<details><summary>Does finding a repeated link anywhere prove the active queue loops?</summary>

In `[-1,1]`, slot 1 points to itself but slot 0 ends immediately. Reachability from the head matters.

</details>

**Blank sheet.** Redraw the six ticks, mark the earliest unsafe interleaving, and answer the opening question using both the four-core budget and the two registers. Then transfer the idea to a ticket desk with one seat left. Two clerks each check availability before selling. Which steps must stay together? Defend your choice if the clerks run on different machines.

**Next, Day 03.** Before modeling 10,000 sockets, estimate stack memory at 64 KiB resident per waiting thread. Which costs might disappear if one thread instead watches a queue of ready sockets?

### Sources for further reading

- [Linux scheduling policies](https://man7.org/linux/man-pages/man7/sched.7.html) and [POSIX threads on Linux](https://man7.org/linux/man-pages/man7/pthreads.7.html) describe time quanta and shared versus per-thread state.
- [POSIX mutex operations](https://man7.org/linux/man-pages/man3/pthread_mutex_lock.3p.html) distinguish waiting, trying and ownership. Our guard specifies its own failure behavior.
- [Node.js worker threads](https://nodejs.org/api/worker_threads.html) and [ECMAScript Atomics.add](https://tc39.es/ecma262/multipage/structured-data.html#sec-atomics.add) cover shared buffers and indivisible arithmetic.
