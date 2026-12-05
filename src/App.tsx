import { memo, useLayoutEffect, useState } from 'react';
import { CodeDock } from './code/CodeDock';
import { getBodyMarkup, runInvitationScripts } from './invitation/host';

// React 19 compares dangerouslySetInnerHTML by reference, so the object is
// created once. The memoised host never re-renders either: the invitation's
// scripts own this DOM, and resetting it would close the envelope again.
const innerHtml = { __html: getBodyMarkup() };

const InvitationMarkup = memo(function InvitationMarkup() {
  return <div dangerouslySetInnerHTML={innerHtml} />;
});

export default function App() {
  const [introOpen, setIntroOpen] = useState(false);

  useLayoutEffect(() => {
    runInvitationScripts();
    const intro = document.querySelector<HTMLDialogElement>('#envelope-intro');
    if (!intro?.open) return;
    const onClose = () => setIntroOpen(false);
    setIntroOpen(true);
    intro.addEventListener('close', onClose);
    return () => intro.removeEventListener('close', onClose);
  }, []);

  return (
    <>
      <InvitationMarkup />
      {!introOpen && <CodeDock />}
    </>
  );
}
