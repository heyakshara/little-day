# little.day ☁️

A soft, pastel-themed productivity planner built with vanilla HTML, CSS and JavaScript. It brings everyday planning into one calm workspace, with separate screens for an overview, calendar, tasks, notes, insights and settings.

## Features

- Multi-page navigation for the main planner areas
- Task creation, editing, completion, deletion, filtering and sorting
- Task categories, priorities and recurring tasks
- Calendar and weekly planning views
- Notes workspace with browser-based persistence
- Weekly productivity insights
- Light and dark themes
- Local data storage using `localStorage`
- Progressive Web App support, including an installable app shell and offline caching after the first successful load
- Responsive layout and reduced-motion support

## Built with

- HTML5
- CSS3 (responsive layout, transitions and animations)
- Vanilla JavaScript
- Web App Manifest and Service Worker APIs

No framework or build step is required.

## Run locally

1. Download or clone this repository.
2. Open the project folder in Visual Studio Code.
3. Start the site with the **Live Server** extension.
4. Open the local URL shown by Live Server (usually `http://127.0.0.1:5500`).

Use `localhost` or HTTPS to enable service-worker features. Load the app once while online before testing offline use.

## Project structure

```text
little_day_complete/
├── index.html
├── style.css
├── script.js
├── manifest.webmanifest
├── sw.js
├── icon.svg
├── icon-192.png
├── icon-512.png
└── README.md
```

## Data and privacy

Tasks, notes and theme preferences are stored in the browser's local storage. They are not automatically synced between browsers or devices. Use the app's backup/export feature to keep a separate copy of your data. Do not commit personal task or note data to a public repository.

## Future improvements

Ideas for future iterations include automated tests, import/restore for backups, improved keyboard navigation, and optional cloud sync.

---

**Project:** little.day  
**Type:** Personal productivity planner / Progressive Web App  
**Status:** Personal project in active development
