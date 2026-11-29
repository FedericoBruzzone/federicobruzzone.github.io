---
title: "scribe — A Minimalist LaTeX Document Class and Beamer Theme"
desc: "A drop-in replacement for the standard `article` class with callout boxes, theorem-like environments, named inline comments, compact numeric citations, optional line numbers, and a matching Beamer theme — all with Libertine and Inconsolata typography."
date: 2026-06-01
readTime: "~3 min"
---

**Edit:** Take a look at the discussion in the [LaTeX subreddit](https://www.reddit.com/r/LaTeX/comments/1tp9rgk/scribe_a_minimalist_opinionated_latex_document/?utm_source=share&utm_medium=web3x&utm_name=web3xcss&utm_term=1&utm_content=share_button).

I just released [`scribe`{.none}](https://github.com/FedericoBruzzone/scribe),
a minimalist, opinionated LaTeX document class and matching Beamer theme for academic technical writing
and presentations. It is designed around a single goal: stay out of the way and let the content breathe.

## What it gives you

The class is a drop-in replacement for the standard `article`{.none} class
and supports all of its options, so there is nothing new to learn at the document level.
On top of that it adds a handful of things I reach for in every paper:

- **Callout boxes** — `info`{.latex}, `warn`{.latex}, `tip`{.latex}, `note`{.latex} out of the box, plus inline variants. Define your own with `\scribedefinebox{name}{color}`{.latex}.
- **Theorem-like boxes** — numbered, referenceable environments for theorems, definitions, lemmas, corollaries, propositions, examples, and remarks. They share one counter that restarts each section. Define your own with `\scribedefinetheorem{name}{Heading}{color}`{.latex}.
- **Named inline comments** — define per-author comment commands with a color, toggle them all off with a single flag for the final submission.
- **Compact numeric citations** — ranges like \[1–3, 5\], sorted by order of first appearance.
- **Optional line numbers** — placed in the outer margin of each column, even across page breaks in two-column layouts.
- **Typography** — Libertine for body text, Inconsolata for code.

## Beamer theme

`beamerthemescribe`{.none} brings the same identity to slides: same fonts,
same `MidnightBlue`{.latex} accent, same named-comment system, and the
signature `\scribedivider`{.latex} ornament. One `\usetheme{scribe}`{.latex}
and your slides match your paper.

## Getting started

Drop `scribe.cls`{.none} (or `beamerthemescribe.sty`{.none})
into your project folder and you are done — no package manager, no install step.
A minimal document looks like this:

```latex
\documentclass[lineno, twocolumn]{scribe}

\scribesetrightmark{Federico Bruzzone}
\scribedefinecomment{fb}{orange}

\title{\textbf{My Paper}}
\author{Federico Bruzzone}
\date{June 2026}

\begin{document}
\twocolumn[\maketitle \begin{abstract}...\end{abstract}]
\input{sects/introduction}
\bibliography{local}
\end{document}
```

Full examples for both the paper class and the Beamer theme are in the
[repository](https://github.com/FedericoBruzzone/scribe).
Feedback and contributions are welcome.
