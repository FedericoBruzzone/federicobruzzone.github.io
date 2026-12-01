---
title: "Pipelined, Superscalar, Out-of-Order: What They Mean for One `fmla`"
desc: "A very simple, picture-first post for beginners: what pipelined, superscalar and out-of-order mean in practice, and why a GEMM micro-kernel on the Apple M4 needs 16 accumulators."
date: 2026-12-01
readTime: "~6 min"
classes: [bordered-tables]
---

Hi Folks 👋.

After a discussion with a fellow folk about GEMM micro-kernels, I decided to write this very simple post. Nothing new for hardware people, but it might help beginners see what a few words we throw around all the time mean in practice. The question that started it was:

> *The M4 has 4 SIMD pipes and an `fmla` takes 4 cycles. Why does the micro-kernel need 16 accumulators? And what do "pipelined", "superscalar" and "out-of-order" mean in practice?*

Here is the answer, with one core (the Apple M4 P-core) and one instruction, `fmla`: a fused multiply-add on a 128-bit NEON register, `acc += a * b` on 4 floats at once.

A core gets more work done per cycle in three ways:

- it **overlaps the steps** of consecutive instructions (*pipelined*);
- it **runs several instructions side by side** (*superscalar*);
- it **does not wait in program order** for an instruction that is not ready (*out-of-order*).

## Pipelined: a production line inside one unit

An `fmla` is not one step. The hardware multiplies, aligns, adds, and rounds, and each step takes about a cycle. Without a pipeline, the unit finishes one operation before it starts the next. With a pipeline, each step is its own piece of circuit, so a new operation enters as soon as the previous one moves on.

<figure class="figure">
<img src="images/cpu-pipelining.svg" alt="Four operations through a four-stage unit, one at a time and pipelined" />
<figcaption>Same four operations, same four steps (a simplified model). Pipelined, each still takes 4 cycles, but one finishes every cycle.</figcaption>
</figure>

Two numbers come out of this, and they are different things:

| | What it means | M4 P-core, `fmla` |
|---|---|---|
| **Latency** | cycles before the result can be used | 4 |
| **Throughput** | new operations started per cycle, per unit | 1 |

Think of a washing machine and a dryer: while the first load dries, the second one is already washing.

## Superscalar: more checkouts

A *superscalar* core has several identical units and can start several instructions in the same cycle, one per unit. One checkout serves one customer at a time, four checkouts serve four.

<figure class="figure">
<img src="images/cpu-superscalar.svg" alt="One execution unit starts one operation per cycle; four units start four" />
<figcaption>The M4 P-core has 4 units that can run <code>fmla</code>, so up to 4 start every cycle.</figcaption>
</figure>

Each of those 4 units is also pipelined. So at full speed there are 4 units × 4 steps = **16 `fmla` in flight** at any moment.

## Out-of-order: skip the one that is waiting

Here is the catch. An `fmla` writes an accumulator register. If the next `fmla` adds into the **same** accumulator, it needs the result of the previous one, and that result is 4 cycles away. An *in-order* core would stop there, and everything behind it would stop too.

An *out-of-order* core keeps a window of upcoming instructions and starts whichever ones have their inputs ready, not necessarily the next one in the program.

<figure class="figure">
<img src="images/cpu-out-of-order.svg" alt="A dependent instruction stalls an in-order core; an out-of-order core issues the independent ones meanwhile" />
<figcaption>Out-of-order hides the wait, but only with independent work to fill it: true dependences still wait.</figcaption>
</figure>

## Putting it together: why 16 accumulators

So the units stay busy only if there are enough **independent** `fmla`, i.e., enough different accumulators, to fill every slot:

$$\text{accumulators} = \text{units} \times \text{latency} = 4 \times 4 = 16$$

This is [Little's law](https://en.wikipedia.org/wiki/Little%27s_law): work in flight = throughput × latency. With 8 accumulators, after 2 cycles every ready `fmla` has already started, and the units sit idle for the other 2.

<figure class="figure">
<img src="images/cpu-sixteen-in-flight.svg" alt="Four units with four stages hold sixteen independent fmla; with eight accumulators half of the slots are empty" />
<figcaption>A snapshot of the 4 <code>fmla</code> units. Each slot holds an operation on its own accumulator.</figcaption>
</figure>

In code, the difference is just which register each `fmla` writes:

```{.aarch64 data-language="ASM"}
// one accumulator: each fmla waits for the previous one
fmla   v0.4s, v8.4s,  v9.4s
fmla   v0.4s, v10.4s, v11.4s         // needs v0 from the line above

// independent accumulators: all of them can be in flight together
fmla   v0.4s, v8.4s,  v9.4s
fmla   v1.4s, v10.4s, v11.4s
fmla   v2.4s, v12.4s, v13.4s
fmla   v3.4s, v14.4s, v15.4s
```

## What's next

This is the textbook picture. How close real kernels get to it, on the M4 and on other Arm cores, is what I'm measuring right now: more on that soon.

If you want to dig into the numbers in the meantime, the vendors publish them. For the M4, the [Apple Silicon CPU Optimization Guide](https://developer.apple.com/download/apple-silicon-cpu-optimization-guide/). For Arm cores, the *Software Optimization Guide* (SWOG) of each core, e.g., [Cortex-X925](https://developer.arm.com/documentation/109842/latest/), [Cortex-A720](https://developer.arm.com/documentation/109720/latest/), [Neoverse V2](https://developer.arm.com/documentation/109898/latest/), and [Neoverse V3](https://developer.arm.com/documentation/110079/latest/). Look for the latency and the throughput of each instruction, and for the execution units it can run on: units × latency tells you how many independent accumulators you need.

Keep the questions coming: you can find my contacts on the [home page](../index.html).

-Fede
