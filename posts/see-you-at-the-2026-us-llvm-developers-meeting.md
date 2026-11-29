---
title: "See You at the 2026 US LLVM Developers' Meeting"
desc: "My first LLVM Dev Meeting (October 26-28, Santa Clara). I will present a poster on the per-pass empirical study of the LLVM optimization pipeline, look forward to participating in the MLIR round table, and will attend part of the MLIR Meetup. Come say hi!"
date: 2026-10-24
readTime: "~2 min"
icons: [MLIR, LLVM]
---

Next week I will be at the [2026 US LLVM Developers' Meeting](https://llvm.org/devmtg/2026-10/)
(October 26–28, Santa Clara, CA). It is my first time there, and I am really looking forward to finally
meeting in person many of the people I have been talking to on Discourse, Discord, and in code reviews.

**The poster.**
I will present a poster on
[*A Multi-Dimensional, Per-Pass Empirical Study of the LLVM Optimization Pipeline*](a-multi-dimensional-per-pass-empirical-study-of-the-llvm-optimization-pipeline.html)
([arXiv](https://arxiv.org/abs/2606.31238)).
In short, we ran every cumulative prefix of the `-O3`{.none} pipeline on 30 PolyBench/C
kernels and looked at runtime, binary size, hardware counters, and energy, pass by pass.
The pipeline turns out to be non-monotone and back-loaded, and most of the speedup comes from a small core of passes.
If you work on the pass pipeline, on performance tracking, or you simply disagree with the methodology,
please come by. I would love to hear your feedback.

**MLIR round table.**
I am also looking forward to participating in the MLIR round table. Most of my day-to-day work is on MLIR
(see for example [this deep dive into a `linalg.matmul`{.none}](inside-a-linalg-matmul-a-deep-dive-into-IREEs-compilation-pipeline.html)
and [this post on lowering MLIR to AArch64 with SME](the-llvm-essence-of-lowering-mlir-to-aarch64-with-sme-support.html)),
so I am happy to chat about linalg, vectorization, and code generation for CPUs.

**MLIR Meetup.**
On Thursday, October 29, right after the conference, I will also attend the first half of the morning of the
[MLIR Meetup 2026](https://discourse.llvm.org/t/cfp-mlir-meetup-2026/91967)
at the Intel Customer Experience Center in Santa Clara.

**Thanks.**
This trip would not have happened without a few people.
A big thank you to **Andrzej** ([GitHub](https://github.com/banach-space), [LinkedIn](https://www.linkedin.com/in/andrzejw/))
for the mentorship, and to both **Ege** ([GitHub](https://github.com/egebeysel), [LinkedIn](https://www.linkedin.com/in/ege-beysel-a61133201/))
and Andrzej for the support.
Thanks also to the [LLVM Foundation](https://foundation.llvm.org/) for fully funding my participation,
and in particular to **Tanya** and everyone working with her for all the effort behind the scenes to make it possible.

**Get in touch.**
If you are around and want to talk, just stop me in the hallway, or reach out beforehand on
[LLVM Discourse](https://discourse.llvm.org/u/federicobruzzone/summary),
by [email](mailto:federico.bruzzone.i@gmail.com),
on [X](https://x.com/fedebruzzone7),
[LinkedIn](https://www.linkedin.com/in/federico-bruzzone/), or
[Telegram](https://t.me/federicobruzzone).

See you in Santa Clara!
