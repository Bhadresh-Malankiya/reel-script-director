<img src="site/icon.svg" width="72" height="72" alt="Reel script director logo">

# Reel script director

A free Claude skill that writes scripts for reels and Shorts.

You give a topic. You get one new script. It shows what to say, what to show, and how many people may stay at each line.

It learns from reels that real people watch. **[See the live dashboard](https://bhadresh-malankiya.github.io/reel-script-director/)**

[Install](#install) · [Automatic updates](#automatic-updates) · [Add your reels](#contribute-one-prompt)

## Trending now

This list counts itself again after every change.

<!-- ranking:start -->
**52 reels** counted from **1 study** by **1 person**. Newest study: 2026-12-30.

**Trending subjects**

| Rank | Subject | Reels | Hits | Hit rate | Shares per like | Comments per like | People | Move | Solid |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Loans and debt | 8 | 4 | 50% | 0.01 | 0.01 | 1 | - | early |
| 2 | Budget trip | 8 | 3 | 38% | 0.04 | 0.03 | 1 | - | early |
| 3 | Family humour | 10 | 3 | 30% | 0.03 | 0.01 | 1 | - | early |
| 4 | Phone tips | 7 | 1 | 14% | 0.04 | 0.02 | 1 | - | early |
| 5 | Small shop life | 9 | 1 | 11% | 0.04 | 0.03 | 1 | - | early |
| 6 | Street food | 10 | 1 | 10% | 0.01 | 0 | 1 | - | early |

**Script styles**

| Rank | Script style | Reels | Hits | Hit rate | Shares per like | Comments per like | People | Move | Solid |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Real screen proof | 10 | 5 | 50% | 0.01 | 0 | 1 | - | early |
| 2 | List | 10 | 3 | 30% | 0.02 | 0.02 | 1 | - | early |
| 3 | Two people, question and answer | 11 | 3 | 27% | 0.07 | 0.01 | 1 | - | early |
| 4 | Story with a turn | 11 | 2 | 18% | 0.01 | 0.02 | 1 | - | early |
| 5 | Person talking to camera | 10 | 0 | 0% | 0.05 | 0.03 | 1 | - | early |

**Openings**

| Rank | How it opens | Reels | Hits | Hit rate | Shares per like | Comments per like | People | Move | Solid |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Question | 13 | 6 | 46% | 0.01 | 0 | 1 | - | early |
| 2 | Your belief is wrong | 13 | 4 | 31% | 0.03 | 0 | 1 | - | early |
| 3 | Danger or loss | 13 | 3 | 23% | 0.01 | 0 | 1 | - | early |
| 4 | Money | 13 | 0 | 0% | 0.07 | 0.19 | 1 | - | early |

**Hits** are reels in the top quarter of their own study by likes. **Move** compares with the ranking before the newest study. **Solid** means at least 10 reels from 2 people; the rest is an early sign. Ads, reels under 2 days old and studies over 90 days old are left out. So are subjects, styles and openings seen fewer than 3 times, once 300 reels count.

Counted on 2026-12-30.
<!-- ranking:end -->

More detail is in [trends.md](plugin/skills/reel-script-director/references/trends.md).

## From our first 151 reels

We watched these in December 2026. They are already in the skill.

**Script styles, by the likes of the example reel**

| Rank | Script style | Likes | How it goes |
| --- | --- | --- | --- |
| 1 | Excuse, number, bill | 1.4M | The viewer's own excuse, the real cost, the bill as proof |
| 2 | Rule of the series | 1.2M | One repeatable rule, a real meeting, a small message |
| 3 | Follow one thing | 870K | One ordinary act, followed place by place |
| 4 | Set up four, pay back four | 499K | Four people do a small wrong thing, each is paid back |
| 5 | Upside down town | 340K | Three places where the normal rule is reversed |
| 6 | Question, reply, silence | 328K | One question, one reply, a frozen face |
| 7 | Defend the blamed one | 115K | Everyone's complaint, then a funny defence |
| 8 | One double meaning | 111K | Two lines, punchline by 8 seconds |
| 9 | Two people, question and answer | 82.4K | Each answer is worse than the last |
| 10 | One line over an extreme place | 67.7K | The place does the rest |

**Topics, by the views of the best reel**

| Rank | Topic | Best reel | Same maker's usual | What the best one did |
| --- | --- | --- | --- | --- |
| 1 | Travel | 25.6M | 101.5K | A place and a number that breaks an excuse |
| 2 | Explainer | 16.1M | 64K | One named kind of person, one ordinary act |
| 3 | Fun websites | 13.7M | 87K | A game about an Indian delivery rider |
| 4 | Cartoon comedy | 9.6M | 187K | A secret everyone in the room believes |
| 5 | Web agency | 5.3M | 18K | The restaurant owner's own problem first |
| 6 | AI tools | 1.2M | 26.5K | A promise to run your channel for you |
| 7 | Website mockups | 448K | 6K | The only one with a title |
| 8 | Apps for shops | 274K | 2.2K | Names the buyer and the daily problem |

Each row is one or two strong reels. Use it as an example, not a rule.

**What we learned**

- **The idea matters most.** One good idea got 45 to 290 times the views of the same maker's usual reel.
- **Break a belief,** or start in the middle of a fight. Don't open with only a topic name.
- **Change the picture often.** The best reels did it every 3.3 seconds, the weakest every 5.7.
- **Asking for comments brings comments,** not views.
- **Length decides little.** Short and long reels were shared about equally.

These are small samples from one feed.

## Install

**Claude Code.** Run these two lines in your terminal:

```
claude plugin marketplace add Bhadresh-Malankiya/reel-script-director
claude plugin install reel-script-director@reel-script-director
```

**claude.ai or the Claude app.** Open [Customize > Plugins](https://claude.ai/customize/plugins). Choose Add > Add marketplace. Type `Bhadresh-Malankiya/reel-script-director`. Then add the plugin.

**Cursor, Codex and others:**

```
npx skills add Bhadresh-Malankiya/reel-script-director
```

Now ask in any language:

> Write a reel script about why my café is empty on Mondays

## Automatic updates

**claude.ai or the Claude app:** open the marketplace you added and turn on **Sync automatically**.

**Claude Code:** paste this once.

> In my `~/.claude/settings.json`, set `"autoUpdate": true` on the `reel-script-director` entry under `extraKnownMarketplaces`, next to its `source`. Change nothing else, and show me the entry after.

**Update right now in Claude Code:**

```
claude plugin marketplace update reel-script-director
claude plugin update reel-script-director@reel-script-director
```

**Cursor, Codex and others:** run `npx skills update`.

## Contribute: one prompt

You need a computer, [Claude Code](https://code.claude.com/docs) and a GitHub account. Paste this:

> Clone https://github.com/Bhadresh-Malankiya/reel-script-director with the GitHub CLI as my fork, read STUDY.md in it, and run the reel study with me, step by step.

Claude explains everything first. Then:

1. You choose 100, 200 or 500 reels.
2. Instagram opens in its own window. You log in.
3. You press Start and scroll as always. A small recorder takes pictures of that window.
4. Claude reads the pictures and counts what worked.
5. You see the result. Nothing is sent before you say yes.
6. A check runs by itself. If all is right, your study is added and the list counts again.

You can add only this one file. If anyone changes it by hand, even one number, the check refuses it. See [the rules](CONTRIBUTING.md).

### Your privacy

- **Password:** we never ask for it. You log in before you record.
- **Pictures:** they show what is in that window, such as your feed, faces and names. They stay on your computer and are deleted at the end. When Claude reads them, they go to the AI service you use, under your account. They never come to us or to GitHub.
- **Public, after your yes:** the counts, short descriptions of the reels, your GitHub username, and your country if you give it. They also show what kind of reels you get.
- **Never public:** links, captions, messages, your Instagram name or your email.

### Why you scroll, and not a bot

Instagram's [terms](https://help.instagram.com/581066165581870) don't allow bots to collect information without permission. It can close accounts for this. So our tool never touches Instagram. It only records your screen while you scroll. Instagram has not approved this project, and we can't promise how it will see it.

## How it stays small and fresh

This happens by itself, on every count and once a week:

- A study stops counting after 90 days.
- Only the 3 newest studies of each person count.
- Rare types leave the list once 300 reels count.
- Written notes leave the skill after 30 days.
- The trend file never grows over 24 KB.

The old study files stay in `studies/`, so nothing is lost and the totals stay true.

## Contributors

<!-- people:start -->
| Who | Studies | Reels |
| --- | --- | --- |
| [Bhadresh-Malankiya](https://github.com/Bhadresh-Malankiya) | 1 | 52 |
<!-- people:end -->

## License

[MIT](LICENSE). Use it, change it, and sell work made with it. Keep the license text with copies.
