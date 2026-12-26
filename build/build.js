#!/usr/bin/env node
// Builds the whole site into _site/:
//   - static/ is copied as is;
//   - posts/**/*.md and proposals/**/*.md become pages (build/markdown.js),
//     and the other files next to them (images, code) are copied, except the
//     scripts that draw figures and their fonts;
//   - index, research, open source, posts and proposals lists come from
//     data/ and the Markdown front matter (build/pages);
//   - feed.xml (build/feed.js).
//
// Run from anywhere: `node build/build.js`. Needs pandoc on PATH.

const fs = require('fs');
const path = require('path');
const { layout } = require('./layout');
const { addToc } = require('./html');
const { buildMarkdown } = require('./markdown');
const { feed } = require('./feed');
const { indexPage } = require('./pages/index');
const { researchPage } = require('./pages/research');
const { opensourcePage } = require('./pages/opensource');
const { listPages } = require('./pages/posts');
const research = require('../data/research');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, '_site');

function write(rel, content) {
    const out = path.join(OUT, rel);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, content);
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(path.join(ROOT, 'static'), OUT, { recursive: true });
for (const dir of ['posts', 'proposals']) {
    fs.cpSync(path.join(ROOT, dir), path.join(OUT, dir), {
        recursive: true,
        filter: (src) => !/\.(md|py|ttf)$/.test(src),
    });
}

const posts = buildMarkdown('posts');
const proposals = buildMarkdown('proposals');
for (const entry of [...posts, ...proposals]) {
    write(entry.url, layout(entry.page));
}

const ctx = { research, posts, proposals };
const pages = [indexPage(ctx), researchPage(ctx), opensourcePage(ctx), ...listPages(ctx)];
for (const page of pages) {
    write(page.path, layout({ ...page, main: addToc(page.main) }));
}

write('feed.xml', feed(ctx));

console.log(`Built ${posts.length} posts, ${proposals.length} proposals, and ${pages.length} pages into _site/.`);
