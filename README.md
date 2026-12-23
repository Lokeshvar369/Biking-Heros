# BIKING HEROS #
Official Site for Biking Heros

This project uses React 18, Chakra UI v2, Express, and esbuild. Vite has been removed. All application UI and styling are authored in React/JSX and the Chakra theme. There is no hand-maintained HTML or CSS file in the source project.

A browser still requires a minimal HTML document to mount React. To keep the source HTML-free, `server/html.js` generates that document as a string at runtime/build time and writes it into `dist/index.html`. The generated file is build output, not a source file you need to edit.

## Requirements
- Node.js 18 or newer
- npm

## Setup and development
```bash
npm install
npm run dev
```
Open http://localhost:3000. Express serves the app and esbuild watches JSX changes.

## Production
```bash
npm run build
npm start
```

## Structure
```text
Biking_Heros_Website/
├── app/
│   ├── components/
│   ├── hooks/
│   ├── pages/
│   ├── routes/
│   ├── services/
│   ├──  theme/
│   ├── utils/
│   ├── constants/
│   ├── App.jsx
│   ├── main.jsx
│   └── theme.js
├── server/
│   ├── routes/
│   ├── controllers/
│   ├── middleware/
│   ├── html.js         # Generates the browser entry document
│   └── server.js
├── public
│   ├── assets/         # Add original ride photographs here
│   └──bhicon.ico
├── build.js
└── package.json
```

## Add your photos
Copy the original image files into `public/assets/`, preserving their filenames. The ZIP contains the assets folder and a reminder, but not the original photographs.

## Backend/API expansion
Add Express endpoints under `server/routes/`, handlers under `server/controllers/`, and mount them in `server/server.js`. Add frontend API calls under `app/services/`. This starter serves the React website and does not yet include a database or business-specific API.
