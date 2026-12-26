// opensource.html, and the MLIR/LLVM card that the index shows too.

const { pageButton, renderGroupCard } = require('../cards');

// Every card shows this many items and folds the rest.
const VISIBLE = 5;
const LLVM_COMMUNITY_TITLE = '<img src="/posts/images/MLIR.png" alt="MLIR logo" width="17px"/> <img src="/posts/images/LLVM.png" alt="LLVM logo" width="17px"/> Being Part of the MLIR/LLVM Community';

function projectItems(items, project) {
    return items.filter((it) => it.project === project && !it.hidden);
}

function countLink(n, label, href) {
    if (!n) return '&ndash;';
    return `<a href="${href}"><strong>${n}</strong> ${label}</a>`;
}

function summaryLine(r) {
    const base = 'https://github.com/' + r.repo;
    const stats = [
        countLink(r.prs, 'PRs', base + '/pulls?q=is:pr+author:FedericoBruzzone'),
        countLink(r.reviews, 'reviews', base + '/pulls?q=is:pr+reviewed-by:FedericoBruzzone+-author:FedericoBruzzone'),
        countLink(r.issues, 'issues', base + '/issues?q=is:issue+author:FedericoBruzzone'),
    ];
    return `    <div class="oss-stats">${stats.join(' &middot; ')}</div>\n`;
}

function llvmCommunityCard(research) {
    const llvm = research.openSourceSummary.find((r) => r.project === 'llvm-project');
    return renderGroupCard(
        LLVM_COMMUNITY_TITLE + ' ' + pageButton('/opensource.html', 'More on the Open Source page'),
        projectItems(research.openSourcePapersRFCsTalks, 'llvm-project'),
        summaryLine(llvm), VISIBLE, '', 'community-theme');
}

function projects(research) {
    const groups = [
        { title: 'Papers, RFCs, Talks, and Events', items: research.openSourcePapersRFCsTalks },
        { title: 'Pull Requests', items: research.openSourceContributions },
    ];
    let html = '';
    for (const row of research.openSourceSummary) {
        let section = '';
        groups.forEach((group, g) => {
            let title = group.title;
            let intro = '';
            if (g === 0 && row.project === 'llvm-project') {
                title = LLVM_COMMUNITY_TITLE;
                intro = summaryLine(row);
            }
            section += renderGroupCard(title, projectItems(group.items, row.project), intro, VISIBLE);
        });
        if (section) html += `<h1>${row.name}</h1>\n${section}`;
    }
    return html;
}

function opensourcePage({ research }) {
    return {
        path: 'opensource.html',
        title: 'Open Source — Federico Bruzzone',
        main: `        <br>

        <div id="toc"></div>

${projects(research)}
        <h1>Personal Projects</h1>
${renderGroupCard('', research.personalProjects.filter((it) => !it.hidden))}`,
    };
}

module.exports = { opensourcePage, llvmCommunityCard };
