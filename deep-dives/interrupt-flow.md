---
title: What happens when an interrupt fires?
type: chain
topic: embedded
tags: embedded, interrupts, rtos, c
---

## Question

A button is wired to a GPIO pin on a microcontroller. The user presses it. Walk me through what happens, from the pin changing to your code reacting.

## Short answer

The pin's edge sets a pending flag in the interrupt controller. If that interrupt is enabled and its priority is high enough, the CPU finishes the current instruction, saves its context on the stack, looks up the handler's address in the vector table and jumps to the ISR. The ISR does the minimum: clears the flag, records the event, and returns. The CPU restores the context and the interrupted code carries on without knowing it was paused. The real work happens later in the main loop or an RTOS task.

## Steps

1. **Hardware event.** The pin goes from high to low. The GPIO peripheral is configured to detect a falling edge and sets a pending bit.
2. **Interrupt controller.** It checks that the interrupt is enabled and compares its priority with what is running now. A lower-priority interrupt waits as pending.
3. **Context save.** The CPU finishes the current instruction and pushes the program counter, status register and some registers onto the stack. On ARM Cortex-M the hardware does this automatically.
4. **Vector lookup.** The interrupt number indexes the vector table, an array of handler addresses near the start of flash. The CPU jumps to that address.
5. **ISR runs.** Clear the interrupt flag, read any data, set a flag or push to a queue.
6. **Return.** The saved context is popped and the interrupted code resumes at the next instruction.
7. **Deferred work.** The main loop sees the flag, or an RTOS task wakes on the queue, and does the slow part.

## Follow-ups

### Why keep the ISR short?

While it runs, interrupts of the same or lower priority are blocked. A long ISR adds latency to everything else, and events can be lost: a UART byte that is not read before the next one arrives is overwritten.

### What must you never do inside an ISR?

Block or wait. No sleeping, no taking a mutex, no `malloc`, no `printf`, no long loops. Those can deadlock, take unbounded time, or are not reentrant. Under an RTOS, use the "FromISR" versions of the API, which never block.

### The ISR sets a flag that the main loop checks. What can go wrong?

Two things. Without `volatile`, the compiler may read the flag once, keep it in a register, and turn `while (!flag) {}` into an infinite loop. And if the shared data is wider than the CPU can read in one instruction, such as a 32-bit counter on an 8-bit MCU, the main loop can read it half updated.

### How do you fix the half-updated read?

A short critical section: disable interrupts, copy the value, re-enable interrupts. `volatile` does not help here, because it forces a real memory access but does not make it atomic.

### The ISR fires again and again, forever. Why?

The interrupt flag was not cleared in the handler, so it is still pending when the ISR returns. Or the source is level-triggered and the line is still active.

### One button press gives five interrupts. Why?

Contact bounce: a mechanical switch makes and breaks contact for a few milliseconds. Debounce it by ignoring further edges for 10 to 20 ms, either with a timer or with an RC filter in hardware.

### What is interrupt latency, and what makes it worse?

The time from the hardware event to the first instruction of the ISR. It grows with long critical sections where interrupts are disabled, with higher-priority ISRs that are running, and with the context save itself.

### Interrupts or polling?

Interrupts for rare or urgent events, and when the CPU should sleep in between. Polling when events arrive constantly, because the per-interrupt overhead then costs more than checking in a loop.

## Listen for

- Finish instruction, save context, vector table, ISR, restore
- ISR does the minimum and defers the rest
- `volatile` for shared variables, critical section for atomicity
- Clear the flag
- Priorities and nesting

## Pitfalls

- Saying `volatile` makes access thread-safe. It only stops the compiler from caching the value.
- Doing the real work in the ISR.
- Forgetting debounce on a mechanical button.
