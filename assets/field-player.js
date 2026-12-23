(()=>{
  'use strict';
  const app=document.getElementById('ls-film');
  const $=suffix=>app.querySelector('#ls-'+suffix);
  const put=(id,v)=>$(id).textContent=v;
  const source='In T1, the battery powered the camera for 12 hours with night vision off and 9 hours with it on.';
  const claimA='In T1, the battery powered the camera for 12 hours with night vision off.';
  const claimB='In T1, the battery powered the camera for 9 hours with night vision on.';
  const clips=[
    ['从英文原文|提取独立观点','观点提取','一句话里，到底有几个可以核实的结果？',[
      '假设我们找到一篇相机续航测试。给它编个号 A，把这段原文标成 P03，以后随时能找回来。',
      '看这两个数。关掉夜视能用 12 小时，打开夜视能用 9 小时。它们可以分别核对。',
      '把两个结果分开。第二个结果里的 it 指夜视，所以要把夜视和相机、电池、测试编号一起补回来。',
      '得到两条候选观点 A1、A2。每条都能单独读懂，也都能回到 A 的第 3 段。下一段跟着 A2 走。'
    ],'把英文段落交给 GPT', '文章 A · P03　'+source,'GPT 提示词','Split the passage into independently verifiable English claims. Resolve pronouns using the passage only. Retain the test ID, device, conditions, numbers, units and source ID. Do not infer causes.',
    ['A1 · A/P03　'+claimA,'A2 · A/P03　'+claimB],'单独读 A2，能说清哪次测试、谁给谁供电、夜视开还是关、持续多久。不要擅自补上“所有型号都如此”。'],
    ['用依存句法|检查句子结构','依存句法','只拿出 A2，别人还知道谁给谁供电吗？',[
      '先找这句英文里的动作。powered 在这里是“供电”，是整句话的中心词。',
      '谁在供电？找到了 battery。箭头把这个主语连到动作上。',
      '给谁供电？补上 camera。9 小时和开启夜视是这次测试的时长与条件。',
      '现在句子讲完整了。就算把 9 写成 12，句子照样通顺，所以还要查原文。'
    ],'读取英文词与词之间的关系','A2　'+claimB,'英文解析器','对英文候选句做依存分析。示例里查找中心动词、主语和宾语。没有明确宾语的句型需要另行判断，缺项先标记复核。',
    ['powered   →   root   ·   中心动词','battery   →   nsubj   ·   主语','camera    →   obj    ·   宾语'],'仅截取 powered the camera 会丢失主语。完整 A2 通过结构初筛。这个结果不代表 9 小时已经核实。'],
    ['用 NLI 核对|候选句与原文','NLI 原意核对','12 和 9 都在原文里，为什么还会写错？',[
      '原文里有两组配对。关夜视对应 12 小时，开夜视对应 9 小时。现在只核对打开夜视的 A2。',
      '假设提取时抄成了“开启夜视能用 12 小时”。数字没编，搭配却错了。',
      '把开启夜视的原文和候选句贴在一起。一个写 9，一个写 12，模拟 NLI 判为冲突，先拦住。',
      '改回 9 小时，再核对一次。现在原文支持 A2。这里核对的是忠实转述，产品实际表现还要另查。'
    ],'拿原文和候选句配成一对','前提　'+source,'本地 NLI','固定前提，分别用两条英文候选作假设。核对主体、条件、数字和单位，记录支持、中立及冲突三项概率。',
    ['错误版 · '+claimB.replace('9 hours','12 hours')+'  → 冲突','修订版 · '+claimB+'  → 支持'],'对照 P03 的原始读数。若原文没说开夜视的数据，就标为信息不足，不要直接判成冲突。'],
    ['用 BGE 生成|观点语义向量','语义向量化','以后搜“夜视能撑多久”，怎么找到 A2？',[
      '把通过核对的英文 A2 送入 BGE。先保留原句和出处，方便找到后回看。',
      '模型给出一串数字，用它表示这句话的语义。这里把向量缩成 4 个数，便于观察。',
      '再把英文问题转成向量，用余弦相似度找方向接近的旧句。A2 比另一条更贴近开夜视的条件。',
      '程序找到了 A2。打开原句才能读出 9 小时，0.98 只是相似度，不是 98% 可信。'
    ],'给英文观点建一个可检索的索引','A1、A2 的完整英文句子及各自的来源 ID。','本地 BGE','用同一套模型和编码规则处理查询与观点。保留向量、原文、来源 ID 与模型版本。教学向量只展示四维。',
    ['A2   [0.8, 0.4, 0.4, 0.2]','A1   [0.6, 0.1, 0.7, 0.3]','查询  [0.9, 0.5, 0.3, 0.1]'],'用 How long does the camera run with night vision on? 检索，确认 A2 排在 A1 前，且点回 A/P03 能查到原文。'],
    ['按搜索排名|分配文章权重','排名衰减','前三篇文章，对整体结果各有多大影响？',[
      '同一个搜索问题，我们采集了 A、B、C 三篇文章。还记得 A 吗？刚才的两条观点都来自它。',
      '假设每往后一名，分量减半。先给 A 四票，再给 B 两票、C 一票。',
      '一共七票。每篇的票数除以七，就得到它在整个样本中的权重。',
      'A 占约 57.1%。下一步要拿它乘上 A 自己的话题比例。排名不会让这篇文章的结论自动变真。'
    ],'从搜索位置计算文章权重','同一查询、地区和采集时间下，已去重的搜索结果 A、B、C。','程序计算','本例每下降一名分量减半，原始值为 1、0.5、0.25。把每项除以总和，等价于将 4、2、1 分别除以 7。',
    ['A    4 / 7     57.1%','B    2 / 7     28.6%','C    1 / 7     14.3%'],'三项未舍入权重之和为 1。换一次采样要保留日期与排名，避免把一次结果当成固定规律。'],
    ['合并各篇分布|算出整体占比','共识语义分布','三篇文章合在一起，有多少在谈续航？',[
      '同一句可以同时谈续航和夜视。把句向量与两个话题比较，再做软分配。假设 A1 给续航 80%，A2 给 60%。',
      '假设 A 只有这两句，分量相同。80% 和 60% 取平均，A 的续航占比是 70%。两句的重要程度也可以不同。',
      'B 和 C 同样算，续航分别占 40% 和 25%。现在用上一步的 4、2、1 票，把各篇的贡献加起来。',
      '整个样本合计，续航 55%，夜视 45%。这是三篇样本的话题重心，不能据此说用户需求也按这个比例分布。'
    ],'先合成一篇，再合成整个样本','每句的向量、同一组话题、句子在文中的分量，以及第 5 段算出的文章权重。','程序计算','用句向量和类别代表向量算相似度，再用 Softmax 等方法分配话题份额。BGE 本身不输出下面的比例。本例只保留两个话题。',
    ['A 续航　(80% + 60%) ÷ 2 = 70%','总续航　(70% × 4 + 40% × 2 + 25% × 1) ÷ 7 = 55%','总夜视　100% − 55% = 45%'],'每句、每篇和总体的各类份额都应加起来等于 100%。把排名权重改成相等时，续航占比应变为 45%。'],
    ['保存宏观分布|与微观观点库','宏观与微观','写稿时，什么时候看比例，什么时候查原句？',[
      '同一批资料，留下两份结果。一份是整体比例，一份是可以回查出处的观点。',
      '编辑要列大纲，先看宏观分布。这个样本谈续航多一些，但它没有告诉你具体能用多久。',
      '写到“开夜视能用多久”，换到微观观点库，找到 A2，回到 A 的第 3 段读原句。',
      '整章做完。宏观分布告诉你大家在讲什么，微观观点库让你查清谁说了什么、在什么条件下说的。'
    ],'保留两份可供写稿和审核使用的结果','本次搜索样本标识、共识话题比例、原句、出处和向量索引。','写入资料库','用同一个样本编号保存话题分布和观点记录。把段落 ID 关联到原文。后续做选题分析看整体，核对具体说法查原句。',
    ['宏观　样本 S1　续航 55% · 夜视 45%','微观　S1 / A / P03 / A2　'+claimB],'分别试问“这批文章主要讨论什么”和“开夜视那次供电多久”。前者能读出分布，后者能找回 T1 的英文原文。']
  ];
  clips.push(
    ["筛掉偏离查询的观点", "筛掉偏离查询的观点", "看完旧文章，我们自己的初稿从哪儿来？", ["第一章查的是续航。现在换个问题，隔两堵墙还看得清吗？先按 01–07 为新问题另建一份旧资料库。", "读者关心隔墙距离。旧文只说墙会影响信号。编辑找来一组模拟对照记录，把结果写成初稿，再按 01–04 拆成四句。", "拿每句和英文查询比较。距离、卡顿和墙体都跟问题有关，外壳颜色只有 0.12。", "演示门槛是 0.60。三句继续查旧库，外壳颜色留在审稿记录里，这次不算贡献。"], "把查询和每条英文候选句配对", "How do two concrete walls affect monitor X’s usable range and video stability?\nT2 模拟记录、正文四句和同一查询下的旧库 K2。", "执行步骤", ["先记录问题、旧库缺口和所需证据。用有条件的英文写出测试结果，按 01–04 重新拆句核对。", "用同一套英文编码规则表示问题和候选句，逐句算与问题的余弦相似度。", "本例只保留达到 0.60 的句子。保存每句分数、状态和排除理由。"], ["V1 0.94 · V2 0.86 · V3 0.78 · V4 0.12", "下一轮查库　V1 / V2 / V3"], "换成问外壳颜色，入选句应改变。FAQ 也可以直接回答问题，不能按段落位置一刀切。", "带着 V1、V2、V3 去查旧观点。V4 保留原编号，后面算整稿平均值时记零。"],
    ["从旧库找最相似的原句", "从旧库找最相似的原句", "怎样知道别人有没有写过这件事？", ["V1 说在 T2 中，隔两堵墙后可用距离从 20 米降到 12 米。拿这句话去找最像的旧句。", "旧库返回三条材料。每条都保留出处，让编辑能点回原文。", "最高分 0.64 的 C1 只讲墙可能缩短距离。它没有给出 T2 的具体读数。", "先保存 C1 和相似度。两句谈同一问题，还要看旧句能不能推出新句。"], "给每句配上可回查的旧材料", "V1 · In T2, monitor X’s usable range fell from 20 m to 12 m across two concrete walls.\n旧库 K2 中的 C1、C2 和 C3。", "执行步骤", ["给旧句建立向量索引，记录来源、段号、版本和条件。查询只在本次快照里进行。", "把 V1 与旧句比较并按分数降序排列。本例全量算三条。库很大时可先找出最接近的几条，再仔细排序。", "保留最高分及若干邻句。方向、数字或否定词可疑时，让编辑或 NLI 再看原文。"], ["C1 · Walls may shorten the usable range.", "0.64　C1　›　0.41　C2　›　0.36　C3"], "必须能从 C1 找回旧段。若旧库为空就标明缺少参照，不能假装查到了相似度为零的旧句。", "记录最高分及其原句，交给 10 分组。只保留分数会让编辑不知道该回去读哪一段。"],
    ["区分冗余、冲突与新增", "区分冗余、冲突与新增", "两句越像，就越能放心删掉一句吗？", ["先把旧库最高相似度放到这把尺子上。演示分界是 0.70 和 0.90。", "0.94 在冗余区。可要是新句多了一个“没有”，意思可能恰好相反。", "0.83 落在中间，先检查是否存在矛盾。这个分区本身没有证明冲突。", "V1 只有 0.64，先放到新增候选。它还得通过证据验证。"], "先分流，再处理相似度容易误判的句子", "每条过了意图检查的英文句、最近旧句和相似度 s。", "执行步骤", ["先判断 s ≥ 0.90，再判断 0.70 ≤ s < 0.90，其余归入新增候选。这组阈值只为演示。", "分别记录冗余、冲突候选和新增候选。遇到否定词、数字或单位变化，额外检查新旧句含义。", "复核结果与初筛不一致时保留两份记录，转人工确认，暂不计入新增。"], ["V1 · 0.64 新增候选", "V2 · 0.60 新增候选", "V3 · 0.94 冗余", "V4 · 离题"], "分别测试恰好 0.70 和 0.90 的边界。看见“冲突候选”还要查证据，不直接判稿件错误。", "冗余句可以保留作必要背景，增益记零。冲突候选进复核，新增候选进入 11。"],
    ["计算单句残差新颖性", "计算单句残差新颖性", "相似度 0.83，能说多了 17% 的新知识吗？", ["先量旧句和候选句有多接近。0.83 是两个向量的余弦值。", "把 1 减去 0.83，得到 0.17。图里剩下的长度，只代表这把尺子上的差值。", "这句落在待查冲突区。即使能做减法，也不能把 0.17 当成已经核实的增益。", "换回 V1，0.64 通过新增初筛。保留差值 0.36，再去查有没有证据。"], "为新增候选保存一笔待验证的差异", "来自第 10 步的分组结果、最接近的旧句和分数。", "执行步骤", ["先检查意图和状态。只有本例判为新增候选的句子才将差值交给后续计算。", "取同一次检索中的最高相似度 s，用教学简式 Δ = 1 − s 演算。保留未舍入的值。", "把 Δ、句子编号、参照句和快照一起记录。相似度为空、来源异常或待查冲突的句子单独排队。"], ["V1　1 − 0.64 = 0.36", "V2　1 − 0.60 = 0.40", "V3、V4　不计新增"], "把“没有买车”的反例代进来。即使句子有差异，冲突也不能获得新增奖励。", "V1 带着 0.36、V2 带着 0.40 进入第三章。两条都还没有计入有效增益。"],
    ["检索多源证据并核对", "检索多源证据并核对", "旧库没写过，谁能证明这 40%？", ["看回模拟记录。20 米到 12 米，减少 8 米，和原来的 20 米比少了 40%。", "把 X、两堵混凝土墙、可用距离和读数一起拿去检索。各个资料库分开返回结果。", "测试表给出读数，复核记录给出同样的变化。用户只说隔墙后容易卡，推不出 40%。", "分别保留支持、中立和冲突概率。换到另一份相反的同条件记录，还要把反证留下。"], "按同一组条件查证据", "V1、Δ = 0.36、型号 X、两堵混凝土墙、可用距离、测试 T2。", "执行步骤", ["把型号、条件和指标拼成英文检索词，分别在各个库取最相关的片段，同时检索可能相反的结果。", "将每段证据放在前面、英文候选句放在后面，模拟 NLI 输出支持、中立、冲突。数字变化单独复算。", "同一次测试的转载先合并来源。确认设备和方法相同，不能把另一型号的数据当作直接反证。"], ["E1　0.95 / 0.03 / 0.02", "E2　0.80 / 0.10 / 0.10", "E3　0.10 / 0.82 / 0.08"], "每行三项加起来为 1。原文只有“变差”就不能支持具体降幅。缺少实测数据时，写入待验证清单。", "把每条证据的出处、原文、适用条件和三项概率交给 13。这里还没有整句的可靠性。"],
    ["给证据加权并汇总", "给证据加权并汇总", "三份材料各投一票，公平吗？", ["E1 是有条件和读数的原始记录，E2 是另一份模拟复核报告，E3 是用户的短评。", "先看来源、时效和相关性，三项相乘得到原始分。本例是 0.60、0.30、0.10。", "总和恰好是 1。把每个分量乘以它自己的支持概率，再把三项加起来。", "支持度是 0.82，冲突度是 0.05。剩余部分属于中立，不能把它全算成反对。"], "把三份材料折合成两项证据指标", "E1、E2、E3 的来源、日期、适用条件和三项 NLI 分数。", "执行步骤", ["去重后对每条材料估计来源、时效和与当前断言的相关程度。以三者乘积作为示例原始权重。", "用各自的原始分除以总分得到权重 w。没有证据或总权重为零时返回待补证。", "分别累计 w × 支持概率和 w × 冲突概率。中立保留，不改成负票。"], ["S = 0.60×0.95 + 0.30×0.80 + 0.10×0.10 = 0.82", "C = 0.60×0.02 + 0.30×0.10 + 0.10×0.08 = 0.05"], "检查来源是否独立、权重和是否为 1、支持和冲突之和是否超过 1。去掉 E1，应能看见权重重新分配。", "得到整句的支持度 S 和冲突度 C。还要问生成结论是否稳定，才能算可靠性。"],
    ["用语义熵看结论稳不稳", "用语义熵看结论稳不稳", "同样的材料，写五次为什么会改口？", ["固定同一组资料，问隔墙 15 米时是否推荐 X。这里预先写好五份模拟稿。", "比较每份稿子的核心结论。五种说法可能只是同一个意思，要先归到一组。", "四份不推荐，一份说资料不足。按三个预设答案类别算，归一化熵约为 0.455。", "如果五次都说不知道，熵也会变成零。稳定只能说明没改口，不能替你补证据。"], "对同一份材料做多次独立生成", "固定同一个问题、证据包和推荐标准。示范问题为 Would you recommend X across two concrete walls at 15 m?", "执行步骤", ["保存每份生成结果及条件。对照主体、场景、结论与理由，按语义等价分组，不按字面是否相同分组。", "每组所占份额 p 等于该组篇数除以总篇数。算 −Σ p log₂p，零份额项跳过。本课再除以 log₂3。", "回读分歧最大的两篇。若测试场景不同则先统一条件，再观察结论是否稳定。"], ["不推荐 4 / 推荐 0 / 不确定 1", "H = −(0.8 log₂0.8 + 0.2 log₂0.2) ÷ log₂3 ≈ 0.455"], "五次一致时 H 应为 0。五次都答不出来也要退回补证，不能仅凭低熵通过。", "H 是本次候选稿的整体不稳定程度。它会影响每句的可靠性，也会进入最后的评分。"],
    ["用 Sigmoid 计算可靠性", "用 Sigmoid 计算可靠性", "支持度已经有了，为什么还要再算一次？", ["支持 0.82、冲突 0.05，三份证据里两份达到本例的高支持标准。", "把支持和覆盖加进去，再扣掉冲突和不稳定。加权后的原始分约为 2.571。", "把原始分放到 S 形曲线上，读到 0 与 1 之间的可靠性 0.929。", "现在再用第 11 步的 0.36 去乘，得到约 0.334。相同的新鲜度，证据越弱，贡献越少。"], "把证据与稳定性合成可靠性 R", "支持度 S、冲突度 C、高支持材料占比和文档语义熵 H。", "执行步骤", ["按同一套口径计算覆盖率，缺证时标为待补证，不能对空集合直接算可靠性。", "代入教学系数，先得 z，再算 Sigmoid。证据权重、覆盖标准和变换参数分开记录。", "保存每条句子的 R 和是否过门槛。保留全部小数计算，显示时再四舍五入。"], ["z = 3×0.82 − 2×0.05 + 2/3 − 0.455… ≈ 2.571", "R ≈ 0.929　V1 的 Δ × R ≈ 0.334"], "其他量相同，增加冲突或不稳定性应降低 R。证据来源错误时，先修材料，别靠调系数把文章调过线。", "V1 的可靠性约 0.929，V2 假设为 0.75。两句都通过示例门槛，下一步看文章整体方向。"],
    ["比较整篇文章的话题分布", "比较整篇文章的话题分布", "新增两条靠谱观点，文章重心变了吗？", ["新查询的旧库里，八成谈距离，两成谈卡顿。第一章的续航数据不能跨查询搬过来。", "留下达标的 V1 和 V2。把每句的话题份额乘上该句的可靠性。", "合起来再除以总分，得到距离 48.2%、卡顿 51.8%。现在两边能用同一把尺比较。", "用两份分布的中点做参照，两边各算一次差异再取平均。EC-JSD 约为 0.081。"], "以通过证据检查的新增句重建分布", "旧库距离 / 卡顿 = 80% / 20%。V1 为 75% / 25%，V2 为 15% / 85%。R 分别约为 0.929 和 0.75。", "执行步骤", ["筛选意图一致、非冗余、无硬冲突且可靠性达标的新增句。句子位置在本例等权。", "逐类加总 R × 该类份额，除以总 R。对两类加同一极小平滑量，再归一化，对齐旧库类别。", "计算 M = (P + Q) ÷ 2。用以 2 为底的对数计算两边 KL，再取平均。没有有效句时返回不可计算。"], ["P = (0.80, 0.20)　Q ≈ (0.482, 0.518)", "M ≈ (0.641, 0.359)　EC-JSD ≈ 0.081"], "让新旧分布相同，结果应接近零。把离题的颜色句加入原稿，结果不应增加。", "保留 EC-JSD。接下来看旧库里哪些具体关系还没连上，不能仅靠话题占比找答案。"],
    ["从共识观点搭建知识图谱", "从共识观点搭建知识图谱", "旧资料里有这两个词，就表示已经讲过它们的关系吗？", ["先把新稿放一边，只用当前查询的旧观点。找出里面的对象，比如两堵混凝土墙、室内测试、X 的可用距离。", "读到旧句一，室内测试设置过两堵混凝土墙。给这两个对象画一条有出处的线。", "旧句二讨论了室内测试如何记录 X 的可用距离。两端都能连到室内测试。", "两条旧句说的是不同场次。还没有一句说，隔两堵墙具体怎样影响 X 的距离。先留空。"], "让每条关系都能点回旧句", "旧库 K2 的规范化观点、来源、设备型号和测试编号。此处只画局部子图。", "执行步骤", ["让 GPT 按英文原句列出头实体、关系、尾实体、限定条件和来源。没有原文依据的关系先留空。", "统一 Two concrete walls 和 two walls of concrete 这类同义名称。不同型号、测试场次与单位分别保留。", "把有出处的三元组写成节点表和边表。用 Cytoscape.js 等工具画图，图形只负责显示关系。"], ["A / P04　两堵混凝土墙 → 出现在 → 室内测试（场次 A）", "B / P07　室内测试 → 记录过 → X 可用距离（场次 B）"], "把 T2 新稿移开，旧图不能再出现来自 T2 的边。检查同段提及却没有说明关系的两个词是否被误连。", "冻结旧库图谱 G0。第 18 步只对缺少直接关系的节点对提出问题，新稿不能提前写进参照图。"],
    ["预测值得追查的缺失关系", "预测值得追查的缺失关系", "没有直接连线，程序凭什么建议我们去测？", ["两个点之间还没连线。图中它们与相近的测试场景都有关系，先把这个问题列出来。", "假设图模型已经把两端变成两串数。现在用两维做一次最简单的双线性打分。", "对应数字相乘再相加，得到 2.2。经过 Sigmoid，分数约为 0.90，超过教学门槛 0.80。", "画一条虚线，交给编辑调查。它没有告诉我们距离会缩短，更推不出缩短 40%。"], "从缺失边中筛出值得验证的节点对", "冻结的 G0、待查节点对、预测门槛 0.80 和两组模拟图向量。", "执行步骤", ["先排除已经显式连接的点对。记录两个端点、已有邻居和待回答问题。", "用双线性形式 s = Sigmoid(uᵀWv) 演示，本例 W 是单位矩阵，因而只需算点积。实际 W 和节点向量可由图模型学习。", "筛选 s 达到本课门槛的缺边。若用 GPT 提案代替训练模型，来源标记为人工待查，不填虚构的模型置信度。"], ["u = [1, 1]　v = [1.2, 1.0]", "1 × 1.2 + 1 × 1.0 = 2.2　s ≈ 0.900"], "在旧图中加入同一条直接边后，即使分数再高也要移出缺口清单。分数不能当作产品结论成立的概率。", "把未连接且预测分达标的节点对交给 19。预测关系必须等到 20 才可能被确认填补。"],
    ["计算结构洞的优先级", "计算结构洞的优先级", "三个问题都值得查，先花钱测哪个？", ["先看这条缺边的预测分，约 0.90。然后看看这两个点各自连了多少邻居。", "假设完整图有 11 个点，两端分别有 6 和 4 个邻居。归一化度中心性取平均，得到 0.50。", "问题和原查询有多贴近？本例给 0.80。10 篇旧文只有 1 篇同时提到两端，稀缺项约为 1.61。", "把四项相乘，权重约 0.58。另两个缺口分别为 0.32 和 0.20，先查隔墙距离。"], "为每个缺口保存四个分量", "A 的预测分 0.90、两端邻居数 6 和 4、查询相关性 0.80、共现文档数 1。旧图共 11 个节点，样本共 10 篇文章。", "执行步骤", ["用去重的无向邻居演示度中心性。分别除以 10 后求平均，得到 0.50。真实图也可用其他中心性指标。", "拿点对对应的问题与目标查询比较，本例相关性用模拟值。统计同一篇里是否都出现，重复提及只记一篇。", "课堂权重 = 预测分 × 平均中心性 × 相关性 × 可选稀缺项。按权重排好再看新稿，不能事后改权重。"], ["A　0.90 × 0.50 × 0.80 × ln(10/2) ≈ 0.58", "冻结的示例清单　A 0.58　B 0.32　C 0.20"], "把查询改成完全无关的问题，相关性降低后，稀有但无关的关系不能靠稀缺项直接胜出。", "把权重固定到审核前的清单。A 为两堵墙与距离，B 为两堵墙与卡顿，C 为金属门与距离。后两项用预设教学分。"],
    ["验证新稿是否填补结构洞", "验证新稿是否填补结构洞", "把两个词都写进文章，就算补上了吗？", ["旧图里 A 还是一条虚线。新稿写“这款设备适合有墙的房间”，没有给出两堵墙与距离的具体关系。", "换成 V1，它把两堵混凝土墙和 X 的可用距离直接连上了，结构检查通过。", "回到 E1 和 E2，核对条件、读数和方法。支持度 0.82，可靠性约 0.929，两道示例门槛都过了。", "现在才把这条虚线画成实线。在候选稿的对照图里记一次填补，旧图仍保持原样。"], "把旧图缺口、新稿关系和证据连起来", "缺口 A、V1 的三元组、条件 T2、支持度 S = 0.82、可靠性 R ≈ 0.929。", "执行步骤", ["对新稿做和旧库一样的实体归一与关系提取，比较两端、关系含义、方向、型号和条件。", "仅当结构匹配，再检查该关系自身的证据。本例要求 S ≥ 0.75 且 R ≥ 0.70，且没有硬冲突。", "记录关系、证据编号、读数和结论范围。候选覆盖单独存一层，不能回写旧库再与自己比。"], ["A → V1 → E1、E2　有效填补 1", "B → V2　教学设定 S = 0.78、R = 0.75，填补 1", "C　未测，填补 0"], "删除证据后，保留文字也必须变回待验证。若把可用距离换成信号强度，应判定指标不匹配。", "给每个缺口一个 0 或 1 的结果。相同关系在同一篇稿里写了十遍，也只填补一次。"],
    ["比较三种结构洞增益", "比较三种结构洞增益", "填了两处空白，到底该报哪个数？", ["原清单有 A、B、C 三项。A 和 B 有证据，C 未填。先把已填的权重相加。", "基础增益是 0.58 加 0.32，等于 0.90。它回答这篇稿一共补了多少权重。", "拿 0.90 除以清单总权重 1.10，加一个极小量防止除零。覆盖比例约为 81.8%。", "只考最重要的一项时，先选全清单第一名 A。Top-1 只记 0.58，另外两项都不加分。"], "在同一张缺口清单上切换口径", "冻结权重 A 0.58、B 0.32、C 0.20。基准稿只填了 A、B。示例从这一节起固定使用两位小数的权重。", "执行步骤", ["基础增益是所有已填项的权重和。每个缺口只计一次。", "归一化用基础值除以全部候选权重之和加 ε。本例 ε = 0.000001。空清单单独标明没有可评估的缺口。", "Top-K 先按原始权重选出 K 项，再累加入选且已填的权重。选择一种口径并记录 K、阈值与清单版本。"], ["基础 0.90　归一化约 0.818", "Top-1 为 0.58　Top-2 为 0.90"], "只填 B 和 C 时基础值为 0.52，Top-1 为零。增加低价值文字不应改变已经冻结的前 K 名。", "第 23 节固定采用归一化增益约 0.818。第 22 节先把另一笔账算清楚，文章平均每句贡献多少。"],
    ["计算整稿平均有效增益", "计算整稿平均有效增益", "两条好观点埋在十句套话里，会怎样？", ["回到第二章的四句初稿。V1 有新信息，差异是 0.36，可靠性是 0.929。", "两数相乘约为 0.334。V2 的差异是 0.40，可靠性是 0.75，贡献 0.300。", "V3 重复，V4 跑题。它们各记零，但都在原稿的四句里。", "四句贡献相加再除以四，平均约 0.159。继续堆零贡献句，平均值还会下降。"], "保留所有观点作为分母", "V1、V2 的残差与可靠性，V3 冗余、V4 离题，以及原始候选句总数。", "执行步骤", ["在同一版稿件上判断意图一致、非冗余和无硬冲突。保留各项判断结果。", "对具备有效差异并符合条件的句子计算 Δ × R，其余按示例记零。缺数据和验证中要保留独立状态。", "将贡献加总，除以原稿观点总数。空稿标记无法评分。演示中四条均已有明确处理状态。"], ["V1　0.36 × 0.929 ≈ 0.334　V2　0.40 × 0.75 = 0.300", "V3 / V4　0　平均约 0.159"], "多加四条零贡献句，总贡献不动，平均值减半。审稿时应能解释每条为何得零。", "把本次四句稿的平均有效增益 0.159 送入联合评分。不要把单句最高分当成整稿得分。"],
    ["合并四项发布指标", "合并四项发布指标", "新关系、新内容和稳定性怎样放到一起？", ["先看重要问题补得怎么样。归一化结构洞增益约 0.818，乘 0.50，贡献约 0.409。", "再看可靠新增内容是否换了方向。EC-JSD 约 0.081，乘 0.20，贡献约 0.016。", "加上整稿平均有效增益的三成，约 0.048。生成结果有分歧，扣掉语义熵的一成。", "完整精度计算后总分约 0.427。它只是这套课堂规则的数字，下一节还要检查硬条件。"], "用同一稿件版本合并指标", "G 是归一化结构洞增益，J 是 EC-JSD，I 是平均有效增益，H 是文档语义熵。", "执行步骤", ["核对四项来自同一查询、同一旧库和同一稿件版本。若缺少必需项，先退回补算。", "固定非负系数。第 21 节只选一个结构洞指标，不能叠加基础、归一化和 Top-K。", "前三项相加，最后扣除不稳定性。保留原精度和每项贡献，最后才取显示位数。"], ["G ≈ 0.818　J ≈ 0.081　I ≈ 0.159　H ≈ 0.455", "总分 ≈ 0.427"], "只增大 H，分数应下降。这个数没有搜索排名或引用概率的含义，也没有跨项目统一的通过线。", "把总分和四个分项一起送到 24。硬冲突、整体跑题等条件不能被高分抵消。"],
    ["判断通过、重写或驳回", "判断通过、重写或驳回", "总分过线了，为什么还可能退稿？", ["先看整稿有没有跑题、有没有硬冲突。硬冲突例子是高度相似的断言同时遇到强烈反证。", "再看最低要求。示例要求结构洞覆盖至少 0.25，总分至少 0.35，任一不够就驳回。", "过了最低线仍可能需要重写。例如主要问题补得不够，或一条新增观点的证据还在临界区。", "基准稿没有硬冲突，覆盖 0.818，总分约 0.427，核心观点证据达标。课堂判定为通过。"], "按优先级运行门控规则", "整稿相关度、每句最高相似度与证据冲突、结构洞覆盖、联合评分和核心观点可靠性。", "执行步骤", ["先检查整稿意图分是否低于 0.60、是否存在硬冲突、覆盖或总分是否跌破最低线。有一项成立就驳回。", "没有驳回条件时，若覆盖仍低于 0.70 或关键证据临界，退回重写并列出要补的材料。", "核实有效新增句及核心关系可靠性均达到 0.70，且所有必要项目有结果，才允许显示通过。缺数据先补齐。"], ["PASS　基准稿", "REWRITE　覆盖 0.60，仍有重要缺口", "REJECT　某句相似度 0.92 且证据冲突 0.81"], "构造一个总分超过门槛、同时有硬冲突的样例。结果仍须驳回，并保留具体命中的条件。", "把标签、触发规则、问题句和修改动作一起交给 25。这里仅给出教学审核意见，不执行发布。"],
    ["导出证据包并反馈给编辑", "导出证据包并反馈给编辑", "过了一周，还能查到这个判断是怎么来的吗？", ["从 V1 的英文句子出发。要能找到相似的旧句 C1，看到当时为什么判断为新增。", "沿着证据编号回查原始表和复核记录。核对 20 米、12 米和测试条件，再看支持与冲突。", "把可靠性、单句贡献、填补的缺口 A 和其他句子的状态一起装进记录。", "最后附上整稿四项分数、触发规则和修改建议。再次改稿时另存版本，从改动处重新核查。"], "按观点编号组织可追溯的审核结果", "同一版本的候选句、旧库匹配、证据片段、支持与冲突度、可靠性、缺口清单、分数和规则。", "执行步骤", ["每条观点记录原句、规范化表达、状态、最近旧句、证据及其来源、可靠性和命中规则。未检验项明确记空。", "整稿摘要记录版本、查询、参数、四个核心指标和最终判断。把改动建议指向具体观点。", "例如有人把 12 米写成 12%，先退回 V1 核对单位。改稿后另存版本，重新计算受影响的证据与整稿分数。"], ["T2-demo-v1　4 条观点　A / B 已填补", "PASS　仅为教学判断　不连接发布平台"], "随便抽一条观点，从结果追到旧句和证据，再从证据复算。示例数据有明确标注，不可当作真实产品测试报告。", "前五章走完。回到读者最初的问题，挑一条仍有需求、旧资料没有回答的关系，设计下一次可验证的对照实验。"]
  );
  clips.push(...window.gainLessons);
  const vec=[[.8,.4,.4,.2],[.6,.1,.7,.3],[.9,.5,.3,.1]];
  const cos=(u,v)=>u.reduce((n,x,i)=>n+x*v[i],0)/(Math.hypot(...u)*Math.hypot(...v));
  const sims=vec.slice(0,2).map(v=>cos(v,vec[2]).toFixed(2));
  clips[3][3][3]=clips[3][3][3].replace('0.98',sims[0]);
  const two=x=>String(x).padStart(2,'0');
  const limit=x=>Math.max(0,Math.min(1,x));
  const ease=x=>x*x*(3-2*x);
  const mix=(a,b,x)=>a+(b-a)*x;
  const ink='#111420',blue='#2455ff',grey='#505c73',border='#b8c9fc',light='#eaf0ff',pale='#1b968c',green='#08724e',mint='#e0f7ea',red='#bc303d',rose='#ffedef';
  let chapter=0, t=0, how=false, playing=false, stamp=0, raf=0, beat=-1,visible=false;
  const reduce=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const stage=$('drawing');
  const widths=new Map();
  function measure(v,px,weight){
    const key=v+'~'+px+'~'+weight;
    if(widths.has(key))return widths.get(key);
    if(!measure.ctx&&typeof CanvasRenderingContext2D!=='undefined')measure.ctx=document.createElement('canvas').getContext('2d');
    let n=0;
    if(measure.ctx){
      measure.ctx.font=weight+' '+px+'px Arial,"PingFang SC","Microsoft YaHei",sans-serif';
      n=measure.ctx.measureText(v).width;
    }
    if(!n)n=Array.from(String(v)).reduce((s,c)=>s+(c.charCodeAt(0)>255?1:.55)*px,0);
    widths.set(key,n);return n;
  }
  function draw(){
    const W=Math.max(282,Math.round(stage.clientWidth||app.clientWidth||690));
    const small=W<520,tiny=W<380,H=small?356:310,c=W/2,pad=small?10:Math.round(Math.min(50,W*.05)),area=W-2*pad;
    if(stage.getAttribute('viewBox')!=='0 0 '+W+' '+H){
      stage.setAttribute('viewBox','0 0 '+W+' '+H);stage.style.height=H+'px';
    }
    const g=(start,end)=>ease(limit((t-start)/(end-start)));
    const a=g(0,.64),b=g(1,1.66),d=g(2,2.68),e=g(3,3.7);
    let str='';
    function group(o,fn,x=0,y=0){
      if(o<=0)return;
      str+='<g opacity="'+o+'" transform="translate('+x+','+y+')">';fn();str+='</g>';
    }
    function rect(x,y,w,h,fill='white',stroke='none',sw=1){
      if(w<=0||h<=0)return;
      str+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
    }
    function path(ds,color=blue,width=1.6,progress=1,dotted=false,fill='none'){
      if(progress<=0)return;
      str+='<path d="'+ds+'" stroke="'+color+'" stroke-width="'+width+'" fill="'+fill+'"'+(progress<1?' pathLength="1" stroke-dasharray="'+progress+' 1"':dotted?' stroke-dasharray="4 4"':'')+'/>';
    }
    const line=(x,y,l,r,color=blue,width=1.5,progress=1)=>path('M'+x+' '+y+'L'+l+' '+r,color,width,progress);
    function txt(x,y,value,size=14,color=ink,weight=500,align='middle',mx=area){
      const px=Math.min(size,size*mx/Math.max(1,measure(value,size,weight)));
      str+='<text x="'+x+'" y="'+y+'" font-size="'+px+'" font-family="Arial, PingFang SC, Microsoft YaHei, sans-serif" font-weight="'+weight+'" text-anchor="'+align+'" dy=".34em" fill="'+color+'">'+String(value).replaceAll('&','&amp;').replaceAll('<','&lt;')+'</text>';
    }
    function tag(x,y,v,on=true,w=36){
      rect(x,y-11,w,22,on?blue:light);txt(x+w/2,y,v,12,on?'white':blue,650,'middle',w-4);
    }
    function arrow(x,y,x2,y2,prop=1){
      line(x,y,x2,y2,blue,1.55,prop);
      if(prop>.91)group((prop-.91)/.09,()=>{
        const q=Math.atan2(y2-y,x2-x);
        for(const dir of [-1,1])line(x2,y2,x2-7*Math.cos(q+dir*.6),y2-7*Math.sin(q+dir*.6),blue,1.55);
      });
    }
    function battery(x,y,w,h,frac){
      rect(x,y,w,h,'white',ink,1.6);rect(x+w,y+h*.29,4,h*.42,ink);
      const span=(w-6)/4;
      for(let j=0;j<4;j++){
        rect(x+4+j*span,y+4,span-2,h-8,light);
        rect(x+4+j*span,y+4,(span-2)*limit(4*frac-j),h-8,blue);
      }
    }
    const rail=(x,y,w,k,h=12,clr=blue)=>{rect(x,y,w,h,light);rect(x,y,w*k,h,clr)};
    function camera(x,y,s){
      str+='<g transform="translate('+x+','+y+') scale('+s+')">';
      path('M-13 13V22L-26 27V31H26V27L13 22V13Z',ink,1.8,1,false,'white');
      str+='<rect x="-23" y="-30" width="46" height="49" rx="17" fill="white" stroke="'+ink+'" stroke-width="1.8"/><circle cx="0" cy="-9" r="15" fill="'+ink+'"/><circle cx="0" cy="-9" r="9.7" stroke="'+blue+'" stroke-width="2" fill="#1a2852"/><circle cx="-3" cy="-12" r="3" fill="white"/><circle cx="0" cy="12" r="2.3" fill="'+blue+'"/></g>';
    }
    function sheet(x,y,w,h){
      rect(x+4,y+4,w,h,'#edf2ff',border);rect(x,y,w,h,'white',border);rect(x,y,3,h,blue);
    }
    if(chapter===0){
      const narrow=W<625,h=narrow?132:112;
      const blockY=14,offset=pad+(small?12:21),avail=W-pad-offset-(small?10:20);
      sheet(pad,blockY,area,h);
      tag(offset,blockY+21,'P03',true,41);
      txt(offset+51,blockY+21,'文章 A　·　电池测试 T1',13,grey,550,'start',avail-54);
      const prefix='In T1, the battery powered the camera for';
      const spans=['12 hours with night vision off','and','9 hours with it on.'];
      const sz=Math.min(19,avail/measure(narrow?prefix:spans.join('  '),18,500)*18);
      txt(offset,blockY+53,prefix,sz,ink,500,'start',avail);
      const gap=measure('   ',sz,500),fw=measure(spans[0],sz,500),mw=measure(spans[1],sz,500);
      const pt=[[offset,blockY+82],[offset+fw+gap,blockY+82],[narrow?offset:offset+fw+gap*2+mw,blockY+(narrow?109:82)]];
      spans.forEach((v,i)=>{
        const [x,y]=pt[i],width=measure(v,sz,500),q=i===0?g(.44,1.14):i===2?g(1.1,1.72):0;
        if(i!==1){
          rect(x-2,y-sz*.66,(width+4)*q,sz*1.42,i===2?mint:light);
          line(x-2,y+sz*.78,x+width+2,y+sz*.78,i===2?green:blue,1.6,q);
        }
        txt(x,y,v,sz,i===1?grey:q>.5?(i===2?green:blue):ink,500,'start',avail);
      });
      const base=blockY+h,center=(base+H)/2;
      group(1-g(1.81,2.07),()=>{
        const lx=c-(small?74:116),rx=c+(small?74:116);
        camera(c,center-7,small?.81:1.07);
        [lx,rx].forEach((x,i)=>{
          const w=small?62:86,k=i?g(.95,1.72):g(.09,.89);
          battery(x-w/2,center-31,w,31,k*(i?.75:1));
          txt(x,center+24,'夜视'+(i?'开启':'关闭'),14,grey,500);
          group(k,()=>txt(x,center+49,(i?'9':'12')+' 小时',18,i?green:blue,650));
        });
      });
      const boxH=small?82:64,start=base+(H-base-2*boxH-9)/2;
      [0,1].forEach(i=>{
        const p=g(1.86+i*.23,2.52+i*.23),j=g(2.85+i*.22,3.49+i*.22);
        const y=start+i*(boxH+9),x=pad+12,v=i?'9 hours':'12 hours',tx=pad+area-12-39;
        const [xx,yy]=pt[i*2];
        group(p,()=>{
          rect(pad,y,area,boxH,'white',border);
          tag(x,y+19,'A'+(i+1),i===1,32);
          txt(x+41,y+19,i?'开启夜视':'关闭夜视',14,ink,600,'start',area-154);
          group(j,()=>{
            txt(x+119,y+19,'← P03',12,grey,500,'start',area-224);
            const first='In T1, the battery powered the camera';
            const second='for '+v+' with night vision '+(i?'on.':'off.');
            if(small){txt(x,y+44,first,14,ink,500,'start',area-20);txt(x,y+64,second,14,ink,500,'start',area-20)}
            else txt(x,y+44,first+' '+second,16,ink,500,'start',area-24);
          });
        },0,10*(1-p));
        group(limit(p*6),()=>{
          const dx=mix(xx+30,tx,p),dy=mix(yy,y+19,p);
          rect(dx-39,dy-12,78,24,i?green:blue);txt(dx,dy,v,14,'white',650);
        });
      });
    }
    if(chapter===1){
      const y=small?150:126,seg=area/3;
      tag(pad,26,'A2',true,34);txt(pad+43,26,'依存句法　/　找出句子的主干',13,grey,550,'start',area-44);
      const names=['the battery','powered','the camera'],labels=['谁 · 主语','做什么 · 动词','给谁 · 宾语'];
      [1,0,2].forEach(i=>{
        const x=pad+(i+.5)*seg,q=[b,a,d][i],active=i===1;
        if(!active){
          const aX=c+(i===0?-1:1)*seg*.16,endY=y-30;
          path('M'+aX+' '+endY+' C'+aX+' '+(y-104)+' '+x+' '+(y-104)+' '+x+' '+endY,blue,1.8,q);
          group(g(i===0?1.55:2.55,i===0?1.79:2.79),()=>{
            path('M'+(x-5)+' '+(endY-7)+'l5 7 5 -7');
            txt((x+aX)/2,y-104,i===0?'nsubj':'obj',13,blue,600);
          });
        }
        const w=Math.min(seg-6,small?128:185);
        rect(x-w/2,y-23,w,46,'white',q>.1?blue:border);
        if(q>0)rect(x-w/2,y-23,w*q,46,active?blue:light);
        txt(x,y,names[i],small?17:21,active&&a>.52?'white':ink,600,'middle',w-10);
        group(q,()=>txt(x,y+48,labels[i],small?13:15,blue,600,'middle',w-3),0,(1-q)*8);
      });
      group(d,()=>{
        txt(c,y+86,'for 9 hours with night vision on',small?16:19,grey,500);
        line(c-34,y+105,c+34,y+105,border);
      });
      group(e,()=>{
        rect(pad,H-62,area,47,mint);
        txt(c,H-39,'结构完整　✓　　数字还要回原文核对',small?14:17,green,650);
      });
    }
    if(chapter===2){
      const yy=small?121:114, row=small?65:58, off=g(2.92,3.29),right=pad+area*.78;
      sheet(pad,14,area,row*2+38);
      tag(pad+12,36,'P03',true,42);
      txt(pad+65,36,'原文 T1　/　同一块电池供电',13,grey,500,'start',area-79);
      [0,1].forEach(i=>{
        const y=yy+(i-1)*row+13,x=pad+13;
        const op=i===0?1-.6*a:1;
        group(op,()=>{
          if(i)rect(pad+6,y-24,(area-12)*a,47,light);
          txt(x,y-7,'Night vision '+(i?'ON':'OFF'),small?15:18,ink,600,'start',area*.55);
          txt(x,y+12,i?'开启夜视':'关闭夜视',12,grey,500,'start');
          txt(right,y,(i?'9':'12')+' h',small?23:27,i?blue:ink,650);
        });
      });
      const y=H-88;
      group(b,()=>{
        rect(pad,y-32,area,60,d<.3?'white':off<.5?rose:mint,d<.3?border:off<.5?red:green);tag(pad+10,y-2,'A2',true,32);
        txt(pad+52,y-2,'Night vision ON',small?14:17,ink,600,'start',area*.52-17);
        group(1-off,()=>txt(right,y-3,'12 h',small?23:27,d>.3?red:ink,650));
        group(off,()=>txt(right,y-3,'9 h',small?23:27,green,650));
      },0,14*(1-b));
      group(d,()=>{
        arrow(right,yy+43,right,y-38,d);
        group(1-off,()=>line(right-33,y-3,right+33,y-3,red,2.4,g(2.52,2.85)));
        txt(c,H-29,off<.5?'冲突　·　打开夜视是 9 小时':'支持　·　开启夜视，供电 9 小时',small?15:17,off<.5?red:green,650);
      });
    }
    if(chapter===3){
      const x=pad+5,mid=small?124:115;
      sheet(pad,13,area,64);tag(x+6,32,'A2',true,34);
      txt(x+51,32,'已核对的观点',13,grey,550,'start',area-76);
      txt(x+6,58,'T1 · 开启夜视，电池为相机供电 9 小时',small?14:17,ink,600,'start',area-22);
      const cw=Math.min(89,(area-51)/4),rowW=cw*4;
      const start=c-rowW/2;
      for(let j=0;j<9;j++){
        const from=c+(j-4)*area*.086,dx=mix(from,c,a);
        group(1-b,()=>rect(dx-2,87+a*16,4,4,blue));
      }
      group(1-b,()=>{
        rect(c-49,mid-4,98,30,blue);txt(c,mid+11,'BGE 编码',14,'white',600);
      });
      vec[0].forEach((n,i)=>{
        const q=g(1+.08*i,1.49+.08*i),dx=mix(c,start+(i+.5)*cw,q);
        group(q,()=>{
          rect(dx-cw/2+2,mid-20,cw-4,40,light,border);
          rect(dx-cw/2+2,mid+16,(cw-4)*n*q,4,blue);
          txt(dx,mid-1,n.toFixed(1),17,blue,600);
        });
      });
      group(b,()=>txt(c,mid+37,'A2 · 句向量（缩成 4 维演示）',13,grey,500));
      group(d,()=>{
        const off=small?185:174;
        if(small){
          txt(c,off-11,'How long does the camera run',15,ink,600);
          txt(c,off+6,'with night vision on?',15,ink,600);
        }else txt(c,off,'How long does the camera run with night vision on?',18,ink,600,'middle',area-6);
        txt(c,off+(small?28:21),'查询向量　[0.9, 0.5, 0.3, 0.1]',13,grey,500);
        [0,1].forEach(i=>{
          const y=off+54+i*(small?43:34),q=g(2.27+i*.11,2.92+i*.11);
          txt(pad+4,y,i?'A1  关闭':'A2  开启',13,i?grey:blue,600,'start');
          rail(pad+76,y-5,area-136,Number(sims[i])*q,10,i?'#7284ae':blue);
          txt(W-pad-3,y,sims[i],15,ink,600,'end');
        });
      });
      group(e,()=>txt(c,H-17,'检索第一名　A2　→　回看 P03',14,blue,650));
    }
    if(chapter===4){
      const ys=small?[87,158,229]:[77,139,201],w=area,barX=pad+(small?73:125),barW=w-(small?142:237);
      txt(pad,28,'搜索结果',13,grey,600,'start');
      txt(barX,28,'排名分量',13,grey,600,'start');
      txt(W-pad,28,'权重',13,grey,600,'end');
      [4,2,1].forEach((n,i)=>{
        const Y=ys[i],q=i?g(i*.16,i*.16+.48):.45+.55*a;
        group(q,()=>{
          rect(pad,Y-22,w,45,'white',border);
          txt(pad+9,Y,'#'+(i+1)+'   '+'ABC'[i],small?14:16,ink,600,'start');
          const r=g(1+.12*i,1.43+.12*i);
          for(let j=0;j<n;j++){
            const cell=barW/4,k=g(.9+i*.15+j*.08,1.35+i*.15+j*.08);
            group(k,()=>rect(barX+j*cell,Y-9,(cell-4)*k,18,i===0?blue:i===1?'#6f8fff':'#a6baff'));
          }
          const cx=barX+barW+10;
          group(r*(1-d),()=>txt(cx,Y,n+' 票',14,blue,600,'start'));
          group(d,()=>txt(W-pad-9,Y,(n/7*100).toFixed(1)+'%',small?14:17,blue,600,'end'));
        },-14*(1-q),0);
      });
      group(b,()=>{
        const v=small?283:252;
        txt(c,v,'A  4 票　+　B  2 票　+　C  1 票　=　7 票',small?14:17,ink,550);
        group(e,()=>txt(c,v+32,'A 的影响　4 ÷ 7 ≈ 57.1%',small?16:18,blue,650));
      });
    }
    if(chapter===5){
      const band=(x,y,w,k,p)=>{
        rect(x,y,w,18,'white',border);rect(x,y,w*k*p,18,blue);rect(x+w*k*p,y,w*(1-k)*p,18,pale);
      };
      const tx=pad+(small?83:102),len=area-(small?145:180);
      const bar=(y,title,num,ratio=1)=>{
        txt(pad,y,title,small?13:15,ink,600,'start');band(tx,y-9,len,num,ratio);
        txt(W-pad,y,Math.round(100*num)+'%',small?14:16,blue,650,'end');
      };
      rect(pad,18,13,13,blue);txt(pad+20,25,'续航',13,ink,600,'start');
      rect(pad+76,18,13,13,pale);txt(pad+96,25,'夜视',13,ink,600,'start');
      txt(W-pad,25,'蓝色数字为续航占比',12,grey,500,'end',area-137);
      const yA=small?113:94;
      [.8,.6].forEach((v,i)=>{
        const origin=small?76+i*72:68+i*52;
        group(1-g(1.24,1.47),()=>{
          bar(mix(origin,yA,b),'A'+(i+1)+(i?' · 开':' · 关'),v,.4+.6*a);
        });
      });
      group(g(1.37,1.67),()=>{
        bar(yA-10*d,d>.6?'A  ×  4 票':'文章 A',.7);
        group(1-g(1.98,2.33),()=>txt(c,yA+61,'(80% + 60%) ÷ 2 = 70%',small?18:22,blue,650));
      });
      const unit=small?57:47;
      [.4,.25].forEach((r,i)=>{
        const k=g(2.12+i*.18,2.57+i*.18);
        group(k,()=>bar(yA-10+unit*(i+1),i?'C  ×  1 票':'B  ×  2 票',r,k),0,10*(1-k));
      });
      group(d,()=>{
        const y=H-97;
        line(pad,y,W-pad,y,border);
        txt(c,y+21,'(70% × 4 + 40% × 2 + 25% × 1) ÷ 7',small?13:16,ink,550);
        group(e,()=>{
          band(pad,y+42,area,.55,e);
          txt(pad,y+77,'续航 55%',16,blue,650,'start');
          txt(W-pad,y+77,'夜视 45%',16,ink,600,'end');
        });
      });
      group(1-b,()=>txt(c,H-74,'一条观点可以同时谈两个话题',small?16:19,blue,600));
    }
    if(chapter===6){
      const stack=small,gap=16,w=stack?area:(area-gap)/2,h=stack?131:185,top=stack?12:36;
      const f=(idx,fn)=>{
        const x=pad+(stack?0:idx*(w+gap)),y=top+(stack?idx*(h+gap):0);
        group(.55+.45*g(.2+idx*.2,.6+idx*.2),()=>{
          const selected=idx?d:b*(1-d)+e;
          rect(0,0,w,h,'white',selected>.5?blue:border,selected>.5?1.75:1);
          rect(0,0,w*a,3,blue);
          fn(selected);
        },x,y+(1-a)*12);
      };
      f(0,()=>{
        txt(15,25,'宏观　/　话题分布',15,blue,650,'start',w-30);
        txt(15,stack?51:62,'这批文章更常谈什么？',14,ink,500,'start',w-30);
        const y=stack?70:94;
        rect(16,y,w-32,20,light);rect(16,y,(w-32)*.55*b,20,blue);rect(16+(w-32)*.55*b,y,(w-32)*.45*b,20,pale);
        group(b,()=>{
          txt(16,y+39,'续航 55%',15,blue,600,'start');txt(w-16,y+39,'夜视 45%',15,ink,600,'end');
        });
      });
      f(1,()=>{
        txt(15,25,'微观　/　原句与出处',15,blue,650,'start',w-30);
        txt(15,stack?51:62,'T1 开了夜视能用多久？',14,ink,500,'start',w-30);
        [0,1].forEach(i=>{
          const y=(stack?80:101)+i*(stack?30:39);
          if(i)rect(9,y-14,(w-18)*d,28,light);
          txt(16,y,'A'+(i+1)+'　'+(i?'开启':'关闭')+'　'+(i?9:12)+' 小时',14,i?blue:grey,600,'start',w-92);
          txt(w-15,y,'A / P03',12,i?blue:grey,500,'end');
        });
      });
      group(e,()=>{
        const y=H-(small?32:43);
        txt(c,y,'定大纲看整体，写数字查原句',small?16:20,blue,650);
      });
    }
    if(chapter>=7)window.drawGeoLesson(chapter+1,{W,H,small,pad,area,c,t,a,b,d,e,g,group,rect,txt,line,arrow,rail,path,ink,blue,grey,border,light,red,green,mint,rose});
    stage.innerHTML=str;
  }
  const titles=clips.map(z=>z[0].replace('|',''));
  let ms=4800;
  // One outline for both modes. Only the execution notes for chapter 01 have subsections.
  const panels=Array.from($('plan').children);
  const parts=document.createElement('div');
  parts.className='substeps';
  parts.setAttribute('role','group');
  parts.setAttribute('aria-label','01 提取观点的执行步骤');
  let part=0;
  const partLinks=panels.map((panel,i)=>{
    const link=document.createElement('a');
    link.href=address(0,true,i);
    link.innerHTML='<i>01.'+(i+1)+'</i><span>'+panel.dataset.name+'</span>';
    link.onclick=event=>{
      if(event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
      event.preventDefault();
      go(0,true,i);
    };
    parts.append(link);
    return link;
  });
  const volumes=[
    ['第一章','构建共识语义场',1,7],
    ['第二章','语义对齐与筛选',8,11],
    ['第三章','多源证据与可靠性',12,16],
    ['第四章','知识图谱与结构洞',17,21],
    ['第五章','信息增益与发布决策',22,25],
    ['第六章','主动创造信息增益',26,28]
  ].map(([ordinal,name,start,end])=>{
    const wrap=document.createElement('div'),list=document.createElement('div'),link=document.createElement('a');
    wrap.className='volume';list.className='volume-list';link.className='volume-title';
    link.innerHTML='<span>'+ordinal+'　/　'+two(start)+'–'+two(end)+'</span><strong>'+name+'</strong>';
    link.onclick=event=>{
      if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      event.preventDefault();go(start-1,how);
    };
    wrap.append(link,list);$('chapters').append(wrap);
    return {ordinal,name,start,end,wrap,list,link};
  });
  const volumeFor=i=>volumes.find(vol=>vol.start<=i+1&&i+1<=vol.end);
  const tabs=titles.map((title,i)=>{
    const btn=document.createElement('button');
    btn.type='button';
    btn.innerHTML='<i>'+two(i+1)+'</i><span>'+title+'</span>';
    btn.setAttribute('aria-label','第'+(i+1)+'节，'+title);
    btn.onclick=()=>go(i,how,0);
    const {list}=volumeFor(i);
    list.append(btn);
    if(i===0)list.append(parts);
    return btn;
  });
  function openDirectory(){
    const open=$('toggle').getAttribute('aria-expanded')!=='true';
    menu(open);
    if(open){
      const outline=$('outline'),current=volumeFor(chapter).wrap;
      outline.scrollTop+=current.getBoundingClientRect().top-outline.getBoundingClientRect().top;
    }
  }
  function menu(open){
    $('toggle').setAttribute('aria-expanded',String(open));
  }
  $('toggle').onclick=openDirectory;
  $('sidebar').addEventListener('keydown',e=>{
    if(e.key==='Escape'&&$('toggle').getAttribute('aria-expanded')==='true'){
      menu(false);$('toggle').focus();
    }
  });
  function syncOutline(){
    const plan=how&&chapter===0;
    const group=volumeFor(chapter);
    volumes.forEach(vol=>{
      vol.list.hidden=vol!==group;
      vol.wrap.toggleAttribute('data-current',vol===group);
      vol.link.href=address(vol.start-1,how);
    });
    parts.hidden=!plan;
    panels.forEach((panel,i)=>{
      panel.hidden=!plan||part!==i;
      if(plan&&part===i)partLinks[i].setAttribute('aria-current','page');
      else partLinks[i].removeAttribute('aria-current');
    });
    const label=plan?'01.'+(part+1)+'　'+panels[part].dataset.name:two(chapter+1)+'　'+titles[chapter];
    put('trail',group.ordinal+'　/　'+label);
    put('current',label);
    menu(false);
    // A short viewport can scroll the sidebar independently of the lesson.
    const target=plan?partLinks[part]:tabs[chapter];
    const sidebar=$('sidebar');
    const bounds=sidebar.getBoundingClientRect(), active=target.getBoundingClientRect();
    if(sidebar.scrollHeight>sidebar.clientHeight){
      if(active.bottom>bounds.bottom)sidebar.scrollTop+=active.bottom-bounds.bottom+10;
      if(active.top<bounds.top)sidebar.scrollTop-=bounds.top-active.top+10;
    }
  }
  // Only the execution view reads the small, public example file. No inference or uploads.
  let examples;
  const modelButtons=Array.from($('models').children);
  function selectExample(i){
    modelButtons.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)));
    if(!examples)return;
    const row=examples[i];
    put('location',row.location);
    put('passage',row.passage);
    put('claim',row.claim);
    put('json',JSON.stringify(row));
    put('caution',i===0?'保留“待机”这个条件。把 72 小时当成一直亮屏的时间就改了原意。':'保留“没有说明”。从资料里看不出来，不能直接得出屏幕一定会关的结论。');
  }
  let loadingSample=false;
  async function loadExample(){
    if(examples||loadingSample||typeof fetch!=='function')return;
    loadingSample=true;
    try{
      const response=await fetch('practice/01/candidates.example.jsonl');
      if(!response.ok)throw Error('Missing example file');
      const rows=(await response.text()).trim().split(/\r?\n/).map(line=>JSON.parse(line));
      if(rows.length!==2||!rows.every((r,i)=>r.model===modelButtons[i].textContent&&r.passage&&r.claim&&r.location))throw Error('Missing example row');
      examples=rows;
      selectExample(modelButtons[1].getAttribute('aria-pressed')==='true'?1:0);
    }catch{
      put('passage','暂时无法加载样例。可点下方下载链接查看原文件。');
    }finally{loadingSample=false}
  }
  modelButtons.forEach((btn,i)=>btn.onclick=()=>selectExample(i));
  function configure(){
    const z=clips[chapter];
    ms=chapter>=7?6300:4800;
    $('prev-lesson').hidden=chapter===0;
    if(chapter>0)put('prev-lesson','← 上一节　'+two(chapter));
    tabs.forEach((b,i)=>i===chapter?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
    syncOutline();
    $('player').hidden=how;$('brief').hidden=!how;
    $('video').setAttribute('aria-pressed',String(!how));$('how').setAttribute('aria-pressed',String(how));
    // Keep one live exercise in both modes so edits survive a mode change.
    const lessons=$('lessons');
    if(how&&chapter>=25)$('work').append(lessons);
    else if(lessons.parentNode!==$('player'))$('player').insertBefore(lessons,$('player').querySelector('.afterlesson'));
    for (const article of $('lessons').children) article.hidden=+article.dataset.unit!==chapter+1;
    document.title=two(chapter+1)+' '+titles[chapter]+' · '+(how?'执行细节':'演示动画')+' · Lee Studio';
    put('next',chapter===clips.length-1?'回到 01 ↺':'下一节　'+two(chapter+2)+'　'+titles[chapter+1]+' →');
    const plan=how&&chapter===0;
    $('plan').hidden=!plan;
    $('standard').hidden=$('disclaimer').hidden=plan;
    put('datum',chapter>=25?'KTC × Divoom　/　教学模拟':plan?'Momcozy　/　网页快照与人工样例':chapter>=7?'Momcozy 场景 · X 为虚构型号 · 模拟数据':'Momcozy 选购指南　/　模拟数据');
    put('title',plan?panels[part].dataset.heading:how?z[4]:z[2]);
    if(plan)document.title='01.'+(part+1)+' '+panels[part].dataset.name+' · 执行细节 · Lee Studio';
    if(plan)loadExample();
    put('input',z[5]);put('method',z[6]);put('operation',chapter<7?z[7]:'');
    const later=chapter>=7;
    $('method-list').hidden=$('later-detail').hidden=!later;
    if(later){
      $('method-list').replaceChildren(...z[7].map(s=>{
        const li=document.createElement('li');li.textContent=s;return li;
      }));
      put('handoff-label',chapter===24?'下一轮':'下一步');
      put('handoff',z[10]);
      $('citations').replaceChildren($('lessons').children[chapter].querySelector('.geo-more').cloneNode(true));
    }
    put('check',z[9]);
    const out=$('output');out.replaceChildren();
    for(const r of z[8]){
      const div=document.createElement('div');div.textContent=r;out.append(div);
    }
    $('back').hidden=plan&&part>0;
    $('earlier').hidden=!plan||part===0;
    if(plan&&part>0)put('earlier','← '+panels[part-1].dataset.name);
    put('continue',plan&&part+1<panels.length?'下一步　'+panels[part+1].dataset.name+' →':chapter===clips.length-1?'回到 01 ↺':'下一步　'+two(chapter+2)+'　'+titles[chapter+1]+' →');
    beat=-1;
  }
  function refresh(){
    const j=Math.min(3,Math.floor(t));
    if(j!==beat){
      beat=j;put('count',two(j+1)+' / 04');put('say',clips[chapter][3][j]);
    }
    const v=Math.round(t*1000);
    $('seek').value=v;$('seek').style.setProperty('--pc',v/40+'%');
    $('seek').setAttribute('aria-valuetext','第 '+(j+1)+' 幕，进度 '+Math.round(v/40)+'%');
    $('prev').disabled=t<.02;$('forward').disabled=t>=4;
    const sec=Math.floor(t*ms/1000);
    const value=two(chapter+1)+' / '+clips.length+'　'+titles[chapter]+'　·　0:'+two(sec)+' / 0:'+two(Math.floor(4*ms/1000));
    if($('time').textContent!==value)put('time',value);
    if(!how)draw();
  }
  const stepwise=$('stepwise');
  function nextPause(){
    return [.91,1.91,2.91,4].find(x=>x>t+.0001) ?? 4;
  }
  let until=4;
  stepwise.onchange=()=>{
    until=stepwise.checked?nextPause():4;
    updateControls();
  };
  function updateControls(){
    put('play',playing?'Ⅱ  暂停':t>=4?'▶  再看':t?'▶  继续':'▶  播放');
    put('state',t===4?'本段结束，等你继续':stepwise.checked?(playing?'本幕播完就停':'点播放键继续看'):(playing?'播完这一段就停':'拖动进度条或点 ‹ › 逐幕查看'));
  }
  function stop(){
    cancelAnimationFrame(raf);playing=false;stamp=0;updateControls();
  }
  function tick(now){
    if(!playing||how)return;
    if(!stamp)stamp=now;
    if(now-stamp>=1000/40){
      t=Math.min(until,t+Math.min(200,now-stamp)/ms);stamp=now;refresh();
    }
    if(t>=until){stop();return}
    raf=requestAnimationFrame(tick);
  }
  function start(){
    stop();if(t>=4)t=0;
    until=stepwise.checked?nextPause():4;
    refresh();playing=true;updateControls();raf=requestAnimationFrame(tick);
  }
  function skip(to){
    stop();
    t=Math.min(4,Math.max(0,to));
    refresh();updateControls();
  }
  // Share lesson URLs, keep previous article URLs working, and never auto-advance.
  function address(i,practice,p=0){
    return '#'+(practice?'practice':'lesson')+'/'+two(i+1)+(practice&&i===0&&p?'/'+two(p+1):'');
  }
  function route(){
    if(!location.hash||location.hash==='#home')return [0,false,0];
    const m=location.hash.match(/^#(lesson|practice)\/(\d{2})$/);
    if(m&&+m[2]>=1&&+m[2]<=clips.length)return [Number(m[2])-1,m[1]==='practice',0];
    const sub=location.hash.match(/^#practice\/01\/(\d{1,2})$/);
    if(sub)return [0,true,panels[Number(sub[1])-1]?Number(sub[1])-1:0];
    location.replace('library.html'+location.search+location.hash);
    return null;
  }
  const initial=route();
  if(!initial)return;
  let auto=false;
  function enter(i,practice,p,initialLoad=false){
    const reset=initialLoad||i!==chapter;
    stop();chapter=i;how=practice;part=p;
    if(reset)t=reduce ? .91 : 0;
    configure();refresh();updateControls();
    if(!initialLoad){
      $('title').focus({preventScroll:true});
      window.scrollTo(0,0);
    }
    auto=!reduce&&!how&&t===0;
    if(auto&&!document.hidden&&(visible||!window.IntersectionObserver)){
      auto=false;start();
    }
  }
  function go(i,practice,p=0){
    if(i===chapter&&practice===how&&p===part){
      if($('toggle').getAttribute('aria-expanded')==='true'){
        menu(false);$('title').focus({preventScroll:true});
      }
      return;
    }
    history.pushState(null,'',address(i,practice,p));
    enter(i,practice,p);
  }
  function followHistory(){
    const dest=route();
    if(dest&&(dest[0]!==chapter||dest[1]!==how||dest[2]!==part))enter(...dest);
  }
  window.addEventListener('popstate',followHistory);
  window.addEventListener('hashchange',followHistory);
  $('how').onclick=$('implement').onclick=$('apply').onclick=()=>go(chapter,true,part);
  $('video').onclick=$('back').onclick=()=>go(chapter,false,part);
  $('prev-lesson').onclick=()=>go(Math.max(0,chapter-1),false);
  $('next').onclick=()=>go((chapter+1)%clips.length,false);
  $('earlier').onclick=()=>go(0,true,Math.max(0,part-1));
  $('continue').onclick=()=>{
    if(chapter===0&&part+1<panels.length)go(0,true,part+1);
    else go((chapter+1)%clips.length,true);
  };
  $('play').onclick=()=>playing?stop():start();
  $('replay').onclick=()=>{t=0;start()};
  $('prev').onclick=()=>skip(beat<=0?0:beat-.09);
  $('forward').onclick=()=>skip(beat===3?4:beat+1.91);
  $('seek').oninput=()=>skip(+$('seek').value/1000);
  app.addEventListener('pointerdown',()=>{auto=false},{capture:true});
  app.addEventListener('keydown',()=>{auto=false},{capture:true});
  if(window.ResizeObserver){
    const ro=new ResizeObserver(()=>{if(!how)draw()});ro.observe($('screen'));
  }else window.addEventListener('resize',()=>{if(!how)draw()});
  if(window.IntersectionObserver){
    const io=new IntersectionObserver(entries=>{
      visible=entries[entries.length-1].isIntersecting;
      if(!visible&&playing)stop();
      if(visible&&auto&&!document.hidden&&!how){auto=false;start()}
    },{threshold:.12});
    io.observe($('screen'));
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&playing)stop();
    else if(!document.hidden&&visible&&auto&&!how){auto=false;start()}
  });
  enter(...initial,true);
})();
