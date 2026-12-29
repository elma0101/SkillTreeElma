# Mastery skill trees

A game-style tracker for learning software engineering. Four pixel-art skill trees (full-stack, DevOps, data analysis, AI and machine learning) go from big topics down to small details you can tick off.

- 181 skills and 833 details, each skill with a "Prove it" task
- XP, levels, hero gear, chests, daily quests and a weekly goal
- Animated worlds that grow with your progress, and retro sound effects
- A gallery of your proofs, with links to your work and a Markdown export

## Run it

It is a static site with no build step and no dependencies.

```bash
npx serve .
```

## Deploy on Vercel

Import the repository, choose the framework preset **Other**, leave the build command and output directory empty, then deploy.

## Where progress is saved

Progress is kept in the browser's `localStorage`, so each browser and device has its own copy. To move it, open your hero card (the level badge), choose **Copy my progress**, then paste it into **Load this progress** in the other browser.

## Files

| File | What it holds |
|---|---|
| `index.html` | Page structure and styles |
| `app.js` | Everything the app does |
| `skills.js` | The skill trees |
| `gear.js` | Hero gear and how it is drawn |
| `sprites.js` | Pixel-art icons and the hero |

To add or edit skills, change `skills.js`. Keep the existing ids: saved progress refers to them.
