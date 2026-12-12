<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/syntax-platform/syntax/main/public/assets/syntax-pixel-banner-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/syntax-platform/syntax/main/public/assets/syntax-pixel-banner-light.png" />
    <img alt="Syntax Official Extensions" src="https://raw.githubusercontent.com/syntax-platform/syntax/main/public/assets/syntax-pixel-banner-light.png" width="100%" />
  </picture>
</p>

<h1 align="center">Syntax Official Extensions</h1>

<p align="center">First-party courses, tools and a theme written for the original Syntax app.</p>

> [!IMPORTANT]
> **Retired.** The original app's extension system was not carried into the new Syntax, which has no extension system yet. Syntax's own courses are now `.syntax` files in [`courses/`](https://github.com/syntax-platform/syntax/tree/main/courses) of the Syntax repository. This repository will be archived and kept read-only for its history. Issues and pull requests go to [syntax-platform/syntax](https://github.com/syntax-platform/syntax).

## What It Was

| Folder | What it holds |
| :--- | :--- |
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
