import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { FileText, ZoomIn, ZoomOut, RotateCcw, ArrowLeft, ShieldCheck } from 'lucide-react';
import { CREEM_CONFIG } from '../config/creem';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

interface PdfPageCanvasProps {
  pdfDoc: pdfjsLib.PDFDocumentProxy;
  pageNumber: number;
  scale: number;
}

const PdfPageCanvas: React.FC<PdfPageCanvasProps> = ({ pdfDoc, pageNumber, scale }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    let renderTask: pdfjsLib.RenderTask | null = null;

    async function renderPage() {
      const page = await pdfDoc.getPage(pageNumber);
      if (cancelled || !canvasRef.current) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const viewport = page.getViewport({ scale });
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      if (!context) return;

      canvas.width = Math.floor(viewport.width * dpr);
      canvas.height = Math.floor(viewport.height * dpr);
      canvas.style.width = `${Math.floor(viewport.width)}px`;
      canvas.style.height = `${Math.floor(viewport.height)}px`;

      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      renderTask = page.render({
        canvasContext: context,
        viewport,
        canvas,
      });

      try {
        await renderTask.promise;
      } catch (err: any) {
        if (err?.name !== 'RenderingCancelledException') {
          console.error(`Error rendering PDF page ${pageNumber}:`, err);
        }
      }
    }

    renderPage();

    return () => {
      cancelled = true;
      if (renderTask) {
        try {
          renderTask.cancel();
        } catch {}
      }
    };
  }, [pdfDoc, pageNumber, scale]);

  return (
    <div
      className="relative overflow-hidden rounded-xl border border-neutral-800 bg-white shadow-2xl shadow-black/60 select-none"
      onContextMenu={(e) => e.preventDefault()}
    >
      <canvas
        ref={canvasRef}
        className="block max-w-full h-auto pointer-events-none select-none"
      />
      <div className="bg-[#0e1017] border-t border-neutral-800 px-4 py-1.5 text-center text-[11px] font-mono text-neutral-400">
        Page {pageNumber}
      </div>
    </div>
  );
};

export const LicensesPdfViewerPage: React.FC = () => {
  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [scale, setScale] = useState<number>(() => {
    if (typeof window === 'undefined') return 1.25;
    return window.innerWidth < 768 ? 0.72 : 1.25;
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = `${CREEM_CONFIG.brandName} | Official Licenses`;

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && (key === 's' || key === 'p' || key === 'u')) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('contextmenu', handleContextMenu, true);

    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('contextmenu', handleContextMenu, true);
    };
  }, []);

  useEffect(() => {
    let active = true;
    let loadingTask: pdfjsLib.PDFDocumentLoadingTask | null = null;

    async function loadPdf() {
      try {
        setLoading(true);
        setError(null);
        loadingTask = pdfjsLib.getDocument({
          url: '/licenses.pdf',
          disableAutoFetch: false,
          disableStream: false,
        });
        const doc = await loadingTask.promise;
        if (!active) {
          loadingTask.destroy();
          return;
        }
        setPdfDoc(doc);
        setNumPages(doc.numPages);
      } catch (err) {
        console.error('Failed to load licenses PDF:', err);
        if (active) {
          setError('Unable to load the official licenses document.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadPdf();

    return () => {
      active = false;
      if (loadingTask) {
        loadingTask.destroy();
      }
    };
  }, []);

  const zoomOut = () => setScale((s) => Math.max(0.5, Number((s - 0.15).toFixed(2))));
  const zoomIn = () => setScale((s) => Math.min(2.2, Number((s + 0.15).toFixed(2))));
  const resetZoom = () => setScale(window.innerWidth < 768 ? 0.72 : 1.25);

  return (
    <div
      className="min-h-screen bg-[#090a0f] text-neutral-100 flex flex-col select-none print:hidden"
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Top Read-Only Viewer Bar (No Download / No Print) */}
      <header className="sticky top-0 z-40 border-b border-neutral-800/90 bg-[#0c0d14]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-1.5 text-xs font-semibold text-neutral-300 hover:border-amber-500/40 hover:text-amber-400 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Store</span>
            </a>
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-amber-400" />
              <span className="text-sm font-bold tracking-wide text-white">
                {CREEM_CONFIG.brandName} — Official Licenses
              </span>
              {numPages > 0 && (
                <span className="hidden sm:inline-block rounded bg-neutral-800 px-2 py-0.5 text-[11px] font-mono text-neutral-300">
                  {numPages} pages
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={zoomOut}
              className="rounded-lg border border-neutral-800 bg-neutral-900 p-1.5 text-neutral-300 hover:border-amber-500/40 hover:text-amber-400 transition-colors cursor-pointer"
              title="Zoom out"
              aria-label="Zoom out"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <span className="min-w-[48px] text-center font-mono text-xs text-neutral-300">
              {Math.round(scale * 100)}%
            </span>
            <button
              type="button"
              onClick={zoomIn}
              className="rounded-lg border border-neutral-800 bg-neutral-900 p-1.5 text-neutral-300 hover:border-amber-500/40 hover:text-amber-400 transition-colors cursor-pointer"
              title="Zoom in"
              aria-label="Zoom in"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={resetZoom}
              className="rounded-lg border border-neutral-800 bg-neutral-900 p-1.5 text-neutral-300 hover:border-amber-500/40 hover:text-amber-400 transition-colors cursor-pointer"
              title="Reset zoom"
              aria-label="Reset zoom"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* PDF Canvas Pages Container */}
      <main className="flex-1 px-3 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-6">
          {loading && (
            <div className="flex flex-col items-center justify-center py-24 text-neutral-400">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-500/30 border-t-amber-400 mb-3" />
              <p className="text-sm font-medium">Loading official licenses document...</p>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-950/30 px-6 py-4 text-sm text-red-300">
              {error}
            </div>
          )}

          {!loading && !error && pdfDoc && (
            <>
              {Array.from({ length: numPages }, (_, i) => i + 1).map((pageNum) => (
                <PdfPageCanvas
                  key={pageNum}
                  pdfDoc={pdfDoc}
                  pageNumber={pageNum}
                  scale={scale}
                />
              ))}
            </>
          )}
        </div>
      </main>

      <footer className="border-t border-neutral-800/80 bg-[#0a0b12] py-4 px-4 text-center text-xs text-neutral-500">
        <div className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-amber-400/80" />
          <span>
            {CREEM_CONFIG.brandName} ({CREEM_CONFIG.siteDomain}) — Read-only official license terms
          </span>
        </div>
      </footer>
    </div>
  );
};
