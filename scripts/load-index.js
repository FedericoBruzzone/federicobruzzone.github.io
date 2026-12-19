(function () {
  var D = RESEARCH_DATA;
  var VISIBLE = 5;

  function slashDate(d) {
    return d.replace(/-/g, "/");
  }

  function stripTags(s) {
    return (s || "").replace(/<[^>]+>/g, "");
  }

  function fromPages(pages) {
    return pages.filter(function (p) { return p.showOnIndex !== false; }).map(function (p) {
      return {
        titleHtml: (p.titlePrefix ? p.titlePrefix + " " : "") + p.title,
        url: p.url,
        date: slashDate(p.date)
      };
    });
  }

  function fromPapers(items) {
    return items.map(function (it) {
      return { title: it.title, url: it.url, desc: stripTags(it.venue), date: it.date };
    });
  }

  function fromTalks(items) {
    return items.map(function (it) {
      return { title: it.title, url: it.url, desc: it.desc.replace(/\.$/, ""), date: it.date };
    });
  }

  var preprints =
    '    <hr style="width: 100%; border: 0; border-top: 1px solid rgba(128, 128, 128, 0.35); margin: 0.6rem 0;">\n' +
    '    <div class="post-title">Preprints</div>\n' +
    '    <ul class="oss-list">\n' +
    fromPapers(D.preprints).map(renderListItem).join("") +
    "    </ul>\n";

  var cards = [
    { title: "Latest Posts", href: "post.html", page: "Posts", theme: "teaching-theme", items: fromPages(POSTS_DATA) },
    { title: "Scientific Publications", href: "research.html#scientific-publications", page: "Research", theme: "pub-post-theme", items: fromPapers(D.publications), outro: preprints, visible: Infinity },
    { title: "Presentations", href: "research.html#presentations", page: "Research", theme: "dissemination-theme", items: fromTalks(D.disseminationActivities) },
    { title: "Project Proposals", href: "proposals.html", page: "Proposals", theme: "education-theme", items: fromPages(PROPOSALS_DATA) }
  ];

  var el = document.getElementById("index-cards-container");
  if (!el) return;
  el.innerHTML = cards.map(function (c) {
    var title = c.title + " " + pageButton(c.href, "More on the " + c.page + " page");
    return renderGroupCard(title, c.items, "", c.visible || VISIBLE, c.outro, c.theme);
  }).join("");
})();
