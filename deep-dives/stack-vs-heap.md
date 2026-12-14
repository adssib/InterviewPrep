---
title: Stack vs heap, and what goes wrong on each
type: compare
topic: c-cpp
tags: c, cpp, memory, os
---

## Question

Explain the difference between the stack and the heap. How is each used, and what kinds of bugs come from each?

## Short answer

The stack holds function call frames: local variables, arguments and return addresses. Allocation is just moving the stack pointer, so it is very fast, and memory is freed automatically when the function returns. It is small and each thread has its own. The heap is for memory whose size or lifetime is not known at compile time. You ask for it with `malloc` or `new`, it lives until you free it, and it is shared by all threads. Stack bugs are overflow and pointers to dead locals. Heap bugs are leaks, use after free, double free and buffer overruns.

## Comparison

| | Stack | Heap |
|---|---|---|
| Holds | Locals, arguments, return addresses | Objects from `malloc` / `new` |
| Allocated by | The compiler, by moving the stack pointer | The allocator, which searches its free lists |
| Freed | Automatically on function return | By you (`free` / `delete`), or by a smart pointer |
| Speed | Very fast | Slower, and may need a system call |
| Size | Small and fixed, often 1 to 8 MB per thread | Large, limited by memory |
| Per thread? | One stack per thread | One heap shared by all threads |
| Lifetime | The enclosing function call | Until freed |
| Fragmentation | None | Yes |

## What goes wrong

**Stack**

- **Stack overflow.** Recursion that is too deep, or a huge local array. The program crashes with a segfault.
- **Returning a pointer to a local.** The frame is gone after the return, so the pointer is dangling.
- **Buffer overflow.** Writing past a local array overwrites other locals or the saved return address. This is the classic security exploit.

**Heap**

- **Memory leak.** Allocated and never freed. Memory use grows until the process is killed.
- **Use after free.** Reading or writing through a pointer after `free`. The memory may already belong to another object.
- **Double free.** Freeing the same block twice corrupts the allocator's data.
- **Heap buffer overflow.** Writing past a block damages the next block or the allocator's headers. The crash often comes much later, somewhere else.
- **Fragmentation.** Enough free memory in total, but no single free block large enough.

## Follow-ups

### How can you tell whether a variable is on the stack or the heap?

From how it was created. A plain local is on the stack. Anything from `malloc`, `new` or a container's storage is on the heap. Globals and `static` variables are in neither: they live in the data segment for the whole program. A local pointer is itself on the stack even when it points to the heap.

### Where does `std::vector<int> v(1000);` live?

Both. The small vector object (pointer, size, capacity) is on the stack. The 1000 ints are on the heap. When `v` goes out of scope its destructor frees the heap block, which is RAII.

### Why not put everything on the heap?

It is slower, it must be freed correctly, and it fragments. Stack data is also next to each other, so it is friendly to the CPU cache.

### Why not put everything on the stack?

The size must be known and small, and the data dies when the function returns. Anything that must outlive the function, or is large, or has a size known only at run time, belongs on the heap.

### How do you avoid heap bugs in C++?

RAII. Use `std::unique_ptr` and `std::shared_ptr` instead of raw `new` and `delete`, and containers like `std::vector` and `std::string` instead of raw arrays. Then run tests under AddressSanitizer.

### How does this differ in embedded code?

Many embedded projects avoid the heap after startup. RAM is small, fragmentation can cause a failure after weeks of uptime, and `malloc` has no guaranteed time bound. They use static allocation or fixed-size memory pools instead. Each RTOS task has its own small stack, so stack overflow is a real risk that is checked for.

### What happens in memory when a function is called?

A frame is pushed: the return address, the saved registers and space for the locals. On return the stack pointer moves back and the frame is gone. The bytes are not cleared, which is why a dangling pointer can appear to work for a while.

## Listen for

- Automatic vs manual lifetime
- One stack per thread, one shared heap
- Names for each failure: overflow, leak, use after free, double free, dangling pointer
- RAII and smart pointers as the fix
- Tools: AddressSanitizer, Valgrind

## Pitfalls

- Saying a pointer variable "is on the heap". The pointer is where it was declared; what it points to may be on the heap.
- Forgetting globals and statics, which are in neither.
- Saying a leak crashes the program right away. It grows slowly, which is why it is found late.
