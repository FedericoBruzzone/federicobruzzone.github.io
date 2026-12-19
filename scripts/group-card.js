// List cards shared by the index and the Open Source page: a titled post-block
// with one line per item and the items past `visible` in a collapsible.

var TYPE_BADGES = {
  "RFC": "project-teal",
  "Paper": "project-orange",
  "Event": "project-blue",
  "Milestone": "project-yellow"
};

function pageButton(href, label) {
  return '<a class="link-badge badge-gray" href="' + href + '">' + label + "</a>";
}

function renderGroupCard(title, items, intro, visible, outro, themeClass) {
  if (!items.length) return "";
  var labeled = items.every(function (it) { return it.type; });
  var listClass = labeled ? "oss-list oss-list-labeled" : "oss-list";
  var html =
    '<article class="post-block' + (themeClass ? " " + themeClass : "") + '" style="margin-bottom: 1rem;">\n' +
    '  <div class="post-inner">\n' +
    (title ? '    <div class="post-title">' + title + "</div>\n" : "") +
    (intro || "") +
    '    <ul class="' + listClass + '">\n';
  var shown = visible && items.length > visible ? visible : items.length;
  for (var i = 0; i < shown; i++) {
    html += renderListItem(items[i]);
  }
  html += "    </ul>\n";
  if (shown < items.length) {
    html +=
      '    <details class="collapsible">\n' +
      "      <summary>Show " + (items.length - shown) + " more</summary>\n" +
      '      <ul class="' + listClass + '">\n';
    for (var j = shown; j < items.length; j++) {
      html += renderListItem(items[j]);
    }
    html += "      </ul>\n    </details>\n";
  }
  return html + (outro || "") + "  </div>\n</article>\n";
}

function renderListItem(item) {
  var title = item.titleHtml || codeTitles(item.title);
  var typeBadge = item.type
    ? '<span class="project-badge ' + TYPE_BADGES[item.type] + '" style="margin: 0 0.5rem 0 0;">' + item.type + "</span>"
    : "";
  if (item.url) title = '<a href="' + item.url + '" style="text-decoration:none;">' + title + "</a>";
  title = '<strong>' + title + "</strong>";
  var revertedBadge = item.revertedBy
    ? ' <a class="reverted-badge" href="' + item.revertedBy + '" title="This contribution has been reverted">reverted</a>'
    : "";
  var statusBadge = item.status ? ' <span class="status-badge">' + item.status + "</span>" : "";
  var metaIssue = item.metaIssue
    ? ' <a class="status-badge" href="' + item.metaIssue + '" title="Meta issue tracking this RFC" style="text-decoration:none;">#' + item.metaIssue.split("/").pop() + "</a>"
    : "";
  var rest = [];
  if (item.desc) rest.push("<em>" + item.desc + "</em>");
  rest.push('<span class="oss-date">' + item.date + "</span>");
  return "  <li>" + typeBadge + title + revertedBadge + statusBadge + metaIssue + " &middot; " + rest.join(" &middot; ") + "</li>\n";
}

function codeTitles(s) {
  return s.replace(/`([^`]+)`/g, '<code>$1</code>');
}
