---
title: What does a router's operating system do?
type: chain
topic: switch-route
tags: networking, routing, control-plane, data-plane, embedded
---

## Question

You are joining a team that builds the operating system for routers and switches. Describe how such a device is organized inside: what runs in software, what runs in hardware, and how a route learned from a neighbour ends up forwarding packets.

## Short answer

The device is split into planes. The control plane is software on the CPU: it runs the routing protocols, Spanning Tree and ARP, and works out where traffic should go. The data plane, usually an ASIC, moves the packets at very high speed using tables the control plane gave it. The management plane is how people and tools configure and monitor the box. A route learned by a protocol goes into the RIB, the best route per prefix is installed in the FIB, and the FIB is programmed into the hardware. Packets the hardware cannot handle are sent up, or "punted", to the CPU.

## The three planes

| Plane | What it does | Where it runs | Examples |
|---|---|---|---|
| Control | Decides where traffic should go, builds the tables | CPU, software | OSPF, IS-IS, BGP, Spanning Tree, ARP |
| Data (forwarding) | Looks up and forwards each packet | ASIC or other hardware | MAC lookup, longest prefix match, header rewrite |
| Management | Configuration and monitoring | CPU, software | CLI, SSH, SNMP, NETCONF, telemetry |

## From a learned route to a forwarded packet

1. A routing protocol hears about a prefix from a neighbour.
2. The route goes into the **RIB**, next to routes from other sources.
3. For each prefix the best route is chosen: lowest administrative distance, then lowest metric.
4. The winner is installed in the **FIB**.
5. The next hop's MAC and outgoing interface are resolved and stored in an **adjacency table**.
6. The FIB and adjacencies are programmed into the forwarding hardware.
7. A packet arrives and is matched, rewritten and sent entirely in hardware, without touching the CPU.

## Follow-ups

### What is the fast path and the slow path?

The fast path is the hardware forwarding a packet on its own. The slow path is a packet being punted to the CPU: packets addressed to the router itself (routing protocol messages, SSH), packets that need an ARP lookup, packets with a TTL that expires, or packets with options the hardware does not support.

### Why does punting matter?

The CPU is orders of magnitude slower than the ASIC. A flood of punted packets can starve the control plane, so routing sessions drop and the network breaks. Devices rate-limit what reaches the CPU (control plane policing).

### RIB vs FIB?

The RIB holds every route from every source and is used to make decisions. The FIB holds only the chosen routes in a form built for fast lookup and is used to forward.

### CAM vs TCAM?

CAM does exact matches and holds MAC tables. TCAM stores 0, 1 or "don't care" for each bit, so it can hold prefixes and access-list rules and return the longest match in one clock cycle. TCAM is expensive and power-hungry, so its size limits how many routes a device can hold.

### How is the lookup done in software?

With a trie, a tree walked a few bits of the address at a time, or with hash tables per prefix length. Fast software data planes also avoid the general kernel network stack: DPDK polls the network card from user space, and XDP runs a small program at the driver level before the kernel's stack sees the packet.

### Why separate the planes at all?

So that a busy or crashed control plane does not stop packets that already have a route, and so each part can be built for its job: flexible software for decisions, fixed fast hardware for forwarding. It also allows restarting or upgrading the control plane while traffic keeps flowing.

### What does the OS itself have to provide?

Process isolation so that one protocol crashing does not take down the rest, IPC between the protocol processes and the table manager, drivers for the ASIC and the interfaces, timers and scheduling with predictable latency, and a way to keep the hardware tables in sync with the software ones. Most modern network operating systems are built on Linux.

### What concurrency problems show up?

Many processes and threads update shared tables while the forwarding path reads them. Readers must never see a half-updated entry, so updates use locks, or lock-free schemes such as read-copy-update where a new version is built and swapped in atomically.

### Where do the protocols in the job description fit?

OSPF and IS-IS are link-state protocols used inside one network. BGP runs between organizations and chooses routes by policy. MPLS forwards on a short label that is swapped at each hop. Segment Routing puts the list of hops in the packet at the source. EVPN uses BGP to distribute MAC addresses so Layer 2 networks can stretch across a routed network. All of them live in the control plane and end up as entries in the forwarding tables.

## Listen for

- Control, data and management planes
- RIB to FIB to hardware
- Fast path vs slow path, and why punts are dangerous
- CAM for exact match, TCAM for prefixes
- Isolation and consistency between software and hardware tables

## Pitfalls

- Saying the CPU forwards every packet.
- Treating the routing table and the forwarding table as the same thing.
- Describing protocols without saying where their results end up.
