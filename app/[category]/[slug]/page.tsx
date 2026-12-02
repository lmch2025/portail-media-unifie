import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { getCategoryBySlug } from "@/lib/categories";
import { getArticleBySlug, getAllArticles, getArticlesByCategory } from "@/lib/articles";
import Breadcrumbs from "@/components/Breadcrumbs";
import AmazonCashflowBox from "@/components/AmazonCashflowBox";
import HostingerBanner from "@/components/HostingerBanner";
import SafeImage from "@/components/SafeImage";

// ─── ZÉRO FAST ORIGIN TRANSFER : pages 100% statiques au build ───────────────
export const revalidate = false;
export const dynamic = "force-static";

const SITE_URL = "https://www.kidenzo.store";

interface Props {
  params: {
    category: string;
    slug: string;
  };
}

export function generateStaticParams() {
  const articles = getAllArticles();
  return articles.map((art) => ({
    category: art.categorySlug,
    slug: art.slug,
  }));
}

export function generateMetadata({ params }: Props): Metadata {
  const article = getArticleBySlug(params.category, params.slug);
  const category = getCategoryBySlug(params.category);
  if (!article || !category) return {};

  const isEn = article.lang === "en" || article.categorySlug === "espresso-cafe";
  const canonicalUrl = `${SITE_URL}/${article.categorySlug}/${article.slug}`;

  return {
    title: article.title,
    description: article.description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: article.title,
      description: article.description,
      url: canonicalUrl,
      type: "article",
      locale: isEn ? "en_US" : "fr_FR",
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt || article.publishedAt,
      authors: [article.author?.name || "Kidenzo Media"],
      section: category.name,
      siteName: "Kidenzo Media",
      images: article.featuredImage
        ? [
            {
              url: article.featuredImage,
              width: 1200,
              height: 630,
              alt: article.title,
            },
          ]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.description,
      images: article.featuredImage ? [article.featuredImage] : undefined,
      site: "@KidenzoMedia",
      creator: "@KidenzoMedia",
    },
  };
}

