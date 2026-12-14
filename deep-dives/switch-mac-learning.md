---
title: Trace a switch's MAC table
type: chain
topic: switch-route
tags: networking, switching, mac, exercise
---

## Question

A switch starts with an empty MAC table. Host A is on port 1, B on port 2, C on port 3, D on port 4. These frames arrive in order. After each one, say what the switch learns and whether it floods, forwards or filters.

| # | Arrives on | Source | Destination |
|---|---|---|---|
| 1 | port 1 | A | D |
| 2 | port 4 | D | A |
| 3 | port 2 | B | FF:FF:FF:FF:FF:FF |
| 4 | port 3 | C | B |
| 5 | port 1 | A | C |
| 6 | port 3 | A | B |

## Short answer

Apply the same three steps to every frame: learn the source on the arrival port, look up the destination, then forward to one port if it is known, flood if it is unknown or broadcast, and filter if it is on the arrival port.

| # | Learns | Action | Table afterwards |
|---|---|---|---|
| 1 | A:1 | D unknown: flood to 2, 3, 4 | A:1 |
| 2 | D:4 | A known: forward to 1 | A:1 D:4 |
| 3 | B:2 | Broadcast: flood to 1, 3, 4 | A:1 B:2 D:4 |
| 4 | C:3 | B known: forward to 2 | A:1 B:2 C:3 D:4 |
| 5 | A:1 (refresh) | C known: forward to 3 | A:1 B:2 C:3 D:4 |
| 6 | A:3 (moved) | B known: forward to 2 | A:3 B:2 C:3 D:4 |

## Follow-ups

### What happened in frame 6?

A frame with A's source MAC arrived on port 3, so the switch overwrote A's entry. A MAC can be on one port at a time and the newest frame wins. That is how a moved device keeps working, and how a spoofed MAC steals traffic.

### After frame 6, where does a frame for A go?

To port 3. If the real A is still on port 1, it stops receiving traffic until it sends a frame and the entry flips back.

### Why was frame 1 flooded even though D exists?

The switch only knows what it has seen as a source. D had not sent anything yet.

### What if both A and C are listed on port 3 and A sends to C?

The switch filters the frame. Both hosts are on the same segment, behind a hub or another switch, so C already received it.

### How long does an entry stay?

Until its age timer runs out, about 300 seconds by default, and every frame from that source restarts the timer. After it expires, the next frame to that MAC is flooded again.

### What if the table is full?

New MACs cannot be learned, so frames to them are flooded. An attacker can do this on purpose by sending frames from thousands of fake source MACs, which makes the switch behave like a hub so traffic can be sniffed. Port security limits the number of MACs per port.

### How do VLANs change this?

The key becomes (VLAN, MAC). Learning, lookup and flooding all stay inside the frame's VLAN.

### Where is this table in real hardware?

In CAM, content-addressable memory, which returns the port for a MAC in one step instead of searching.

## Listen for

- Learn from the source, forward by the destination
- The three outcomes: forward, flood, filter
- Never send a frame back out of its arrival port
- Entries age out and can move

## Pitfalls

- Learning the destination address.
- Forgetting that a broadcast still teaches the switch the sender's MAC.
- Saying an unknown destination is dropped. That is a router's behavior.
