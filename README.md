# Git Navigator

**A friendly, beginner-first map of GitHub — what each section is for, what the words mean, and how to make your first contribution.**

Git Navigator is a static website that explains GitHub in plain English and then lets you practise a complete pull-request workflow in a safe, pretend repository. No account, no terminal and no prior GitHub knowledge needed.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Dependencies](https://img.shields.io/badge/dependencies-0-1a7f37?style=flat-square)
![Build step](https://img.shields.io/badge/build%20step-none-1a7f37?style=flat-square)

## Contents

- [Why Git Navigator?](#why-git-navigator)
- [Pages](#pages)
- [Try it](#try-it)
- [The Practice simulator](#the-practice-simulator)
- [Highlights](#highlights)
- [Project structure](#project-structure)
- [Built with](#built-with)
- [Accessibility and responsiveness](#accessibility-and-responsiveness)
- [Checks performed](#checks-performed)
- [About this project](#about-this-project)

## Why Git Navigator?

When you open a repository on GitHub for the first time, it is a wall of tabs, badges and buttons: *fork*, *branch*, *commit*, *pull request*, *checks*, *merge*. Most guides start with "run these Git commands", which is not much help if all you want to do is fix a typo in a README.

Git Navigator takes the opposite approach:

- **Start with the map.** Every repository has the same four main sections — Code, Issues, Pull requests and Actions — and each one has a simple job.
- **Explain the words.** Every term gets one plain sentence and an everyday analogy (a branch is a side road; a commit is a save point).
- **Show the exact clicks.** Real GitHub button names (`Edit file`, `Commit changes…`, `Propose changes`, `Create pull request`, `Files changed`) in the order you will actually meet them.
- **Practise it safely.** A built-in simulator recreates the whole flow — typo to merged pull request — with a coach that says what to do next and catches the two classic beginner mistakes.

## Pages

| Page | What it is for |
| --- | --- |
| **Home** — `index.html` | The starting point: the four main GitHub sections, quick answers to common questions, and the three-step path through the site. |
| **Explore GitHub** — `explore.html` | A clickable pretend repository (`octo-learn / hello-github`). Switch between Code, Issues, Pull requests and Actions; open pull request #12 and explore its Conversation, Commits, Checks and Files changed tabs; finish with a short quiz. |
| **How to Contribute** — `contribute.html` | The full walkthrough: a six-step overview, then step-by-step guides with annotated mock-ups for editing a file, opening a pull request and updating an existing pull request, followed by what happens after you open it and quick answers to common worries. |
| **Practice** — `practice.html` | A four-step interactive simulator. Fix a typo, open a pull request, respond to review feedback and get the change merged — with a coach panel, validation and gentle corrections when you pick the wrong option. |
| **Glossary** — `glossary.html` | 23 essential GitHub terms in plain English, searchable and filterable by category (*Basics*, *Making changes*, *Working together*). Each entry has a one-line definition, an analogy and where you will see the word on GitHub. |

Every page shares the same header, navigation, footer and visual language, and the whole site works with a mouse, keyboard or touch screen.

## Try it

The main learning pages require no installation or build step. The AI Git Error Explainer requires Node.js and the setup described below.

**Option 1 — just open it**

Download or clone the repository and open `index.html` in a browser. Every page is a plain HTML file that links to local CSS and JavaScript, so double-clicking works:

```bash
git clone https://github.com/ithia/sosc-challenge-2.git
```

**Option 2 — serve it locally**

From the project folder, run:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000/>.

**Option 3 — GitHub Pages**

Push the repository to GitHub, open the repository's **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save. No build step or configuration is needed.

## The Practice simulator

The Practice page is the centrepiece of the site. It shows a pretend GitHub window for the repository `octo-learn / hello-github` next to a coach panel that tracks four missions:

| Step | Mission | What you do |
| --- | --- | --- |
| 1 | Fix the typo | Open `README.md` from the Code tab, click **Edit file**, fork the repository when asked, fix `Recieve` → `Receive`, then choose **Create a new branch…** and click **Propose changes**. |
| 2 | Open a pull request | Review the branch comparison, add a clear description with `Fixes #21` on a line of its own, and click **Create pull request**. |
| 3 | Update it from feedback | The checks pass and the maintainer, Mira, asks for one more thing: a `## Contributing` section. Open **Files changed → ⋯ → Edit file**, make the change and commit directly to the pull request's branch. |
| 4 | Get it merged | Watch the checks run again, Mira approve, and the change merge into `main`. Then optionally tidy up by deleting the branch. |

Things the simulator teaches along the way:

- **Two gentle intercepts.** Trying to commit to `main`, or starting a new branch while updating an existing pull request, explains why that breaks the workflow. **Take me back** keeps everything you typed and preselects the safe option.
- **Why `Fixes #21` matters.** Include it and issue #21 closes automatically on merge. Leave it out and the change still merges, but the recap and the Issues tab show that the issue stayed open — and why.
- **Real validation.** Empty commit messages, empty pull request descriptions and invalid branch names (including `main`) get clear inline errors that disappear as you type.
- **Tab tours.** After the pull request opens, its Conversation, Commits, Checks and Files changed tabs all work — including a real line diff and a response from the maintainer.
- **A fresh start whenever you want.** **Restart practice** or **Practice again** resets everything instantly, even if checks are halfway through running.

Everything happens in your browser: there is no account, no backend and no data leaves the page. Refreshing starts the run over.

## Highlights

- - **Lightweight front end** — hand-written HTML, CSS and JavaScript, with no frameworks or build tools. The AI error explainer uses a Node.js backend and OpenRouter API.
- **Beginner-first writing** — short sentences, consistent vocabulary and real GitHub button names throughout.
- **Interactive everywhere** — a clickable mock repository, a tabbed pull request tour, a quiz, a searchable glossary and a full pull-request simulator.
- **Thoughtful details** — visible focus styles, keyboard-friendly tabs and dialogs, inline form errors, a skip link on every page and motion that respects `prefers-reduced-motion`.
- **Responsive by design** — layouts are checked from 320px phones up to wide desktops, with no sideways scrolling on any page.

## Project structure

```text
SOSC-Challenge-2/
├── index.html          # Home
├── explore.html        # Explore GitHub: mock repository, PR tabs, quiz
├── contribute.html     # How to Contribute: six steps, walkthroughs, FAQ
├── practice.html       # Practice page, simulator shell and dialog element
├── glossary.html       # Searchable glossary
├── assets/
│   └── favicon.svg     # Site icon
├── css/
│   ├── base.css        # Design tokens, reset, header, footer, buttons
│   ├── pages.css       # Home page sections
│   ├── explore.css     # Explore GitHub and the mock repository
│   ├── contribute.css  # How to Contribute walkthroughs
│   ├── practice.css    # Simulator window, coach panel, dialog
│   └── glossary.css    # Glossary search, filters and cards
└── js/
    ├── main.js         # Shared mobile navigation toggle
    ├── explore.js      # Mock repository tabs, hash deep links, quiz
    ├── practice.js     # Simulator: state, rendering, validation, timers
    └── glossary.js     # Glossary terms, live search and category filters
```

## Built with

- **HTML5** — semantic landmarks, headings, lists, forms and buttons.
- **CSS3** — custom properties for colours, spacing and radii; Flexbox and Grid; media queries; no preprocessor.
- **JavaScript (ES5-style, strict mode)** — each page's script is a single IIFE, with no modules and no transpiler, so every page also works when opened straight from the file system.
- **Inline SVG** — the logo and every icon are hand-written SVG, so there are no image requests or icon fonts.

A quick note on how it fits together:

- `js/main.js` only handles the mobile menu: toggling `aria-expanded`, closing on Escape, outside click, link click or resize.
- `js/explore.js` and `js/glossary.js` render their interactive parts from small data arrays. Links such as `explore.html#code`, `#issues`, `#pull-requests` and `#actions` open the matching tab on load and on hash changes.
- `js/practice.js` keeps the simulator in a single state object and re-renders the pretend browser window after every action. Focus, text selections, typed drafts and pending timers survive re-renders, and all user-typed text is escaped before it reaches the page.

## Accessibility and responsiveness

- **Keyboard support** — every control is a real link, button, tab or form field. The repository and pull request tabs follow the WAI-ARIA tabs pattern (arrow keys, Home and End). The commit dialog is a native `<dialog>`: Escape closes it and focus returns to the right place. The file menu closes with Escape and returns focus to its button.
- **Screen-reader cues** — skip link, landmark regions, `aria-current` on the active navigation item, labelled form fields, `role="alert"` error messages, `aria-live` coaching updates and a progress bar with `aria-valuenow`.
- **Focus and selection** — after each simulator step focus moves to the new heading so keyboard and screen-reader users are not dropped at the top of the document, and text being typed in the reply box survives the checks re-render.
- **Reduced motion** — smooth scrolling and transitions are turned off when the operating system asks for reduced motion.
- **Responsive layout** — single-column mobile layout from 320px, a stacked simulator with the coach above the window below 960px, and a two-column simulator with a sticky coach from 960px up. Every page was checked at 320, 390, 768, 1024, 1280 and 1600px wide with no horizontal overflow.
- **Touch targets** — navigation links, footer links, menu items and simulator controls are at least 24px tall.

## Checks performed

- All five pages parsed for tag balance, duplicate IDs, form labels and local file and anchor links — clean (the simulator dialog's label is created at runtime and was checked in the browser).
- `node --check` on every JavaScript file.
- Automated browser run in headless Microsoft Edge (Chromium) on real `file://` URLs: the full simulator flow with real submit-button and Enter-key activation, validation paths, both teaching intercepts, the "no closing keyword" path, restart during pending timers, XSS payloads in every user-typed field, and keyboard navigation for tabs, menus and dialogs — zero console errors or uncaught exceptions.
- Layout and overflow audit across 320–1600px on every page.

## About this project

Git Navigator was built as a submission for the **SOSC open-source recruitment challenge**. Its main learning pages are static and front-end-only, while the AI Git Error Explainer uses a Node.js backend and OpenRouter API. Clone the repository (or download it as a ZIP) to explore it or host the static pages on GitHub Pages.

## Disclaimer

This is an independent learning project and is **not affiliated with GitHub, Inc.** The name "GitHub" is used only to describe the platform the guide teaches. All icons and the "octo-learn / hello-github" pretend repository are original and fictional.
## AI Git Error Explainer

Git Navigator includes an AI-powered error explainer that helps beginners understand and troubleshoot Git and GitHub errors.

Users can paste an error message and receive:
- A simple explanation of the error.
- The likely reason it occurred.
- Step-by-step instructions to fix it.

### Screenshot

![AI Error Explainer](ai-feature.png)

### Running the AI Feature

1. Install [Node.js](https://nodejs.org/).

2. Install the project dependencies:

   ```bash
   npm install
   ```

3. Add your OpenRouter API key to the `.env` file:

   ```env
   OPENROUTER_API_KEY=your_api_key_here
   ```
4. Start the backend server:

   ```bash
   node server/server.js
   ```