---
layout: post
lang: en
slug: preflop-range-ev
permalink: /en/posts/2026/08/01/preflop-range-ev/
title: "Why Preflop Ranges Matter: Building a Tool to Write Decisions Before Emotion Hits"
subtitle: "Anchoring position, prior action, and stack depth before sitting at the felt"
description: "Starting from folding AQo in the small blind, how preflop ranges turn position, action chains, and stack depth into written personal rules. Includes a public RFI range tool strictly covering 8-handed, 200BB+ unopened pots."
date: 2026-08-01 14:22:00 +0800
last_modified_at: 2026-12-23 20:25:49 +0800
series: "德州"
categories: ["德州", "决策系统"]
tags: ["Texas Holdem", "Preflop Ranges", "Expected Value", "Decision Discipline"]
related_tool: preflop-range
key_points:
  - "A preflop range is not a fixed hand-strength ranking, because the exact same two cards play very differently depending on position, prior action, and effective stack depth."
  - "My 8- to 9-handed facing-3-bet matrix is strictly a personal review log, while the public open-raising tool covers only 8-handed, 200BB+, folded-to-you spots."
  - "The tool is not a solver spitting out optimal answers; it records my personal baseline so post-session reviews expose exactly where attachment made me loosen my rules."
sources:
  - title: "High Roller Wins Record-Setting $5.029 Million Pot at KPC"
    url: "https://www.pokernews.com/news/2026/04/high-roller-wins-record-setting-pot-51113.htm"
    publisher: "PokerNews"
  - title: "Largest Poker Pot Breakdown"
    url: "https://www.mypokercoaching.com/largest-poker-pot-ever/"
    publisher: "MyPokerCoaching"
  - title: "How to Think About Hand Ranges in Poker"
    url: "https://www.pokerstars.com/poker/learn/strategies/how-to-think-about-hand-ranges-in-poker/"
    publisher: "PokerStars"
---

Under the gun opens. The cutoff 3-bets. I look down at Ace-Queen offsuit in the small blind.

An older version of me would have stared at those two cards for thirty seconds, wondering how anyone could possibly fold a hand as strong as AQ. Today I muck it right away without flinching.

It is not that AQ suddenly lost absolute strength, nor that this spot is an automatic fold in every game. In the 8- to 9-handed cash games I usually play, where effective stacks regularly run past 200 big blinds, two players ahead of me have already represented very strong ranges, and continuing forces me to play a bloated pot completely out of position. The cards stayed identical. The spot changed everything.

Instead of asking whether my two cards look strong, I now ask one question first. From this seat, against this action sequence, at this stack depth, does this hand still belong in my continue range? That shift came after reviewing enough lost stacks to stop trusting table feel in big spots.

## Most Painful River Losses Start Preflop

When reviewing a lost stack, eyes naturally lock onto the river. Why did I call that jam? How could I fold a hand this strong? What if a different turn card peeled off?

Rewinding the hand tape usually tells a quieter story. Many tough river spots began preflop, when a marginal holding wandered into an action chain it had no business entering.

Losing one pot never proves a preflop call or limp was automatically wrong, because single-hand variance is huge. Even so, reviewing hands exposed a recurring leak of mine. I kept treating "this hand looks pretty strong" as enough reason to continue while ignoring seat position, prior aggression, and reverse implied odds later in the hand. The river simply makes the bill painful. Preflop decides whether you walk into that street at all.

## That Record KPC Pot Made Me Rewind Back to J9o Preflop

In April 2026, a record-setting cash-game hand from KPC caught my eye and sharpened that exact lesson.

