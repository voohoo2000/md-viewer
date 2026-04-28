# Markdown Viewer 示例

这是一个用于测试本地 Markdown 查看插件的示例文件。你可以把这个文件拖到 Edge 或 Chrome 中打开，查看渲染效果。

## 基础格式

普通段落支持 **粗体**、*斜体*、~~删除线~~、`行内代码`，也支持 [OpenAI](https://openai.com) 这样的链接。

> 这是一段引用文字。
> 它可以用于突出说明、备注或摘录。

## 列表

- 打开浏览器扩展管理页
- 加载当前项目目录
- 开启“允许访问文件网址”
- 打开这个 `sample.md`

1. 第一步
   ```js
   function greet(name) {
     return `Hello, ${name}!`;
   }

   console.log(greet("Markdown"));
   ```
2. 第二步
   ```js
   function greet(name) {
     return `Hello, ${name}!`;
   }

   console.log(greet("Markdown"));
   ```
3. 第三步

## 代码块

```js
function greet(name) {
  return `Hello, ${name}!`;
}

console.log(greet("Markdown"));
```

## 表格

| 功能 | 状态 | 说明 |
| --- | --- | --- |
| 标题 | 支持 | `#` 到 `######` |
| 列表 | 支持 | 有序和无序列表 |
| 表格 | 支持 | 简单 Markdown 表格 |
| 代码块 | 支持 | 三个反引号包裹 |

## 分割线

---

## 图片

如果 Markdown 里引用同目录图片，也可以这样写：

```md
![图片说明](./example.png)
```

当前示例没有附带图片文件，所以这里只展示写法。
