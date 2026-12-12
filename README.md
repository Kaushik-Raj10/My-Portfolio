# My Portfolio

**[Visit my portfolio ↗](https://kaushik-raj10-portfolio.vercel.app/)** · [Try the AI/ML lab](https://kaushik-raj10-portfolio.vercel.app/#lab) · [Explore the game world](https://kaushik-raj10-portfolio.vercel.app/#game)

I’m Kaushik, an AI/ML student at M.S. Ramaiah Institute of Technology. I go by **Mrcubic** online. This is my portfolio of Python projects, React interfaces and experiments in game development.

[![Kaushik’s portfolio with a handheld console and pixel city](docs/portfolio.png)](https://kaushik-raj10-portfolio.vercel.app/)

## Things to try

- **Project arcade** — Compare WellSync’s daily sample readings, try the expense tracker and play Snake, Water, Gun. Each walkthrough links to the relevant code.
- **AI/ML lab** — Place a game on the map and change how many neighbors vote. The classifier runs in your browser using 24 fictional examples.
- **Game world** — Spin the planet, try the number game or compare jump trajectories at different gravity settings. The Roblox game is in development.

[One-page profile](Kaushik-Profile.pdf) · [GitHub](https://github.com/Kaushik-Raj10) · [LinkedIn](https://www.linkedin.com/in/kaushik-raj-99652a438/)

## Run locally

Use Node.js 22.12 or newer and npm.

```sh
npm ci
npm run dev
```

Open [the local preview](http://127.0.0.1:4174/). Run `npm run build` to generate the production site in `dist/` and an offline `preview.html` you can open directly. Vercel builds from the root using Vite.

## Update the site

- Edit [the portfolio data](src/data/portfolio.json) to update the introduction, featured projects, skills, milestones and contact links.
- Run `npm run sync:github` to refresh the public repository list. Match each featured project’s `repo` with the GitHub name. Add code walkthroughs in [BuildNotes.jsx](src/BuildNotes.jsx).
- Use **Print or save profile as PDF** on the site to refresh the [one-page profile](Kaushik-Profile.pdf) after editing the content.

React renders the interface. Canvas draws the console and the 3D game map. SVG draws the interactive classifier. The site supports keyboard controls and reduced motion. Fonts and runtime notices are bundled locally in [THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt).
