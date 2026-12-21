---
layout: post
title: "英伟达营收翻倍，四大巨头合计自由现金流转负：AI 资本开支到底走到哪一步了？"
subtitle: "亚马逊单季缺口大于四家加总，为什么还不能据此断定资本开支见顶"
date: 2026-12-12 21:50:00 +0800
last_modified_at: 2026-12-21 18:31:00 +0800
lang: zh
categories: [投资, 决策系统]
tags: [AI资本开支, 美股研究, 自由现金流, 财报附注, 持仓结构]
description: "2026 年 9 月财报季，微软、Meta、Alphabet 和亚马逊四家按各自口径加总，自由现金流约负 260.4 亿美元。单看亚马逊，负 334.56 亿美元的缺口，一家就超过了四家之和。"
series: 投资
related_tool: investment-checklist
key_points:
  - "亚马逊单季自由现金流缺口比四家巨头加总还大，只看合计数容易把分化当成全面见顶。"
  - "设备支出、融资租赁本金和会计折旧不是同一笔账，当前利润表里的折旧明显滞后于现金支出。"
  - "看起来分散在不同环节的 AI 持仓，如果都依赖同一批云厂商继续加大采购，风险其实没有真正分散。"
sources:
  - title: "FY2027 Q3 财报｜营收及同比增幅"
    url: "https://nvidianews.nvidia.com/news/nvidia-announces-financial-results-for-third-quarter-fiscal-2027"
    publisher: "NVIDIA"
    date: 2026-11-17
  - title: "FY2026 Q4 财报｜季度营收"
    url: "https://investors.broadcom.com/news-releases/news-release-details/broadcom-inc-announces-fourth-quarter-and-fiscal-year-2026"
    publisher: "Broadcom"
    date: 2026-12-09
  - title: "FY2027 Q1 业绩会｜资本开支、自由现金流与商业 RPO"
    url: "https://www.microsoft.com/en-us/investor/events/fy-2027/earnings-fy-2027-q1"
    publisher: "Microsoft"
    date: 2026-10-28
  - title: "2026 Q3 财报｜现金流量表及自由现金流调节表"
    url: "https://www.sec.gov/Archives/edgar/data/1652044/000165204426000080/googexhibit991q32026.htm"
    publisher: "Alphabet · SEC EDGAR"
    date: 2026-10-28
  - title: "2026 Q3 财报｜设备支出、处置回款与自由现金流定义"
    url: "https://ir.aboutamazon.com/news-release/news-release-details/2026/Amazon-com-Announces-Third-Quarter-Results/default.aspx"
    publisher: "Amazon"
    date: 2026-10-29
  - title: "2026 Q3 财报｜含融资租赁本金的资本开支与自由现金流"
    url: "https://www.sec.gov/Archives/edgar/data/1326801/000162828026066700/meta-09302026xexhibit991.htm"
    publisher: "Meta · SEC EDGAR"
    date: 2026-10-21
  - title: "12 月货币政策声明｜联邦基金利率目标区间"
    url: "https://www.federalreserve.gov/newsevents/pressreleases/monetary20261209a.htm"
    publisher: "美联储"
    date: 2026-12-09
  - title: "美国 10 年期国债收益率｜DGS10 日度序列"
    url: "https://fred.stlouisfed.org/series/DGS10"
    publisher: "圣路易斯联储 FRED"
  - title: "FY2027 Q1 财报｜截至 8 月末的剩余履约义务"
    url: "https://investor.oracle.com/investor-news/news-details/2026/Oracle-Announces-Q1-Results-Driven-by-Triple-Digit-Growth-in-Cloud-Infrastructure-Revenues/default.aspx"
    publisher: "Oracle"
    date: 2026-09-10
  - title: "2026 Q3 10-Q｜Revenue Backlog 与 Google Cloud"
    url: "https://www.sec.gov/Archives/edgar/data/1652044/000165204426000084/goog-20260930.htm"
    publisher: "Alphabet · SEC EDGAR"
  - title: "2026 Q3 10-Q｜主要来自 AWS 的长期合同承诺"
    url: "https://www.sec.gov/Archives/edgar/data/1018724/000101872426000040/amzn-20260930.htm"
    publisher: "Amazon · SEC EDGAR"
  - title: "2025 年报｜部分服务器及网络设备使用年限调整"
    url: "https://www.sec.gov/Archives/edgar/data/1018724/000101872426000004/amzn-20251231.htm"
    publisher: "Amazon · SEC EDGAR"
  - title: "2025 年报｜服务器及网络资产使用年限"
    url: "https://www.sec.gov/Archives/edgar/data/1326801/000162828026025534/meta-12312025x10kars.htm"
    publisher: "Meta · SEC EDGAR"
