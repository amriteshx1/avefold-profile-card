# avefold-profile-card

A responsive profile card for Amritesh Gautam, built for the AveFold Software Engineer assignment.

## Run locally

Use Node.js 22.13+ in the 22.x release line, or Node.js 24+.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. To preview the production output, run `npm run build` followed by `npm run preview`.

## Implementation

- React and TypeScript compose the portrait card, experience, theme toggle, and share control. Tailwind handles layout, with shared CSS variables for the two palettes. The supplied portrait is served locally as WebP.
- The first visit uses the system color preference. A small script in `index.html` reads the saved choice before React renders. The toggle still works for the current visit if browser storage is blocked.
- **Share profile** tries the device share sheet, then the clipboard. If neither is available, it focuses a field with the page URL selected. Use an HTTPS host when sharing a deployed link.
- DM Sans is served with the site. Its license is in `public/font-licenses/`.

## GitHub activity

The profile footer shows one total from [@amriteshx1’s public GitHub profile](https://github.com/amriteshx1). It covers January 1 through the snapshot date in UTC. The snapshot contains the account, date, and total.

Run `npm run update:activity` to refresh the snapshot before a build. This uses GitHub’s public calendar page and preserves the existing snapshot if a day is missing. The deployed site reads the bundled snapshot and works without an API key or a runtime GitHub request.

## Verify

```sh
npm run typecheck
npm run lint
npx playwright install chromium firefox webkit
npm test
```

The Playwright suite builds and serves the production files. It checks responsive layout, experience and GitHub totals, theme persistence, keyboard behavior, sharing fallbacks, and automated accessibility in both themes. Use `npm test -- --project=chromium` to run just Chromium.

## Deploy

Run `npm ci` and `npm run build`, then publish the contents of `dist/` to a static HTTPS host. The production asset paths are relative, so the page also works under a repository subpath.
