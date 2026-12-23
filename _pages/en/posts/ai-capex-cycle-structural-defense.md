---
layout: post
lang: en
slug: ai-capex-cycle-structural-defense
permalink: /en/posts/2026/12/12/ai-capex-cycle-structural-defense/
title: "NVIDIA Revenue Doubled While Big Tech Free Cash Flow Turned Negative: Where Are We in AI CapEx?"
subtitle: "Amazon's single-quarter gap exceeded all four hyperscalers combined, and why headline totals do not prove spending has peaked"
description: "In the September 2026 quarter, combined free cash flow across Microsoft, Meta, Alphabet, and Amazon reached roughly negative $26.04 billion under their individual definitions. Amazon alone posted negative $33.456 billion, larger than all four combined."
date: 2026-12-12 21:50:00 +0800
last_modified_at: 2026-12-23 20:25:49 +0800
series: "投资"
categories: ["投资", "决策系统"]
tags: ["AI CapEx", "US Equities", "Free Cash Flow", "SEC Filings", "Portfolio Risk"]
related_tool: investment-checklist
key_points:
  - "Amazon's single-quarter free cash flow shortfall was larger than the four-company total, so relying on the combined headline hides wide divergence across hyperscalers."
  - "Equipment purchases, finance lease principal payments, and accounting depreciation are three separate items, and income-statement depreciation currently lags cash spending."
  - "Owning several tickers across different parts of the AI supply chain offers less diversification than it looks if every company depends on the same cloud buyers expanding capex."
sources:
  - title: "NVIDIA Q3 FY27 Financial Results"
    url: "https://nvidianews.nvidia.com/news/nvidia-announces-financial-results-for-third-quarter-fiscal-2027"
    publisher: "NVIDIA"
    date: 2026-11-17
  - title: "Broadcom Q4 and Fiscal Year 2026 Financial Results"
    url: "https://investors.broadcom.com/news-releases/news-release-details/broadcom-inc-announces-fourth-quarter-and-fiscal-year-2026"
    publisher: "Broadcom"
    date: 2026-12-09
  - title: "Microsoft FY27 Q1 Earnings Call: CapEx, Free Cash Flow, and Commercial RPO"
    url: "https://www.microsoft.com/en-us/investor/events/fy-2027/earnings-fy-2027-q1"
    publisher: "Microsoft"
    date: 2026-10-28
  - title: "Alphabet Q3 2026 Release: Cash Flow Statement and Free Cash Flow Reconciliation"
    url: "https://www.sec.gov/Archives/edgar/data/1652044/000165204426000080/googexhibit991q32026.htm"
    publisher: "Alphabet via SEC EDGAR"
    date: 2026-10-28
  - title: "Amazon Q3 2026 Results: Equipment Purchases, Proceeds, and Free Cash Flow Definition"
    url: "https://ir.aboutamazon.com/news-release/news-release-details/2026/Amazon-com-Announces-Third-Quarter-Results/default.aspx"
    publisher: "Amazon"
    date: 2026-10-29
  - title: "Meta Q3 2026 Release: CapEx Including Finance Leases and Free Cash Flow"
    url: "https://www.sec.gov/Archives/edgar/data/1326801/000162828026066700/meta-09302026xexhibit991.htm"
    publisher: "Meta via SEC EDGAR"
    date: 2026-10-21
  - title: "Federal Reserve December 9, 2026 Monetary Policy Statement"
    url: "https://www.federalreserve.gov/newsevents/pressreleases/monetary20261209a.htm"
    publisher: "Federal Reserve"
    date: 2026-12-09
  - title: "10-Year Treasury Constant Maturity Rate DGS10"
    url: "https://fred.stlouisfed.org/series/DGS10"
    publisher: "FRED"
  - title: "Oracle FY27 Q1 Results: Remaining Performance Obligations"
    url: "https://investor.oracle.com/investor-news/news-details/2026/Oracle-Announces-Q1-Results-Driven-by-Triple-Digit-Growth-in-Cloud-Infrastructure-Revenues/default.aspx"
    publisher: "Oracle"
    date: 2026-09-10
  - title: "Alphabet Q3 2026 Form 10-Q: Revenue Backlog and Google Cloud"
    url: "https://www.sec.gov/Archives/edgar/data/1652044/000165204426000084/goog-20260930.htm"
    publisher: "Alphabet via SEC EDGAR"
  - title: "Amazon Q3 2026 Form 10-Q: Long-Term Commitments Primarily Tied to AWS"
    url: "https://www.sec.gov/Archives/edgar/data/1018724/000101872426000040/amzn-20260930.htm"
    publisher: "Amazon via SEC EDGAR"
  - title: "Amazon 2025 Form 10-K: Useful Life Adjustments for Servers and Networking Equipment"
    url: "https://www.sec.gov/Archives/edgar/data/1018724/000101872426000004/amzn-20251231.htm"
    publisher: "Amazon via SEC EDGAR"
  - title: "Meta 2025 Form 10-K: Server and Network Asset Useful Lives"
    url: "https://www.sec.gov/Archives/edgar/data/1326801/000162828026025534/meta-12312025x10kars.htm"
    publisher: "Meta via SEC EDGAR"