source_version: v1.3
source_file: "/Users/liangshi/Documents/个人IP/内容项目/X内容/2026-12/X-202612-21-AI算力三顶分离与结构防御/00-X发布终稿-v1.0.md"
---

2026 年 9 月财报季，微软、Meta、Alphabet 和亚马逊四家按各自口径加总，自由现金流约负 260.4 亿美元。单看亚马逊，负 334.56 亿美元的缺口，一家就超过了四家之和。

| 2026 年 9 月季 | 计算口径（亿美元） | 自由现金流（亿美元） |
| :--- | :--- | ---: |
| 微软（MSFT） | 公司业绩会披露 | +186.00 |
| Meta | 含融资租赁本金 | −21.20 |
| Alphabet（GOOGL） | 422.90 − 513.55 | −90.65 |
| 亚马逊（AMZN） | 424.22 − 772.59 + 13.81 | −334.56 |
| **按各自口径加总** | | **−260.41** |

如果只看合计数，很容易得出结论：巨头没钱了，AI 资本开支马上见顶。

但这四家自由现金流口径本不统一，微软单季仍有正 186 亿美元，缺口主要集中在投入最重的几家。

然而卖硬件设备的一端完全相反。英伟达 Q3 FY27 单季营收 1,158 亿美元，同比增长 103%，博通最新季度营收也增长 97%。

买方现金流拉开了差距，卖方营收还在翻倍，美联储又在 2026 年 12 月 9 日加息 25 个基点。这几件事放在一起，说明这轮 AI 资本开支的增速、融资环境和总支出规模并不同步。

## 为什么把设备、折旧和订单分开看

看重资产投入，设备支出、融资租赁本金和会计折旧必须分开算。买 GPU、服务器和网络设备是当季直接流出的现金，立刻压低自由现金流。

Meta 在自由现金流里把融资租赁本金也扣了出来。租机房和设备属于分期偿还，常规资本开支里未必看得全，扣掉这项更接近真实资金流出。会计折旧则是把过去花掉的现金，按使用年限摊进未来几年的利润表。

芯片按年迭代，旧服务器三到五年就可能因为能效比落后失去竞争力。过去几年多家巨头把服务器和网络设备的折旧年限拉长到了 5.5 到 6 年，目前只有亚马逊把部分服务器回调到 5 年。

当下的利润表折旧明显滞后于现金支出。到 2027 到 2028 年折旧集中落地时，加上电费、运维和资金成本，全行业需要远高于现在的终端 AI 收入才能覆盖成本。

即便如此，现在还很难断定总支出会立刻掉头。今年基数拉高后，往后资本开支同比增速大概率放缓。但看对外云业务的未履约合同订单 RPO，对应的是微软、甲骨文、亚马逊和谷歌这四家，Meta 不对外提供云服务，不计入这一口径。

这四家云商账上积压着庞大的 RPO 和已签未启机房租约。加上北美电网并网排队往往需要数年，高端内存和电力设备交期也长，年度总支出仍可能在 2027 到 2028 年维持高位。

账面订单同样有水分隐患。云商的不少大单签在前沿大模型实验室身上，一旦实验室后续融资或商业变现放慢，履约节奏和毛利都会打折扣。

开源模型追得很紧，企业普遍用起小模型路由，今年平均 Token 单价明显下行。谷歌加快对外提供 TPU 整机柜，市场也有亚马逊计划对外销售 Trainium 的传闻，虽然尚未见正式公告，但通用 GPU 的高毛利已经面临更直接的竞争。

