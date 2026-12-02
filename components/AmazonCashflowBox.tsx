"use client";

interface AmazonCashflowProps {
  productName: string;
  price?: string;
  rating?: number;
  affiliateUrl: string;
  pros?: string[];
  isFr?: boolean;
}

export default function AmazonCashflowBox({
  productName,
  price,
  rating = 4.8,
  affiliateUrl,
  pros = [],
  isFr = false,
}: AmazonCashflowProps) {
  return (
    <div className="my-8 rounded-2xl bg-gradient-to-br from-amber-50 via-white to-orange-50 border-2 border-amber-300/80 p-6 shadow-sm relative overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-amber-500 text-lg font-black">★★★★★</span>
            <span className="text-xs font-bold text-slate-600 bg-amber-100 px-2 py-0.5 rounded-md">
              {rating} / 5 ({isFr ? "Évaluation Rédaction" : "Editorial Rating"})
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {productName}
          </h3>
          {price && (
            <p className="text-xl font-black text-amber-700">
              {price}{" "}
              <span className="text-xs font-normal text-slate-500">
                {isFr ? "Prix indicatif sur Amazon" : "Reference price on Amazon"}
              </span>
            </p>
          )}
        </div>

        <div className="shrink-0">
          <a
            href={affiliateUrl}
            target="_blank"
            rel="sponsored nofollow noopener noreferrer"
            className="inline-flex items-center justify-center w-full sm:w-auto px-6 py-3.5 rounded-xl font-bold text-sm bg-amber-600 hover:bg-amber-700 text-white shadow-sm transition min-h-[48px]"
          >
            <span>
              {isFr ? "Consulter la fiche sur Amazon →" : "View Specs & Price on Amazon →"}
            </span>
          </a>
        </div>
      </div>

      {pros.length > 0 && (
        <div className="mt-5 pt-4 border-t border-amber-200/60">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            {isFr ? "Points forts constatés :" : "Key highlights from our review:"}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-slate-700">
            {pros.map((p, i) => (
              <div key={i} className="flex items-center space-x-2">
                <span className="text-emerald-600 font-bold">✓</span>
                <span>{p}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
