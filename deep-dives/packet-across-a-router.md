---
title: Follow one packet through a switch and a router
type: chain
topic: switch-route
tags: networking, arp, routing, switching
---

## Question

Host A (10.0.1.10/24, MAC AA) sends a packet to host B (10.0.2.20/24, MAC BB). A is connected to switch S1, B to switch S2, and router R joins the two networks. R's interface on A's side is 10.0.1.1 with MAC R1; on B's side it is 10.0.2.1 with MAC R2. Every table is empty. Walk through everything that happens.

## Short answer

A sees that B is on another network, so it sends the frame to its default gateway's MAC, not to B's. It first uses ARP to get that MAC. Switch S1 forwards the frame by MAC without changing it. The router accepts it, lowers the TTL, finds the outgoing interface by longest prefix match, uses ARP to get B's MAC, and builds a new frame. Switch S2 forwards that frame to B. The IP addresses are the same from end to end; the MAC addresses are different on each side of the router.

## Steps

1. **A decides.** It ANDs 10.0.2.20 with its mask and gets 10.0.2.0, which is not its own network 10.0.1.0. So B is remote and the frame must go to the gateway, 10.0.1.1.
2. **A needs the gateway's MAC.** It broadcasts an ARP request: "who has 10.0.1.1?". S1 learns AA and floods the broadcast. R replies with R1 in a unicast frame. S1 learns R1. A caches the answer.
3. **A sends the frame.** MAC AA → R1. IP 10.0.1.10 → 10.0.2.20, TTL 64.
4. **S1 switches it.** It looks up R1 and forwards out of the router's port. Nothing in the frame changes.
5. **R receives it.** The destination MAC is its own, so it accepts and removes the Ethernet header. TTL becomes 63 and the checksum is recomputed.
6. **R looks up the route.** 10.0.2.20 matches the connected network 10.0.2.0/24 on the other interface. "Connected" means the next hop is B itself.
7. **R needs B's MAC.** It broadcasts an ARP request on the 10.0.2.0 side. S2 floods it, B replies with BB.
8. **R sends a new frame.** MAC R2 → BB. IP still 10.0.1.10 → 10.0.2.20.
9. **S2 switches it** to B's port. B sees its own MAC and IP and passes the data up.

| On the link | Src MAC | Dst MAC | Src IP | Dst IP | TTL |
|---|---|---|---|---|---|
| A → S1 → R | AA | R1 | 10.0.1.10 | 10.0.2.20 | 64 |
| R → S2 → B | R2 | BB | 10.0.1.10 | 10.0.2.20 | 63 |

## Follow-ups

### Why is the destination MAC the router's and not B's?

MAC addresses only work within one network. A cannot reach B at Layer 2, and its ARP request for B would never cross the router, because routers do not forward broadcasts.

### What would A do if B were on the same subnet?

Send an ARP request for B directly and address the frame to B's MAC. The router would not be involved.

### What does the reply from B look like?

The mirror image. B sends to its own gateway, 10.0.2.1: MAC BB → R2. R forwards it as R1 → AA. The ARP entries are already cached, so no new requests are needed.

### With two routers in the path, what are the addresses on the middle link?

The source MAC is the first router's outgoing interface and the destination MAC is the second router's incoming interface. The IP addresses are still A and B. The TTL has dropped by one.

### What did the switches change?

Nothing. They only updated their own MAC tables. They do not appear in the frame at all.

### What breaks if A has the wrong subnet mask?

It makes the wrong "local or remote" decision. With a mask that is too wide it sends ARP requests for hosts that are really remote and gets no answer. With one that is too narrow it sends local traffic to the gateway.

### Where does NAT fit?

NAT is the one case where a router does change IP addresses: it replaces the private source address with its public one and remembers the mapping to reverse it on the reply.

### What if the router has no ARP entry yet?

The first packet is held, or on some platforms dropped, while the ARP request is resolved. This is why the first ping to a new host is sometimes lost.

## Listen for

- The host makes the local-or-remote decision with its mask
- ARP for the gateway, not for the remote host
- MACs change per link, IPs do not
- TTL drops at the router, not at the switches

## Pitfalls

- Putting B's MAC in the first frame.
- Saying the switch decrements the TTL or changes addresses.
- Forgetting the second ARP, the one the router does for B.
