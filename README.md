# MyFitness

Browse 897 exercises, bookmark favorites, and build a timed circuit. The featured full-body routine runs for 18 minutes by default. Each minute includes 40 seconds of movement and 20 seconds of recovery, including the last interval. Choose one to five rounds before starting. Pause to read form instructions.

## Development

Use Node.js 24 and npm. Run `npm ci`, then `npm start`. Run `npm test` for data and timer checks, `npm run build` for type checking and production output, and `npm run preview` to try the build. Deploy `dist/` at the domain root and rewrite exercise routes to `index.html`.

## Privacy

No API key, sign-in, or analytics is required. Bookmarks and workout selections are stored in localStorage in the current browser profile. Remove individual items or clear site data to erase them. The active timer is in memory and resets on reload. The site host can see requests for exercise URLs and images. The optional YouTube link sends the exercise name to YouTube when opened.

## Exercise library

Data and images adapted from [Free Exercise DB](https://github.com/yuhonas/free-exercise-db) under the [Unlicense](public/data-license.txt). Photos are paired in WebP files. 24 exercises have text only. Instructions for Iron Cross and Side Jackknife were added to fill missing entries. Instructions load on demand in four files by library index modulo four. Keep the files aligned when updating the library and run the data tests.

Exercise URLs use Free Exercise DB identifiers. Old numeric ExerciseDB links do not map to this dataset.
