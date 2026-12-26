// post.html and proposals.html: one card per page, newest first.

function postBlock(post) {
    const pin = post.pinned ? '<img src="/icons/pin.svg" width="16px" height="16px"/> ' : '';
    const prefix = post.titlePrefix ? post.titlePrefix + ' ' : '';
    const readTime = post.readTime ? ' |  Time to read: ' + post.readTime : '';
    return `        <div onclick="location.href='${post.url}';" style="cursor: pointer;">
          <article class="post-block">
            <div class="post-inner">
              <div class="post-title">${pin}${prefix}${post.title}</div>
              <div class="post-desc">${post.desc}</div>
              <div class="post-foot"><img src="/icons/clock.svg" width="12px" height="12px"/> Date: ${post.dateDisplay}${readTime}</div>
            </div>
          </article>
        </div>
        <br>`;
}

function list(entries) {
    return '        <br>\n\n' + entries.filter((p) => p.showOnIndex).map(postBlock).join('\n');
}

function listPages({ posts, proposals }) {
    return [
        { path: 'post.html', title: 'Federico Bruzzone', main: list(posts) },
        { path: 'proposals.html', title: 'Proposals — Federico Bruzzone', main: list(proposals) },
    ];
}

module.exports = { listPages };
