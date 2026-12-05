# Dawat-e-Nikah — replica

A replica of [yargatti-wedding.vercel.app](https://yargatti-wedding.vercel.app/), built as a static
HTML, CSS and JavaScript site and hosted by a small React shell. The page itself is the original
document: envelope intro, Nikah cards, map, music toggle and English / Urdu / Hindi / Kannada
translations all behave as they do on the source site.

## Getting the HTML code

Open the invitation, then use the **HTML code** button in the bottom-left corner. It lets you

- read and copy `index.html`, `invitation.css`, `glass.js`, `languages.js` and `invitation.js`;
- download a `.zip` with those files plus `assets/` — an editable site with no build step;
- download one self-contained HTML file with styles, scripts, images, fonts and music inlined.

## Layout

| Path | What it is |
| --- | --- |
| `src/invitation/invitation.html` | Page markup and all the wording — edit names, dates and venues here |
| `src/invitation/invitation.css` | Stylesheet |
| `src/invitation/glass.js` | Liquid-glass lens on the header and language button |
| `src/invitation/languages.js` | Translations for the four languages |
| `src/invitation/invitation.js` | Envelope intro, scroll reveals, music toggle |
| `public/assets/` | Images, fonts and the background melody |
| `src/invitation/host.ts` | Mounts the markup, injects the stylesheet, runs the three scripts once |
| `src/code/` | The HTML code button, code viewer and the `.zip` / single-file exports |
| `src/App.tsx` | React shell |

The invitation's stylesheet is injected into its own cascade layer, so the Tailwind utilities used
by the code window never change how the invitation looks.

## Commands

```bash
npm install
npm run dev      # development server
npm run build    # production build in dist/
```

The wording, images, fonts and music belong to the original invitation; change them before reusing
the site for anything else.
