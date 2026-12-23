import React, { useState } from 'react';
import { X, ShieldCheck, Check, Sparkles, FileText } from 'lucide-react';
import { CREEM_CONFIG, CREEM_PRODUCTS_LIST } from '../config/creem';

interface LicenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'released' | 'unreleased';
  onOpenPdf?: () => void;
}

export const LicenseModal: React.FC<LicenseModalProps> = ({
  isOpen,
  onClose,
  onOpenPdf,
}) => {
  const [activeTab, setActiveTab] = useState<'comparison' | 'creatorPass' | 'unreleased'>('comparison');

  if (!isOpen) return null;

  const { creatorPass, unreleasedWav, unreleasedPack10, permanentLicense } = CREEM_CONFIG.products;

  return (
    <div
      id="license-terms-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex flex-col max-h-[92vh] w-full max-w-4xl overflow-hidden rounded-3xl border border-neutral-800 bg-[#0c0e17] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-800/80 px-6 py-4 bg-[#0a0b12]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-white font-['Plus_Jakarta_Sans'] tracking-wide">
                License Terms &amp; Pricing
              </h2>
              <p className="text-xs text-neutral-400 font-medium">
                {CREEM_CONFIG.brandName} • {CREEM_CONFIG.siteDomain} • Creem Checkout
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="/?view=licenses"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold px-3.5 py-2 text-xs transition-all shadow-md cursor-pointer"
            >
              <FileText className="h-4 w-4" />
              <span>Licenses PDF</span>
            </a>
            <button
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors cursor-pointer border border-neutral-800"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-neutral-800 bg-[#090a0f] px-6 pt-3 gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('comparison')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-t-xl transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'comparison'
                ? 'bg-[#121522] text-amber-400 border-t-2 border-amber-400 shadow-sm'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-900/50'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Licenses Comparison</span>
          </button>
          <button
            onClick={() => setActiveTab('creatorPass')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-t-xl transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'creatorPass'
                ? 'bg-[#121522] text-amber-300 border-t-2 border-amber-400 shadow-sm'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-900/50'
            }`}
          >
            <span>CREATOR PASS ({creatorPass.priceFormatted})</span>
          </button>
          <button
            onClick={() => setActiveTab('unreleased')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-t-xl transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'unreleased'
                ? 'bg-[#121522] text-emerald-400 border-t-2 border-emerald-400 shadow-sm'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-900/50'
            }`}
          >
            <span>UNRELEASED WAV &amp; PACKS ({unreleasedWav.priceFormatted} / {unreleasedPack10.priceFormatted} / {permanentLicense.priceFormatted})</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 text-neutral-200">
          {/* TAB 1: COMPARISON */}
          {activeTab === 'comparison' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {CREEM_PRODUCTS_LIST.map((product) => {
                  const isCreatorPass = product.id === 'creatorPass';
                  const isWav = product.id === 'wavUnreleased';
                  const isPermanent = product.id === 'permanent';
                  return (
                    <div
                      key={product.id}
                      className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 ${
                        isCreatorPass
                          ? 'border-amber-500/50 bg-amber-950/20'
                          : isWav
                          ? 'border-emerald-500/50 bg-emerald-950/25 shadow-lg shadow-emerald-950/30'
                          : isPermanent
                          ? 'border-purple-500/50 bg-purple-950/25'
                          : 'border-amber-500/40 bg-amber-950/15'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-extrabold border ${
                              isCreatorPass
                                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                                : isPermanent
                                ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                                : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                            }`}
                          >
                            {product.status}
                          </span>
                          <span className="font-mono text-base font-black text-white tabular-nums">
                            {product.priceFormatted}
                          </span>
                        </div>
                        <h3 className="text-xs font-black text-white">{product.licenseName}</h3>
                        <p className="text-[11px] text-neutral-300 leading-relaxed">
                          {product.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Detailed Comparative Table */}
              <div className="overflow-x-auto rounded-2xl border border-neutral-800 bg-[#090a10]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#121522] text-neutral-300 uppercase tracking-wider text-[11px] font-bold border-b border-neutral-800">
                    <tr>
                      <th className="p-3.5">Rights &amp; Features</th>
                      <th className="p-3.5 text-amber-300">Creator Pass ({creatorPass.priceFormatted})</th>
                      <th className="p-3.5 text-emerald-300">WAV ({unreleasedWav.priceFormatted})</th>
                      <th className="p-3.5 text-amber-300">10-Track Pack ({unreleasedPack10.priceFormatted})</th>
                      <th className="p-3.5 text-purple-300">Lifetime ({permanentLicense.priceFormatted})</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-800/80 font-medium">
                    <tr className="hover:bg-neutral-800/30">
                      <td className="p-3.5 font-bold text-white">Track Status</td>
                      <td className="p-3.5 text-amber-300">1 New Unreleased Instr. / Month</td>
                      <td className="p-3.5 text-emerald-300">Unreleased (Never released)</td>
                      <td className="p-3.5 text-amber-300">10 Unreleased Tracks</td>
                      <td className="p-3.5 text-purple-300 font-bold">Lifetime / No Time Limit</td>
                    </tr>
                    <tr className="hover:bg-neutral-800/30">
                      <td className="p-3.5 font-bold text-white">Audio Format</td>
                      <td className="p-3.5 text-amber-300 font-mono font-bold">24-bit WAV (1 / mo)</td>
                      <td className="p-3.5 text-emerald-300 font-mono font-bold">24-bit WAV</td>
                      <td className="p-3.5 text-amber-300 font-mono font-bold">24-bit WAV (x10)</td>
                      <td className="p-3.5 text-purple-300 font-mono font-bold">24-bit WAV Master</td>
                    </tr>
                    <tr className="hover:bg-neutral-800/30">
                      <td className="p-3.5 font-bold text-white">TikTok, YouTube &amp; Instagram</td>
                      <td className="p-3.5 text-emerald-400 font-bold">Allowed (Cancel anytime)</td>
                      <td className="p-3.5 text-emerald-400 font-bold">Allowed</td>
                      <td className="p-3.5 text-emerald-400 font-bold">Allowed</td>
                      <td className="p-3.5 text-emerald-400 font-bold">Allowed (Unlimited)</td>
                    </tr>
                    <tr className="hover:bg-neutral-800/30">
                      <td className="p-3.5 font-bold text-white">Content ID Registration</td>
                      <td className="p-3.5 text-rose-400 font-bold">Not allowed</td>
                      <td className="p-3.5 text-rose-400 font-bold">Not allowed</td>
                      <td className="p-3.5 text-rose-400 font-bold">Not allowed</td>
                      <td className="p-3.5 text-rose-400 font-bold">Not allowed</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200 font-medium">
                <strong>Checkout note:</strong> {CREEM_CONFIG.checkoutNote}
              </div>
            </div>
          )}

          {/* TAB 2: CREATOR PASS */}
          {activeTab === 'creatorPass' && (
            <div className="space-y-4 text-xs sm:text-sm leading-relaxed">
              <div className="rounded-2xl border border-amber-500/40 bg-gradient-to-r from-amber-950/40 to-neutral-900 p-5">
                <div className="flex items-center justify-between gap-2 text-amber-300 font-black text-base">
                  <span>CREATOR PASS — $9.99 / MONTH</span>
                </div>
                <p className="mt-2 text-neutral-300 text-xs sm:text-sm">
                  Get 1 new unreleased instrumental WAV track every month. Cancel anytime.
                </p>
              </div>

              <div className="space-y-3 rounded-2xl border border-neutral-800 bg-[#0d0f18] p-5">
                <h4 className="text-sm font-bold text-emerald-400 uppercase tracking-wide flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-400" />
                  <span>Included</span>
                </h4>
                <ul className="space-y-1.5 text-neutral-300 pl-4 list-disc marker:text-emerald-400">
                  <li>1 new unreleased instrumental WAV track every month</li>
                  <li>For TikTok, YouTube and Instagram creators</li>
                  <li>No copyright blocks — unreleased instrumental only</li>
                  <li>Videos published while subscription is active stay licensed</li>
                  <li>Cancel anytime (after cancellation, no new monthly downloads)</li>
                </ul>
              </div>
            </div>
          )}

          {/* TAB 3: UNRELEASED WAV & PACKS & LIFETIME */}
          {activeTab === 'unreleased' && (
            <div className="space-y-4 text-xs sm:text-sm leading-relaxed">
              <div className="rounded-2xl border border-emerald-500/50 bg-gradient-to-r from-emerald-950/50 to-neutral-900 p-5 space-y-2">
                <div className="flex items-center justify-between gap-2 text-emerald-300 font-black text-base">
                  <span>{unreleasedWav.licenseName} — {unreleasedWav.priceFormatted}</span>
                </div>
                <p className="text-neutral-200 text-xs sm:text-sm">{unreleasedWav.description}</p>
              </div>

              <div className="rounded-2xl border border-amber-500/40 bg-gradient-to-r from-amber-950/40 to-neutral-900 p-5 space-y-2">
                <div className="flex items-center justify-between gap-2 text-amber-300 font-black text-base">
                  <span>{unreleasedPack10.licenseName} — {unreleasedPack10.priceFormatted}</span>
                </div>
                <p className="text-neutral-200 text-xs sm:text-sm">{unreleasedPack10.description}</p>
              </div>

              <div className="rounded-2xl border border-purple-500/50 bg-gradient-to-r from-purple-950/50 to-neutral-900 p-5 space-y-2">
                <div className="flex items-center justify-between gap-2 text-purple-300 font-black text-base">
                  <span>{permanentLicense.licenseName} — {permanentLicense.priceFormatted}</span>
                </div>
                <p className="text-neutral-200 text-xs sm:text-sm">{permanentLicense.description}</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-neutral-800/80 px-6 py-4 bg-[#0a0b12]">
          <div className="text-xs text-neutral-400 flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>{CREEM_CONFIG.brandName} • {CREEM_CONFIG.siteDomain}</span>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="/?view=licenses"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 font-bold px-4 py-2 text-xs transition-all cursor-pointer"
            >
              View PDF Document
            </a>
            <button
              onClick={onClose}
              className="rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-black font-extrabold px-6 py-2 text-xs transition-all shadow-md cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
