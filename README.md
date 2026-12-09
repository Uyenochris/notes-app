# Notes App

A React app where users can add      edit delete and search notes. It has light and dark mode and a random quote feature,. Notes and settings are saved in localStorage.

## Run Locally

- `npm install`
- `npm run dev`

Open the link in the terminal.

## Note Data

Each note has an ID, title, content, and updated timee NotesContext handles notes, and ThemeContext handles dark and light mode.

## Routes

- `/` - Home
- `/notes/:noteId` - Edit note
- `/settings` - Settings
- `*` - Page not found

Random quotescome from the DummyJSON API.

## Deployment

Run `npm run build` and upload the `dist` folder to Netlify. The `_redirects` file helpspages load correctly.

## AI Usage

I used AI to help with Tailwind CSS, styling, dark mode, and deploying the app toNetlify.
