# EIS Engineer Portal

A browser-based engineer portal prototype for EIS Industries. The application uses plain HTML, CSS, and JavaScript modules and includes mock authentication, onboarding, verification, portfolio, dashboard, job discovery, and application screens.

## Demo access

- Email: `juan.delacruz@eisindustries.ph`
- Password: `Engineer#2026`

Data is stored locally in the browser through `localStorage`. Interests and account changes are not sent to a server.

## Run locally

Because the app uses JavaScript modules, serve it through a local web server instead of opening `index.html` directly.

### Python

From this directory, run:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000`.

### VS Code Live Server

Open this project in VS Code and use the Live Server extension to serve the folder.

## Project structure

```text
assets/
  images/       Logo and background images
css/            Application stylesheets
data/           Mock accounts, jobs, matching, and local state helpers
js/             Screens, navigation, components, and application logic
index.html      Application entry point
```

## Features

- Splash, onboarding, login, and registration flows
- OTP and engineer profile setup
- Professional credentials and verification
- Portfolio management
- Dashboard and verification status
- Job search and discipline, experience, specialty, and location matching
- Job briefs and interest submission
- Submitted application tracking and withdrawal
- Assigned projects and milestone updates
- Project progress-report submission and local history

## Matching

Jobs are scored out of 100:

| Factor | Maximum points |
| --- | ---: |
| Discipline | 40 |
| Experience | 25 |
| Specialty | 20 |
| Location | 15 |

A score of 75 or higher is a strong match, 50–74 is possible, and below 50 is low.

## Development notes

- No npm installation or build step is currently required.
- Google Fonts are loaded remotely from Google Fonts.
- Image paths are relative to the project, allowing the app to work under local server folders.
- Current mock data includes Juan Dela Cruz with a Civil Engineering license and verified status.
- Notifications and profile management are outside the current implemented scope.
