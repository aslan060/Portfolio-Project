# Personal Portfolio — SITE 1101

A responsive, three-page personal portfolio starter built with plain HTML, CSS, and JavaScript.

## Project structure

```text
.
├── .github/
│   └── workflows/
│       └── static.yml
├── .nojekyll
├── about.html
├── css/
│   └── style.css
├── images/
├── index.html
├── js/
│   └── main.js
├── projects.html
└── README.md
```

## Getting started

Open `index.html` in a browser. No build tools or dependencies are required. The Google Fonts import in `css/style.css` uses a network connection; system font fallbacks are included.

## Personalize the portfolio

1. Personalize the biography and portfolio copy in the HTML pages.
2. Update the project titles, descriptions, and categories in `index.html` and `projects.html`.
3. The home page includes your ADA University portrait at `images/aslan-at-ada.png`, Project 1 uses `images/project-one-team.png`, Project 2 uses `images/project-two-robot.png`, Project 3 uses `images/project-three-classroom.jpeg`, and the About page includes the Everest FC team photo at `images/everest-fc-team.png`. Replace these or add project images in `images/`, then update the relevant page markup.
4. Change the GitHub link in each footer from `https://github.com/` to your profile URL.
5. Adjust the warm neutral palette in the CSS custom properties at the top of `css/style.css`.

The shared navigation is sticky on every page, and the mobile menu is controlled by `js/main.js`.

## Portfolio journey

The floating journey journal adds a lightweight game layer: earn XP for visiting pages, discovering sections while scrolling, collecting project cards, and exploring the interests on the About page. Quests award bonus XP and unlock keepsake badges, and a hidden bonus is tucked into the home-page hero. Progress is saved in browser storage on the current origin.

## Deploy to GitHub Pages

The workflow in `.github/workflows/static.yml` deploys this dependency-free site whenever code is pushed to `main`, or when manually started from the repository's **Actions** tab. In the repository's **Settings → Pages**, set the build and deployment source to **GitHub Actions**. If your default branch is not `main`, update the workflow's `push.branches` value to match it. The published URL appears in the workflow's `github-pages` deployment environment.