With a straddle on, ST Wang limped Ace-Jack of hearts from early position, Shu Nu Zang limped Jack-Nine offsuit from the hijack, and another player limped along. The button raised to $35,000, and all three called to see a four-way flop. The board ran out Ten of diamonds, Seven of clubs, Queen of spades, King of spades, Eight of diamonds. Zang turned a King-high straight with J9o while ST made the nut Ace-high straight with AJs. All the chips went in on the river, and ST scooped roughly $5.029 million, covered in the [PokerNews report](https://www.pokernews.com/news/2026/04/high-roller-wins-record-setting-pot-51113.htm) and the [full hand breakdown](https://www.mypokercoaching.com/largest-poker-pot-ever/).

Looking only at the river makes it easy to shrug it off as a brutal cooler, straight over straight. What kept sticking with me was a different question. Cover up the runout, and how do I evaluate J9o entering that four-way pot preflop?

One cooler proves nothing on its own about Zang's preflop play. That was a 500BB-deep high-stakes cash game featuring a straddle and a squid-game side bet, completely different from the games I sit in. Ultra-deep stacks, multiway dynamics, specific opponent leaks, and side games all shift viable ranges. Even so, the hand showed how a marginal holding that catches a big piece of the board can still trace its toughest spot right back to entering the pot preflop.

## A Range Is a Conditional Map, Not a Strength Ranking

Newer players often treat preflop ranges like a simple hierarchy, with pocket Aces at the top, seven-two offsuit at the bottom, and a fixed line separating playable hands from trash. Yet no hand plays in a vacuum. As PokerStars explains in its [guide to hand ranges](https://www.pokerstars.com/poker/learn/strategies/how-to-think-about-hand-ranges-in-poker/), a range describes the set of holdings a player can have when taking a specific action at a specific decision node. Three conditions never get skipped.

### Seat Position

The earlier you act, the more players remain behind you with uncapped ranges. A hand that opens profitably from the button may be a clear fold under the gun. Defending the big blind with money already posted is also a completely different spot from playing out of position all hand from the small blind.

### Prior Action

Facing an unopened pot, facing a single open, and facing an open plus a 3-bet are three entirely separate nodes. An UTG open already narrows one strong range, and a cutoff 3-bet compresses reasonable continues dramatically further. When action folds to me in the small blind, I am not staring at an isolated AQ. I am staring at the information left behind by two strong actions.

### Stack Depth, Sizing, and Table Dynamics

Deep stacks do not automatically force robotic nittiness, nor do they give marginal hands a free pass. Deeper effective stacks mean preflop choices echo much louder across later streets, where positional disadvantage, multiway pots, and dominated ranges can compound on the turn and river. Short-stack defaults cannot simply be ported past 200 big blinds. Open sizes, 3-bet sizing, rake, player tendencies, and straddles all move the boundaries.

So saying I fold AQo in the small blind facing an UTG open and cutoff 3-bet reflects my personal rule under those stated assumptions, not a universal answer for every cash table.

## My Tool Logs Personal Baselines Rather Than Solving Answers

Static preflop charts offer a rough starting reference, yet rarely fit the exact spots I want to track. So I built a lightweight range tool for myself to select seat and node, map raises, calls, 3-bets, and folds across a 13-by-13 starting-hand matrix, compare live drift against a baseline, and attach a one-line execution rule.

The public version live on my site, the [Preflop Open-Raising Range tool](/tools/preflop-range/), covers only unopened pots, specifically **8-handed tables, 200BB+ deep, folded to you**, as a personal RFI reference. It does not include facing-open or facing-3-bet nodes, and it is not a solver. It does not compute exact hand EV, adjust automatically for rake, sizing, or stack depth, or claim that my chart is game-theory optimal.

What makes the workflow genuinely useful for me is exposing emotional attachment. Saying I tighten up in the small blind against heavy action is easy. Seeing extra offsuit broadways still shaded on my review matrix makes the leak undeniable.

Take my own personal review log for an 8- to 9-handed game above 200BB, sitting in the small blind facing an UTG open and cutoff 3-bet. That facing-3-bet spot lives solely in my personal notes and is not part of the public RFI tool. My written baseline there 4-bets pocket Queens or better plus Ace-King suited, which is 22 combinations or roughly 1.7% of starting hands, calls pocket Tens, pocket Jacks, and Ace-Queen suited, which is 16 combinations or roughly 1.2%, and folds everything else.

Combining raises and calls puts my continue range near 2.9% of all starting hands. Again, that is strictly my personal benchmark under those stated table assumptions, not a chart to copy blindly regardless of sizing, rake, or opponent profile.

![In my small blind review, I four-bet QQ or better and AK suited, call TT, JJ and AQ suited, and fold the rest, including AQ offsuit. That leaves 38 combinations, about 2.9%.](/assets/images/posts/preflop-range-ev/sb-range-en-v3.png "My small blind range")

*My own notes for a game with eight or nine players and more than 200 big blinds. The public tool covers unopened pots only.*

When a post-session check shows AQo sneaking back into my live actions, the diagnosis is obvious. My baseline did not change overnight. Attachment just made me loosen my rules at the table. Written ranges are not meant to make you play scared. They exist so you stop inventing new rules mid-hand.

## Expected Value Is Not About Tonight's Runout

[Expected value](/en/posts/2026/07/09/poker-market-decision-system/) gets distorted fast by single-hand results. EV asks what a play earns over thousands of repetitions under similar conditions, not whether tonight's board happened to hit you.

Folding AQo in the small blind and watching an Ace hit the flop always stings for a second, yet that single flop card only tells you what came off the deck, not that folding was wrong. Similarly, [J9o turning a straight never proves limping preflop was right](/en/posts/2026/07/23/winning-streak-illusion/). The runout only reports tonight's cards. Your preflop range reminds you why you were in the pot in the first place.

## You Do Not Need to Memorize All 169 Starting Hands

If you keep making table-time exceptions preflop, skip trying to memorize a full solver library tonight and run a much smaller drill instead.

1. Pick the single seat where you leak the most chips.
2. Choose one frequent spot, such as opening an unopened pot, facing an open, or facing a 3-bet.
3. Write down your planned continue range and circle the one hand you hate folding most.
4. Add one clear conditional rule stating what sizing, player type, or action change justifies deviating.
5. In your next session, only log where you drifted from the plan instead of rebuilding everything at once.

If the spot you picked is **opening an unopened pot**, you can check your chart against my [Preflop Open-Raising Range tool](/tools/preflop-range/) for 8-handed, 200BB+ games to see where your own lines differ. If you are working on facing-open or facing-3-bet spots outside the public tool, tracking deviations in a plain spreadsheet or notes file works just as well.

Your first range does not need to be solver-perfect. Its first job is simply showing what you planned to do versus where you broke your own rules. For me, the biggest shift was never learning to fold AQ. It was stopping the habit of waiting until AQ hits my hand before deciding what kind of player I want to be.

---

*This article is a personal learning log and decision-process note, not strategy advice, profit guidance, or a universal solution for poker play. Poker involves risk; please follow local laws and play responsibly.*
