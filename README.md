# Fire Safety Management System

A comprehensive web and desktop application for managing fire safety equipment, conducting risk assessments, and using AI for safety predictions.

## Features

- **Dashboard:** Visual analytics of extinguisher status.
- **Management:** CRUD operations for fire extinguishers with Excel import/export.
- **Risk Assessment:** Tools based on NFPA, ISO, Gretener, and Dow standards.
- **AI Predictions:** Smart estimation of required equipment using Gemini AI.
- **Chat Assistant:** AI-powered chatbot for safety queries.
- **Cross-Platform:** Runs as a Web App or Windows Desktop App (Electron).

## Getting Started

### Web Development
1. Install dependencies: `npm install`
2. Run development server: `npm run dev`

### Desktop Build (Electron)
1. Build the app: `npm run electron:build`
2. The installer will be in the `release` folder.

## GitHub Sync Note
This application uses `localStorage` for data persistence in the browser. Changes made in the UI are **local only**. To update the default data in the repository, edit `data.ts`.
