import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import QRCode from 'qrcode';
import CafelinoMark from '../shared/CafelinoMark.jsx';

export default function Header() {
  const [qrOpen, setQrOpen] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [qrError, setQrError] = useState('');
  const [qrDownloadError, setQrDownloadError] = useState('');
  const customerUrl = import.meta.env.VITE_CUSTOMER_URL?.trim()
    || `${window.location.origin}${window.location.pathname}`;

  useEffect(() => {
    if (!qrOpen) return undefined;

    let cancelled = false;
    setQrDataUrl('');
    setQrError('');
    setQrDownloadError('');

    QRCode.toDataURL(customerUrl, {
      width: 256,
      margin: 2,
      color: { dark: '#21130d', light: '#ffffff' },
    })
      .then((dataUrl) => {
        if (!cancelled) setQrDataUrl(dataUrl);
      })
      .catch((error) => {
        if (!cancelled) setQrError(error.message || 'Unable to generate the QR code.');
      });

    return () => {
      cancelled = true;
    };
  }, [qrOpen, customerUrl]);

  async function downloadQrCode() {
    try {
      const fileHandle = typeof window.showSaveFilePicker === 'function'
        ? await window.showSaveFilePicker({
            suggestedName: 'cafelino-qr-code.png',
            types: [
              {
                description: 'PNG image',
                accept: { 'image/png': ['.png'] },
              },
            ],
          })
        : null;
      const response = await fetch(qrDataUrl);
      if (!response.ok) throw new Error('Unable to prepare the QR code image.');
      const blob = await response.blob();

      if (fileHandle) {
        const writable = await fileHandle.createWritable();
        await writable.write(blob);
        await writable.close();
        return;
      }

      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = 'cafelino-qr-code.png';
      document.body.appendChild(link);

      try {
        link.click();
      } finally {
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      }
    } catch (error) {
      if (error.name === 'AbortError') return;
      setQrDownloadError(error.message || 'Unable to download the QR code.');
    }
  }

  useEffect(() => {
    if (!qrOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === 'Escape') setQrOpen(false);
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [qrOpen]);

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--color-cream-line)] bg-[var(--color-cream)]/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5 sm:px-8">
        <div className="flex items-center gap-3">
          <CafelinoMark
            size={46}
            color="var(--color-espresso-900)"
            className="shrink-0"
          />
          <div>
            <h1 className="font-[var(--font-display)] text-[26px] leading-none italic tracking-tight text-[var(--color-espresso-900)] sm:text-[30px]">
              Cafelino
            </h1>
            <p className="mt-1 hidden font-[var(--font-mono)] text-[9px] uppercase tracking-[0.22em] text-[var(--color-espresso-300)] sm:block">
              Coffee · Pastry
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setQrOpen(true)}
            aria-label="Show website QR code"
            title="Show website QR code"
            className="group inline-flex items-center justify-center rounded-full border border-[var(--color-espresso-300)] bg-[var(--color-cream)] p-1.5 text-[var(--color-espresso-700)] transition-all hover:border-[var(--color-amber-500)] hover:text-[var(--color-amber-600)] hover:shadow-sm"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-espresso-900)] text-[var(--color-cream)] shadow-inner ring-1 ring-white/20 transition-transform group-hover:scale-105">
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3z" />
                <path d="M14 14h3v3h-3zM20 14v2M14 20h2M20 20v1" />
              </svg>
            </span>
          </button>
        </div>
      </div>
      {qrOpen && createPortal(
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-espresso-950)]/50 p-4 backdrop-blur-sm"
          onClick={() => setQrOpen(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="website-qr-title"
            className="max-h-[calc(100dvh-2rem)] w-full max-w-sm overflow-y-auto rounded-2xl border border-[var(--color-cream-line)] bg-[var(--color-cream)] p-6 text-center shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between text-left">
              <div>
                <h2
                  id="website-qr-title"
                  className="font-[var(--font-display)] text-2xl text-[var(--color-espresso-900)]"
                >
                  Visit Cafelino
                </h2>
                <p className="mt-1 text-sm text-[var(--color-espresso-500)]">
                  Scan to open our menu and leave a review.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQrOpen(false)}
                aria-label="Close QR code"
                className="rounded-full p-1.5 text-[var(--color-espresso-500)] transition-colors hover:bg-[var(--color-cream-line)]"
              >
                ✕
              </button>
            </div>
            {qrError ? (
              <p role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
                QR code could not be generated: {qrError}
              </p>
            ) : qrDataUrl ? (
              <>
                <img
                  src={qrDataUrl}
                  alt="QR code linking to the Cafelino website"
                  className="mx-auto h-64 w-64 rounded-lg border border-[var(--color-cream-line)] bg-white p-2"
                />
                <p className="mt-3 break-all font-[var(--font-mono)] text-xs text-[var(--color-espresso-500)]">
                  {customerUrl}
                </p>
                <button
                  type="button"
                  onClick={downloadQrCode}
                  className="mt-5 inline-flex rounded-full bg-[var(--color-amber-500)] px-5 py-2.5 text-sm font-semibold text-[var(--color-espresso-950)] transition-colors hover:bg-[var(--color-amber-600)]"
                >
                  Download QR code
                </button>
                {qrDownloadError && (
                  <p role="alert" className="mt-3 text-sm text-red-700">
                    QR code could not be downloaded: {qrDownloadError}
                  </p>
                )}
              </>
            ) : (
              <p role="status" className="py-16 text-sm text-[var(--color-espresso-500)]">
                Generating QR code…
              </p>
            )}
          </section>
        </div>,
        document.body,
      )}
    </header>
  );
}
