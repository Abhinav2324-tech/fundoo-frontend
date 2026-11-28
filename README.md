# Fundoo Notes Frontend

Fundoo Notes is a personal note-taking web app for capturing ideas, keeping track of tasks, and finding what you wrote later. After signing in, you get a private workspace where you can pin important notes, group related notes with labels, and set reminders that appear in the app with a chime. You can also import notes from an existing Excel workbook.

This repository contains the browser interface, built with HTML, CSS, JavaScript, React, React Router, and Vite. The app connects to the Spring Boot backend for account access and to save your notes, labels, and reminders.

[Browse the frontend source on develop](https://github.com/Abhinav2324-tech/fundoo-frontend/tree/develop) · [Backend setup and API reference](https://github.com/Abhinav2324-tech/fundoo-backend)

## What you can do

- Register and verify your email using a six-digit code. Sign in or reset your password with a separate email code.
- Create, edit, color, and pin notes. Switch between grid and list views.
- Organize notes with labels, search by keyword, and use Archive or Trash. Restore trashed notes or delete them permanently.
- Schedule or clear an email reminder. The signed-in workspace also shows a pop-up with a short chime when a reminder is due.
- Import notes from Excel and review recent uploads and row-level validation errors.

## Run locally

Use Node.js 20.19 or later in the 20.x line, or Node.js 22.12 or later. npm and access to both private GitHub repositories are required. The source is on `develop`.

1. Start the Spring Boot backend and Mailpit using the [backend quick start](https://github.com/Abhinav2324-tech/fundoo-backend#quick-start). The backend listens on port `8080` by default.
2. Clone and start the frontend.

~~~bash
git clone --branch develop https://github.com/Abhinav2324-tech/fundoo-frontend.git
cd fundoo-frontend
npm ci
npm run dev
~~~

3. Open [Fundoo Notes](http://127.0.0.1:5173/), create an account, and enter the six-digit verification code from [Mailpit](http://127.0.0.1:8025/). Then sign in to the workspace.

Mailpit captures messages from the local backend for testing. With that setup, verification, password reset, and reminder emails appear in Mailpit instead of your personal inbox.

## API configuration

The default development setup sends browser requests to `/api`. Vite proxies them to `http://127.0.0.1:8080`. Restart Vite after changing development environment variables.

| Variable | When to use it | Example |
| --- | --- | --- |
| `FUNDOO_API_PROXY` | The backend is running on a different development host or port. Put this in `.env.local`. | `http://127.0.0.1:8081` |
| `VITE_API_URL` | The browser should call a separate API origin. Set it before building. Include `/api` in the URL. | `https://api.example.com/api` |

When the frontend and API use different origins, set the backend's `FUNDOO_WEB_ORIGIN` to the frontend origin so API requests and email links use that address. Variables prefixed with `VITE_` are exposed in the browser bundle, so keep credentials on the backend.

## Using reminders and Excel imports

To schedule a reminder, open a note's action menu, select **Set reminder**, and choose a future date and time. The dialog uses your device's local time. Click or tap the app once after opening it so the browser can allow sound. Use **View reminders** or **Dismiss** when the alert appears. Background tabs may deliver an alert late if the browser pauses them.

For an Excel import, open **Import notes** and download the template. Keep `Title` and `Content` as the first two column headers. `Color` is optional and accepts six-digit hex values such as `#DDF0E5`. Upload a `.xlsx` file up to 2 MB and 500 note rows, then check **Recent imports** for progress, the number of notes added, and any row errors.

## Project layout

| Path | Purpose |
| --- | --- |
| `index.html` and `src/main.jsx` | HTML shell and React entry point |
| `src/router/` and `src/pages/` | Routes and page views |
| `src/components/` | Workspace layout, notes, dialogs, and reminder alerts |
| `src/hooks/` | Session and data-loading hooks |
| `src/services/` and `src/utils/apiClient.js` | Calls to the backend and shared HTTP handling |
| `src/styles.css` and `public/` | Shared CSS and static assets |

## Build and preview

~~~bash
npm run build
npm run preview -- --host 127.0.0.1 --port 5173 --strictPort
~~~

Stop the development server before previewing on the same port. The production files are written to `dist/`. If you host them on a static server, configure SPA routes to fall back to `index.html` and route `/api` to the backend, or build with a separate `VITE_API_URL`.

## Git workflow

Start work from the latest `develop`. Create a branch such as `feature/UC8/reminder-scheduling-ui`, commit with the `[Abhinav]:` prefix, push the branch, and merge its pull request into `develop`. The default `main` branch holds this README.
