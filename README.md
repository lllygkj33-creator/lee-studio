# Lee Studio

[打开网站](https://lllygkj33-creator.github.io/lee-studio/) · GEO 研究与实战

这是公开的 GitHub Pages 站点。代码采用 MIT 许可。研究与实战文章保存在仓库中，提交历史也会公开，请先移除客户隐私、密钥和未获授权的数据。

## 发布文章

1. 在 GitHub 仓库首页选择 **Add file → Create new file**，文件名填 `_posts/YYYY-MM-DD-英文短名.md`，例如 `_posts/2026-12-21-first-study.md`。短名须全站唯一。
2. 在文件开头按下方模板填写标题和栏目，在第二条 `---` 分隔线之后用 Markdown 写正文。二、三级标题会自动生成页内目录。
3. 将更改提交到 `main`，或通过拉取请求合并到 `main`。GitHub Pages 构建完成后，文章会显示在首页和对应栏目。

| 栏目 | section |
| --- | --- |
| 共识语义场 | consensus |
| 结构洞 | holes |
| 多源证据交叉 | evidence |
| 案例 | cases |

```yaml
---
title: "文章标题"
section: consensus
---
```

## 站点结构

GitHub Pages 从 main 根目录构建。Jekyll 将文章转换成 HTML 并汇总到 articles.json。搜索在浏览器内完成。收藏只记录文章标识，按浏览器区分。无需配置令牌或数据库。
