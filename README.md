# My Personal Website

## Working locally

Install [pandoc](https://pandoc.org) once, the same version CI uses (3.10.2):
```bash
brew install pandoc
brew pin pandoc   # keeps `brew upgrade` from changing the version
```
A different pandoc version still works, but its output may differ slightly from CI, so the Action makes an extra commit to align the generated files.

Start the http server in a separate terminal and leave it running:
```bash
python3 -m http.server
```

After each change, rebuild and reload the page (e.g. `http://localhost:8000/posts/my-post.html`):
```bash
node scripts/build-posts.js && node scripts/gen-feed.js
```
The build regenerates every post and takes about 2 seconds. `gen-feed.js` is only needed to see the updated feed. For previewing posts, `build-posts.js` is enough.

## Posts

Posts are written in Markdown. Every `posts/**/*.md` is the source of a post, and the build generates:

- `posts/name.html`, next to the `.md` and with the same name (so the file name is the post URL);
- `scripts/posts-data.js`, the list of posts read by the index, the Posts page, and the feed;
- `feed.xml`, through `scripts/gen-feed.js`.

Proposals work the same way: every `proposals/**/*.md` becomes `proposals/name.html` and an entry of `scripts/proposals-data.js`, which the Proposals page lists. They are not in the feed.

**Do not edit generated files by hand** (`posts/**/*.html`, `proposals/**/*.html`, `scripts/posts-data.js`, `scripts/proposals-data.js`, `feed.xml`).
The next build overwrites them. Each generated page starts with a comment saying so.

### Front matter

```yaml
---
title: "Inside a `linalg.matmul`: A Deep Dive"
desc: "One or two sentences for the posts list and the feed."
date: 2026-12-01
icons: [IREE, MLIR, LLVM]
classes: [bordered-tables]
bibtex: true
readTime: "~50 min"
pinned: true
showOnIndex: false
mathjax: true
---
```

| Field | Required | What it does |
|---|---|---|
| `title` | yes | Title, inline Markdown allowed (`` `code`{.rust} ``, *emphasis*). Used for the page `<h1>`, the posts list, and the feed. The browser tab `<title>` gets the plain-text version. |
| `desc` | yes | Description for the posts list, the feed, and `<meta name="description">`. Inline Markdown allowed. |
| `date` | yes | `YYYY-MM-DD`. Drives sorting, the displayed date ("1 December, 2026"), the feed date, and the BibTeX year and month. |
| `icons` | no | Logos before the title. A name (`MLIR`) means `posts/images/MLIR.png` with alt "MLIR logo". A value containing `/` (`icons/rss.svg`) is a path from the site root. Shown at 20px in the title and 17px in the list. |
| `classes` | no | Classes added to the page `<main>`, to enable styles scoped to some posts. Available: `bordered-tables` (tables with borders and grey header). |
| `bibtex` | no | `true` adds the "Cite this page" block at the end, with year and month taken from `date`. |
| `readTime` | no | Free text, e.g. `"~10 min"`. If missing, it is computed as words / 200 (rounded, at least 1), code blocks excluded. |
| `pinned` | no | `true` shows the pin icon in the Posts page. |
| `showOnIndex` | no | `false` hides the post from the index and the Posts page. The page is still built and the post is still in the feed. Useful for drafts. |
| `mathjax` | no | `true` forces MathJax to load. Only needed when math lives inside hand-written raw HTML. Otherwise MathJax loads automatically when the post contains math. |

Quote YAML strings with double quotes. Inside them, write `"` as `\"` and `\` as `\\`.

### Body

**Headings.** Do not write `# Title`, the `<h1>` comes from `title`. Sections start at `##`.

**Math.**
```markdown
Inline $O(N^3)$ and display:

$$\sum_{i=0}^{n} x_i$$
```
For a literal dollar sign, write `\$`.

**Code.**
~~~~markdown
```mlir
%0 = linalg.matmul ...
```

```{.rust .line-numbers data-line="3-5" data-language="Rust"}
fn main() {}
```

Inline: `linalg.matmul`{.mlir} or `plain`.
~~~~
- The first class is the Prism language (`rust`, `mlir`, `llvm`, `swift`, `bash`, `nasm`, ...). The MLIR grammar is loaded on every page.
- A block without a language becomes `language-none`, so it still gets the code block style.
- Extra classes and attributes go on `<pre>` for the Prism plugins: `.line-numbers` shows line numbers, `data-line="3-5"` highlights lines, `data-language="Hylo"` sets the label shown on the block.
- Inline code without a language stays a plain `<code>`.

**Citations.**
```markdown
As shown in [@Wadler90] and [@Walker05].
```
- Keys must exist in the `bibliography` object in `scripts/load-cits.js` (add new entries there).
- Citations are numbered in order of appearance, and the "Bibliography" section is added at the end automatically.
- A bare `@name` (e.g. a GitHub handle) stays plain text.

**Footnotes.**
```markdown
A sentence.[^1]

[^1]: The footnote text.
```

**Table of contents.** Put this where the TOC should appear (usually after the introduction):
```markdown
::: {#toc data-toc-start="h2"}
:::
```

**Images and links.** Paths are relative to the `.md` file. Images live in `posts/images/`.
```markdown
![Alt text](images/roofline.png){width="600px"}
[another post](see-you-at-the-2026-us-llvm-developers-meeting.html)
```

**Raw HTML.** Works as usual, and Markdown (math included) is still parsed inside HTML blocks.
~~~~markdown
<figure class="paper-figure">
<img src="images/x.png" alt="..."/>
<figcaption>Caption with $x$.</figcaption>
</figure>

::: finding-box
**Finding 1.** Text.
:::

<details>
<summary>Unfold me</summary>

```mlir
...
```

</details>
~~~~
Classes available in every post (in `style.css`): `.figure`, `.roofline-figure`, `.paper-figure` (figures with captions), `.finding-box` (highlighted box), `.table-scroll` (horizontal scroll for wide tables).

**Tables.** Use Markdown pipe tables. Every table gets the site table style (`.post-table`) automatically, and column widths are left to the browser. Extra classes go on a line after the table:
```markdown
| System | Exchange | Weakening |
|--------|----------|-----------|
| Linear | ✓        | ✗         |

: {.bool-table}
```
`.bool-table` centers every column but the first. For bordered tables in a whole post, add `classes: [bordered-tables]` to the front matter.

**Comments.** `<!-- ... -->` is copied to the HTML as is: invisible on the page, visible in the source.

**Typography.** Smart quotes are disabled, so `--flag` and `"..."` stay exactly as written. Type characters like `’` or `—` directly if you want them.

### Workflow

**New post**
1. Create `posts/my-new-post.md` with the front matter.
2. Optional, to preview: `node scripts/build-posts.js && node scripts/gen-feed.js`, then `python3 -m http.server` and open `http://localhost:8000/posts/my-new-post.html`.
3. Commit and push. Including the generated files is optional, the `.md` alone is enough.

**GitHub Action** (`.github/workflows/feed.yml`)
- Runs on every push to `main` that touches `posts/**/*.md`, `scripts/pandoc/**`, `scripts/build-posts.js`, `scripts/research-data.js`, `scripts/gen-feed.js`, or the workflow itself. It can also be started by hand (`workflow_dispatch`).
- Installs pandoc 3.10.2, runs `build-posts.js` and `gen-feed.js`, and commits `chore: build posts and regenerate feed.xml` if anything changed.
- Generated files are not in the trigger paths, so its own commit does not retrigger it.
- That push then triggers the usual GitHub Pages deploy.

**Things to keep in mind**
- If you push only the `.md`, the Action adds a commit on top of yours. Run `git pull` before working again.
- Building locally with the same pandoc version gives identical output, so the Action has nothing to commit.
- **Editing a post:** change the `.md` and push. Never touch the HTML.
- **Renaming or deleting a post:** the build does not delete orphan HTML files. Remove the old `.html` by hand too. Renaming changes the URL and breaks external links.
- **Drafts:** use `showOnIndex: false`. The post is still reachable by URL and listed in the feed.
- **New icon:** add `posts/images/Name.png` and use `icons: [Name]`.
- **New reusable style:** add it to `style.css`. Rules that restyle whole elements (e.g. `table`) must be scoped under a class (e.g. `.my-style table`), enabled with `classes: [my-style]` only where needed.
- **Updating pandoc:** change `PANDOC_VERSION` in the workflow and update pandoc locally too, so outputs stay identical.

### Generated figures

Some figures are drawn by a script instead of by hand, so they can be regenerated:

| Figures | Script |
|---|---|
| `posts/images/cpu-*.svg` | `scripts/figs/gen_cpu_figs.py` |

```bash
pip install fonttools
python3 scripts/figs/gen_cpu_figs.py
```

They use the same skin as the figures of the MLIR GEMM paper (white paper, midnight blue, orange for focus, Linux Biolinum and Inconsolata). Each SVG embeds a subset of the fonts in `scripts/figs/fonts`, so it looks the same in an `<img>` on any browser.

### Where things are

| File | Role |
|---|---|
| `posts/**/*.md` | post sources |
| `proposals/**/*.md` | proposal sources, same format as posts, listed in `proposals.html` |
| `scripts/build-posts.js` | build: Markdown to HTML, `posts-data.js` and `proposals-data.js` |
| `scripts/pandoc/post.html` | page template (head, header, footer, scripts) |
| `scripts/pandoc/post.lua` | pandoc filter: Prism code markup, citations, dates, read time, icons |
| `scripts/pandoc/meta.json` | template that extracts the metadata for `posts-data.js` |
| `style.css` | site styles, post styles included |
| `scripts/gen-feed.js` | RSS feed |
| `.nojekyll` | keeps GitHub Pages from running the `.md` files through Jekyll |
