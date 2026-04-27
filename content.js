(function () {
  "use strict";

  const markdownExtension = /\.(md|markdown|mdown|mkd)$/i;

  function readPlainTextDocument() {
    const pre = document.body && document.body.querySelector("pre");
    if (pre && document.body.children.length === 1) {
      return pre.textContent || "";
    }

    return document.body ? document.body.innerText || document.body.textContent || "" : "";
  }

  function renderFileMarkdown() {
    const path = decodeURIComponent(window.location.pathname);
    if (!markdownExtension.test(path)) {
      return;
    }

    const rawMarkdown = readPlainTextDocument();
    const title = path.split("/").pop() || "Markdown";
    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = chrome.runtime.getURL("viewer.css");
    document.head.appendChild(stylesheet);

    document.documentElement.classList.add("lmv-file-page");
    document.title = `${title} - Markdown Viewer`;
    document.body.innerHTML = `
      <main class="lmv-shell">
        <header class="lmv-header">
          <div>
            <p class="lmv-kicker">Local Markdown</p>
            <h1>${window.LocalMarkdown.escapeHtml(title)}</h1>
          </div>
          <a class="lmv-open-link" href="${window.LocalMarkdown.escapeHtml(window.location.href)}" download>Save</a>
        </header>
        <article class="lmv-markdown">${window.LocalMarkdown.render(rawMarkdown)}</article>
      </main>
    `;
  }

  renderFileMarkdown();
})();
