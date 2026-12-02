"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export default function CookieBanner() {
  const [mounted, setMounted] = useState(false);
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    setMounted(true);
    const consent = localStorage.getItem("kidenzo_cookie_consent");
    if (!consent) {
      setShowBanner(true);
    }
  }, []);

  if (!mounted || !showBanner) return null;

  const handleAccept = () => {
    localStorage.setItem("kidenzo_cookie_consent", "accepted");
    setShowBanner(false);
  };

  const handleDecline = () => {
    localStorage.setItem("kidenzo_cookie_consent", "declined");
    setShowBanner(false);
  };

  return (
    <aside
      aria-label="Gestion des cookies et confidentialité"
      className="fixed bottom-4 left-4 right-4 sm:right-auto sm:left-6 sm:max-w-lg z-50 p-5 bg-slate-900/95 backdrop-blur-md text-white rounded-2xl border border-slate-700/80 shadow-2xl"
    >
      <div className="space-y-3">
        <div className="flex items-start space-x-3 text-xs sm:text-sm text-slate-300">
          <span className="text-xl shrink-0 mt-0.5">🍪</span>
          <p className="leading-relaxed">
            <strong className="text-white font-semibold">Respect de votre vie privée :</strong>{" "}
            Kidenzo Media utilise des cookies de mesure d&apos;audience et de publicité (Google AdSense) pour maintenir l&apos;accès gratuit à nos guides.{" "}
            <Link
              href="/confidentialite"
              className="text-blue-400 hover:text-blue-300 underline font-medium"
            >
              Politique de confidentialité
            </Link>
          </p>
        </div>

        <div className="flex items-center gap-2.5 justify-end">
          <button
            onClick={handleDecline}
            type="button"
            className="px-3.5 py-2 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 transition min-h-[40px]"
          >
            Refuser
          </button>
          <button
            onClick={handleAccept}
            type="button"
            className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white shadow-sm transition min-h-[40px]"
          >
            ✓ Accepter
          </button>
        </div>
      </div>
    </aside>
  );
}
