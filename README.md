# SqueezePlay

A small static site built with HTML, CSS, and JavaScript. Open `index.html` to edit the markup, `src/style.css` to edit the styles, and `src/main.js` to add browser behavior.

## Local development

Use Node.js 24 and npm. From PowerShell, run these commands in the project folder:

```powershell
npm.cmd ci
npm.cmd run dev
```

Open the URL Vite prints in the terminal. The default is `http://localhost:5173`. Press Ctrl+C to stop the server.

## Production build

```powershell
npm.cmd run build
npm.cmd run preview
```

The build writes the static site to `dist/`. The preview command serves that build locally.

## GitHub Pages

Pushes to `main` build and deploy the site to [GitHub Pages](https://ryanmcnair.com/SqueezePlay/). Check the [Actions tab](https://github.com/mcnairr/SqueezePlay/actions) for the deployment status.
