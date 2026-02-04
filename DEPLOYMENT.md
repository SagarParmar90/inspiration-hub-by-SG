
# 🚀 Hosting on GitHub Pages

This guide explains how to take your AI Inspiration Bank live on GitHub.

## 1. Local Setup (Optional but Recommended)
For the best experience, convert this project to a **Vite** project:
1. `npm create vite@latest motion-vault -- --template react-ts`
2. Move `App.tsx`, `types.ts`, etc., into the `src/` folder.
3. Install dependencies: `npm install @google/genai`.

## 2. GitHub Setup
1. Create a new repository on GitHub.
2. Push your code.
3. Go to **Settings > Pages**.
4. Set the Build/Deployment to **GitHub Actions**.

## 3. Handling the Gemini API Key
Since this app uses `process.env.API_KEY`, you must provide it at build time.
- If using Vite, rename it to `VITE_GEMINI_KEY`.
- In GitHub, go to **Settings > Secrets and variables > Actions**.
- Add a New Repository Secret named `API_KEY`.

## 4. Automatic Transpilation
GitHub Pages does not run `.tsx` files directly. You must use a build step (like `npm run build`) and deploy the resulting `dist/` folder.
