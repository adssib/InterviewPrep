---
title: Work a routing table by hand
type: chain
topic: switch-route
tags: networking, routing, subnets, exercise
---

## Question

A router has this routing table. Where does it send packets for each of these destinations, and why?

| Prefix | Next hop | Interface |
|---|---|---|
| 172.16.0.0/16 | 10.0.0.1 | eth0 |
| 172.16.32.0/20 | 10.0.0.2 | eth1 |
| 172.16.40.0/24 | 10.0.0.3 | eth2 |
| 172.16.40.64/26 | connected | eth3 |
| 0.0.0.0/0 | 10.0.0.254 | eth4 |

a) 172.16.40.100   b) 172.16.40.200   c) 172.16.47.1   d) 172.16.48.1   e) 172.17.0.1

## Short answer

The router uses longest prefix match: of all the routes that contain the destination, the one with the longest mask wins. The order of the rows does not matter.

- **a) eth3.** The /26 covers 64 to 127 in the last octet, and 100 is inside.
- **b) eth2.** 200 is outside the /26, but the /24 matches.
- **c) eth1.** Third octet 47 is not 40, so no /24. The /20 covers 32 to 47 in the third octet.
- **d) eth0.** 48 is outside the /20. Only the /16 and the default match.
- **e) eth4.** 172.17 does not match 172.16.0.0/16. Only the default is left.

## How to match by hand

1. The number after the slash is how many leading bits must be equal.
2. /8, /16 and /24 fall on the dots: compare the first 1, 2 or 3 numbers.
3. For other masks, find the block size in the octet where the mask ends. It is 256 divided by 2 to the power of the bits used in that octet.

| Mask | Bits in the last used octet | Block size |
|---|---|---|
| /25 | 1 | 128 |
| /26 | 2 | 64 |
| /27 | 3 | 32 |
| /28 | 4 | 16 |
| /30 | 6 | 4 |
| /20 | 4 (in the third octet) | 16 |
| /22 | 6 (in the third octet) | 4 |

4. The address matches if it falls in the same block as the route's prefix.
5. Among the matches, take the longest mask.

## Follow-ups

### What if nothing matches and there is no default route?

The router drops the packet and sends ICMP Destination Unreachable to the source.

### Two routes have the same prefix and length, from different sources. Which wins?

The one with the lower administrative distance, which is how much the source is trusted. On Cisco: connected 0, static 1, OSPF 110, RIP 120.

### And if they are from the same protocol?

The lower metric wins: cost in OSPF, hop count in RIP. If the metrics are equal, both can be installed and traffic is shared across them (equal-cost multipath).

### A static /16 and a RIP /24 both cover the destination. Which is used?

The /24. They are different prefixes, so both are in the table, and longest prefix match is always applied first. Administrative distance only decides between routes for the same prefix.

### How does a host decide whether to use the router at all?

It ANDs the destination with its own subnet mask. If the result equals its own network, the destination is local and it sends an ARP request for the destination itself. Otherwise it sends the frame to its default gateway's MAC. For example 192.168.1.70/26 reaches 192.168.1.100 directly, but 192.168.1.130 through the gateway.

### How do routes get into the table?

Connected networks are added automatically. Static routes are configured by hand. Dynamic routes come from routing protocols: OSPF and IS-IS (link state, Dijkstra) inside an organization, BGP (path vector) between organizations.

### What is the difference between the RIB and the FIB?

The RIB holds every route from every source. The FIB holds only the best route per prefix, in a form built for fast lookup, and is what the forwarding hardware uses.

### How is longest prefix match done fast?

In hardware with TCAM, which compares the address against every entry at once and returns the longest match. In software with a trie, a tree walked a few bits of the address at a time.

## Listen for

- Longest mask wins, not first row
- Block sizes for masks that do not fall on a dot
- Order of decisions: longest prefix, administrative distance, metric
- Default route as the match of last resort

## Pitfalls

- Picking the first matching row.
- Treating 172.16.47.1 as part of 172.16.40.0/24 because the numbers look close.
- Using administrative distance before prefix length.
