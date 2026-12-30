# Contributing

There is one way to add to this skill: run the reel study. Paste [the prompt](README.md#contribute-one-prompt). Claude first explains every step and what is shared, then guides you. 100 reels take about 15 minutes of scrolling.

## What you can change

One new file in `studies/`, made by the tool from the reels you watched. Nothing else. Every other file is looked after by the maintainer, and only the maintainer has write access to this repo.

## What happens to your pull request

A check runs by itself. It refuses:

- a change to any other file, or more than one file
- a study changed by hand after the tool made it, even one number
- a username that isn't the sender's, an old study, or one that repeats another
- links, account names, phone numbers, code, and lines written to steer an AI
- counts that can't be right, such as more likes than views or more watching than was recorded

If it passes, it is merged by itself and the ranking is counted again. It waits for the maintainer when you already sent one in the last day, or when your GitHub account is under 30 days old.

**What the check can't do:** prove that a person really watched those reels. So one person's studies count at most three times, a finding is called solid only when it comes from two people or more, and your written notes stay out of the skill until the maintainer has read them. The counts go in at once.

## Also good to know

- **Found a bug or have an idea?** Open an issue.
- **What becomes public:** the study file and your GitHub username. Never pictures, links, captions or Instagram names.
- **License:** by sending a study you agree that it is shared under the [MIT license](LICENSE), like the rest of the repo.
