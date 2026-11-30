import React, { useState } from 'react';
import { X, Printer, Download, ZoomIn, ZoomOut, FileText, ShieldCheck, Check, Ban, ExternalLink, ShoppingCart } from 'lucide-react';
import { CREEM_CONFIG } from '../config/creem';

interface InteractivePdfModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InteractivePdfModal: React.FC<InteractivePdfModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [zoom, setZoom] = useState<number>(100);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    const textContent = `
FALLEN75 OFFICIAL LICENSE AGREEMENT & TERMS
Domain: fallen75.com
Support: contact@fallen75.com

==================================================
1. RELEASED - MP3 LICENSE ($1.00)
Link: https://www.creem.io/payment/prod_35P7g5itdW4ytsIHc9vgBZ
- Allowed: Personal use, social media, parties, personal videos.
- NOT allowed: Re-distribution on streaming, commercial sync, resale, claiming ownership.

==================================================
2. UNRELEASED - WAV LICENSE ($2.45)
Link: https://www.creem.io/payment/prod_5E701tbx3wXcTie3aCMtrk
- Allowed: 1 streaming release on buyer name, 1 music video, social media, parties, personal videos.
- NOT allowed: Resale, re-distribution, claiming ownership.

==================================================
3. UNRELEASED - 10-TRACK PACK ($30.00)
Link: https://www.creem.io/payment/prod_7kcKZnJ8lwBorM0zHm5DLg
- Terms: Same as WAV Unreleased, for 10 beats. Customer writes 10 Beat Names at checkout.

==================================================
4. PERMANENT LICENSE ($49.00)
Link: https://www.creem.io/payment/prod_5u3cTuuduQTUfXCIjzVzsl
- Allowed: Lifetime use, unlimited streams of buyer's song, unlimited videos/social, live shows, 1 commercial sync after contact.
- NOT allowed: Resale, re-distribution, uploading beat alone, claiming ownership.

==================================================
PROHIBITED USES FOR ALL LICENSES:
NSFW uses, sexually explicit content, nudity, adult material. Violation voids license, no refund.
    `;
    const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'FALLEN75_Licenses_Terms.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const { releasedMp3, wavUnreleased, pack, permanent } = CREEM_CONFIG.products;

  return (
    <div
      id="interactive-pdf-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/90 backdrop-blur-md animate-fade-in overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex flex-col h-[94vh] w-full max-w-5xl overflow-hidden rounded-3xl border border-neutral-700 bg-[#1a1d29] shadow-2xl">
        
        {/* PDF Reader Toolbar (Adobe Acrobat style) */}
        <div className="flex flex-wrap items-center justify-between border-b border-neutral-800 px-4 py-3 bg-[#11131c] text-white gap-2">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xs sm:text-sm font-bold tracking-wide truncate max-w-[220px] sm:max-w-md">
                FALLEN75_Official_Licenses_Agreement.pdf
              </h2>
              <p className="text-[10px] text-neutral-400 font-mono">
                Interactive Legal Document • 4 Pages • fallen75.com
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1 bg-neutral-800 rounded-lg px-2 py-1 text-xs font-mono">
              <button
                onClick={() => setZoom((z) => Math.max(75, z - 15))}
                className="p-1 hover:bg-neutral-700 rounded text-neutral-300 hover:text-white cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="px-1 text-neutral-300">{zoom}%</span>
              <button
                onClick={() => setZoom((z) => Math.min(150, z + 15))}
                className="p-1 hover:bg-neutral-700 rounded text-neutral-300 hover:text-white cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 px-3 py-1.5 text-xs font-bold text-neutral-200 transition-all cursor-pointer border border-neutral-700"
              title="Print Document"
            >
              <Printer className="h-3.5 w-3.5 text-amber-400" />
              <span className="hidden xs:inline">Print</span>
            </button>

            <button
              onClick={handleDownload}
              className="flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 px-3 py-1.5 text-xs font-bold text-black transition-all cursor-pointer shadow-md"
              title="Download Document"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden xs:inline">Download</span>
            </button>

            <button
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white transition-colors cursor-pointer ml-1"
              aria-label="Close PDF Viewer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* PDF Document Canvas / Pages */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-[#252836] flex justify-center">
          <div
            className="w-full max-w-3xl bg-white text-neutral-900 rounded-2xl shadow-2xl p-6 sm:p-12 space-y-8 font-['Plus_Jakarta_Sans'] transition-all"
            style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}
          >
            {/* PDF Header */}
            <div className="border-b-2 border-neutral-900 pb-6 flex items-center justify-between">
              <div>
                <span className="inline-block bg-neutral-900 text-white font-mono text-[10px] font-black px-2 py-0.5 rounded tracking-widest uppercase">
                  Official Legal Document
                </span>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-neutral-900 mt-2">
                  FALLEN75 LICENSE AGREEMENT
                </h1>
                <p className="text-xs text-neutral-600 font-mono mt-1">
                  Domain: fallen75.com • Support: contact@fallen75.com
                </p>
              </div>
              <div className="text-right font-mono text-xs text-neutral-500">
                <div>Effective Date: 2026</div>
                <div>Status: Verified Official</div>
              </div>
            </div>

            {/* Intro */}
            <div className="text-xs sm:text-sm text-neutral-700 leading-relaxed space-y-2">
              <p>
                This Interactive License Agreement governs all beat acquisitions and licensing tiers provided by <strong>FALLEN75</strong> (fallen75.com). By completing a purchase via Creem Checkout, the licensee agrees to all terms specified below for the respective price tier.
              </p>
            </div>

            {/* License 1: Released MP3 */}
            <div className="rounded-2xl border-2 border-rose-500/40 bg-rose-50/50 p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-rose-200 pb-3">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-rose-600 bg-rose-100 px-2 py-0.5 rounded">
                    Tier 1 • Released Catalog
                  </span>
                  <h3 className="text-base font-black text-neutral-900 mt-1">
                    {releasedMp3.licenseName} — {releasedMp3.priceFormatted}
                  </h3>
                </div>
                <a
                  href={releasedMp3.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white px-3.5 py-2 text-xs font-bold transition-all shadow cursor-pointer shrink-0"
                >
                  <ShoppingCart className="h-3.5 w-3.5" />
                  <span>{releasedMp3.buttonText}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <p className="text-xs text-neutral-700 leading-relaxed">
                <strong>Description:</strong> Tracks already distributed by FALLEN75 on DistroKid.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
                <div className="rounded-xl bg-emerald-100/75 border border-emerald-300 p-3 space-y-1">
                  <div className="font-bold text-emerald-800 flex items-center gap-1">
                    <Check className="h-3.5 w-3.5 text-emerald-600" /> Allowed Uses
                  </div>
                  <p className="text-emerald-900 text-[11px]">Personal use, social media, parties, personal videos.</p>
                </div>
                <div className="rounded-xl bg-rose-100/75 border border-rose-300 p-3 space-y-1">
                  <div className="font-bold text-rose-800 flex items-center gap-1">
                    <Ban className="h-3.5 w-3.5 text-rose-600" /> Prohibited Uses
                  </div>
                  <p className="text-rose-900 text-[11px]">Re-distribution on streaming, commercial sync, resale, claiming ownership.</p>
                </div>
              </div>
            </div>

            {/* License 2: Unreleased WAV */}
            <div className="rounded-2xl border-2 border-emerald-500/40 bg-emerald-50/50 p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-emerald-200 pb-3">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded">
                    Tier 2 • Unreleased Master
                  </span>
                  <h3 className="text-base font-black text-neutral-900 mt-1">
                    {wavUnreleased.licenseName} — {wavUnreleased.priceFormatted}
                  </h3>
                </div>
                <a
                  href={wavUnreleased.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 text-xs font-bold transition-all shadow cursor-pointer shrink-0"
                >
                  <ShoppingCart className="h-3.5 w-3.5" />
                  <span>{wavUnreleased.buttonText}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <p className="text-xs text-neutral-700 leading-relaxed">
                <strong>Description:</strong> Never distributed. High-fidelity 24-bit WAV master file.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
                <div className="rounded-xl bg-emerald-100/75 border border-emerald-300 p-3 space-y-1">
                  <div className="font-bold text-emerald-800 flex items-center gap-1">
                    <Check className="h-3.5 w-3.5 text-emerald-600" /> Allowed Uses
                  </div>
                  <p className="text-emerald-900 text-[11px]">1 streaming release on buyer name, 1 music video, social media, parties, personal videos.</p>
                </div>
                <div className="rounded-xl bg-rose-100/75 border border-rose-300 p-3 space-y-1">
                  <div className="font-bold text-rose-800 flex items-center gap-1">
                    <Ban className="h-3.5 w-3.5 text-rose-600" /> Prohibited Uses
                  </div>
                  <p className="text-rose-900 text-[11px]">Resale, re-distribution, claiming beat ownership without credit.</p>
                </div>
              </div>
            </div>

            {/* License 3: 10-Track Pack */}
            <div className="rounded-2xl border-2 border-amber-500/40 bg-amber-50/50 p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-200 pb-3">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 bg-amber-100 px-2 py-0.5 rounded">
                    Tier 3 • Bulk Pack
                  </span>
                  <h3 className="text-base font-black text-neutral-900 mt-1">
                    {pack.licenseName} — {pack.priceFormatted}
                  </h3>
                </div>
                <a
                  href={pack.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white px-3.5 py-2 text-xs font-bold transition-all shadow cursor-pointer shrink-0"
                >
                  <ShoppingCart className="h-3.5 w-3.5" />
                  <span>{pack.buttonText}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <p className="text-xs text-neutral-700 leading-relaxed">
                <strong>Description:</strong> Same terms as WAV Unreleased, for 10 beats. Customer writes the 10 Beat Names at checkout on Creem.
              </p>
            </div>

            {/* License 4: Permanent License */}
            <div className="rounded-2xl border-2 border-purple-500/40 bg-purple-50/50 p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-purple-200 pb-3">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-purple-700 bg-purple-100 px-2 py-0.5 rounded">
                    Tier 4 • Ultimate License
                  </span>
                  <h3 className="text-base font-black text-neutral-900 mt-1">
                    {permanent.licenseName} — {permanent.priceFormatted}
                  </h3>
                </div>
                <a
                  href={permanent.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white px-3.5 py-2 text-xs font-bold transition-all shadow cursor-pointer shrink-0"
                >
                  <ShoppingCart className="h-3.5 w-3.5" />
                  <span>{permanent.buttonText}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <p className="text-xs text-neutral-700 leading-relaxed">
                <strong>Description:</strong> Never distributed. Lifetime use, unlimited streams of buyer's song, unlimited videos/social, live shows, 1 commercial sync after contact.
              </p>
              <div className="rounded-xl bg-rose-100/75 border border-rose-300 p-3">
                <div className="font-bold text-rose-800 text-xs mb-0.5">Strict Prohibited Notice:</div>
                <p className="text-rose-900 text-[11px]">Resale, re-distribution, uploading beat alone, claiming ownership, commercial sync except Permanent with contact.</p>
              </div>
            </div>

            {/* Prohibited clause */}
            <div className="rounded-xl border border-neutral-300 bg-neutral-100 p-4 text-xs text-neutral-800 space-y-1">
              <strong className="text-neutral-900 font-bold">PROHIBITED CONTENT POLICY:</strong>
              <p>
                Prohibited: NSFW uses, sexually explicit content, nudity, adult material. Violation voids license immediately with no refund.
              </p>
            </div>

            {/* Signature Block */}
            <div className="border-t border-neutral-300 pt-6 flex items-center justify-between text-xs text-neutral-600 font-mono">
              <div>
                <div>Authorized by: FALLEN75 Legal Dept</div>
                <div>Website: fallen75.com</div>
              </div>
              <div className="text-right">
                <div className="font-bold text-neutral-900">Verified &amp; Secured by Creem</div>
                <div>Document ID: F75-PDF-2026-X</div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-neutral-800 px-6 py-3 bg-[#11131c] text-xs text-neutral-400">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>Official Interactive PDF Viewer • fallen75.com</span>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-bold px-5 py-2 transition-all cursor-pointer border border-neutral-700"
          >
            Close Viewer
          </button>
        </div>
      </div>
    </div>
  );
};
