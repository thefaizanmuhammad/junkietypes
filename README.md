# JunkieTypes

A browser-based English typing test built with HTML, CSS and JavaScript modules. All fonts, icons and sounds are local. There is no build step, account or backend.

## Run locally

From this folder, use Node.js 22.12 or newer.

```sh
node serve.mjs
```

Open [localhost:4173](http://localhost:4173/). To choose a different port, run `node serve.mjs 5000`. Use an HTTP server so the browser can load the JavaScript modules.

## Practice

- **Time** supplies fresh words for 15, 30, 60 or 90 seconds. The first typing attempt starts the clock. Switching tabs does not pause it.
- **Words** ends after 10, 25, 50 or 100 words.
- **Passage** uses short, medium or long passages. Each difficulty has six original scenes with three lengths. Scenes rotate without repetition within a cycle.
- **Difficulty** switches between everyday and advanced English. Punctuation and numbers can be enabled for generated word lists. Passages keep their own punctuation.
- **Strict typing** counts incorrect keys but blocks them until the expected character is entered.

Start typing or tap the words. Space advances and Backspace moves back across word boundaries. In a fixed test, typing the last character ends the attempt even if it is incorrect. Pressing Space on a partially typed last word also finishes a non-strict test. With the typing field focused, Tab then Enter starts a fresh test. Escape opens settings. Use Retry text on the results screen to practice the same prompt.

## Results

Five characters count as a standardized word. Speed is rounded to the nearest whole WPM.

- **WPM** counts matching characters in each word and spaces at the expected boundary, divided by five and by elapsed minutes.
- **Raw WPM** uses all remaining characters, including incorrect ones and spaces. Deleted characters do not earn speed.
- **Accuracy** measures correct attempts divided by all counted attempts. Backspace removes text but does not erase mistakes. Extra spaces on an empty word and navigation keys are ignored.
- **Personal best** compares tests with the same settings and at least 80% accuracy among the latest 100 saved results. Empty submissions are not saved.

Settings and history use local storage when available. The app does not transmit typed text. Sound is optional and off by default.

The Midnight City scene runs while idle. Starting a test dims the view and pauses the animation after any jump lands. Turn off City animation in Settings to keep the scene still. The site also respects your device's reduced motion preference.

## Development

`js/engine.js` owns timing and scoring. `js/content.js` supplies shuffled words and passages. `js/view.js` handles the caret, line movement and results graph. `script.js` connects the controls, browser input and history.

Run the dependency-free tests with the following command.

```sh
node --test tests/engine.test.mjs tests/cat.test.mjs
```

For the optional browser suite, install Playwright in a development environment with Chromium available and run the following commands.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node tests/browser.mjs
```

The browser suite starts and stops its own loopback server on port 4268. It covers keyboard and simulated touch input, restarts, mistakes, preferences, expiry, scrolling and responsive controls.

## Static hosting

Serve `index.html`, `styles.css`, `script.js`, `js/`, `assets/` and `audios/` from the same origin. The Node server is for local testing only.
