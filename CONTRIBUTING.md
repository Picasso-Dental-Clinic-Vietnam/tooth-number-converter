# Contributing

Thanks for helping improve the Tooth Number Converter. Dentists, students, developers and translators are all welcome.

## Ground rules

- **Correctness first.** Every change to `src/teeth.js` needs a test in `test/teeth.test.js`. If you report or fix a conversion, cite a source (standard, textbook, charting software documentation).
- **No dependencies.** The library and the app are plain ES modules with no build step. Please keep it that way.
- **Mobile first.** Test UI changes on a 320 px wide viewport. Touch targets stay at 44 px or larger where possible.
- **Accessible.** Keep keyboard support, visible focus and screen-reader labels working.

## Development

```sh
git clone https://github.com/Picasso-Dental-Clinic-Vietnam/tooth-number-converter.git
cd tooth-number-converter
npm test          # runs node --test, no install needed
npm start         # serves the app on http://localhost:8080
```

Any static server works (`npx serve`, `php -S localhost:8080`, etc.). ES modules don't load from `file://`.

## Translations

UI strings live in `STR` and `ABOUT` in `src/app.js`; tooth names live in `NAMES` in `src/teeth.js`. To add a language, copy the `en` blocks, translate them, and add a test for `describe()` in the new language.

## Pull requests

1. Fork and create a branch.
2. Make your change with tests.
3. Run `npm test`.
4. Open a PR describing what changed and why.

## Releasing (maintainers)

1. Bump `version` in `package.json` and commit.
2. Create a GitHub release tagged `vX.Y.Z` (it must match `package.json`).
3. The **Publish to npm** workflow runs the tests and publishes with provenance. It needs the `NPM_TOKEN` repository secret.
