# OneCraft Documentation

The public documentation site uses Astro and Starlight. Published pages are
under `src/content/docs/`. Engineering plans live in [plans/](plans/).

## Local development

From the repository root, run the following with Node.js 24.

```sh
npm ci --prefix docs
npm --prefix docs run dev
```

## Verify a production build

```sh
npm --prefix docs run build
```

The build writes the static site to `docs/dist/`.
