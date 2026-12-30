# Reel script director

A Claude skill that writes reel and Shorts scripts. You give it a topic. It gives you one new script, line by line, with what is said, what is seen, and an estimate of how many viewers stay at each line.

It learns from reels that real people watch. Anyone can add 100 reels to it with one prompt. The ranking below is then counted again, and everyone's copy updates.

[Install](#install) · [Automatic updates](#get-updates-by-themselves) · [Contribute](#contribute-one-prompt)

## Trending on Instagram now

Counted by itself after every change to this repo, from the studies people send.

<!-- ranking:start -->
No study has been merged yet, so the live ranking is empty. Until the first one arrives, use the ranking from our own 151 reels below.
<!-- ranking:end -->

The full list, with the script shapes behind it, is in [trends.md](plugin/skills/reel-script-director/references/trends.md).

## From our own 151 reels

The skill already holds all of this material: 151 reels watched, 10 working formats, 10 newer script shapes, a library of 31 more, hook types with numbers, and worked samples. It is all in [SKILL.md](plugin/skills/reel-script-director/SKILL.md).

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

Each row rests on one or two reels, so read it as a strong example, not a rule.

- **The idea matters most.** On eight accounts, one idea got about 45 to 290 times the views of the same maker's usual reel, mostly with the same look and voice.
- **Break a belief.** Of 21 reels with 100K likes or more, 5 broke a belief, 5 started inside a conflict and 4 used a line or person everyone knows. None opened with only a topic name.
- **Keep the picture moving.** The 10 strongest feed reels changed it every 3.3 seconds, the 10 weakest every 5.7.
- **Asking for a comment gets comments, not views.** Reels with a comment or DM word had 0.84 comments per like, against 0.07 without.
- **Length alone decides little.** Reels under 15 seconds and over 45 seconds were shared about equally per like.

These are small samples from one feed. The skill says how far to trust each one.

## Install

**Claude Code**, in your terminal:

```
claude plugin marketplace add Bhadresh-Malankiya/reel-script-director
claude plugin install reel-script-director@reel-script-director
```

**claude.ai or the Claude app:** open [Customize > Plugins](https://claude.ai/customize/plugins), choose Add > Add marketplace, enter `Bhadresh-Malankiya/reel-script-director`, then add the plugin.

**Cursor, Codex and other agents that read skills:**

```
npx skills add Bhadresh-Malankiya/reel-script-director
```

This copy doesn't update by itself. Run `npx skills update` when you want the newest version.

Then ask in any language:

> Write a reel script about why my café is empty on Mondays

## Get updates by themselves

**claude.ai or the Claude app:** open the marketplace you added and turn on **Sync automatically**.

**Claude Code:** paste this once. New versions then arrive on their own when you use Claude Code.

> In my `~/.claude/settings.json`, set `"autoUpdate": true` on the `reel-script-director` entry under `extraKnownMarketplaces`, next to its `source`. Change nothing else, and show me the entry after.

You can also do it by hand: type `/plugin`, open Marketplaces, choose `reel-script-director`, and turn on auto-update.

To update right now:

```
claude plugin marketplace update reel-script-director
claude plugin update reel-script-director@reel-script-director
```

## Contribute: one prompt

You need a computer, [Claude Code](https://code.claude.com/docs) and a GitHub account. Paste this:

> Clone https://github.com/Bhadresh-Malankiya/reel-script-director with the GitHub CLI as my fork, read STUDY.md in it, and run the reel study with me, step by step.

Claude explains everything before it starts. In short:

1. **You choose how many reels:** 100, 200 or 500.
2. **Instagram opens in its own window.** You log in yourself.
3. **You press Start and scroll** as you always do. A small recorder takes pictures of that one window.
4. **Claude reads the pictures** and notes each reel's subject, opening, script shape, likes, comments and shares.
5. **You see the result and say yes or no.** Only after a yes, Claude sends it here as a pull request with one file.
6. **A check reads it.** If all is right, it is merged by itself, the ranking is counted again, and installed copies get it. A study edited by hand is refused, even if one number changed.

The rules are in [CONTRIBUTING.md](CONTRIBUTING.md).

### Why you scroll, and not a bot

Instagram's [terms](https://help.instagram.com/581066165581870) don't allow collecting information in an automated way without its permission, even when you are logged in, and it can disable accounts for breaking them. So this tool never opens, reads, clicks or scrolls Instagram by itself. It records your screen while you use Instagram as normal. This project isn't connected to or approved by Instagram, and we can't promise how Instagram will see it.

### Your privacy

- **Your password** is never asked for or saved. Log in before you record.
- **The pictures** can show whatever is in that window: your feed, faces, names, and your own profile picture. They are saved only in the `.study` folder on your computer and deleted at the end. When Claude reads them, they go to the AI service you use, under your account. They never come to us or to GitHub.
- **Public after your yes:** one file with counts and short descriptions, your GitHub username, and your country if you give it. The subjects show what kind of reels your feed has. No links, captions, messages, Instagram names or email.

## Contributors

<!-- people:start -->
No one yet. Run the study and your name goes here.
<!-- people:end -->

## License

[MIT](LICENSE). Use it, change it, sell work made with it. Keep the license text with copies.
