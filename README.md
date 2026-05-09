# BHOOMI Full App

BHOOMI is a React + Express + Firebase + Gemini application for:

- plant disease diagnosis from image upload or camera capture
- crop recommendation from soil and climate inputs
- fertilizer advisory by crop and growth stage
- AI chat assistance for farming questions
- user settings, history, and Google sign-in

## Run Locally

Prerequisites:

- Node.js

From this folder:

```powershell
npm install
npm run dev
```

Open:

```text
http://localhost:3000
```

## First-Run Notes

- The app now supports guest mode, so you can open and explore the UI without Google login.
- To use the real AI features, add your Gemini key in `.env.local`.
- To use Google sign-in and synced history, your Firebase project must allow the domain you are running from.

## Environment Variables

Create `.env.local` and set the values you want:

```env
BHOOMI_API_KEY=
RESEND_API_KEY=
APP_URL=http://localhost:3000
```

## Production Build

```powershell
npm run build
```

The production output is generated in `dist/`.
