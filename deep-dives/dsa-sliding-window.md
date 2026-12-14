---
title: Coding pattern: sliding window
type: chain
topic: dsa
tags: dsa, strings, coding
---

## Question

Given a string, find the length of the longest substring without repeating characters. For `"abcabcbb"` the answer is 3 (`"abc"`).

## Short answer

Keep a window `[left, right]` that never contains a repeat. Move `right` one character at a time. If the new character is already inside the window, jump `left` to just past its previous position. Track the largest window seen. Each character is visited once, so it is O(n) time, with O(k) space for the map of last positions, where k is the alphabet size.

## Solution

```python
def longest_unique_substring(s):
    last_seen = {}
    left = 0
    best = 0
    for right, ch in enumerate(s):
        if ch in last_seen and last_seen[ch] >= left:
            left = last_seen[ch] + 1
        last_seen[ch] = right
        best = max(best, right - left + 1)
    return best
```

## How to say it out loud

1. Brute force: check every substring, O(n²) or worse.
2. Observation: when a window breaks the rule, a longer window starting at the same place breaks it too. So never restart; just shrink from the left.
3. State the invariant: the window always holds unique characters.
4. Trace `"abba"` to show why the `>= left` check is needed.

## Follow-ups

### Why check `last_seen[ch] >= left`?

The map remembers characters that have already left the window. In `"abba"`, when the second `a` arrives, its old position 0 is behind `left`, so it is not a repeat inside the window and `left` must not move backwards.

### How do you recognize a sliding-window problem?

It asks for the longest, shortest or count of a contiguous subarray or substring that meets a condition. "Contiguous" is the key word.

### Fixed window vs variable window?

Fixed: the size k is given, such as the maximum sum of any k consecutive elements. Add the new element and subtract the one that left. Variable: grow the right side, and shrink the left while the condition is broken.

### How would you find the smallest subarray with a sum of at least S, for positive numbers?

Grow `right` and add to a running sum. While the sum is at least S, record the length and shrink from the left. It works because all numbers are positive, so shrinking always lowers the sum.

### Why does it break with negative numbers?

Growing the window no longer always raises the sum, so you cannot decide which side to move. Use prefix sums with a hash map instead.

### Why is it O(n) when there is a loop inside a loop?

Each pointer only moves forward and at most n times, so the total work is at most 2n steps.

## Listen for

- The invariant for the window
- Both pointers only move forward
- O(n) time and why
- Correct handling of stale map entries

## Pitfalls

- Moving `left` backwards.
- Off-by-one in the window length: it is `right - left + 1`.
- Reaching for it when the elements can be negative.
