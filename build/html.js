// String helpers for the HTML the build emits.

function escapeHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function decodeEntities(s) {
    return s
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#0?39;|&apos;/g, "'")
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&'); // last, so we don't double-decode
}

// An HTML fragment as plain text: no comments, tags, or entities.
function toText(html) {
    return decodeEntities(html.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ''))
        .replace(/\s+/g, ' ')
        .trim();
}

// Titles in the data files mark code with backticks.
function codeTitles(s) {
    return s.replace(/`([^`]+)`/g, '<code>$1</code>');
}

function slugify(text) {
    return text
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

const LEVELS = ['h1', 'h2', 'h3', 'h4'];

// Fills the `<div id="toc">` placeholder of `main`, if any, with a nested list
// of the headings from `data-toc-start` (default h1) down to h4. Headings
// without an id get one from their text.
function addToc(main) {
    const placeholder = /<div id="toc"(?: data-toc-start="(h[1-4])")?>\s*<\/div>/;
    const found = main.match(placeholder);
    if (!found) return main;

    const start = LEVELS.indexOf(found[1] || 'h1');
    const ids = new Set([...main.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
    const headings = [];
    main = main.replace(/<(h[1-4])([^>]*)>([\s\S]*?)<\/\1>/g, (all, tag, attrs, inner) => {
        if (LEVELS.indexOf(tag) < start) return all;
        const text = toText(inner);
        let id = (attrs.match(/ id="([^"]+)"/) || [])[1];
        if (!id) {
            const base = slugify(text);
            id = base;
            for (let n = 1; ids.has(id); n++) id = `${base}-${n}`;
            ids.add(id);
            attrs += ` id="${id}"`;
        }
        headings.push({ tag, id, text });
        return `<${tag}${attrs}>${inner}</${tag}>`;
    });
    if (!headings.length) return main;

    // h1 opens a top-level entry, h2 nests under the last h1, h3 and h4 nest
    // under the last h2 (or h1).
    const root = [];
    let h1 = null;
    let h2 = null;
    for (const h of headings) {
        const entry = { h, children: [] };
        if (h.tag === 'h1') {
            root.push(entry);
            h1 = entry;
            h2 = null;
        } else if (h.tag === 'h2') {
            (h1 ? h1.children : root).push(entry);
            h2 = entry;
        } else {
            const parent = h2 || h1;
            (parent ? parent.children : root).push(entry);
        }
    }
    const list = (entries) => '<ul>' + entries.map((e) =>
        `<li><a href="#${e.h.id}">${escapeHtml(e.h.text)}</a>${e.children.length ? list(e.children) : ''}</li>`
    ).join('') + '</ul>';

    const nav = `<nav class="toc"><details><summary class="toc-title">Contents</summary>${list(root)}</details></nav>`;
    return main.replace(placeholder, (all) => all.replace(/<\/div>$/, `${nav}</div>`));
}

module.exports = { escapeHtml, decodeEntities, toText, codeTitles, addToc };
