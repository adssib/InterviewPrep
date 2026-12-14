---
title: Switch vs router, in depth
type: compare
topic: switch-route
tags: networking, switching, routing, l2, l3
---

## Question

What is the difference between a switch and a router? Go deeper than "Layer 2 vs Layer 3": what does each one do to a frame or packet, and what table does it use?

## Short answer

A switch forwards frames inside one network. It looks at the destination MAC address, does an exact match in a MAC table that it learns by itself from the source addresses it sees, and floods when it does not know. It does not change the frame. A router forwards packets between networks. It looks at the destination IP address, does a longest prefix match in a routing table built from connected networks, static routes and routing protocols, and drops when it has no route. At every hop it rewrites the Layer 2 header, decrements the TTL and recomputes the IP checksum.

## Comparison

| | Switch (Layer 2) | Router (Layer 3) |
|---|---|---|
| Job | Connect devices inside one network | Connect different networks |
| Looks at | Destination MAC | Destination IP |
| Unit | Frame | Packet |
| Table | MAC table (CAM): MAC → port | Routing table: prefix → next hop, interface |
| Table is filled | By itself, from source MACs | Connected, static, routing protocols |
| Match | Exact, 48 bits | Longest prefix |
| Unknown destination | Flood out of every other port | Drop, send ICMP unreachable (unless a default route exists) |
| Broadcast | Floods it | Does not forward it |
| Changes the frame? | No | New source and destination MAC, TTL minus 1, new checksum |
| Loop protection | Spanning Tree (Ethernet has no TTL) | TTL |
| Own address needed? | No, only for management | Yes, an IP and a MAC per interface |

## The switch algorithm

For every frame that arrives on port P:

1. **Learn.** Store "source MAC is on port P" and restart its age timer. Overwrite if it was on another port.
2. **Broadcast or multicast destination?** Flood to every port in the VLAN except P.
3. **Look up the destination MAC** (exact match, within the VLAN).
4. **Found on another port Q:** forward out of Q only.
5. **Found on port P itself:** filter (drop).
6. **Not found:** flood (an "unknown unicast").

Learning uses the **source**. Forwarding uses the **destination**.

## The router algorithm

For every packet that arrives:

1. **Is the frame for me?** The destination MAC must be this interface's. Otherwise ignore it. Remove the Ethernet header.
2. **Check the IP header** checksum.
3. **TTL.** If 1 or less, drop and send ICMP Time Exceeded. Otherwise subtract 1 and recompute the checksum.
4. **Longest prefix match** on the destination IP. No match and no default: drop and send ICMP Destination Unreachable.
5. **Resolve the next hop's MAC** from the ARP table, sending an ARP request if needed.
6. **Build a new frame.** Source MAC is this router's outgoing interface; destination MAC is the next hop. The IP addresses do not change.
7. **Send.**

## Follow-ups

### Why does a switch flood but a router drop?

A switch covers one small network, so flooding reaches the destination cheaply and the reply fixes the table. A router sits between networks. Flooding unknown packets to every network would not scale and would create loops, so it only forwards with a definite route.

### Why can a router not learn its table the way a switch does?

MAC learning works because the source is always reachable on the arrival port within one network. IP networks are many hops away and there can be several paths. A router must know about prefixes it has never seen traffic from and pick the best path, which needs routing protocols.

### What is a broadcast domain and a collision domain?

A broadcast domain is everything a broadcast frame reaches: one VLAN. Routers separate broadcast domains. A collision domain is where two frames can collide; each switch port is its own, which is why switches replaced hubs.

### What is a VLAN?

A way to split one switch into several separate Layer 2 networks. The lookup key becomes (VLAN, MAC), and a frame never crosses VLANs without a router. A trunk link carries many VLANs by adding an 802.1Q tag with the VLAN number to each frame.

### Why Spanning Tree?

If switches form a loop, a flooded frame circles and multiplies forever, because Ethernet has no TTL. This is a broadcast storm. Spanning Tree blocks ports until the topology is a tree.

### What is a Layer 3 switch?

A switch that also routes between its own VLANs in hardware. Each VLAN gets a virtual routed interface (an SVI) whose IP is the hosts' gateway.

### How are the lookups done in hardware?

MAC tables use CAM, which does an exact match in one step. Routing uses TCAM, where each bit can be 0, 1 or "don't care", so one entry can represent a prefix and the longest match comes back in one clock cycle. In software the usual structure is a trie.

## Listen for

- Source for learning, destination for forwarding
- Exact match vs longest prefix match
- Flood vs drop
- The router rewrites MACs, TTL and checksum; IPs stay
- Broadcast domain boundaries

## Pitfalls

- Saying a switch "uses IP addresses". A Layer 2 switch never looks at them.
- Saying the router changes the IP addresses. Only NAT does.
- Forgetting that the host, not the switch, decides whether to send to the gateway.
