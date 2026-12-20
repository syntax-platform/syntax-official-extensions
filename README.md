<p align="center">
  <a href="https://syntax-platform.github.io/syntax/">
    <picture>
      <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/syntax-platform/.github/main/assets/banners/c-sentence-still-dark.svg" />
      <source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/syntax-platform/.github/main/assets/banners/c-sentence-still-light.svg" />
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/syntax-platform/.github/main/assets/banners/c-sentence-dark.svg" />
      <img alt="See it; try it. Sema is the semicolon" src="https://raw.githubusercontent.com/syntax-platform/.github/main/assets/banners/c-sentence-light.svg" />
    </picture>
  </a>
</p>

<h1 align="center">Syntax Official Extensions</h1>

<p align="center">
  <a href="https://syntax-platform.github.io/syntax/"><img alt="Open Syntax" src="https://img.shields.io/badge/Open_Syntax-141414?style=for-the-badge" /></a>
  <a href="https://github.com/syntax-platform/syntax"><img alt="Source" src="https://img.shields.io/badge/Source-141414?style=for-the-badge&logo=github&logoColor=white" /></a>
</p>

<p align="center">Syntax's own courses, and the first-party extensions written for the original app.</p>

Syntax's own courses live here, in [`courses/`](courses): one `.syntax` file each, read by the Syntax course core. Syntax installs them from a commit it names, so a change here reaches learners when Syntax moves to it.

> [!NOTE]
> **The older folders wait for the new extension system.** `extensions/`, `plugins/` and `fixtures/` were written for the original app's extension system. The new Syntax has none yet; when it does, first-party extensions will live here again. Issues go to [syntax-platform/syntax](https://github.com/syntax-platform/syntax).

## What Is Here

| Folder | What it holds |
| :--- | :--- |
| [`courses/`](courses) | Syntax's own courses, and the starter courses in `courses/starters/`. |
| [`extensions/`](extensions) | Packaged extensions with a `build.mjs` and built `releases/`: Analytic Geometry (MPM2D), Binary Basics, Formula Playbook, Quick Notes and the Warm Paper theme. |
| [`plugins/`](plugins) | Older source for Analytic Geometry, Formula Playbook, Pen Studio, Thinking in Code and Video Walkthroughs (with a Manim pipeline). |
| [`fixtures/`](fixtures) | Example packages used by the authoring tests. |

## Build One

```sh
git clone https://github.com/syntax-platform/syntax-official-extensions.git
cd syntax-official-extensions/extensions/binary-basics
npm install
npm run build
```

## License

This repository has no license file yet, so the default copyright applies. The owner will choose one licence for all Syntax repositories.