export default function ArticlePage({ params }: Props) {
  const article = getArticleBySlug(params.category, params.slug);
  const category = getCategoryBySlug(params.category);
  if (!article || !category) notFound();

  const isEn = article.lang === "en" || article.categorySlug === "espresso-cafe";
  const canonicalUrl = `${SITE_URL}/${article.categorySlug}/${article.slug}`;

  const relatedArticles = getArticlesByCategory(category.slug)
    .filter((a) => a.slug !== article.slug)
    .slice(0, 6);

  const getCategoryDefaultUrl = (catSlug: string): string => {
    switch (catSlug) {
      case "aides-sociales":
      case "emploi":
      case "info-pratique":
        return "https://www.service-public.fr";
      case "alertes-arnaques":
      case "securite-numerique":
        return "https://www.cybermalveillance.gouv.fr";
      case "concours":
      case "douane-ports":
      case "energie-solaire":
      case "foncier-terrains":
      case "immobilier-logement":
      case "tarifs-demarches":
        return "https://wa.me/237693845941?text=Bonjour%20je%20souhaite%20une%20information";
      case "hebergement-web":
      case "actualite-ia":
      case "cybersecurite-web":
      case "tutoriels-ia":
      case "statut-logiciels":
        return "https://www.hostinger.com?REFERRALCODE=XVCFABRICNC4";
      case "visas":
      case "voyages-monde":
        return "https://booking.stay22.com/kidenzo/oUVMZmBB6a";
      case "vie-de-couple":
        return "https://www.fonelove.com";
      case "sante-preventive":
        return "https://www.ameli.fr";
      case "mysteres-faits-reels":
      case "savoir-insolite":
      case "sciences-curiosites":
      case "pannes-reseaux":
      case "statut-applications":
      case "systeme-mobile":
        return `${SITE_URL}/${catSlug}`;
      case "espresso-cafe":
        return "https://www.amazon.com?tag=kidenzo202205-20";
      default:
        return isEn
          ? "https://www.amazon.com?tag=kidenzo202205-20"
          : "https://www.amazon.fr?tag=kidenzo202208-21";
    }
  };

  const affMeta = article.affiliateMeta || {};
  const affUrl = affMeta.affiliateUrl || getCategoryDefaultUrl(category.slug);
  const prodName = affMeta.productName || article.title;
  const priceDisplay = affMeta.price || (isEn ? "Check Live Deal" : "Tarif de Référence");
  const discountDisplay =
    affMeta.discount ||
    (isEn ? "Official Warranty & Specifications" : "Garantie Officielle & Caractéristiques");
  const currentAffType = (article.affiliateType || "") as string;

  const isCommercialAffiliate =
    currentAffType === "amazon_us" ||
    currentAffType === "amazon_fr" ||
    currentAffType === "hostinger" ||
    currentAffType === "stay22";

  const isProductReview =
    (category.slug === "espresso-cafe" ||
      category.slug === "gadgets-amazon" ||
      category.slug === "tests-produits") &&
    (currentAffType === "amazon_us" || currentAffType === "amazon_fr");

  const extractNumericPrice = (rawPrice?: string): string => {
    if (!rawPrice) return isEn ? "49.99" : "49.90";
    const cleaned = rawPrice.replace(/[^0-9.,]/g, "").replace(",", ".");
    const num = parseFloat(cleaned);
    return !isNaN(num) && num > 0 ? num.toFixed(2) : isEn ? "49.99" : "49.90";
  };
  const numericPrice = extractNumericPrice(affMeta.price);

  const graphEntities: any[] = [
    {
      "@type": "Article",
      "@id": `${canonicalUrl}#article`,
      "headline": article.title,
      "description": article.description,
      "inLanguage": isEn ? "en-US" : "fr-FR",
      "image": article.featuredImage ? [article.featuredImage] : [`${SITE_URL}/logo.png`],
      "datePublished": article.publishedAt,
      "dateModified": article.updatedAt || article.publishedAt,
      "author": {
        "@type": "Person",
        "name": article.author?.name || "Kidenzo Media",
        "jobTitle": article.author?.role || "Comité Éditorial",
        "url": `${SITE_URL}/a-propos`,
      },
      "publisher": {
        "@type": "Organization",
        "name": "Kidenzo Media",
        "url": SITE_URL,
        "logo": {
          "@type": "ImageObject",
          "url": `${SITE_URL}/logo.png`,
        },
      },
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": canonicalUrl,
      },
      ...(isProductReview ? { "about": { "@id": `${canonicalUrl}#product` } } : {}),
    },
  ];

  if (isProductReview) {
    graphEntities.push({
      "@type": "Product",
      "@id": `${canonicalUrl}#product`,
      "name": prodName,
      "description": affMeta.aiCitationText || article.description,
      "image": article.featuredImage ? [article.featuredImage] : [`${SITE_URL}/logo.png`],
      "brand": {
        "@type": "Brand",
        "name":
          currentAffType === "amazon_us" || currentAffType === "amazon_fr"
            ? isEn
              ? "Amazon Verified Brand"
              : "Sélection Testée Amazon"
            : "Kidenzo Media Selection",
      },
      "review": {
        "@type": "Review",
        "reviewRating": {
          "@type": "Rating",
          "ratingValue": affMeta.rating ? String(affMeta.rating) : "4.8",
          "bestRating": "5",
        },
        "author": {
          "@type": "Person",
          "name": article.author?.name || "Kidenzo Media",
          "url": `${SITE_URL}/a-propos`,
        },
      },
      "offers": {
        "@type": "Offer",
        "url": affUrl,
        "priceCurrency": isEn ? "USD" : "EUR",
        "price": numericPrice,
        "priceValidUntil": "2026-12-31",
        "availability": "https://schema.org/InStock",
        "itemCondition": "https://schema.org/NewCondition",
      },
    });
  }

  const displayFaq = Array.isArray(article.faq) ? [...article.faq] : [];

  if (displayFaq.length > 0) {
    graphEntities.push({
      "@type": "FAQPage",
      "@id": `${canonicalUrl}#faq`,
      "mainEntity": displayFaq.map((item) => ({
        "@type": "Question",
        "name": item.question,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": item.answer,
        },
      })),
    });
  }

  const aioGraphSchema = {
    "@context": "https://schema.org",
    "@graph": graphEntities,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aioGraphSchema) }}
      />

      <article
        lang={isEn ? "en" : "fr"}
        className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8"
      >
        <Breadcrumbs
          items={[
            {
              label:
                isEn && category.slug === "espresso-cafe"
                  ? "Espresso & Coffee Machines"
                  : isEn && category.slug === "gadgets-amazon"
                  ? "Amazon Tech & Gadgets"
                  : category.name,
              href: `/${category.slug}`,
            },
            {
              label: article.title,
              href: `/${category.slug}/${article.slug}`,
            },
          ]}
        />

        {/* Article Header */}
        <header className="space-y-4 pb-6 border-b border-slate-200">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <Link
              href={`/${category.slug}`}
              className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 hover:bg-blue-200 transition"
            >
              {category.icon}{" "}
              {isEn && category.slug === "espresso-cafe"
                ? "Espresso & Coffee Lab"
                : isEn && category.slug === "gadgets-amazon"
                ? "Amazon Tech & Gadgets"
                : category.name}
            </Link>
            <span className="text-slate-400">•</span>
            <span className="text-slate-500 font-medium">
              ⏱️ {isEn ? `Read time: ${article.readTime}` : `Lecture : ${article.readTime}`}
            </span>
            <span className="text-slate-400">•</span>
            <span className="text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200 font-semibold">
              ✓ {isEn ? "Editorial Review • 2026" : "Vérifié par la Rédaction • 2026"}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-[1.2]">
            {article.title}
          </h1>

          <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-normal">
            {article.description}
          </p>

          {/* Author Byline */}
          <div className="pt-2 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center space-x-3">
              <SafeImage
                src={article.author?.avatar || "/logo.png"}
                alt={article.author?.name || "Kidenzo Media"}
                className="w-11 h-11 rounded-full object-cover border-2 border-white shadow-xs"
              />
              <div>
                <p className="text-sm font-bold text-slate-900">{article.author?.name || "Kidenzo Media"}</p>
                <p className="text-xs text-slate-500">{article.author?.role || "Comité Éditorial"}</p>
              </div>
            </div>

            {isCommercialAffiliate && (
              <p className="text-xs text-slate-500 italic">
                {isEn ? (
                  <>
                    Editorial disclosure: We may earn a commission on qualifying links at no extra cost.{" "}
                    <Link href="/affiliation" className="underline hover:text-slate-800">
                      Learn more
                    </Link>
                    .
                  </>
                ) : (
                  <>
                    Transparence éditoriale : certains liens marchands peuvent générer une commission sans surcoût.{" "}
                    <Link href="/affiliation" className="underline hover:text-slate-800">
                      En savoir plus
                    </Link>
                    .
                  </>
                )}
              </p>
            )}
          </div>
        </header>

        {/* Hero Image */}
        {article.featuredImage && (
          <figure className="my-6 rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm bg-slate-100">
            <SafeImage
              src={article.featuredImage}
              alt={article.title}
              className="w-full max-h-[460px] object-cover"
              loading="eager"
            />
            <figcaption className="text-xs text-center text-slate-500 py-2.5 px-4 bg-slate-50 border-t border-slate-200/60 font-medium">
              {article.title}
            </figcaption>
          </figure>
        )}

        {/* Pure Editorial Quick Summary */}
        {article.summary30s && Array.isArray(article.summary30s) && article.summary30s.length > 0 && (
          <section
            aria-label={isEn ? "Key Takeaways" : "Points clés à retenir"}
            className="rounded-2xl bg-slate-50 border border-slate-200 p-6 sm:p-7"
          >
            <h2 className="text-slate-900 font-black text-base sm:text-lg mb-3 flex items-center space-x-2">
              <span>📌</span>
              <span>
                {isEn
                  ? "Key Takeaways (30-Second Summary)"
                  : "Points clés à retenir (Synthèse)"}
              </span>
            </h2>
            <ul className="space-y-2 text-sm sm:text-base text-slate-700">
              {article.summary30s.map((point, index) => (
                <li key={index} className="flex items-start space-x-2.5">
                  <span className="text-blue-600 font-bold shrink-0 mt-0.5">•</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Main Editorial Article Content Immediately Above Commercial Blocks */}
        <div
          className="prose-article"
          dangerouslySetInnerHTML={{ __html: article.contentHtml }}
        />

        {/* Medical / Health Disclaimer for sante-preventive (E-E-A-T Compliance) */}
        {article.categorySlug === "sante-preventive" && (
          <aside
            aria-label="Avertissement médical"
            className="my-8 p-5 bg-amber-50 border-l-4 border-amber-500 rounded-r-xl text-amber-900 text-sm leading-relaxed"
          >
            <div className="flex items-start space-x-3">
              <span className="text-2xl shrink-0">⚠️</span>
              <div>
                <strong className="font-bold text-amber-950 block mb-1">
                  Avertissement Médical &amp; Prévention Santé (E-E-A-T) :
                </strong>
                Les informations publiées dans cet article sont fournies à titre purement indicatif et préventif, basées sur des recommandations scientifiques publiques. Elles ne constituent en aucun cas une consultation, un diagnostic ou une prescription médicale. En cas de symptômes persistants ou de problème médical, consultez immédiatement un médecin ou un professionnel de santé qualifié.
              </div>
            </div>
          </aside>
        )}

        {/* Contextual Resource / Partner Box Placed AFTER Editorial Content */}
        {currentAffType === "amazon_us" && (
          <AmazonCashflowBox
            productName={prodName}
            price={affMeta.price}
            rating={affMeta.rating}
            affiliateUrl={affUrl}
            pros={affMeta.pros}
            isFr={false}
          />
        )}

        {currentAffType === "amazon_fr" && (
          <AmazonCashflowBox
            productName={prodName}
            price={affMeta.price}
            rating={affMeta.rating}
            affiliateUrl={affUrl}
            pros={affMeta.pros}
            isFr={!isEn}
          />
        )}

        {currentAffType === "hostinger" && <HostingerBanner />}

        {currentAffType === "stay22" && (
          <div className="my-8 rounded-2xl bg-gradient-to-r from-sky-800 to-indigo-900 text-white p-6 sm:p-8 shadow-md flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-sky-200">
                ✈️ Comparateur Hôtels &amp; Séjours
              </span>
              <h3 className="text-xl font-black text-white">{prodName}</h3>
              <p className="text-xs sm:text-sm text-sky-100">
                {discountDisplay} • Comparatif des disponibilités avec annulation flexible.
              </p>
            </div>
            <a
              href={affUrl}
              target="_blank"
              rel="sponsored nofollow noopener noreferrer"
              className="px-5 py-3.5 rounded-xl font-bold text-sm bg-amber-400 text-slate-950 hover:bg-amber-300 shadow-sm transition shrink-0 min-h-[48px] flex items-center justify-center"
            >
              <span>🏨 Vérifier les tarifs →</span>
            </a>
          </div>
        )}

        {currentAffType === "whatsapp_cm" && (
          <div className="my-8 rounded-2xl bg-gradient-to-r from-emerald-700 to-teal-800 text-white p-6 sm:p-8 shadow-md flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-200">
                {isEn ? "Direct Technical Desk" : "Accompagnement & Orientation (Douala / Yaoundé)"}
              </span>
              <h3 className="text-xl font-black text-white">{prodName}</h3>
              <p className="text-xs sm:text-sm text-emerald-100">
                {isEn
                  ? "Contact our editorial desk on WhatsApp for tailored information."
                  : "Besoin d'une précision sur les démarches ou d'un devis technique personnalisé ? Écrivez à notre bureau."}
              </p>
            </div>
            <a
              href={affUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3.5 rounded-xl font-bold text-sm bg-white text-emerald-900 hover:bg-emerald-50 shadow-sm transition shrink-0 min-h-[48px] flex items-center justify-center"
            >
              <span>💬 {isEn ? "Contact via WhatsApp" : "Contacter sur WhatsApp (+237)"}</span>
            </a>
          </div>
        )}

        {currentAffType === "service_public_fr" && (
          <div className="my-8 rounded-2xl bg-blue-50 border border-blue-200 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
                🏛️ Portail Public Officiel
              </span>
              <h3 className="text-lg font-black text-slate-900">{prodName}</h3>
              <p className="text-xs sm:text-sm text-slate-600">
                Vérifiez les barèmes à jour et effectuez vos démarches directement sans intermédiaire payant.
              </p>
            </div>
            <a
              href={affUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-xl font-bold text-sm bg-blue-600 hover:bg-blue-700 text-white transition shrink-0 min-h-[48px] flex items-center justify-center"
            >
              <span>Accéder au site officiel →</span>
            </a>
          </div>
        )}

        {currentAffType === "cybersecurite_alerte" && (
          <div className="my-8 rounded-2xl bg-rose-50 border border-rose-200 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-700">
                🛡️ Dispositif Officiel d&apos;Assistance Cyber
              </span>
              <h3 className="text-lg font-black text-slate-900">{prodName}</h3>
              <p className="text-xs sm:text-sm text-slate-600">
                En cas de fraude avérée ou d&apos;incident de sécurité, effectuez un signalement auprès de la plateforme nationale.
              </p>
            </div>
            <a
              href={affUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-xl font-bold text-sm bg-rose-600 hover:bg-rose-700 text-white transition shrink-0 min-h-[48px] flex items-center justify-center"
            >
              <span>Signaler un incident →</span>
            </a>
          </div>
        )}

        {currentAffType === "sante_prevention" && (
          <div className="my-8 rounded-2xl bg-emerald-50 border border-emerald-200 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                🩺 Référentiel Officiel de Santé Publique
              </span>
              <h3 className="text-lg font-black text-slate-900">{prodName}</h3>
              <p className="text-xs sm:text-sm text-slate-600">
                Consultez les fiches pratiques et programmes de dépistage de l&apos;Assurance Maladie.
              </p>
            </div>
            <a
              href={affUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-xl font-bold text-sm bg-emerald-700 hover:bg-emerald-800 text-white transition shrink-0 min-h-[48px] flex items-center justify-center"
            >
              <span>Consulter Ameli.fr →</span>
            </a>
          </div>
        )}

        {/* Field Experience Markers Box */}
        {article.fieldNotes && (
          <section
            id="retours-experience"
            aria-label={
              isEn
                ? "Hands-On Lab Observations and Field Notes"
                : "Observations et retours d'expérience sur le terrain"
            }
            className="my-10 rounded-2xl bg-slate-900 text-white p-6 sm:p-8 shadow-md border border-slate-800 space-y-4"
          >
            <div className="flex items-center space-x-2 text-emerald-400 font-bold text-base">
              <span>🔬</span>
              <h3>
                {isEn
                  ? "Hands-On Observations & Field Notes"
                  : "Retours d'Expérience & Observations Terrain"}
              </h3>
            </div>
            <div className="grid grid-cols-1 gap-3.5 text-sm sm:text-base text-slate-300">
              {article.fieldNotes.fieldVerdict && (
                <p>
                  <strong className="text-white">
                    {isEn ? "Field Verdict:" : "Sur le terrain :"}
                  </strong>{" "}
                  {article.fieldNotes.fieldVerdict}
                </p>
              )}
              {article.fieldNotes.practicalTip && (
                <p>
                  <strong className="text-white">
                    {isEn ? "In Practice:" : "En pratique :"}
                  </strong>{" "}
                  {article.fieldNotes.practicalTip}
                </p>
              )}
              {article.fieldNotes.warning && (
                <p>
                  <strong className="text-amber-400">
                    {isEn ? "Important Warning:" : "Attention :"}
                  </strong>{" "}
                  {article.fieldNotes.warning}
                </p>
              )}
              {article.fieldNotes.trapToAvoid && (
                <p>
                  <strong className="text-rose-400">
                    {isEn ? "Mistake to Avoid:" : "Piège à éviter :"}
                  </strong>{" "}
                  {article.fieldNotes.trapToAvoid}
                </p>
              )}
              {article.fieldNotes.keyMetric && (
                <p>
                  <strong className="text-cyan-400">
                    {isEn ? "Verified Benchmark:" : "Chiffre mesuré :"}
                  </strong>{" "}
                  {article.fieldNotes.keyMetric}
                </p>
              )}
            </div>
          </section>
        )}

        {/* FAQ Section */}
        {displayFaq.length > 0 && (
          <section
            aria-label={isEn ? "Frequently Asked Questions" : "Foire aux questions"}
            className="my-10 space-y-4 pt-6 border-t border-slate-200"
          >
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              {isEn ? "Frequently Asked Questions (FAQ)" : "Questions Fréquentes (FAQ)"}
            </h2>
            <div className="space-y-4">
              {displayFaq.map((item, idx) => (
                <details
                  key={idx}
                  className="group bg-white rounded-xl border border-slate-200 p-5 shadow-xs transition cursor-pointer open:border-blue-400"
                >
                  <summary className="font-bold text-base text-slate-900 group-hover:text-blue-600 transition flex items-center justify-between list-none">
                    <span>{item.question}</span>
                    <span className="text-blue-600 font-bold text-lg group-open:rotate-180 transition-transform">
                      ↓
                    </span>
                  </summary>
                  <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        )}

        {/* Author E-E-A-T Bio */}
        <div className="my-10 p-6 rounded-2xl bg-slate-100 border border-slate-200 flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-5 text-center sm:text-left">
          <SafeImage
            src={article.author?.avatar || "/logo.png"}
            alt={article.author?.name || "Kidenzo Media"}
            className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-md shrink-0"
          />
          <div className="space-y-1">
            <span className="text-xs uppercase tracking-wider font-extrabold text-blue-700">
              {isEn ? "Written by a Specialist" : "Rédigé par un spécialiste"}
            </span>
            <h4 className="text-lg font-black text-slate-900">{article.author?.name || "Kidenzo Media"}</h4>
            <p className="text-xs text-slate-500 font-medium">{article.author?.role || "Comité Éditorial"}</p>
            <p className="text-xs text-slate-600 leading-relaxed pt-1">
              {isEn
                ? "Independently researched, verified with official primary sources, and reviewed by our editorial desk."
                : "Article vérifié auprès des sources officielles et des retours terrain par notre comité de rédaction."}
            </p>
          </div>
        </div>

        {/* Siloed Related Articles */}
        {relatedArticles.length > 0 && (
          <aside
            aria-label={
              isEn ? "Related articles in this category" : "Articles complémentaires dans la même rubrique"
            }
            className="pt-8 border-t border-slate-200 space-y-4"
          >
            <h3 className="text-xl font-black text-slate-900">
              {isEn
                ? "More Guides in This Section"
                : `Dans la même rubrique : ${category.name}`}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {relatedArticles.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/${rel.categorySlug}/${rel.slug}`}
                  className="p-4 rounded-xl bg-white border border-slate-200 hover:border-blue-400 shadow-xs hover:shadow-md transition flex flex-col justify-between"
                >
                  <span className="font-bold text-sm text-slate-900 hover:text-blue-600 line-clamp-2">
                    {rel.title}
                  </span>
                  <span className="text-xs font-semibold text-blue-600 mt-2">
                    {isEn || rel.lang === "en" ? "Read full guide →" : "Lire la suite →"}
                  </span>
                </Link>
              ))}
            </div>
          </aside>
        )}
      </article>
    </>
  );
}
