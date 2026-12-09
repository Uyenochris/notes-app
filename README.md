# Notes App

A React app that lets users create, edit, delete, and search notes. It also has random quotes and light and dark modes. Notes and settings are saved using localStorage.

## Run Locally

```bash
npm install
npm run dev
```

Open the link shown in the terminal.

## Note Data

Each note has an ID, title, content, and last updated time.

```js
{
  id: 'example-id',
  title: 'Shopping list',
  content: 'Milk, bread, eggs',
  updatedAt: 1760000000000
}
```

NotesContext manages the notes, and ThemeContext manages the theme. Notes are sorted by when they were last edited.

## Routes

- `/` — Home page
- `/notes/:noteId` — Edit a note
- `/settings` — Settings
- `*` — Page not found

The quote button gets a random quote from the DummyJSON API and creates a new note.

## Deployment

Run `npm run build` and upload the `dist` folder to Netlify. The `_redirects` file makes sure pages work after refreshing.

## AI Usage

AI Usage
I used AI to help set up Tailwind CSS and style the app, including dark mode.

I also used AI to help deploy the app to Netlify and set up the _redirects file.