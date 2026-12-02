"use client";

import { useState } from "react";

export default function HostingerBanner() {
  const [copied, setCopied] = useState(false);
  const coupon = "XVCFABRICNC4";

  const copyCode = () => {
    if (typeof navigator !== "undefined") {
      navigator.clipboard.writeText(coupon);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  return (
    <div className="my-8 rounded-2xl bg-gradient-to-r from-indigo-900 to-slate-900 text-white p-6 sm:p-8 shadow-md border border-indigo-700/40">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <span className="inline-block text-xs font-bold uppercase tracking-wider text-indigo-300">
            Ressource Technique &amp; Hébergement Web
          </span>
          <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white">
            Déployer votre site ou serveur VPS KVM sur Hostinger (-20%)
          </h3>
          <p className="text-sm text-slate-300 leading-relaxed">
            Infrastructure NVMe avec certificat SSL inclus. Remise partenaire via le code{" "}
            <strong className="text-amber-300 font-mono">{coupon}</strong>.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <button
            onClick={copyCode}
            type="button"
            className="flex items-center justify-center space-x-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-mono font-bold text-sm border border-white/20 transition min-h-[48px]"
          >
            <span>{coupon}</span>
            <span className="text-xs bg-indigo-700 px-2 py-0.5 rounded">
              {copied ? "✓ Copié" : "Copier"}
            </span>
          </button>

          <a
            href="https://www.hostinger.com?REFERRALCODE=XVCFABRICNC4"
            target="_blank"
            rel="sponsored nofollow noopener noreferrer"
            className="inline-flex items-center justify-center px-5 py-3 rounded-xl font-bold text-sm bg-amber-400 hover:bg-amber-300 text-slate-900 shadow-sm transition min-h-[48px]"
          >
            <span>Voir les offres →</span>
          </a>
        </div>
      </div>
    </div>
  );
}
