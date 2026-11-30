# Vittorio Lambiase · Gameplay & Level Design

React portfolio published at https://vittoriolmb.github.io/.

```sh
npm ci
npm run dev
```

The React pages are in `app/src/main.jsx`, the project content is in
`app/src/projects.json`, and theme colors are in `app/src/theme.css`.
Images are stored under `assets/`.

Use `npm run build:pages` before committing a site change. The command updates
the generated root HTML and assets that GitHub Pages serves from `main`.
React Router uses hash routes so a project link can be opened directly on
GitHub Pages. The original project URLs redirect to the matching React routes.
