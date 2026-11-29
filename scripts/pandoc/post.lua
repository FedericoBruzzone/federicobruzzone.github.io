-- Pandoc filter for the posts: emits the markup that Prism, load-cits.js and
-- load-bib.js expect, and derives the metadata used by the page template and
-- by scripts/build-posts.js (via scripts/pandoc/meta.json).

local WORDS_PER_MINUTE = 200

local MONTHS = {
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
}

local has_cites = false

local function escape_html(s)
  return (s:gsub("&", "&amp;"):gsub("<", "&lt;"):gsub(">", "&gt;"):gsub('"', "&quot;"))
end

local function language_class(lang)
  if lang:match("^language%-") then
    return lang
  end
  return "language-" .. lang
end

-- The first class is the language. Any other class or attribute (line-numbers,
-- data-line, data-language, ...) goes on <pre> for the Prism plugins.
function CodeBlock(el)
  local lang = el.classes[1] or "none"
  local pre_attrs = {}
  local pre_classes = {}
  for i = 2, #el.classes do
    pre_classes[#pre_classes + 1] = el.classes[i]
  end
  if #pre_classes > 0 then
    pre_attrs[#pre_attrs + 1] = string.format(' class="%s"', table.concat(pre_classes, " "))
  end
  if el.identifier ~= "" then
    pre_attrs[#pre_attrs + 1] = string.format(' id="%s"', el.identifier)
  end
  for k, v in pairs(el.attributes) do
    pre_attrs[#pre_attrs + 1] = string.format(' %s="%s"', k, escape_html(v))
  end
  table.sort(pre_attrs)
  return pandoc.RawBlock("html", string.format(
    '<pre%s><code class="%s">%s</code></pre>',
    table.concat(pre_attrs), language_class(lang), escape_html(el.text)))
end

function Code(el)
  if #el.classes == 0 then
    return nil
  end
  return pandoc.RawInline("html", string.format(
    '<code class="%s">%s</code>', language_class(el.classes[1]), escape_html(el.text)))
end

-- Every table gets the site table style. Extra classes come from the
-- `: {.bool-table}` line after the table. Pipe tables with long rows would get
-- fixed column widths (a <colgroup>): let the browser size the columns instead.
function Table(el)
  for i, spec in ipairs(el.colspecs) do
    el.colspecs[i] = { spec[1], pandoc.ColWidthDefault }
  end
  if not el.classes:includes("post-table") then
    el.classes:insert(1, "post-table")
  end
  return el
end

-- [@Key] becomes a numbered reference resolved by load-cits.js. A bare @name
-- (e.g. a GitHub handle) is left as plain text.
function Cite(el)
  local out = {}
  for i, c in ipairs(el.citations) do
    if c.mode == "AuthorInText" then
      return el.content
    end
    if i > 1 then
      out[#out + 1] = pandoc.Space()
    end
    out[#out + 1] = pandoc.RawInline("html", string.format('<span class="cite" value="%s"></span>', c.id))
  end
  has_cites = true
  return out
end

local function count_words(doc)
  local n = 0
  pandoc.Pandoc(doc.blocks):walk({
    Str = function(_) n = n + 1 end,
    Code = function(_) n = n + 1 end,
    CodeBlock = function(_) return {} end,
  })
  return n
end

local function has_math(doc)
  local found = false
  pandoc.Pandoc(doc.blocks):walk({ Math = function(_) found = true end })
  return found
end

local function icon(entry)
  local name = pandoc.utils.stringify(entry)
  if name:find("/") then
    local alt = name:match("([^/]+)%.%w+$") or name
    return { src = name, alt = alt }
  end
  return { src = "posts/images/" .. name .. ".png", alt = name .. " logo" }
end

function Pandoc(doc)
  local words = count_words(doc)
  -- Plain-text versions, taken before Code turns into raw HTML.
  local pagetitle = pandoc.utils.stringify(doc.meta.title or "")
  local description = pandoc.utils.stringify(doc.meta.desc or "")

  doc = doc:walk({ CodeBlock = CodeBlock, Code = Code, Cite = Cite, Table = Table })
  local meta = doc.meta
  meta.pagetitle = pagetitle
  meta.description = description

  local date = pandoc.utils.stringify(meta.date or "")
  local y, m, d = date:match("^(%d%d%d%d)%-(%d%d)%-(%d%d)$")
  if not y then
    error("date must be YYYY-MM-DD, got '" .. date .. "'")
  end
  meta.date = date
  meta.dateDisplay = string.format("%d %s, %s", tonumber(d), MONTHS[tonumber(m)], y)

  if meta.readTime == nil then
    meta.readTime = string.format("~%d min", math.max(1, math.floor(words / WORDS_PER_MINUTE + 0.5)))
  end

  if meta.bibtex == true then
    meta.bibtex = { year = y, month = MONTHS[tonumber(m)] }
  end

  local icons = {}
  for _, entry in ipairs(meta.icons or {}) do
    icons[#icons + 1] = icon(entry)
  end
  meta.icons = #icons > 0 and icons or nil

  meta.cites = has_cites
  -- `mathjax: true` covers math written inside raw HTML, which pandoc cannot see.
  meta.mathjax = meta.mathjax == true or has_math(doc)

  doc.meta = meta
  return doc
end

return { { Pandoc = Pandoc } }
