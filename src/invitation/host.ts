import { sources } from './sources';

declare global {
  interface Window {
    __invitationScriptsRan?: boolean;
  }
}

/**
 * React only hosts the replica. Its markup is the <body> of the original
 * document, so the invitation's own CSS and scripts can drive it unchanged.
 */
const bodyMarkup = new DOMParser().parseFromString(sources.html, 'text/html').body.innerHTML;

export function getBodyMarkup(): string {
  return bodyMarkup;
}

/** Injects the invitation stylesheet before React renders, so there is no unstyled flash. */
export function installInvitationStyles(): void {
  if (document.getElementById('invitation-styles')) return;
  const style = document.createElement('style');
  style.id = 'invitation-styles';
  // Its own cascade layer (declared in index.css) keeps the app's UI utilities above it.
  style.textContent = `@layer invitation {\n${sources.css}\n}`;
  document.head.append(style);
}

/**
 * Runs glass.js, languages.js and invitation.js once, after the markup is in
 * the document. They are classic scripts that share one global scope, so they
 * are added as three sequential inline scripts rather than bundled modules.
 */
export function runInvitationScripts(): void {
  if (window.__invitationScriptsRan) return;
  window.__invitationScriptsRan = true;
  for (const { name, code } of sources.scripts) {
    const script = document.createElement('script');
    script.textContent = `${code}\n//# sourceURL=${name}`;
    document.body.append(script);
    script.remove();
  }
}
