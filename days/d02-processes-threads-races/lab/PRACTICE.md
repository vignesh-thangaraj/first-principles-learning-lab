# The missing receipt · Day 02 practice

Work from this day folder in Node.js 22. Edit only [starter](starter/). Run `npm run lab:test` for your work. Ten intentionally failing tests name the unfinished contracts. For a smaller loop, run e.g. `node --test --test-name-pattern=Guard lab/tests/lab.test.js`. Replace Guard with Trace, Cycle or Partition. Keep [the acceptance tests](tests/lab.test.js) open as examples.

## Challenge 1 · Reconstruct the counter

Two workers print receipts. Starting at zero, each should increment the shared count once per job. Reproduce the bug before fixing it. Use ordinary JavaScript in one deterministic simulator. No timers, actual workers or random choices.

**A. Guard.** Implement `createMutex()` in [mutex.js](starter/mutex.js). Each call returns an independent object. Its `owner` starts at `null`. Only IDs `'A'` and `'B'` are valid. Throw RangeError for any other ID.

- `tryLock(id)` returns true and records the new owner when free. Otherwise return false, even for the same owner.
- `unlock(id)` releases an owned lock. Throw if free or held by someone else. Leave state unchanged on errors.
- **Check Guard.** Have B try to unlock A's lock. Can A still release it? Explain why a plain object alone would fail as a lock shared across real workers.

**B. Scheduler.** In [scheduler.js](starter/scheduler.js) export `simulate({ quantum, rounds, mode }, makeLock)`. The second argument is the guard factory. Call it to obtain the guard for mutex runs. Support the example below. Each numeric field must be an integer from 1 to 6. Accept only the three modes below. Throw RangeError before starting on invalid fields.

```js
simulate({ quantum: 1, rounds: 1, mode: 'unsafe' }, createMutex)
```

Start A, then alternate turns. Skip finished workers. Each gets at most quantum ticks per turn and can start another job with time left. Stop when each has completed rounds jobs. Return `{ steps, count }` with one independent snapshot **after** each tick, no initial row. Use a safety limit of 120 ticks while debugging to catch a lock never released.

| Mode | Contract | Check with one tick and one job each |
|---|---|---|
| unsafe | Separate read, private add and write, one tick each | Six ticks, final count 1 |
| mutex | Try once on every read attempt. A failure consumes one wait tick and yields the turn. Keep ownership through the store and release in that write tick. | Eight ticks, B waits twice, final count 2 |
| atomic | One indivisible increment per job, registers unchanged | Two ticks, final count 2 |

Example first snapshot in unlocked mode

```js
{ id: 'A', op: 'read', count: 0, owner: null,
  pc: [1, 0], reg: [0, null], done: [0, 0] }
```

- `id` is the acting worker. `op` is read, add, write, wait or atomic. `owner` is the current ID or null.
- Arrays are in A, B order. `pc` means next phase (0 read, 1 add, 2 write). Start and finish at 0. Atomic stays at 0. `reg` starts null, keeps its last value after a write and changes only on reads and adds. `done` counts writes or atomic increments.
- **Check Trace.** Replay a two-tick slice. Diagnose a version that locks only the store. Name the first incorrect read and explain why changing the slice can hide the bug.

<details><summary>Hint 1 · Question</summary>

Which pieces of state must go back to A after B runs?

</details>
<details><summary>Hint 2 · Invariant</summary>

A wait changes neither the waiting worker's phase nor its register. A lock can outlive a turn.

</details>
<details><summary>Hint 3 · Partial walkthrough</summary>

At slice 1 with a mutex, A reads zero and owns the lock. B waits. A resumes at add, still owning it. Decide what B can do next.

</details>

## Challenge 2 · Audit the retry queue with Two Pointers II

The counter now agrees with completed jobs. But a broken retry chain could print the same job forever. Pause writers before inspecting the queue. These two inputs are independent representations, one for routing and one for readiness. Do not interpret job IDs as links.

**A. Fast and slow.** Implement `hasCycle(next)` in [cycle.js](starter/cycle.js). Each array slot stores the index to follow or −1 for the end. Start at slot 0. Return a boolean for a reachable cycle, false for empty. Validate every link, even unreachable ones. Throw RangeError on fractions or out-of-range links. Preserve the array. Use two different pointer speeds, O(n) time and O(1) extra storage, with no visited set.

**Check Cycle.** `[1,2,1]` returns true. `[-1,1]` returns false. Trace `[0]` and `[1,-1]` by hand. Explain why equality at initialization proves nothing.

**B. In-place partition.** In [partition.js](starter/partition.js) implement `partition(ids)`. Each safe integer is ready if nonnegative and deferred otherwise. Reject invalid IDs with RangeError before changing anything. Rearrange the original array so ready jobs precede deferred ones. Return the number ready, preserving every occurrence. Either region may reorder. Use two pointers, O(n) time and O(1) extra storage, without sorting or allocating a second array.

**Check Partition.** For `[-2,0,4,-1]`, a valid output is `[4,0,-1,-2]` with cut 2. Empty returns 0. Test duplicates and all-deferred input. Explain which ordering guarantee you sacrifice and when it matters.

<details><summary>Hint 1 · Question</summary>

How does the distance between two walkers change on a ring? Which part of the job list have you already classified?

</details>
<details><summary>Hint 2 · Invariant</summary>

A two-hop move needs a valid intermediate slot. For partitioning, keep the prefix before the boundary ready throughout the scan.

</details>
<details><summary>Hint 3 · Partial walkthrough</summary>

For links 1,2,1 the first moves land at 1 and 2. For jobs −2,0,4,−1 the first ready job arrives at slot 1 while the boundary is still at 0.

</details>

### Verify and transfer

Run `npm run lab:viz` and open the local address. **My Code** plays your scheduler snapshots. **Compare Gap** plays the reference and identifies the first mismatch. For both pointer tasks only input and return are observable, so an alternative valid order passes. Stop the server with Ctrl+C. Use `npm test` and `npm run demo` for the reference.

From memory, design a way to prevent two editors claiming the last appointment. Show a failing trace and a corrected trace. Specify what must be guarded together and what changes if a second server joins.
