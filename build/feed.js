// feed.xml (RSS 2.0): posts, publications, and preprints, newest first.

const { toText } = require('./html');

const SITE = 'https://federicobruzzone.github.io';

function escapeXml(s) {
    return s
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

// Keep inline HTML but tidy whitespace; used for <description>, wrapped in CDATA.
function toInnerHtml(html) {
    return html.replace(/<!--[\s\S]*?-->/g, '').replace(/\s+/g, ' ').trim();
}

function cdata(s) {
    return '<![CDATA[' + s.replace(/]]>/g, ']]]]><![CDATA[>') + ']]>';
}

function rfc822(iso) {
    return new Date(iso + 'T00:00:00Z').toUTCString();
}

function absUrl(href) {
    if (/^https?:\/\//i.test(href)) return href;
    if (href.startsWith('/')) return SITE + href;
    return SITE + '/' + href.replace(/^\.?\//, '');
}

function slugify(s) {
    return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
}

function item({ date, title, link, description, category, section }) {
    return {
        date,
        title,
        link: absUrl(link),
        description,
        category,
        guid: `tag:federicobruzzone.github.io,${date}:${section}/${slugify(title)}`,
    };
}

function feed({ posts, research }) {
    const items = [
        // Drafts (showOnIndex: false) are in the feed too.
        ...posts.map((p) => item({
            date: p.date, title: toText(p.title), link: p.url, description: toInnerHtml(p.desc),
            category: 'Post', section: 'posts',
        })),
        ...research.publications.map((r) => item({
            date: r.date, title: toText(r.title), link: r.url, description: toInnerHtml(r.note || ''),
            category: 'Publication', section: 'publications',
        })),
        ...research.preprints.map((r) => item({
            date: r.date, title: toText(r.title), link: r.url, description: toInnerHtml(r.note || ''),
            category: 'Preprint', section: 'publications',
        })),
    ];

    // Newest first; stable sort keeps the authored order within an equal date.
    items.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

    // The newest item's date, not the build time, so the feed only changes
    // when its content does.
    const lastBuild = rfc822(items[0].date);
    const xmlItems = items.map((it) => `    <item>
      <title>${escapeXml(it.title)}</title>
      <link>${escapeXml(it.link)}</link>
      <guid isPermaLink="false">${escapeXml(it.guid)}</guid>
      <category>${escapeXml(it.category)}</category>
      <pubDate>${rfc822(it.date)}</pubDate>
      <description>${cdata(it.description)}</description>
    </item>`).join('\n');

    return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Federico Bruzzone</title>
    <link>${SITE}/</link>
    <atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml"/>
    <description>Posts, scientific publications, preprints, and activities by Federico Bruzzone.</description>
    <language>en</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
${xmlItems}
  </channel>
</rss>
`;
}

module.exports = { feed };
