---
title: Coding pattern: basic dynamic programming
type: chain
topic: dsa
tags: dsa, dp, recursion, coding
---

## Question

You are climbing a staircase with n steps. Each move you can climb 1 or 2 steps. How many distinct ways are there to reach the top?

## Short answer

To land on step n, the last move came from step n - 1 or step n - 2. So `ways(n) = ways(n - 1) + ways(n - 2)`, with `ways(0) = 1` and `ways(1) = 1`. Plain recursion recomputes the same values again and again and takes O(2^n). Storing each result once makes it O(n). Since each value needs only the previous two, two variables are enough: O(n) time, O(1) space.

## Solution

```python
def climb_stairs(n):
    prev, curr = 1, 1          # ways(0), ways(1)
    for _ in range(2, n + 1):
        prev, curr = curr, prev + curr
    return curr
```

The same idea, top-down with memoization:

```python
from functools import lru_cache

@lru_cache(maxsize=None)
def ways(n):
    if n <= 1:
        return 1
    return ways(n - 1) + ways(n - 2)
```

## How to say it out loud

1. **Define the state.** "Let `ways(i)` be the number of ways to reach step i."
2. **Write the recurrence.** How does a state depend on smaller ones?
3. **Give the base cases.**
4. **Show the brute-force recursion** and point at the repeated work.
5. **Add memoization**, or fill a table from the bottom.
6. **Optimize the space** if a state needs only the last few values.

## Follow-ups

### How do you know a problem is DP?

Two properties. Overlapping subproblems: the same smaller problem is solved many times. Optimal substructure: the best answer is built from the best answers to smaller problems. Clue words: "how many ways", "minimum cost", "longest", "can you reach".

### Memoization vs tabulation?

Memoization is top-down: recursion plus a cache, and it computes only the states it needs. Tabulation is bottom-up: fill an array in order with a loop, with no recursion and no risk of stack overflow. Same time complexity.

### What is the space cost of the recursive version?

O(n) for the cache plus O(n) for the call stack. For large n the recursion can overflow the stack, which is a reason to prefer the loop.

### What if you can take 1, 2 or 3 steps?

`ways(n) = ways(n-1) + ways(n-2) + ways(n-3)`. The state stays the same; only the recurrence changes.

### How would you solve coin change: the fewest coins to make an amount?

State: `dp[a]` is the fewest coins for amount a. Recurrence: `dp[a] = 1 + min(dp[a - c])` over every coin c that fits. Base: `dp[0] = 0`. O(amount × number of coins).

### Why does greedy fail for coin change?

With coins 1, 3 and 4 and amount 6, greedy takes 4 + 1 + 1, three coins, but 3 + 3 is two. Greedy only works for some coin systems; DP tries every choice.

### DP vs divide and conquer?

Both split a problem into subproblems. In divide and conquer, like merge sort, the subproblems do not overlap, so there is nothing to cache.

## Listen for

- State, recurrence, base cases, in that order
- Naming the repeated work before fixing it
- Time and space before and after
- The space optimization

## Pitfalls

- Starting to code before defining the state.
- Wrong base cases, which shift every answer.
- Calling it DP without being able to write the recurrence.
