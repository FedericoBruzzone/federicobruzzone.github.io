// research.html

const { codeTitles } = require('../html');

const LINK_BADGES = {
    bib: 'badge-gray',
    pdf: 'badge-red',
    arXiv: 'badge-orange',
    IEEE: 'badge-navy',
    SpringerLink: 'badge-green',
};

function visible(items) {
    return (items || []).filter((it) => !it.hidden);
}

function listItem(item) {
    let title = item.titleHtml || codeTitles(item.title || item.what || '');
    if (item.url) title = `<a href="${item.url}" style="text-decoration:none;">${title}</a>`;
    const rest = [];
    const desc = item.desc || (item.details && item.details.join(' · '));
    if (desc) rest.push(`<em>${desc}</em>`);
    rest.push(`<span class="oss-date">${item.date || item.when || ''}</span>`);
    return `      <li><strong>${title}</strong> &middot; ${rest.join(' &middot; ')}</li>\n`;
}

function thesisItem(s) {
    return `      <li><strong>${s.name}</strong> &middot; <em>${codeTitles(s.title)}</em> &middot; ` +
        `${s.where}, ${s.score} &middot; <span class="oss-date">${s.when}</span></li>\n`;
}

function listCard(items, itemFn = listItem) {
    const html = visible(items).map(itemFn).join('');
    if (!html) return '';
    return '<article class="post-block" style="margin-bottom: 1rem;">\n' +
        '  <div class="post-inner">\n' +
        '    <ul class="oss-list">\n' +
        html +
        '    </ul>\n' +
        '  </div>\n' +
        '</article>\n';
}

function paper(item) {
    const links = (item.links || []).map((l) =>
        `<a class="link-badge ${LINK_BADGES[l.label] || 'badge-gray'}" href="${l.url}">${l.label}</a>`
    ).join(' ');
    return '<article class="post-block" style="margin-bottom: 1rem;">\n' +
        '  <div class="post-inner">\n' +
        '    <div class="post-title">\n' +
        `      <a href="${item.url}" style="text-decoration:none;">${codeTitles(item.title)}</a>\n` +
        '    </div>\n' +
        `    <div class="post-desc" style="margin: 0.3rem 0 0.1rem;">${item.authors}</div>\n` +
        (item.venue ? `    <div class="post-desc" style="margin: 0 0 0.1rem;">${item.venue}</div>\n` : '') +
        `    <div class="post-desc" style="margin: 0 0 0.4rem; font-size:0.9rem;">${item.note}</div>\n` +
        `    <div class="post-foot"><img src="/icons/clock.svg" width="12px" height="12px"/> ${item.date}${links ? ' &middot; ' + links : ''}</div>\n` +
        '  </div>\n' +
        '</article>\n';
}

function teaching(data) {
    let html = '';
    if (visible(data.thesisSupervision).length) {
        html += '<h2 style="margin-top:0;">Thesis Supervision</h2>' + listCard(data.thesisSupervision, thesisItem);
    }
    if (visible(data.graduateCourses).length) {
        html += '<h2>Graduate Courses</h2>' + listCard(data.graduateCourses);
    }
    if (visible(data.additionalActivities).length) {
        html += '<h2>Additional Activities</h2>' + listCard(data.additionalActivities);
    }
    return html;
}

function researchPage({ research }) {
    return {
        path: 'research.html',
        title: 'Research — Federico Bruzzone',
        main: `        <br>

        <div id="toc"></div>

        <h1>Scientific Publications</h1>
${visible(research.publications).map(paper).join('')}
        <h2>Preprints</h2>
${visible(research.preprints).map(paper).join('')}
        <h1>Research Activities</h1>
${listCard(research.researchActivities)}
        <h1>Presentations</h1>
${listCard(research.disseminationActivities)}
        <h1>Teaching Activities</h1>
${teaching(research.teaching)}
        <h1>Education</h1>
${listCard(research.education)}`,
    };
}

module.exports = { researchPage };
