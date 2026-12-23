# Lee Studio

[打开网站](https://lllygkj33-creator.github.io/lee-studio/) · GEO 研究与实战

## GEO 研究与实战 · 六章课程

| 章节 | 演示动画 | 执行细节 |
| --- | --- | --- |
| 第一章　构建共识语义场 | [01–07](https://lllygkj33-creator.github.io/lee-studio/#lesson/01) | [查看步骤](https://lllygkj33-creator.github.io/lee-studio/#practice/01) |
| 第二章　语义对齐与筛选 | [08–11](https://lllygkj33-creator.github.io/lee-studio/#lesson/08) | [查看步骤](https://lllygkj33-creator.github.io/lee-studio/#practice/08) |
| 第三章　多源证据与可靠性 | [12–16](https://lllygkj33-creator.github.io/lee-studio/#lesson/12) | [查看步骤](https://lllygkj33-creator.github.io/lee-studio/#practice/12) |
| 第四章　知识图谱与结构洞 | [17–21](https://lllygkj33-creator.github.io/lee-studio/#lesson/17) | [查看步骤](https://lllygkj33-creator.github.io/lee-studio/#practice/17) |
| 第五章　信息增益与发布决策 | [22–25](https://lllygkj33-creator.github.io/lee-studio/#lesson/22) | [查看步骤](https://lllygkj33-creator.github.io/lee-studio/#practice/22) |
| 第六章　主动创造信息增益 | [26–28](https://lllygkj33-creator.github.io/lee-studio/#lesson/26) | [查看步骤](https://lllygkj33-creator.github.io/lee-studio/#practice/26) |

第六章是 Lee Studio 的编辑实践。以 KTC 双电脑办公和 Divoom 像素屏为例，学习[设计原创实验](https://lllygkj33-creator.github.io/lee-studio/#lesson/26)、[发现可视化机会](https://lllygkj33-creator.github.io/lee-studio/#lesson/27)和[按七类文章意图选择交互组件](https://lllygkj33-creator.github.io/lee-studio/#lesson/28)。[gain.js](assets/gain.js) 保存 15 个交互演示和七类文章的 21 个读者情境，分别展示继续阅读、进入商品页或沿用现有方案的条件。所有模拟在浏览器内完成，不代表产品实测。

第 08–25 节以虚构的隔墙测距记录展示 [CN121764975B](https://patents.google.com/patent/CN121764975B/zh) 中的 S2 至 S4。分章和编号按教学需要划分。示例阈值、简化计算、写稿步骤及补充复核方法用于教学，未训练或调用模型，未执行实际审稿或发布。第 25 节的证据包在浏览器中生成。

- [course-scenes.js](assets/course-scenes.js) 绘制第 02–06 章的 SVG 动画。[course-labs.js](assets/course-labs.js) 管理独立练习与证据包。动画始终沿用基准数据，练习只改变当前对照。

[演示动画](https://lllygkj33-creator.github.io/lee-studio/#lesson/01) 和 [执行细节](https://lllygkj33-creator.github.io/lee-studio/#practice/01) 共用 01 至 28 的步骤编号。桌面左侧按章节排列 01 至 28 的目录，手机点「目录」展开。第 01 步执行细节含六个小节，从[读取网页](https://lllygkj33-creator.github.io/lee-studio/#practice/01)到[导出与验收](https://lllygkj33-creator.github.io/lee-studio/#practice/01/06)。每段动画有四幕，播完自动停住。动画中的产品场景、测试记录、模型输出和搜索排名均为教学模拟。第 01 步的执行记录另外标注了真实快照与人工样例。

- [index.html](index.html) 存放步骤下方的正文与图表结构。
- [field-player.js](assets/field-player.js) 管理网址、动画、字幕和执行说明。[field-labs.js](assets/field-labs.js) 处理各段练习和图表计算。[field.css](assets/field.css) 管理样式。
- 旧文章和搜索保存在[原站资料库](https://lllygkj33-creator.github.io/lee-studio/library.html#home)。原来的文章链接仍可打开。

## 执行记录 01 · 提取独立英文观点

[打开第 01 步](https://lllygkj33-creator.github.io/lee-studio/#practice/01) · [英文 Prompt](practice/01/prompt.txt) · [两行 JSONL 样例](practice/01/candidates.example.jsonl)

**v0.1　清洗与格式试验**　使用 [Momcozy 监视器续航文章](https://momcozy.com/blogs/babycare/how-long-does-a-baby-monitor-battery-last) 的一份本地 HTML 快照，样本编号为 MC01-v1。网页可能更新。此处记录的是单份快照的结果。

- 用 Beautiful Soup 选中正文，移除商品轮播及其中 5 张商品卡。121 个段落标签里有 82 个在表格内。保留 39 个普通段落（含 9 个 FAQ 回答）、23 条列表项和 5 张表的 19 条数据行。表头跟随每行。各类按阅读顺序分别从 1 编号，H2 和 H3 保留为上下文。
- 从 P029 取两段短引文，手工编写两条英文候选句。分别验证原文片段唯一匹配、型号与来源字段、已有 JSONL 解析器兼容性。未跑整篇 GPT、NLI 或向量化，未导入正式库。
- 程序将目标块与必要上下文交给 GPT，要求一个目标对应一条处理结果，观点数可为零。模型只返回候选句和证据等中间信息。程序对照本地快照校验，补齐来源，输出每行一条观点的 JSONL。多段证据用 location 列出编号，passage 按原顺序拼接摘录。处理状态和异常原因单独记录，避免给导入器传入不支持的字段。
- 下一轮固定版本和模型，抽查 P029、T005.R03、FAQ。核对所有目标块是否都有处理结果，再记录漏拆、误拆、待复核数量及修改理由。保留原文快照、来源信息、正文块、逐次返回和审阅记录在本机，公开仓库只放说明与少量样例。

## 在 GitHub 向资料库发布交互文章

1. 复制 [交互文章模板](_templates/interactive.html) 的源码。模板本身不会出现在网站中。
2. 在仓库首页选择 **Add file → Create new file**，文件名填 `_posts/YYYY-MM-DD-英文短名.html`，例如 `_posts/2026-12-21-source-coverage.html`。每篇使用不同的英文短名，避开 home、favorites 和下方栏目代号。
3. 粘贴源码，修改顶部的 `title`、`section` 和 HTML 中的 `<title>`。将完整 HTML 放在 `{% raw %}` 与 `{% endraw %}` 之间，可以直接写 CSS、JavaScript、表单控件和图表。
4. 将文件提交到 `main`。GitHub Pages 构建完成后，文章会自动出现在资料库首页和所属栏目。

| 栏目 | section |
| --- | --- |
| 共识语义场 | consensus |
| 语义对齐与筛选 | alignment |
| 结构洞 | holes |
| 案例 | cases |
| 论文解读 | papers |
| YG 门控方法解读 | yg |

「论文解读」里六份资料按模板字段 `order` 的 1 至 6 排列，同一天发布时数字小的排在前面。「YG 门控方法解读」直接打开短名为 `yg-gate` 的专利解读。

## 每一节怎么讲

面向熟悉 SEO、刚开始学语言模型的读者。用中文解释思路，查询、原始材料、候选句和模型输入采用英文，句法检查与原意核对只判断英文。把搜索词理解、句法分析和事实验证分开讲。第二组示范为 [依存句法分析](_posts/2026-12-21-dependency-check.html) 和 [YG 第二步](_posts/2026-12-21-yg-dependency.html)。

对照 YG 专利讲解时，分清专利原文、教学参数和本站补充。动画与执行说明共享同一份案例数据。

- 开头先问一个读者会碰到的问题。像和同事聊天一样，用一两句话说明这一步要解决什么。先举例，再给术语。
- 用同一个具体案例走完一节。把原文、AI 的回答和编辑的判断分清楚，标明改编、模拟数据和实际来源。
- 在最容易看不懂的地方加交互。让读者能对照原句、做选择或改一个条件，当场看到结果和通俗解释。给出重试或直接看答案的入口。
- 需要公式时先代入一组数字。把进一步的论文与专利细节放入可展开的补充阅读，保留原文链接。
- 结尾告诉读者这一步得到了什么、还不能证明什么，以及拿自己的文章怎么做。参考[第一节的示范](https://lllygkj33-creator.github.io/lee-studio/#atomic-claims)。

## HTML 编写约定

- 每篇使用一个 .html 文件。保留开头的两行 `---` 分隔线及中间的文章信息，保持 `layout: none`。索引只收录扩展名为 .html 的文章。
- 阅读页显示文章标题和日期，正文可直接从 `<h2>` 开始。`<h2>` 和 `<h3>` 会生成右侧目录。读者也可以选择「独立打开」查看原始页面。
- 文章在独立的同源 iframe 中运行。样式、变量和事件与站点分开，脚本仍有同源访问权限。只提交可信代码，不要把密钥、客户隐私或未授权数据写入公开仓库。
- 文章网址位于 `/lee-studio/posts/` 下。建议把资源放在仓库的 `assets/` 目录，在文章里使用 `../assets/文件名`。长文用内容自然撑开高度，避免让整个页面的高度随视口不断增加。
- 搜索使用构建时的标题和正文文本，不会执行文章脚本。访客打开文章时才运行交互。收藏标记仅存于访客浏览器中。
