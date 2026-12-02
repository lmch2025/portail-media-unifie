export const revalidate = false;
export const dynamic = "force-static";

import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";

export const metadata: Metadata = {
  title: "Conditions Générales d'Utilisation (CGU) | Kidenzo Media",
  description:
    "Conditions Générales d'Utilisation du portail éditorial Kidenzo Media : règles d'accès, propriété intellectuelle, exactitude des informations et responsabilité.",
  alternates: {
    canonical: "https://www.kidenzo.store/conditions-utilisation",
  },
};

export default function ConditionsUtilisationPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <Breadcrumbs
        items={[
          { label: "Conditions d'Utilisation", href: "/conditions-utilisation" },
        ]}
      />

      <header className="space-y-4 border-b border-slate-200 pb-8">
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
          Conditions Générales d&apos;Utilisation
        </h1>
        <p className="text-slate-600">
          Dernière mise à jour : 2 décembre 2026. L&apos;accès et la navigation sur le portail{" "}
          <strong>www.kidenzo.store</strong> impliquent l&apos;acceptation pleine et entière des présentes conditions.
        </p>
      </header>

      <section className="prose prose-slate max-w-none space-y-6 text-slate-700 leading-relaxed">
        <h2 className="text-xl font-bold text-slate-900">1. Objet du Portail</h2>
        <p>
          <strong>Kidenzo Media</strong> est un média numérique indépendant proposant des guides pratiques, dossiers administratifs, comparatifs technologiques, ressources éducatives et analyses économiques destinés au grand public et aux professionnels. L&apos;accès à l&apos;ensemble des articles publiés est libre et gratuit.
        </p>

        <h2 className="text-xl font-bold text-slate-900 pt-4">2. Usage des Informations &amp; Avertissement</h2>
        <p>
          Les contenus publiés sur Kidenzo Media ont une vocation strictement informative et documentaire :
        </p>
        <ul className="list-disc pl-6 space-y-2">
          <li>
            <strong>Démarches administratives et concours :</strong> Bien que nous vérifiions systématiquement nos dossiers auprès des textes publics et communiqués officiels, les dates, barèmes fiscaux, frais de dossier et conditions d&apos;admission restent soumis aux décisions des administrations compétentes.
          </li>
          <li>
            <strong>Prévention santé :</strong> Les articles de la rubrique santé préventive ne remplacent en aucun cas l&apos;avis, le diagnostic ou la prescription d&apos;un professionnel de santé qualifié.
          </li>
          <li>
            <strong>Tests matériels et comparatifs :</strong> Les fiches techniques et retours d&apos;expérience reflètent l&apos;analyse indépendante de notre rédaction à la date de publication. Les tarifs marchands peuvent varier selon les disponibilités.
          </li>
        </ul>

        <h2 className="text-xl font-bold text-slate-900 pt-4">3. Propriété Intellectuelle</h2>
        <p>
          Tous les textes, tableaux comparatifs, structures éditoriales et éléments graphiques originaux présents sur <strong>kidenzo.store</strong> sont la propriété exclusive de Kidenzo Media, sauf mention contraire. Toute copie automatisée (scraping), republication intégrale ou exploitation commerciale sans autorisation écrite préalable est interdite.
        </p>

        <h2 className="text-xl font-bold text-slate-900 pt-4">4. Liens Externes, Publicité &amp; Affiliation</h2>
        <p>
          Certains articles contiennent des liens vers des portails institutionnels publics ou vers des partenaires commerciaux (Amazon, Hostinger, Stay22) selon les modalités décrites dans notre{" "}
          <Link href="/affiliation" className="text-blue-600 underline font-semibold hover:text-blue-800">
            Déclaration d&apos;Affiliation
          </Link>
          . Le site diffuse également des annonces publicitaires via Google AdSense dans le respect de notre{" "}
          <Link href="/confidentialite" className="text-blue-600 underline font-semibold hover:text-blue-800">
            Politique de Confidentialité
          </Link>
          . Kidenzo Media n&apos;est pas responsable du contenu ou des politiques des sites tiers externes.
        </p>

        <h2 className="text-xl font-bold text-slate-900 pt-4">5. Signalement &amp; Contact</h2>
        <p>
          Pour signaler une inexactitude, demander une rectification ou contacter notre équipe éditoriale, vous pouvez écrire à{" "}
          <strong>contact@kidenzo.store</strong> ou passer par notre{" "}
          <Link href="/contact" className="text-blue-600 underline font-semibold hover:text-blue-800">
            page de contact officielle
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
