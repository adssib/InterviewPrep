---
title: Coding pattern: two pointers
type: chain
topic: dsa
tags: dsa, arrays, coding
---

## Question

Given a sorted array of integers and a target, return the indexes of two numbers that add up to the target. Use O(1) extra space. Talk through your approach before you code.

## Short answer

Because the array is sorted, put one pointer at each end. If the sum is too small, move the left pointer right to get a bigger number. If it is too large, move the right pointer left. Each step rules out one element for good, so it is O(n) time and O(1) space.

## Solution

```python
def two_sum_sorted(nums, target):
    left, right = 0, len(nums) - 1
    while left < right:
        total = nums[left] + nums[right]
        if total == target:
            return [left, right]
        if total < target:
            left += 1
        else:
            right -= 1
    return []
```

## How to say it out loud

1. Restate the problem and ask: is it sorted? Can there be duplicates? Is there always an answer?
2. Give the brute force first: every pair, O(n²).
3. Say what you can exploit: sorted order.
4. Explain why moving a pointer is safe: if `nums[left] + nums[right]` is too small, then `nums[left]` is too small with every remaining number, since `nums[right]` is the largest.
5. Code it, then trace a small example, then state the complexity.

## Follow-ups

### What if the array is not sorted?

Use a hash map from value to index. For each number, check whether `target - x` was already seen. That is O(n) time and O(n) space. Sorting first costs O(n log n) and loses the original indexes.

### How do you recognize a two-pointer problem?

A sorted array or a string, a question about pairs or a subarray, and a request for O(1) extra space. Also anything that compares both ends, like a palindrome check.

### What are the two variants?

Opposite ends moving inward (pair sum, palindrome, container with most water) and same direction at different speeds (remove duplicates in place, move zeroes, linked-list cycle with a slow and a fast pointer).

### How would you find three numbers that sum to zero?

Sort, then fix one number and run two pointers on the rest. O(n²) time. Skip repeated values to avoid duplicate triples.

### How do you remove duplicates from a sorted array in place?

A slow pointer marks where the next unique value goes and a fast pointer scans. When `nums[fast]` differs from `nums[slow]`, advance slow and copy the value there.

## Listen for

- Brute force first, then the improvement
- Why moving a pointer cannot skip the answer
- `left < right` as the loop condition
- Time O(n), space O(1)

## Pitfalls

- Using two pointers on an unsorted array.
- Using `left <= right`, which pairs an element with itself.
- Coding in silence. The panel is grading the reasoning.
