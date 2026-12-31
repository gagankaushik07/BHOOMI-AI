# BHOOMI AI 🌱

### AI-Powered Agricultural Intelligence Platform

BHOOMI AI is an AI-powered agricultural assistance platform designed to make intelligent farming guidance more accessible. It combines a responsive web interface, backend API services, and Google Gemini AI to provide assistance with plant disease analysis, crop selection, fertilizer recommendations, and agricultural queries.

The goal is to help users make more informed agricultural decisions through accessible AI-powered tools.

## 1. Core Features

### Plant Disease Detection
- Upload plant images for AI-assisted analysis.
- Receive disease identification and relevant agricultural guidance.
- Designed to support image-based plant health assessment.

### Crop Recommendation
- Submit soil and climate information.
- Receive AI-generated crop suggestions based on the supplied conditions.
- Support more informed crop selection.

### Fertilizer Recommendation
- Get fertilizer guidance based on crop and growth stage.
- Receive AI-generated recommendations to support crop nutrition decisions.

### BHOOMI AI Assistant
- Ask agricultural questions using a conversational interface.
- Receive AI-generated responses.
- Supports conversational context and image input through the backend.

### User Experience
- Responsive desktop and mobile interface.
- Dedicated application navigation and settings.
- Guest access for exploring supported application functionality.
- Firebase integration for authentication and user-related functionality.
- Progressive Web App support.

## 2. Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, TypeScript |
| Build Tool | Vite |
| Backend | Node.js, Express |
| AI Integration | Google Gemini API |
| Authentication | Firebase |
| Internationalization | i18next, react-i18next |
| PWA | Vite PWA |
| Package Management | npm |
| Deployment | Render |

## 3. Application Architecture

BHOOMI AI uses a frontend-and-backend architecture.

1. The React frontend provides the user interface.
2. Users submit agricultural information, questions, or plant images.
3. The frontend communicates with the Express backend through API requests.
4. The backend handles validation and communicates with Google Gemini.
5. AI-generated results are returned to the frontend.
6. Firebase provides the configured authentication and user-related services.

**Security design:** Gemini API credentials are intended to remain on the backend rather than being embedded in the frontend production bundle.

## 4. Project Structure

```text
BHOOMI-AI/
├── public/
├── src/
│   ├── components/
│   ├── services/
│   │   └── gemini.ts
│   ├── i18n/
│   ├── firebase.ts
│   └── main.tsx
├── server.ts
├── index.html
├── package.json
├── package-lock.json
├── vite.config.ts
├── .env.example
├── .gitignore
└── README.md
```

## 5. Requirements

- Node.js 24 or compatible supported Node.js version.
- npm.
- Git.
- Google Gemini API key for AI functionality.
- Firebase project configuration for enabled Firebase features.

## 6. Installation and Local Setup

Clone the repository:

```bash
git clone https://github.com/gagankaushik07/BHOOMI-AI.git
cd BHOOMI-AI
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the project root.

```env
BHOOMI_API_KEY=your_gemini_api_key
NODE_ENV=development
```

Never publish your actual API key.

Start the development server:

```bash
npm run dev
```

Open the local address displayed in the terminal.

## 7. Environment Variables

| Variable | Description |
|---|---|
| `BHOOMI_API_KEY` | Primary Gemini API credential |
| `GEMINI_API_KEY` | Alternative Gemini credential |
| `NODE_ENV` | Development or production environment |
| `PORT` | Server port, including the port assigned by hosting platforms |
| `APP_URL` | Application URL where required |
| `RESEND_API_KEY` | Optional Resend integration credential, if the feature is configured |

Use `.env` for local secrets. Configure production secrets in the hosting provider's environment settings.

## 8. Backend API

The Express backend exposes the following application endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Server health check |
| POST | `/api/ai/analyze-plant` | AI plant image analysis |
| POST | `/api/ai/crop-recommendation` | Crop recommendation |
| POST | `/api/ai/fertilizer-recommendation` | Fertilizer guidance |
| POST | `/api/ai/chat` | Agricultural AI assistant |

The backend validates incoming requests and communicates with the Gemini API.

## 9. Production Build

Generate the production frontend:

```bash
npm run build
```

The generated frontend assets are placed in:

```text
dist/
```

Start the production application:

```bash
npm start
```

The Express server serves the production frontend and handles the application API routes.

## 10. Deployment

The application is designed to support deployment as a Node.js web service.

### Render configuration

| Setting | Value |
|---|---|
| Runtime | Node |
| Build Command | `npm ci && npm run build` |
| Start Command | `npm start` |
| Environment | `NODE_ENV=production` |
| Secret Environment Variable | `BHOOMI_API_KEY` |

Configure the Gemini API key through Render's environment settings. Do not commit credentials to GitHub.

After deployment, verify the application and its health endpoint:

```text
https://YOUR-DEPLOYED-DOMAIN/api/health
```

Replace the example domain with the actual deployed URL.

## 11. Security Considerations

- Keep Gemini API credentials on the backend.
- Do not commit `.env` files.
- Do not expose Firebase service-account credentials.
- Configure Firebase authorized domains and security rules appropriately.
- Use server-side validation for incoming requests.
- Configure production secrets through the deployment provider.
- Review API usage limits and costs.

## 12. Testing and Verification

Recommended verification steps:

- Install dependencies successfully.
- Run the production build.
- Check the backend health endpoint.
- Test each AI endpoint with valid and invalid input.
- Verify frontend-to-backend communication.
- Test the responsive interface on desktop and mobile.
- Verify authentication if Firebase authentication is enabled.
- Test the deployed application independently of the local development environment.

## 13. Current Project Scope

BHOOMI AI brings together AI-assisted plant health analysis, crop recommendations, fertilizer guidance, and conversational agricultural assistance in a single web application.

AI-generated agricultural recommendations should be treated as decision-support information and verified against local agricultural conditions and qualified agricultural guidance.

## 14. Repository

**GitHub:** https://github.com/gagankaushik07/BHOOMI-AI

## 15. Vision

To make agricultural information and intelligent farming assistance more accessible through practical AI-powered technology.

---

**BHOOMI AI — Bringing intelligent technology to agriculture.**