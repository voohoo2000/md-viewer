(function () {
  "use strict";

  const escapes = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  };

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => escapes[char]);
  }

  function escapeAttribute(value) {
    return escapeHtml(value).replace(/`/g, "&#96;");
  }

  const keywordGroups = {
    bash: new Set([
      "case",
      "do",
      "done",
      "elif",
      "else",
      "esac",
      "fi",
      "for",
      "function",
      "if",
      "in",
      "select",
      "then",
      "until",
      "while"
    ]),
    css: new Set([
      "and",
      "from",
      "important",
      "not",
      "only",
      "or",
      "screen",
      "to"
    ]),
    js: new Set([
      "async",
      "await",
      "break",
      "case",
      "catch",
      "class",
      "const",
      "continue",
      "debugger",
      "default",
      "delete",
      "do",
      "else",
      "export",
      "extends",
      "finally",
      "for",
      "from",
      "function",
      "if",
      "import",
      "in",
      "instanceof",
      "let",
      "new",
      "of",
      "return",
      "static",
      "super",
      "switch",
      "this",
      "throw",
      "try",
      "typeof",
      "var",
      "void",
      "while",
      "with",
      "yield"
    ]),
    python: new Set([
      "and",
      "as",
      "assert",
      "async",
      "await",
      "break",
      "class",
      "continue",
      "def",
      "del",
      "elif",
      "else",
      "except",
      "False",
      "finally",
      "for",
      "from",
      "global",
      "if",
      "import",
      "in",
      "is",
      "lambda",
      "None",
      "nonlocal",
      "not",
      "or",
      "pass",
      "raise",
      "return",
      "True",
      "try",
      "while",
      "with",
      "yield"
    ])
  };

  const jsLikeLanguages = new Set(["js", "javascript", "jsx", "ts", "typescript", "tsx"]);
  const highlightedLanguages = new Set(["bash", "css", "js", "json", "markup", "python"]);

  function normalizeLanguage(value) {
    const language = String(value || "").toLowerCase();
    if (jsLikeLanguages.has(language)) {
      return "js";
    }
    if (language === "py") {
      return "python";
    }
    if (language === "sh" || language === "shell" || language === "zsh") {
      return "bash";
    }
    if (language === "html" || language === "xml" || language === "svg") {
      return "markup";
    }
    return language;
  }

  function token(type, value) {
    return `<span class="lmv-token-${type}">${escapeHtml(value)}</span>`;
  }

  function readWhile(source, start, pattern) {
    let cursor = start;
    while (cursor < source.length && pattern.test(source[cursor])) {
      cursor += 1;
    }
    return cursor;
  }

  function readLineComment(source, start) {
    const end = source.indexOf("\n", start);
    return end === -1 ? source.length : end;
  }

  function readBlockComment(source, start) {
    const end = source.indexOf("*/", start + 2);
    return end === -1 ? source.length : end + 2;
  }

  function readQuotedString(source, start) {
    const quote = source[start];
    let cursor = start + 1;

    while (cursor < source.length) {
      if (source[cursor] === "\\") {
        cursor += 2;
        continue;
      }
      if (source[cursor] === quote) {
        return cursor + 1;
      }
      cursor += 1;
    }

    return cursor;
  }

  function highlightMarkup(source) {
    let html = "";
    let cursor = 0;
    const tagPattern = /<\/?[A-Za-z][\w:-]*(?:\s+[^<>]*?)?>/g;
    let match = tagPattern.exec(source);

    while (match) {
      html += escapeHtml(source.slice(cursor, match.index));

      const tagParts = match[0].match(/^(<\/?)([A-Za-z][\w:-]*)(.*?)(>)$/);
      if (tagParts) {
        const [, open, name, attrs, close] = tagParts;
        const highlightedAttrs = attrs.replace(/([A-Za-z_:][\w:.-]*)(=)("[^"]*"|'[^']*'|[^\s>]+)/g, (_attr, attrName, eq, attrValue) => {
          return `${token("attr", attrName)}${eq}${token("string", attrValue)}`;
        });
        html += `${token("punctuation", open)}${token("tag", name)}${highlightedAttrs}${token("punctuation", close)}`;
      } else {
        html += escapeHtml(match[0]);
      }

      cursor = match.index + match[0].length;
      match = tagPattern.exec(source);
    }

    html += escapeHtml(source.slice(cursor));
    return html;
  }

  function highlightJson(source) {
    return source.replace(
      /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|-?\b\d+(?:\.\d+)?(?:e[+-]?\d+)?\b/gi,
      (match, stringValue, colon, literal) => {
        if (stringValue) {
          return colon ? `${token("property", stringValue)}${colon}` : token("string", stringValue);
        }
        if (literal) {
          return token("keyword", literal);
        }
        return token("number", match);
      }
    );
  }

  function highlightCode(source, language) {
    const normalized = normalizeLanguage(language);

    if (!normalized) {
      return escapeHtml(source);
    }
    if (!highlightedLanguages.has(normalized)) {
      return escapeHtml(source);
    }
    if (normalized === "markup") {
      return highlightMarkup(source);
    }
    if (normalized === "json") {
      return highlightJson(source);
    }

    const keywords = keywordGroups[normalized] || keywordGroups.js;
    let cursor = 0;
    let html = "";

    while (cursor < source.length) {
      const current = source[cursor];
      const next = source[cursor + 1];

      if ((normalized === "js" || normalized === "css") && current === "/" && next === "*") {
        const end = readBlockComment(source, cursor);
        html += token("comment", source.slice(cursor, end));
        cursor = end;
        continue;
      }

      if (normalized === "js" && current === "/" && next === "/") {
        const end = readLineComment(source, cursor);
        html += token("comment", source.slice(cursor, end));
        cursor = end;
        continue;
      }

      if ((normalized === "python" || normalized === "bash") && current === "#") {
        const end = readLineComment(source, cursor);
        html += token("comment", source.slice(cursor, end));
        cursor = end;
        continue;
      }

      if (current === '"' || current === "'" || (normalized === "js" && current === "`")) {
        const end = readQuotedString(source, cursor);
        html += token("string", source.slice(cursor, end));
        cursor = end;
        continue;
      }

      if (/\d/.test(current)) {
        const number = source.slice(cursor).match(/^(?:0x[\da-f]+|\d+(?:\.\d+)?(?:e[+-]?\d+)?)/i);
        if (number) {
          html += token("number", number[0]);
          cursor += number[0].length;
          continue;
        }
      }

      if (/[A-Za-z_$-]/.test(current)) {
        const end = readWhile(source, cursor, /[\w$-]/);
        const word = source.slice(cursor, end);
        const after = source.slice(end).match(/^\s*\(/);

        if (keywords.has(word)) {
          html += token("keyword", word);
        } else if (word === "true" || word === "false" || word === "null" || word === "undefined") {
          html += token("keyword", word);
        } else if (after) {
          html += token("function", word);
        } else if (normalized === "css" && source[end] === ":") {
          html += token("property", word);
        } else {
          html += escapeHtml(word);
        }
        cursor = end;
        continue;
      }

      if (/[{}()[\].,;:+*/%=<>!|&?-]/.test(current)) {
        html += token("punctuation", current);
      } else {
        html += escapeHtml(current);
      }
      cursor += 1;
    }

    return html;
  }

  function slugify(value) {
    return value
      .toLowerCase()
      .replace(/<[^>]*>/g, "")
      .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80);
  }

  function renderInline(source) {
    let text = escapeHtml(source);
    const codeTokens = [];

    text = text.replace(/`([^`]+)`/g, (_match, code) => {
      const token = `\u0000CODE${codeTokens.length}\u0000`;
      codeTokens.push(`<code>${code}</code>`);
      return token;
    });

    text = text.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g, (_match, alt, url, title) => {
      const src = escapeAttribute(url);
      const caption = escapeAttribute(alt);
      const titlePart = title ? ` title="${escapeAttribute(title)}"` : "";
      return `<img src="${src}" alt="${caption}"${titlePart}>`;
    });

    text = text.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g, (_match, label, url, title) => {
      const href = escapeAttribute(url);
      const titlePart = title ? ` title="${escapeAttribute(title)}"` : "";
      return `<a href="${href}"${titlePart}>${label}</a>`;
    });

    text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    text = text.replace(/__([^_]+)__/g, "<strong>$1</strong>");
    text = text.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
    text = text.replace(/(^|[^_])_([^_\n]+)_/g, "$1<em>$2</em>");
    text = text.replace(/~~([^~]+)~~/g, "<del>$1</del>");

    codeTokens.forEach((html, index) => {
      text = text.replace(`\u0000CODE${index}\u0000`, html);
    });

    return text;
  }

  function isTableDivider(line) {
    return /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line);
  }

  function splitTableRow(line) {
    return line
      .trim()
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((cell) => cell.trim());
  }

  function renderTable(lines, start) {
    const headers = splitTableRow(lines[start]);
    let cursor = start + 2;
    const rows = [];

    while (cursor < lines.length && lines[cursor].includes("|") && lines[cursor].trim()) {
      rows.push(splitTableRow(lines[cursor]));
      cursor += 1;
    }

    const headHtml = headers.map((cell) => `<th>${renderInline(cell)}</th>`).join("");
    const bodyHtml = rows
      .map((row) => `<tr>${row.map((cell) => `<td>${renderInline(cell)}</td>`).join("")}</tr>`)
      .join("");

    return {
      html: `<table><thead><tr>${headHtml}</tr></thead><tbody>${bodyHtml}</tbody></table>`,
      next: cursor
    };
  }

  function getListMatch(line) {
    const ordered = line.match(/^( {0,3})(\d{1,9})([.)])([ \t]+)(.*)$/);
    if (ordered) {
      return {
        ordered: true,
        indent: ordered[1].length,
        number: Number(ordered[2]),
        markerWidth: ordered[2].length + ordered[3].length + ordered[4].length,
        body: ordered[5]
      };
    }

    const unordered = line.match(/^( {0,3})([-*+])([ \t]+)(.*)$/);
    if (unordered) {
      return {
        ordered: false,
        indent: unordered[1].length,
        number: null,
        markerWidth: unordered[2].length + unordered[3].length,
        body: unordered[4]
      };
    }

    return null;
  }

  function leadingSpaces(line) {
    const match = line.match(/^ */);
    return match ? match[0].length : 0;
  }

  function isBlockStart(line) {
    return (
      /^( {0,3})(#{1,6})\s+/.test(line) ||
      /^( {0,3})(`{3,}|~{3,})/.test(line) ||
      /^( {0,3})>\s?/.test(line) ||
      getListMatch(line) ||
      /^ {0,3}---+\s*$/.test(line)
    );
  }

  function removeIndent(line, size) {
    let cursor = 0;
    let removed = 0;

    while (cursor < line.length && removed < size) {
      if (line[cursor] === " ") {
        removed += 1;
        cursor += 1;
        continue;
      }
      if (line[cursor] === "\t") {
        removed += 4;
        cursor += 1;
        continue;
      }
      break;
    }

    return line.slice(cursor);
  }

  function trimListItemHtml(html) {
    const trimmed = html.trim();
    const paragraph = trimmed.indexOf("\n") === -1 ? trimmed.match(/^<p>([\s\S]*)<\/p>$/) : null;
    return paragraph ? paragraph[1] : trimmed;
  }

  function renderList(lines, start) {
    const first = getListMatch(lines[start]);
    const tag = first.ordered ? "ol" : "ul";
    const listIndent = first.indent;
    const contentIndent = listIndent + first.markerWidth;
    const items = [];
    let cursor = start;

    while (cursor < lines.length) {
      const marker = getListMatch(lines[cursor]);
      if (!marker || marker.ordered !== first.ordered || marker.indent !== listIndent) {
        break;
      }

      const itemLines = [marker.body];
      cursor += 1;

      while (cursor < lines.length) {
        const current = lines[cursor];
        const nextMarker = getListMatch(current);

        if (nextMarker && nextMarker.ordered === first.ordered && nextMarker.indent === listIndent) {
          break;
        }

        if (!current.trim()) {
          itemLines.push(lines[cursor]);
          cursor += 1;
          continue;
        }

        if (nextMarker && nextMarker.indent <= listIndent) {
          break;
        }

        if (leadingSpaces(current) >= contentIndent) {
          itemLines.push(removeIndent(current, contentIndent));
          cursor += 1;
          continue;
        }

        if (leadingSpaces(current) <= listIndent && isBlockStart(current)) {
          break;
        }

        itemLines.push(current.trim());
        cursor += 1;
      }

      items.push(`<li>${trimListItemHtml(renderMarkdown(itemLines.join("\n")))}</li>`);
    }

    const startAttribute = first.ordered && first.number !== 1 ? ` start="${first.number}"` : "";
    return {
      html: `<${tag}${startAttribute}>${items.join("")}</${tag}>`,
      next: cursor
    };
  }

  function renderMarkdown(source) {
    const lines = String(source).replace(/\r\n?/g, "\n").split("\n");
    const html = [];
    let index = 0;

    while (index < lines.length) {
      const line = lines[index];

      if (!line.trim()) {
        index += 1;
        continue;
      }

      const fence = line.match(/^( {0,3})(`{3,}|~{3,})\s*([^`]*)$/);
      if (fence) {
        const fenceIndent = fence[1].length;
        const marker = fence[2];
        const info = fence[3].trim().split(/\s+/)[0];
        const language = info ? ` class="language-${escapeAttribute(info)}"` : "";
        const code = [];
        index += 1;
        while (index < lines.length && !new RegExp(`^ {0,3}${marker[0]}{${marker.length},}\\s*$`).test(lines[index])) {
          code.push(removeIndent(lines[index], fenceIndent));
          index += 1;
        }
        index += index < lines.length ? 1 : 0;
        html.push(`<pre><code${language}>${highlightCode(code.join("\n"), info)}</code></pre>`);
        continue;
      }

      const heading = line.match(/^ {0,3}(#{1,6})\s+(.+)$/);
      if (heading) {
        const level = heading[1].length;
        const body = renderInline(heading[2].trim());
        const id = slugify(body);
        html.push(`<h${level}${id ? ` id="${id}"` : ""}>${body}</h${level}>`);
        index += 1;
        continue;
      }

      if (/^ {0,3}>\s?/.test(line)) {
        const quote = [];
        while (index < lines.length && /^ {0,3}>\s?/.test(lines[index])) {
          quote.push(lines[index].replace(/^ {0,3}>\s?/, ""));
          index += 1;
        }
        html.push(`<blockquote>${renderMarkdown(quote.join("\n"))}</blockquote>`);
        continue;
      }

      if (getListMatch(line)) {
        const list = renderList(lines, index);
        html.push(list.html);
        index = list.next;
        continue;
      }

      if (index + 1 < lines.length && lines[index].includes("|") && isTableDivider(lines[index + 1])) {
        const table = renderTable(lines, index);
        html.push(table.html);
        index = table.next;
        continue;
      }

      if (/^ {0,3}---+\s*$/.test(line)) {
        html.push("<hr>");
        index += 1;
        continue;
      }

      const paragraph = [line.trim()];
      index += 1;
      while (
        index < lines.length &&
        lines[index].trim() &&
        !/^ {0,3}(#{1,6})\s+/.test(lines[index]) &&
        !/^ {0,3}(`{3,}|~{3,})/.test(lines[index]) &&
        !/^ {0,3}>\s?/.test(lines[index]) &&
        !getListMatch(lines[index])
      ) {
        paragraph.push(lines[index].trim());
        index += 1;
      }
      html.push(`<p>${renderInline(paragraph.join(" "))}</p>`);
    }

    return html.join("\n");
  }

  window.LocalMarkdown = {
    render: renderMarkdown,
    escapeHtml
  };
})();
