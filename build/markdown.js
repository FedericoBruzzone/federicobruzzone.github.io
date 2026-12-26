// Turns posts/**/*.md and proposals/**/*.md into pages. Pandoc renders the
// body (build/pandoc), then the citations, the "Cite this page" block and the
// table of contents are filled in here.

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { escapeHtml, toText, addToc } = require('./html');
const bibliography = require('../data/bibliography');

const ROOT = path.resolve(__dirname, '..');
const PANDOC_DIR = path.join(__dirname, 'pandoc');
const SITE = 'https://federicobruzzone.github.io';

function findMarkdown(dir) {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) return findMarkdown(p);
        return e.name.endsWith('.md') ? [p] : [];
    });
}

function pandoc(src, template) {
    return execFileSync('pandoc', [
        src,
        '--from=markdown-smart',
        '--to=html5',
        '--mathjax',
        '--syntax-highlighting=none',
        '--wrap=preserve',
        `--lua-filter=${path.join(PANDOC_DIR, 'post.lua')}`,
        `--template=${path.join(PANDOC_DIR, template)}`,
    ], { encoding: 'utf8' });
}

function ieee({ author, title, journal, year, volume, number, pages, publisher }) {
    const parts = [];
    if (author) parts.push(author);
    if (title) parts.push(`"${title}"`);
    if (journal) parts.push(journal);
    if (volume) parts.push(`vol. ${volume}`);
    if (number) parts.push(`no. ${number}`);
    if (pages) parts.push(`pp. ${pages}`);
    if (year) parts.push(year);
    let citation = parts.join(', ');
    if (publisher) citation += ` ${publisher}`;
    return citation + '.';
}

// Numbers the [@Key] placeholders in order of first appearance and appends the
// bibliography.
function resolveCitations(main, rel) {
    const order = [];
    main = main.replace(/<span class="cite" value="([^"]+)"><\/span>/g, (_, key) => {
        if (!bibliography[key]) throw new Error(`${rel}: [@${key}] is not in data/bibliography.js`);
        if (!order.includes(key)) order.push(key);
        return `<a class="cite" href="#bib-${key}">[${order.indexOf(key) + 1}]</a>`;
    });
    if (!order.length) return main;
    const items = order.map((key) => `<li id="bib-${key}">${escapeHtml(ieee(bibliography[key]))}</li>`).join('');
    return main + `\n        <div class="bibliography"><h2>Bibliography</h2><ol class="bibliography">${items}</ol></div>`;
}

function citeThisPage(meta, url) {
    const title = toText(meta.title);
    const entry = `@misc{${title.replace(/\s+/g, '_').toLowerCase()}_${meta.bibtex.year},
  author = {Bruzzone, Federico},
  title = {${title}},
  url   = {${SITE}/${url}},
  note  = {Blog post},
  year  = {${meta.bibtex.year}},
  month = {${meta.bibtex.month}},
}`;
    return `\n        <div class="bibtex"><h2>Cite this page</h2>` +
        `<p>If you found this page useful, please consider citing it using the following BibTeX entry:</p>` +
        `<pre><code class="language-bibtex">${escapeHtml(entry)}</code></pre></div>`;
}

function buildPage(src) {
    const rel = path.relative(ROOT, src).split(path.sep).join('/');
    const url = rel.replace(/\.md$/, '.html');

    const meta = JSON.parse(pandoc(src, 'meta.json'));
    for (const key of ['title', 'desc', 'date']) {
        if (!meta[key]) throw new Error(`${rel}: missing "${key}" in front matter`);
    }

    let main = pandoc(src, 'body.html').trimEnd();
    if (meta.bibtex) main += citeThisPage(meta, url);
    main = addToc(resolveCitations(main, rel));

    return {
        url,
        meta,
        page: {
            title: meta.pagetitle,
            description: meta.description,
            mainClass: (meta.classes || []).join(' '),
            main,
            mathjax: meta.mathjax,
            source: rel,
        },
    };
}

// Every page of `dir`, newest first. Each entry has what the lists and the
// feed need, plus the page itself.
function buildMarkdown(dir) {
    const entries = findMarkdown(path.join(ROOT, dir)).map((src) => {
        const { url, meta, page } = buildPage(src);
        return {
            url: '/' + url,
            title: meta.title,
            desc: meta.desc,
            date: meta.date,
            dateDisplay: meta.dateDisplay,
            readTime: meta.readTime,
            titlePrefix: (meta.icons || [])
                .map((i) => `<img src="/${i.src}" alt="${i.alt}" width="17px"/>`)
                .join(' '),
            showOnIndex: meta.showOnIndex !== false,
            pinned: meta.pinned === true,
            page,
        };
    });
    return entries.sort((a, b) => b.date.localeCompare(a.date) || a.url.localeCompare(b.url));
}

module.exports = { buildMarkdown };
