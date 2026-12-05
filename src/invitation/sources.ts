// The replica is kept as plain, readable files so the same sources can be
// shown in the code viewer and exported as a standalone static site.
import html from './invitation.html?raw';
import css from './invitation.css?raw';
import glass from './glass.js?raw';
import languages from './languages.js?raw';
import invitation from './invitation.js?raw';

export const sources = {
  html,
  css,
  // Order matters: the original page loads these three classic scripts in sequence.
  scripts: [
    { name: 'glass.js', code: glass },
    { name: 'languages.js', code: languages },
    { name: 'invitation.js', code: invitation },
  ],
} as const;
