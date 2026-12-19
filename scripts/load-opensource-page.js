(function () {
  var D = RESEARCH_DATA;

  var PROJECT_BADGES = {
    "llvm-project": "project-blue",
    "lighthouse": "project-blue",
    "iree": "project-teal",
    "rustc": "project-orange",
    "rustworkx": "project-purple",
    "source-matching": "project-red"
  };

  var LLVM_COMMUNITY_VISIBLE = 5;

  var LLVM_COMMUNITY_TITLE = '<img src="posts/images/MLIR.png" alt="MLIR logo" width="17px"/> <img src="posts/images/LLVM.png" alt="LLVM logo" width="17px"/> Being Part of the MLIR/LLVM Community';

  renderSummary("oss-summary-container", D.openSourceSummary);
  renderIndex();
  renderProjects(D.openSourceSummary);
  renderPersonalProjects();

  function renderIndex() {
    var el = document.getElementById("index-oss-container");
    if (!el) return;
    var rows = (D.openSourceSummary || []).filter(function (r) { return r.project === "llvm-project"; });
    el.innerHTML = renderGroupCard(LLVM_COMMUNITY_TITLE + " " + pageButton("opensource.html", "More on the Open Source page"), projectItems(D.openSourcePapersRFCsTalks, "llvm-project"), summaryLine(rows[0]), LLVM_COMMUNITY_VISIBLE, "", "community-theme");
  }

  function projectItems(items, project) {
    return (items || []).filter(function (it) {
      return it.project === project && !it.hidden;
    });
  }

  function renderSummary(id, rows) {
    var el = document.getElementById(id);
    if (!el || !rows || !rows.length) return;
    el.innerHTML = summaryTable(rows);
  }

  function countLink(n, label, href) {
    if (!n) return "&ndash;";
    return '<a href="' + href + '"><strong>' + n + "</strong> " + label + "</a>";
  }

  function statLinks(r) {
    var base = "https://github.com/" + r.repo;
    return [
      countLink(r.prs, "PRs", base + "/pulls?q=is:pr+author:FedericoBruzzone"),
      countLink(r.reviews, "reviews", base + "/pulls?q=is:pr+reviewed-by:FedericoBruzzone+-author:FedericoBruzzone"),
      countLink(r.issues, "issues", base + "/issues?q=is:issue+author:FedericoBruzzone")
    ];
  }

  function summaryLine(r) {
    return '    <div class="oss-stats">' + statLinks(r).join(" &middot; ") + "</div>\n";
  }

  function summaryTable(rows) {
    var html =
      '<table class="post-table">\n' +
      "  <thead><tr><th>Project</th><th>Pull requests</th><th>Reviews</th><th>Issues</th></tr></thead>\n" +
      "  <tbody>\n";
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      var cls = "project-badge " + (PROJECT_BADGES[r.project] || "project-gray");
      var stats = statLinks(r);
      if (r.prs && r.merged !== r.prs) stats[0] += " (<strong>" + r.merged + "</strong> merged)";
      html +=
        "    <tr>" +
        '<td><a href="https://github.com/' + r.repo + '" style="text-decoration:none;"><span class="' + cls + '">' + r.name + "</span></a></td>" +
        "<td>" + stats[0] + "</td><td>" + stats[1] + "</td><td>" + stats[2] + "</td>" +
        "</tr>\n";
    }
    return html + "  </tbody>\n</table>\n";
  }

  function renderProjects(rows) {
    var el = document.getElementById("oss-contributions-container");
    if (!el || !rows || !rows.length) return;

    var groups = [
      { title: "Papers, RFCs, Talks, and Events", items: D.openSourcePapersRFCsTalks },
      { title: "Pull Requests", items: D.openSourceContributions }
    ];

    var html = "";
    for (var i = 0; i < rows.length; i++) {
      var section = "";
      for (var g = 0; g < groups.length; g++) {
        var title = groups[g].title;
        var intro = "";
        var visible;
        if (g === 0 && rows[i].project === "llvm-project") {
          title = LLVM_COMMUNITY_TITLE;
          intro = summaryLine(rows[i]);
          visible = LLVM_COMMUNITY_VISIBLE;
        }
        section += renderGroupCard(title, projectItems(groups[g].items, rows[i].project), intro, visible);
      }
      if (section) html += "<h1>" + rows[i].name + "</h1>\n" + section;
    }
    el.innerHTML = html;
  }

  function renderPersonalProjects() {
    var el = document.getElementById("personal-projects-container");
    if (!el) return;
    var items = (D.personalProjects || []).filter(function (it) { return !it.hidden; });
    el.innerHTML = renderGroupCard("", items);
  }
})();
