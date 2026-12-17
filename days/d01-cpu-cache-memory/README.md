# D01 · CPU, Cache Lines, Stack & Heap

> **Mode:** 🎮 `interactive-lecture` · **Domain:** OS & Runtime · **Difficulty:** Foundational · **Language:** JavaScript

Why is scanning a contiguous array up to 20x faster than following linked pointers?

[![Play Interactive Animated Lab](https://img.shields.io/badge/▶_Play_Interactive_Animated_Lab-GitHub_Pages-2563eb?style=for-the-badge)](https://vignesh-thangaraj.github.io/first-principles-learning-lab/days/d01-cpu-cache-memory/lab/)

![D01 Animated Explainer](assets/explainer.svg)

## Quick Study Order (Zero Spoilers)

1. **Watch & Play the 3 Animated Modules:** Launch the **[Live Interactive Canvas Lab](https://vignesh-thangaraj.github.io/first-principles-learning-lab/days/d01-cpu-cache-memory/lab/)** (or run `open lab/index.html` locally) — hit **▶ Play** across **Module 1 (CPU → L1 → L2 → RAM Fetch)**, **Module 2 (Call Stack vs Heap)**, and **Module 3 (Two Pointers vs $O(n^2)$)**.
2. **Solve Red → Green Without Peeking:** Run `npm run test:practice` (6 tests start RED) and implement [`practice/starter/`](practice/starter/) (`stride.js`, `chase.js`, `pair.js`) without peeking at `src/`.
3. **Compare & Deepen:** Once green, run `npm test && npm run demo`, diff against [`src/`](src/), and study [`FIRST_PRINCIPLES.md`](FIRST_PRINCIPLES.md).

## Paired Morning Coding Track

- **Focus:** CPU-op Big-O intuition + Contiguous Array vs Linked List + **Two Pointers I**
