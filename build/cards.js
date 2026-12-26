// List cards shared by the index and the Open Source page: a titled post-block
// with one line per item and the items past `visible` in a collapsible.

const { codeTitles } = require('./html');

const TYPE_BADGES = {
    'RFC': 'project-teal',
    'Paper': 'project-orange',
    'Event': 'project-blue',
    'Milestone': 'project-yellow',
};

function pageButton(href, label) {
    return `<a class="link-badge badge-gray" href="${href}">${label}</a>`;
}

function renderListItem(item) {
    let title = item.titleHtml || codeTitles(item.title);
    const typeBadge = item.type
        ? `<span class="project-badge ${TYPE_BADGES[item.type]}" style="margin: 0 0.5rem 0 0;">${item.type}</span>`
        : '';
    if (item.url) title = `<a href="${item.url}" style="text-decoration:none;">${title}</a>`;
    title = `<strong>${title}</strong>`;
    const revertedBadge = item.revertedBy
        ? ` <a class="reverted-badge" href="${item.revertedBy}" title="This contribution has been reverted">reverted</a>`
        : '';
    const statusBadge = item.status ? ` <span class="status-badge">${item.status}</span>` : '';
    const metaIssue = item.metaIssue
        ? ` <a class="status-badge" href="${item.metaIssue}" title="Meta issue tracking this RFC" style="text-decoration:none;">#${item.metaIssue.split('/').pop()}</a>`
        : '';
    const rest = [];
    if (item.desc) rest.push(`<em>${item.desc}</em>`);
    rest.push(`<span class="oss-date">${item.date}</span>`);
    return `  <li>${typeBadge}${title}${revertedBadge}${statusBadge}${metaIssue} &middot; ${rest.join(' &middot; ')}</li>\n`;
}

function renderGroupCard(title, items, intro, visible, outro, themeClass) {
    if (!items.length) return '';
    const labeled = items.every((it) => it.type);
    const listClass = labeled ? 'oss-list oss-list-labeled' : 'oss-list';
    const shown = visible && items.length > visible ? visible : items.length;
    let html =
        `<article class="post-block${themeClass ? ' ' + themeClass : ''}" style="margin-bottom: 1rem;">\n` +
        '  <div class="post-inner">\n' +
        (title ? `    <div class="post-title">${title}</div>\n` : '') +
        (intro || '') +
        `    <ul class="${listClass}">\n` +
        items.slice(0, shown).map(renderListItem).join('') +
        '    </ul>\n';
    if (shown < items.length) {
        html +=
            '    <details class="collapsible">\n' +
            `      <summary>Show ${items.length - shown} more</summary>\n` +
            `      <ul class="${listClass}">\n` +
            items.slice(shown).map(renderListItem).join('') +
            '      </ul>\n    </details>\n';
    }
    return html + (outro || '') + '  </div>\n</article>\n';
}

module.exports = { pageButton, renderListItem, renderGroupCard };
