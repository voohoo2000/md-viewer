(function () {
  "use strict";

  const fileInput = document.getElementById("fileInput");
  const rendered = document.getElementById("rendered");
  const fileTitle = document.getElementById("fileTitle");

  function renderMarkdown(name, markdown) {
    fileTitle.textContent = name || "Markdown Viewer";
    document.title = `${fileTitle.textContent} - Markdown Viewer`;
    rendered.classList.remove("lmv-empty");
    rendered.innerHTML = window.LocalMarkdown.render(markdown);
  }

  fileInput.addEventListener("change", () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.addEventListener("load", () => renderMarkdown(file.name, reader.result || ""));
    reader.readAsText(file);
  });
})();
