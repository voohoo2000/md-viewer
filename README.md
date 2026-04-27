# Local Markdown Viewer

Local Markdown Viewer 是一个轻量的 Edge / Chrome 浏览器插件，用来打开并渲染本地 Markdown 文件。

它不需要构建步骤，也不依赖 CDN 或 npm 包。下载项目后，可以直接在浏览器扩展管理页中加载使用。

## Features

- Render local `.md`, `.markdown`, `.mdown`, and `.mkd` files directly in the browser.
- Open a standalone viewer from the extension popup and choose a local Markdown file.
- Works offline with a bundled Markdown renderer.
- Supports common Markdown syntax including headings, paragraphs, links, images, lists, blockquotes, code blocks, inline code, tables, and horizontal rules.
- Compatible with Microsoft Edge and Google Chrome Manifest V3 extensions.

## Preview

The repository includes [sample.md](./sample.md), which can be used to test the extension after installation.

## Installation

1. Open `edge://extensions` or `chrome://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select this project folder.
5. Open the extension details page and enable **Allow access to file URLs**.

The last step is required because browsers block extensions from reading `file://` pages unless this permission is enabled manually.

## Usage

There are two ways to view Markdown files:

1. Drag a local Markdown file into Edge or Chrome, or open it with the browser.
2. Click the extension icon, choose **Open Markdown**, and select a local Markdown file.

## Project Structure

```text
.
├── manifest.json   # Chrome/Edge extension manifest
├── content.js      # Detects local Markdown files and renders them
├── markdown.js     # Bundled Markdown renderer
├── viewer.html     # Standalone Markdown viewer page
├── viewer.js       # File picker rendering logic
├── viewer.css      # Markdown viewer styles
├── popup.html      # Extension popup
├── popup.js        # Popup behavior
├── popup.css       # Popup styles
└── sample.md       # Example Markdown file
```

## Development

This extension is intentionally build-free. After editing files, reload the unpacked extension from the browser extensions page and refresh the Markdown file or viewer tab.

## Markdown Support

The built-in renderer supports common Markdown features, but it is intentionally small. It is suitable for local viewing and simple documents. Advanced Markdown extensions such as task lists, footnotes, Mermaid diagrams, and syntax highlighting are not included yet.

## License

MIT
