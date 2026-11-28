# Quick Notes

Official Syntax native tool extension (`syntax.quick-notes`) built outside core Syntax using the public native starter and package checker.

## Features

- One plain-text scratchpad screen (`notes`) with debounced autosave and clear save-error reporting.
- One command palette entry (`Open Quick Notes`) that opens the scratchpad screen via `context.openScreen('notes')`.
- Local persistence through `context.loadData()` and `context.saveData()`, preserved across refreshes, disable/enable cycles, and uninstall/reinstall.

## Build and verify

```sh
npm ci
npm run build
```

From a `syntax` checkout, validate the built manifest:

```sh
npm run extension:check -- ../syntax-official-extensions/extensions/quick-notes/dist/manifest.json
```
