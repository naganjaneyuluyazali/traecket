# Traecket — GCSE Tracker

A local-first GCSE revision tracker for families. Authentication is intentionally out of scope for this release.

## Features
- GCSE subject dashboard with progress at a glance.
- Organise topics by subject, exam board and specification reference.
- Track each topic as Not started, Learning, Revising or Confident.
- Add custom topics and notes; edit and delete topics.
- Search and filter topics; view progress summaries.
- Export a complete JSON backup and restore from a validated backup.
- Local persistence in the browser using IndexedDB. No account or server is required.

## Run locally
```bash
npm install
npm run dev
```

## Validate and build
```bash
npm test
npm run build
npm run preview
```

## Data and privacy
All tracker records stay in this browser on this device. Clearing browser site data can remove them, so export JSON backups regularly. A JSON backup contains subject and topic records; store it somewhere private. There is no cloud sync, login, password, or token.

## Curriculum data
The starter catalogue is a small editable GCSE topic starter set, not a complete or endorsed copy of any exam-board specification. Select the relevant exam board for each subject and verify coverage against the current official specification. Parents can add, rename and remove topics.

## Deployment
The repository includes a GitHub Actions workflow to build and publish the static site to GitHub Pages. Enable Pages in repository settings and choose **GitHub Actions** as the build and deployment source.

## Browser support
Use a modern browser with IndexedDB support. Data is browser/device-specific; JSON export/import is the portability mechanism.
