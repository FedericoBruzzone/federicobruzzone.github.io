# My Personal Website

## How the site is built

Everything is rendered by one build, `node build/build.js`, into `_site/`.
The browser only runs the theme toggle and the mobile menu (`static/js/site.js`), Prism for syntax highlighting, and MathJax on the pages with math.

| What | Where it comes from |
|---|---|
| Posts and proposals | `posts/**/*.md`, `proposals/**/*.md`, through pandoc (`build/markdown.js`) |
| Index, Research, Open Source | `data/research.js` (publications, talks, contributions, ...) and the post list (`build/pages/`) |
| Posts and Proposals lists | the front matter of the Markdown files (`build/pages/posts.js`) |
| Header, footer, `<head>` | `build/layout.js`, shared by every page |
| `feed.xml` | posts, publications, and preprints (`build/feed.js`) |
| CSS, images, PDFs, icons, `js/` | `static/`, copied as is |

`_site/` is in `.gitignore`. CI builds it on every push to `main` and deploys it.

## Working locally

Install [pandoc](https://pandoc.org) once, the same version CI uses (3.10.2), and Node 22 or newer:
```bash
brew install pandoc node
brew pin pandoc   # keeps `brew upgrade` from changing the version
```
A different pandoc version still works, but its local output may differ slightly from what CI deploys.

Start the http server in a separate terminal and leave it running:
```bash
python3 -m http.server -d _site
```

After each change, rebuild and reload the page (e.g. `http://localhost:8000/posts/my-post.html`):
```bash
node build/build.js
```
The build starts from an empty `_site/` every time and takes about 2 seconds.

## Posts

Posts are written in Markdown. Every `posts/**/*.md` becomes `posts/name.html` in the site, with the same name (so the file name is the post URL), and is listed in the index, the Posts page, and the feed.

Proposals work the same way: every `proposals/**/*.md` becomes `proposals/name.html` and is listed in the index and the Proposals page. They are not in the feed.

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
- Keys must exist in `data/bibliography.js` (add new entries there). An unknown key stops the build.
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

**Images and links.** Paths are relative to the `.md` file. Images live in `posts/images/`. Every other file under `posts/` and `proposals/` is copied to the site as is, except `.py` scripts and `.ttf` fonts.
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
Classes available in every post (in `static/style.css`): `.figure`, `.roofline-figure`, `.paper-figure` (figures with captions), `.finding-box` (highlighted box), `.table-scroll` (horizontal scroll for wide tables).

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
2. Optional, to preview: `node build/build.js` and open `http://localhost:8000/posts/my-new-post.html`.
3. Commit and push the `.md`.

**GitHub Action** (`.github/workflows/deploy.yml`)
- Runs on every push to `main`. It can also be started by hand (`workflow_dispatch`).
- Installs pandoc 3.10.2, runs `build/build.js`, and deploys `_site/` to GitHub Pages (Settings, Pages, Source: GitHub Actions). It never commits.
- If the build fails, nothing is deployed and the previous version stays online.

**Things to keep in mind**
- Building locally with the same pandoc version gives the same output CI deploys.
- **Renaming or deleting a post:** the old page disappears from the site at the next build. Renaming changes the URL and breaks external links.
- **Drafts:** use `showOnIndex: false`. The post is still reachable by URL and listed in the feed.
- **New icon:** add `posts/images/Name.png` and use `icons: [Name]`.
- **New reusable style:** add it to `static/style.css`. Rules that restyle whole elements (e.g. `table`) must be scoped under a class (e.g. `.my-style table`), enabled with `classes: [my-style]` only where needed.
- **Updating pandoc:** change `PANDOC_VERSION` in the workflow and update pandoc locally too, so outputs stay identical.

## Other pages

- **Publications, preprints, talks, teaching, open source contributions:** edit `data/research.js` and rebuild. Publications and preprints also go in the feed.
- **Intro and contacts on the index:** `build/pages/index.js`.
- **Header links and footer icons:** `build/layout.js`.

### Generated figures

Some figures are drawn by a script instead of by hand, so they can be regenerated:

| Figures | Script |
|---|---|
| `posts/images/cpu-*.svg` | `posts/images/gen_cpu_figs.py` |

```bash
pip install fonttools
python3 posts/images/gen_cpu_figs.py
```

They use the same skin as the figures of the MLIR GEMM paper (white paper, midnight blue, orange for focus, Linux Biolinum and Inconsolata). Each SVG embeds a subset of the fonts in `posts/images/fonts`, so it looks the same in an `<img>` on any browser.
The SVGs are committed. Run the script only to change a figure. The build does not run it, and does not publish the script or the fonts.

## Where things are

| Path | Role |
|---|---|
| `posts/`, `proposals/` | Markdown sources, with their images and code |
| `data/research.js` | publications, preprints, talks, teaching, education, open source |
| `data/bibliography.js` | entries cited from posts as `[@Key]` |
| `static/` | files copied to the site as is: CSS, images, PDFs, icons, favicon, CV |
| `static/js/` | the only scripts that run in the browser: `site.js` and Prism |
| `build/build.js` | entry point: copies `static/`, builds every page and the feed into `_site/` |
| `build/layout.js` | `<head>`, header, and footer of every page |
| `build/markdown.js` | Markdown pages: pandoc, citations, "Cite this page", table of contents |
| `build/pandoc/` | pandoc filter (`post.lua`: code markup, citation placeholders, dates, read time, icons) and templates |
| `build/pages/` | index, research, open source, and the posts and proposals lists |
| `build/cards.js` | the list cards shared by the index and the Open Source page |
| `build/html.js` | HTML helpers and the table of contents |
| `build/feed.js` | RSS feed |
| `_OLD/` | archive, not deployed |
