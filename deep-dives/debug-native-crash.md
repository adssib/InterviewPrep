---
title: How do you debug a crash or a leak in C/C++?
type: scenario
topic: debugging
tags: debugging, c, cpp, gdb, memory
---

## Question

A C++ service segfaults in production about once a day. You cannot reproduce it on your machine. How do you find the cause?

## Short answer

Start from evidence, not guesses. Get the core dump and open it in GDB with the matching binary and debug symbols to see the backtrace and the variables at the crash. That shows where it died, which is often not where the bug is, because memory corrupted earlier fails later. So next, build with AddressSanitizer and run the tests and a load test to catch the first bad access. If it only happens under concurrency, use ThreadSanitizer. Fix it, add a test that fails without the fix, and confirm in production that the crash rate went to zero.

## Steps

1. **Collect what exists.** Logs around the crash time, the exit signal, recent deploys and config changes. Is it one host or all? Does it follow load or a specific request?
2. **Get a core dump.** Enable with `ulimit -c unlimited` or the system's core handler. Keep the exact binary and its symbols for that build.
3. **Read it in GDB.** `gdb ./app core`, then `bt` for the backtrace, `frame N` to pick a frame, `info locals` and `print var` to inspect. `thread apply all bt` shows every thread.
4. **Classify the crash.** Null pointer, freed memory, array out of bounds, stack overflow, or an assert or uncaught exception.
5. **Find the first bad access.** Build with `-fsanitize=address -g` and run the tests and a replay of production traffic. ASan stops at the first invalid read or write and prints where the memory was allocated and freed.
6. **Suspect a race?** Build with `-fsanitize=thread`. It reports both conflicting accesses with stack traces.
7. **Fix, test, verify.** Write a test that reproduces it, fix, and watch the crash rate after the deploy.

## Follow-ups

### The backtrace points into `malloc` or `free`. What does that tell you?

The heap is corrupted. Some earlier code wrote past a buffer or freed something twice, and the allocator tripped over the damage later. The crash line is innocent. Use AddressSanitizer or Valgrind to find the first bad write.

### There is no core dump. What now?

Enable them for next time. Meanwhile, install a signal handler that logs a backtrace, add logging around the suspect area, and try to reproduce with a sanitizer build under a load test or replayed traffic.

### The bug disappears when you attach a debugger or add a log line. Why?

It depends on timing, so it is probably a data race, or on memory layout, so it is undefined behavior such as an uninitialized variable. Use ThreadSanitizer for the first and AddressSanitizer or Valgrind for the second.

### It only crashes in the optimized build. Why?

Usually undefined behavior. At `-O2` the compiler assumes it never happens and reorders or removes code on that basis. Build with `-O2 -g` plus UBSan and ASan to catch it.

### Valgrind or AddressSanitizer?

ASan needs a recompile, costs about 2x in speed, and also catches stack and global overflows. Valgrind needs no recompile but is 10 to 50 times slower. Use ASan in CI; use Valgrind when you cannot rebuild.

### Instead of crashing, memory grows for days. How do you find the leak?

First confirm it is a leak: plot RSS over time and see whether it levels off. Then take heap profiles at two points and compare which allocation sites grew, using heaptrack, Valgrind massif or jemalloc profiling. LeakSanitizer reports unfreed blocks at exit. Common causes: a map or cache that only grows, a missing `delete` on an error path, a `shared_ptr` cycle.

### How do you find who is overwriting a variable?

A GDB watchpoint: `watch var` stops the program whenever that memory changes and shows the code that did it.

### How would you stop this class of bug from coming back?

Run the test suite under ASan, UBSan and TSan in CI. Use RAII, smart pointers and containers instead of raw `new` and raw arrays. Turn on compiler warnings and a static analyzer. Keep core dumps and symbols for every release.

## Listen for

- Core dump plus GDB backtrace first
- "Where it crashed" is not "where the bug is"
- The right sanitizer for the right class of bug
- Reproduce, fix, add a test, verify
- Prevention in CI

## Pitfalls

- Guessing and adding random null checks until the crash stops.
- Debugging a core with a different binary than the one that crashed. The addresses will not match.
- Running Valgrind in production. It is far too slow.