当资本开支超出当季经营现金流，扩产就需要更多依赖发债、租赁或外部信贷。12 月 9 日加息 25 个基点后，依赖 GPU 抵押和私募信贷的新云运营方压力最大，市场也传出部分项目因融资放缓的消息。大厂表外的长期采购承诺和机房租约，也在被市场重新定价。

## 回头看组合时，我更在意一个细节

之前我在[《普通人投资 AI，现在还能上车吗？先过 EV、SIZE、EXIT 三关》](/posts/2026/08/08/ai-investment-three-gates/)里写过一个基本框架。这轮回调后，不少头部科技和芯片标的的远期估值已经压下来不少，和 2000 年思科的环境不同。

前提是未来 12 个月的盈利预期不能大幅下修。一旦盈利预期往下调，对照现在的高利率，估值就谈不上便宜。

比起讨论要不要一把清仓，我更在意组合里的一个细节。账户里看起来买了不少不同股票，但如果顺着客户往上看，它们都依赖同一批云厂商继续增加采购，风险究竟分散了多少？

这种隐性重叠我在[《持仓看起来很分散，风险可能仍在押同一件事》](/posts/2026/09/10/portfolio-diversification-common-factor/)里聊过。高利率叠加现金流收紧的阶段，持续负自由现金流、高度依赖外部信贷的算力运营方风险最大，我优先回避。

产业链内部，各家的抗压能力差距也很明显。微软单季还有正 186 亿美元自由现金流缓冲，谷歌有自研芯片支撑长期推理成本，不能放在一起看。

算力链之外同样要看估值边界。网络安全虽然是企业上线 AI 时的优先预算，但行业需求刚性不等于龙头便宜，我在[《近 40 倍市销率、132 倍预估自由现金流：CrowdStrike 凭什么这么贵？》](/posts/2026/12/16/crowdstrike-valuation-analysis/)里专门算过这笔账。

## 未来半年，我重点看这四个信号

![未来半年四个公开条件速览：涵盖四大云商 2027 CapEx 指引（任一家降至 20% 以下或持平）、FY2026 10-K 服务器折旧年限（第二家巨头缩短年限）、云业务营业利润率与折旧关系（利润率连续两季环比收窄）、以及 10 年期美债回落至 4.5% 以下且 AI 信用利差收窄。](/assets/images/posts/ai-capex-cycle-structural-defense/four-signals-card-blog.png)

*图注：未来半年我重点关注的四个公开门槛。图中 10 年期美债收益率 4.93% 为 2026 年 12 月 10 日数据，重点看后续是否跌破 4.5% 且利差同步收窄。*

微软、Alphabet、亚马逊和 Meta 会陆续公布 2026 Q4 财报和次年展望。只要这四家里有任一家把 2027 年资本开支增速指引降到 20% 以下或者持平，总支出维持高位平台的判断就站不住了。

四大巨头 FY2026 年报 10-K 的财务附注里，重点看服务器和网络设备的折旧年限。如果继亚马逊之后出现第二家缩短折旧年限，盈利预期不大幅下修的前提就会直接动摇。

季度 10-Q 里的云分部营业利润率和折旧摊销也要对着看。一旦头部云业务营业利润率连续两个季度环比收窄，同时折旧增速持续高于云收入增速，说明调用量增长还消化不了重资产折旧。

唯一偏缓和的线索看公开的美债收益率曲线和企业信用利差趋势，排除单日脉冲。如果 10 年期美债收益率回到 4.5% 以下，且 AI 基础设施发行方的信用利差同步收窄，高利率和债市收紧的压力才会阶段性缓和。

折旧年限、融资租赁本金和表外承诺大多藏在 10-K、10-Q 附注和 8-K 里，我平时用 [持见 Thesisee](https://thesisee.com) 对照 SEC 原文核对。

---

*免责声明：本文为个人商业与投资研究记录，不构成任何投资建议或标的推荐。文中提及的个股与数据均来自公开财报及市场研究整理，仅作框架讨论，不涉及具体买卖操作指引。市场有风险，投资需独立决策，盈亏自负。*