---

In the September 2026 earnings quarter, Microsoft, Meta, Alphabet, and Amazon together posted roughly negative $26.04 billion in combined free cash flow when added up under each company's own definition. Amazon alone posted negative $33.456 billion, meaning one company's gap was larger than all four combined.

| September 2026 Quarter | Company Basis in USD Billions | Free Cash Flow in USD Billions |
| :--- | :--- | ---: |
| Microsoft | Reported on FY27 Q1 earnings call | +18.60 |
| Meta | Includes finance lease principal payments | -2.12 |
| Alphabet | 42.290 operating cash flow minus 51.355 capex | -9.065 |
| Amazon | 42.422 operating cash flow minus 77.259 equipment plus 1.381 proceeds and incentives | -33.456 |
| **Simple sum of company definitions** | | **-26.041** |

Looking only at that aggregate total makes it easy to jump to a clean conclusion that big tech is out of cash and AI capital spending is about to peak.

Yet these four companies do not even use one uniform accounting definition for free cash flow. Microsoft still generated positive $18.6 billion in the quarter, while the cash deficit sat mostly with the heaviest spenders.

On the hardware selling side, the numbers point in the opposite direction. [NVIDIA](https://nvidianews.nvidia.com/news/nvidia-announces-financial-results-for-third-quarter-fiscal-2027) reported $115.8 billion in Q3 FY27 quarterly revenue, up 103% year over year, and [Broadcom](https://investors.broadcom.com/news-releases/news-release-details/broadcom-inc-announces-fourth-quarter-and-fiscal-year-2026) posted 97% quarterly revenue growth.

Cash flow is splitting apart among buyers, revenue is still doubling for sellers, and the [Federal Reserve](https://www.federalreserve.gov/newsevents/pressreleases/monetary20261209a.htm) added another 25 basis points to policy rates on December 9, 2026. Put together, those facts suggest that capex growth rates, credit conditions, and total annual outlays are running on different clocks.

## Why Equipment Spend, Depreciation, and Backlog Must Be Read Separately

When checking heavy capital spending, equipment purchases, finance lease principal payments, and accounting depreciation cannot be lumped together. Buying GPUs, servers, and networking hardware takes cash out the door in the current quarter, pressing free cash flow down right away.

[Meta](https://www.sec.gov/Archives/edgar/data/1326801/000162828026066700/meta-09302026xexhibit991.htm) also deducts principal payments on finance leases in its free cash flow metric. Leasing data centers and equipment spreads payments over time and may not show up fully under standard capital expenditures, so subtracting lease principal gets closer to actual cash outflow. Accounting depreciation works differently, spreading past cash purchases across future income statements over an asset's assumed useful life.

Chips now iterate every year, so older servers can lose power-efficiency competitiveness within three to five years. Over the past few years, several cloud giants stretched server and networking depreciation schedules out to 5.5 to 6 years, and so far only [Amazon](https://www.sec.gov/Archives/edgar/data/1018724/000101872426000004/amzn-20251231.htm) has shortened part of its server schedule back to five years.

Right now, income-statement depreciation clearly lags cash outflows. When heavier depreciation lands in 2027 and 2028 alongside electricity, operating costs, and financing expenses, the industry will need far more end-user AI revenue than it generates today to cover the bill.

Even with that drag ahead, it is still hard to say total dollar spending turns down right away. After this year's much larger base, year-over-year percentage capex growth will likely slow. Looking at remaining performance obligations for external cloud services, however, brings in a different four-company set, namely Microsoft, Oracle, Amazon, and Alphabet. Meta does not sell public cloud infrastructure and does not sit in that RPO group.

Those four cloud providers carry huge RPO backlogs alongside signed data center leases that have not yet commenced. Add multi-year North American grid interconnection queues plus long lead times for high-bandwidth memory and power gear, and total annual spending can stay elevated across 2027 and 2028.

Backlog numbers carry their own caveats. A meaningful slice of those cloud commitments is tied to frontier AI labs, so if their fundraising or commercialization slows down, both conversion speed and cloud margins can take a hit.

Open-weight models have also closed much of the gap, and enterprises now route routine tasks to smaller models, bringing average token prices noticeably lower this year. Google is pushing external TPU rack offerings, and market reports suggest Amazon plans to sell Trainium chips externally as well. Even without a formal announcement from Amazon yet, general-purpose GPU gross margins already face more direct competition.

Once capital spending exceeds quarterly operating cash flow, expansion relies much more on debt issuance, leases, or outside credit. After the December 9 rate hike, neocloud operators funded by GPU-backed loans and private credit face the sharpest squeeze, with market reports pointing to financing delays on some projects. Off-balance-sheet purchase commitments and data center leases at large tech firms are being repriced too.

## One Detail I Keep Checking in My Own Portfolio

After the pullback, [forward earnings multiples](/en/posts/2026/08/08/ai-investment-three-gates/) across several major tech and chip stocks have compressed well below the Cisco setup of 2000.

That comparison only holds if next-twelve-month earnings estimates do not get cut sharply. If earnings estimates roll over while interest rates remain elevated, stocks stop looking cheap quickly.

Rather than debating whether to sell everything, one portfolio detail matters more to me. An account can hold a long list of different tickers across chips, networking, and power, yet if you trace customers up the chain and every one of them relies on the same handful of cloud buyers raising capex, [how diversified is that risk really](/en/posts/2026/09/10/portfolio-diversification-common-factor/)?

In a period of tighter cash flow and higher rates, compute operators running persistent negative free cash flow on external credit carry the most risk, so I skip them first.

Inside the AI supply chain, balance-sheet resilience also varies widely. Microsoft still posted positive $18.6 billion in quarterly free cash flow, and Alphabet backs its long-term inference economics with custom in-house chips. They cannot be treated as one trade.

Outside compute hardware, valuation discipline still applies. Cybersecurity sits high on enterprise budgets as companies roll out AI tools, yet sturdy industry demand does not automatically make category leaders cheap, which is why I [ran the numbers separately on CrowdStrike](/en/posts/2026/12/16/crowdstrike-valuation-analysis/).

## Four Public Signals Over the Next Six Months

Microsoft, Alphabet, Amazon, and Meta will report Q4 2026 results and lay out next year's spending plans. If any one of the four guides 2027 capital spending growth flat or below 20%, the thesis that total dollar spend holds an elevated plateau breaks down.

In the FY2026 Form 10-K footnotes across all four giants, I am checking server and networking depreciation schedules. If a second hyperscaler follows Amazon and shortens useful lives, the assumption that earnings estimates avoid major downward revisions comes under direct pressure.

In upcoming quarterly Form 10-Qs, I am comparing cloud segment operating margins against depreciation and amortization. Two straight quarters of sequential operating margin compression at major cloud units while depreciation growth stays faster than cloud revenue growth would show that demand growth is not yet absorbing the capital base.

The one easing signal sits in public bond markets, looking past single-day spikes. If the [10-year Treasury yield](https://fred.stlouisfed.org/series/DGS10) settles back below 4.5% while credit spreads for AI infrastructure issuers tighten alongside it, rate and credit pressure would finally start to ease.

![My checks include flat or below 20% capex growth guidance for 2027 at any of the four firms, a second firm shortening equipment lives after Amazon, two consecutive quarterly declines in cloud operating margin with depreciation still outgrowing cloud revenue, and a 10-year Treasury yield settling below 4.5% as AI infrastructure credit spreads narrow.](/assets/images/posts/ai-capex-cycle-structural-defense/four-signals-en-v3.png "Four signals to watch")

*These are my review criteria for the six months starting in December 2026. Each bracket joins two conditions I look for together.*

Useful-life footnotes, finance lease principal lines, and off-balance-sheet commitments usually sit inside Form 10-Ks, 10-Qs, and 8-Ks, which I check directly against primary SEC filings in [Thesisee](https://thesisee.com).

---

*This article is a personal business and investment research log based on public filings and market disclosures, not investment advice or a recommendation to buy or sell any security. Mentioned companies and figures illustrate an analytical framework rather than trading instructions.*
