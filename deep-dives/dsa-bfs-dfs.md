---
title: Coding pattern: BFS and DFS on a grid
type: chain
topic: dsa
tags: dsa, graphs, coding
---

## Question

You are given a grid of `'1'` (land) and `'0'` (water). Count the islands. An island is land connected up, down, left or right.

## Short answer

Treat the grid as a graph: each land cell is a node with edges to its four neighbours. Scan every cell. When you find land that has not been visited, that is a new island: count it, then run a DFS or BFS from it to mark every cell of that island as visited. Each cell is visited once, so it is O(rows × cols) time.

## Solution

```python
from collections import deque

def count_islands(grid):
    rows, cols = len(grid), len(grid[0])
    count = 0

    def bfs(r, c):
        queue = deque([(r, c)])
        grid[r][c] = '0'                      # mark visited
        while queue:
            cr, cc = queue.popleft()
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nr, nc = cr + dr, cc + dc
                if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == '1':
                    grid[nr][nc] = '0'
                    queue.append((nr, nc))

    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == '1':
                count += 1
                bfs(r, c)
    return count
```

## How to say it out loud

1. Say the model first: "this is counting connected components in a graph".
2. Ask whether you may modify the input. If not, use a separate `visited` set.
3. Explain the outer loop (find a new island) and the inner search (sink the whole island).
4. State the complexity: time O(rows × cols), space up to O(rows × cols) for the queue or the recursion.

## Follow-ups

### BFS or DFS here?

Either gives the right count. Recursive DFS is shorter to write, but a large island can overflow the call stack. BFS with a queue, or DFS with an explicit stack, avoids that.

### When must it be BFS?

When you need the shortest path in an unweighted graph, such as the fewest steps through a maze. BFS reaches nodes in order of distance, so the first time you reach the target is the shortest way.

### When is DFS the better fit?

Cycle detection, topological sort, exploring all paths, and backtracking problems. It also uses less memory on wide graphs.

### Why mark a cell as visited when you add it to the queue, not when you remove it?

Otherwise the same cell can be added several times by different neighbours before it is processed, which wastes time and memory.

### What if the edges have weights?

BFS no longer gives the shortest path. Use Dijkstra's algorithm with a min-heap for non-negative weights.

### How do you do a level-order traversal of a tree?

BFS with a queue. At the start of each round, record the queue's size; that many nodes belong to the current level.

### How would you find the largest island instead?

Have the search return the number of cells it visited and keep the maximum.

## Listen for

- "Connected components" or "graph" said early
- A visited marker, set at the right time
- Bounds checks before reading a neighbour
- BFS for shortest path, and why

## Pitfalls

- Forgetting to mark visited, which loops forever.
- Using a list with `pop(0)` as a queue in Python; it is O(n) per pop. Use `deque`.
- Deep recursion on a big grid.
