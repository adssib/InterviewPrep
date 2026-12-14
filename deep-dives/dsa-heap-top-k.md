---
title: Coding pattern: heap for top K
type: chain
topic: dsa
tags: dsa, heap, coding
---

## Question

Find the k-th largest element in an unsorted array. For `[3, 2, 1, 5, 6, 4]` and k = 2 the answer is 5.

## Short answer

Keep a min-heap of size k. Push each number; when the heap grows past k, pop the smallest. At the end the heap holds the k largest numbers, and its root, the smallest of them, is the k-th largest. That is O(n log k) time and O(k) space, which beats sorting when k is much smaller than n.

## Solution

```python
import heapq

def kth_largest(nums, k):
    heap = []
    for x in nums:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)
    return heap[0]
```

## How to say it out loud

1. Simple answer first: sort descending and take index k - 1. O(n log n).
2. Improvement: you do not need the whole order, only the top k.
3. Explain the counter-intuitive part: a **min**-heap for the **largest** elements, because the element you want to throw away each time is the smallest of the current top k.
4. Complexity: each push or pop is O(log k), done n times.

## Follow-ups

### What is a heap?

A complete binary tree stored in an array, where each parent is smaller than or equal to its children (min-heap). The root is the minimum. Push and pop are O(log n), reading the root is O(1), and building a heap from n items is O(n).

### Why not a max-heap of all n elements and pop k times?

That works and costs O(n + k log n), but it holds all n elements. The size-k min-heap uses O(k) memory and handles a stream where the data never fits in memory.

### Is there a faster way?

Quickselect: partition like quicksort but recurse into one side only. O(n) on average, O(n²) in the worst case, and it modifies the array.

### How do you get a max-heap in Python or Java?

Python's `heapq` is a min-heap, so push negated values. In Java, `new PriorityQueue<>(Collections.reverseOrder())`. In C++, `std::priority_queue` is a max-heap by default.

### How would you find the k most frequent elements?

Count with a hash map, then keep a size-k min-heap ordered by count. O(n log k).

### How would you merge k sorted lists?

Put the head of each list in a min-heap. Pop the smallest, append it to the result, and push the next node from the same list. O(n log k) for n total nodes.

### How do you keep a running median of a stream?

Two heaps: a max-heap for the lower half and a min-heap for the upper half, kept within one element of each other in size. The median is at the roots.

## Listen for

- Min-heap of size k, and why min
- O(n log k) vs O(n log n)
- Quickselect mentioned as the alternative
- Knowing the heap API of the chosen language

## Pitfalls

- Using a max-heap of size k, which keeps the smallest elements instead.
- Saying a heap is sorted. Only the root is guaranteed.
- Off-by-one between "k-th largest" and index k.
