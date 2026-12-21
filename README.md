# Lee Studio

[打开网站](https://lllygkj33-creator.github.io/lee-studio/) · GEO 研究与实战

## 在 GitHub 发布交互文章

1. 复制 [交互文章模板](_templates/interactive.html) 的源码。模板本身不会出现在网站中。
2. 在仓库首页选择 **Add file → Create new file**，文件名填 `_posts/YYYY-MM-DD-英文短名.html`，例如 `_posts/2026-12-21-source-coverage.html`。每篇使用不同的英文短名，避开 home、favorites 和下方栏目代号。
3. 粘贴源码，修改顶部的 `title`、`section` 和 HTML 中的 `<title>`。将完整 HTML 放在 `{% raw %}` 与 `{% endraw %}` 之间，可以直接写 CSS、JavaScript、表单控件和图表。
4. 将文件提交到 `main`。GitHub Pages 构建完成后，文章会自动出现在首页和所属栏目。

| 栏目 | section |
| --- | --- |
| 共识语义场 | consensus |
| 结构洞 | holes |
| 多源证据交叉 | evidence |
| 案例 | cases |
| 论文解读 | papers |
| YG 门控方法解读 | yg |

「论文解读」里六份资料按模板字段 `order` 的 1 至 6 排列，同一天发布时数字小的排在前面。「YG 门控方法解读」直接打开短名为 `yg-gate` 的专利解读。

## HTML 编写约定

- 每篇使用一个 .html 文件。保留开头的两行 `---` 分隔线及中间的文章信息，保持 `layout: none`。索引只收录扩展名为 .html 的文章。
- 阅读页显示文章标题和日期，正文可直接从 `<h2>` 开始。`<h2>` 和 `<h3>` 会生成右侧目录。读者也可以选择「独立打开」查看原始页面。
- 文章在独立的同源 iframe 中运行。样式、变量和事件与站点分开，脚本仍有同源访问权限。只提交可信代码，不要把密钥、客户隐私或未授权数据写入公开仓库。
- 文章网址位于 `/lee-studio/posts/` 下。建议把资源放在仓库的 `assets/` 目录，在文章里使用 `../assets/文件名`。长文用内容自然撑开高度，避免让整个页面的高度随视口不断增加。
- 搜索使用构建时的标题和正文文本，不会执行文章脚本。访客打开文章时才运行交互。收藏标记仅存于访客浏览器中。
