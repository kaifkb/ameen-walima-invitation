import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { copyText } from './clipboard';
import { buildSingleFileHtml, buildSiteZip, downloadFile } from './exportSite';
import { CodeLines, type CodeLanguage } from './highlight';
import { sources } from '../invitation/sources';

const DOCK_STORAGE_KEY = 'invitation-code-dock-hidden';

type SourceFile = { id: string; name: string; language: CodeLanguage; code: string };

const FILES: SourceFile[] = [
  { id: 'html', name: 'index.html', language: 'html', code: sources.html },
  { id: 'css', name: 'invitation.css', language: 'css', code: sources.css },
  ...sources.scripts.map(({ name, code }) => ({
    id: name.replace(/\.js$/, ''),
    name,
    language: 'js' as const,
    code,
  })),
];

const FOCUS_RING =
  'focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#ab782c]';

function readDismissed(): boolean {
  try {
    return sessionStorage.getItem(DOCK_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function formatSize(code: string): string {
  const bytes = new Blob([code]).size;
  return bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(bytes < 10240 ? 1 : 0)} KB`;
}

function CodeIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m8.5 7.5-5 4.5 5 4.5M15.5 7.5l5 4.5-5 4.5M13.4 4.8l-2.8 14.4" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

function CopyIcon({ done }: { done: boolean }) {
  return done ? (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  ) : (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V5a2 2 0 0 1 2-2h8" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14" />
    </svg>
  );
}

function CodeDialog({ onClose }: { onClose: () => void }) {
  const [activeId, setActiveId] = useState(FILES[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [busy, setBusy] = useState<'zip' | 'single' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const copyTimer = useRef<number | undefined>(undefined);
  const active = FILES.find((file) => file.id === activeId) ?? FILES[0];

  useEffect(() => {
    const root = document.documentElement;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    root.classList.add('code-dialog-open');
    closeRef.current?.focus();

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), [tabindex="0"]');
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      root.classList.remove('code-dialog-open');
      window.clearTimeout(copyTimer.current);
      previouslyFocused?.focus();
    };
  }, [onClose]);

  const handleCopy = async () => {
    try {
      await copyText(active.code);
      setError(null);
      setCopiedId(active.id);
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setError('Could not copy automatically. Select the code and copy it by hand.');
    }
  };

  const handleDownload = async (kind: 'zip' | 'single') => {
    setBusy(kind);
    setError(null);
    try {
      if (kind === 'zip') {
        downloadFile(await buildSiteZip(), 'dawat-e-nikah-site.zip', 'application/zip');
      } else {
        downloadFile(await buildSingleFileHtml(), 'dawat-e-nikah.html', 'text/html;charset=utf-8');
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The download could not be prepared.');
    } finally {
      setBusy(null);
    }
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = FILES[(index + step + FILES.length) % FILES.length];
    setActiveId(next.id);
    tabRefs.current[next.id]?.focus();
  };

  return createPortal(
    <div
      className="code-backdrop fixed inset-0 z-30 grid place-items-center bg-[#2a1417]/55 p-3 backdrop-blur-[3px] sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="code-dialog-title"
        className="code-dialog flex max-h-[min(92vh,52rem)] w-full max-w-[64rem] flex-col overflow-hidden rounded-[1.2rem] border border-[#d8c8af] bg-[#fffcf6] text-[#3e3032] shadow-[0_24px_60px_rgba(42,20,23,.33)]"
      >
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-[#e6d9c3] px-5 py-4 sm:px-6">
          <div>
            <h2 id="code-dialog-title" className="code-dialog-title">
              The <em>HTML</em> code
            </h2>
            <p className="mt-1.5 max-w-[46rem] text-[.88rem] leading-[1.5] text-[#685754]">
              A static replica of the Yargatti wedding invitation: plain HTML, CSS and JavaScript with no build
              step. Copy any file, or download the whole site.
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close the code window"
            className={`grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full border border-[#d8c8af] bg-transparent text-[#685754] transition-colors hover:border-[#772c43] hover:text-[#772c43] ${FOCUS_RING}`}
          >
            <CloseIcon />
          </button>
        </header>

        <div role="tablist" aria-label="Source files" className="flex shrink-0 gap-1 overflow-x-auto border-b border-[#e6d9c3] bg-[#f8f4e9] px-3 pt-2">
          {FILES.map((file, index) => {
            const selected = file.id === active.id;
            return (
              <button
                key={file.id}
                ref={(element) => {
                  tabRefs.current[file.id] = element;
                }}
                type="button"
                role="tab"
                id={`code-tab-${file.id}`}
                aria-selected={selected}
                aria-controls="code-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveId(file.id)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                className={`flex shrink-0 cursor-pointer items-baseline gap-2 rounded-t-[.6rem] border border-b-0 px-3 py-2 font-mono text-[.78rem] transition-colors ${FOCUS_RING} ${
                  selected
                    ? 'border-[#e6d9c3] bg-[#2b1d20] text-[#f3e8d6]'
                    : 'border-transparent bg-transparent text-[#685754] hover:text-[#772c43]'
                }`}
              >
                {file.name}
                <span className={`text-[.68rem] ${selected ? 'text-[#b9a59a]' : 'text-[#9a8a80]'}`}>
                  {formatSize(file.code)}
                </span>
              </button>
            );
          })}
        </div>

        <div
          id="code-panel"
          role="tabpanel"
          aria-labelledby={`code-tab-${active.id}`}
          tabIndex={0}
          className={`min-h-0 flex-1 overflow-auto bg-[#2b1d20] py-3 font-mono text-[.8rem] leading-[1.65] text-[#f3e8d6] ${FOCUS_RING} focus-visible:outline-offset-[-3px]`}
        >
          <CodeLines code={active.code} language={active.language} />
        </div>

        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[#e6d9c3] bg-[#f8f4e9] px-5 py-3.5 sm:px-6">
          <div className="min-w-[16rem] flex-1">
            <p className="text-[.8rem] leading-[1.5] text-[#685754]">
              The .zip has separate files you can edit. The single HTML embeds images, fonts and music (about 7 MB).
            </p>
            {error && (
              <p role="alert" className="mt-1 text-[.8rem] leading-[1.5] text-[#a3324a]">
                {error}
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className={`inline-flex min-h-[2.6rem] cursor-pointer items-center gap-2 rounded-full border border-[#af8791] bg-transparent px-4 text-[.85rem] font-semibold text-[#772c43] transition-colors hover:bg-[#f1e5df] ${FOCUS_RING}`}
            >
              <CopyIcon done={copiedId === active.id} />
              {copiedId === active.id ? 'Copied' : `Copy ${active.name}`}
            </button>
            <button
              type="button"
              onClick={() => handleDownload('zip')}
              disabled={busy !== null}
              className={`inline-flex min-h-[2.6rem] cursor-pointer items-center gap-2 rounded-full border border-[#af8791] bg-transparent px-4 text-[.85rem] font-semibold text-[#772c43] transition-colors hover:bg-[#f1e5df] disabled:cursor-progress disabled:opacity-60 ${FOCUS_RING}`}
            >
              <DownloadIcon />
              {busy === 'zip' ? 'Preparing…' : 'Download .zip'}
            </button>
            <button
              type="button"
              onClick={() => handleDownload('single')}
              disabled={busy !== null}
              className={`inline-flex min-h-[2.6rem] cursor-pointer items-center gap-2 rounded-full border border-[#772c43] bg-[#772c43] px-4 text-[.85rem] font-semibold text-[#fff9ef] transition-colors hover:bg-[#5c1d32] disabled:cursor-progress disabled:opacity-60 ${FOCUS_RING}`}
            >
              <DownloadIcon />
              {busy === 'single' ? 'Preparing…' : 'Download single HTML'}
            </button>
          </div>
        </footer>
      </div>
    </div>,
    document.body,
  );
}

/** A small button, shown once the envelope has been opened, that hands over the replica's source code. */
export function CodeDock() {
  const [dismissed, setDismissed] = useState(readDismissed);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  if (dismissed) return null;

  return (
    <>
      <div className="code-dock fixed z-20 flex items-center gap-1.5 print:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          aria-label="HTML code"
          className={`code-dock__open inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-[#c9a9b1] bg-[#fffcf6]/95 px-3.5 py-2 text-[.8rem] font-medium text-[#772c43] shadow-[0_6px_18px_rgba(48,25,26,.18)] backdrop-blur-sm transition-colors hover:border-[#772c43] hover:bg-[#772c43] hover:text-[#fff9ef] ${FOCUS_RING}`}
        >
          <CodeIcon />
          <span className="code-dock__label">HTML code</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setDismissed(true);
            try {
              sessionStorage.setItem(DOCK_STORAGE_KEY, '1');
            } catch {
              // Storage can be unavailable; the button simply reappears next time.
            }
          }}
          aria-label="Hide the HTML code button"
          title="Hide"
          className={`grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-[#d8c8af] bg-[#fffcf6]/90 text-[#685754] transition-colors hover:border-[#772c43] hover:text-[#772c43] ${FOCUS_RING}`}
        >
          <CloseIcon />
        </button>
      </div>
      {open && <CodeDialog onClose={close} />}
    </>
  );
}
