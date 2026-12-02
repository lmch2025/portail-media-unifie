"use client";

import { useState } from "react";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("Question éditoriale / Article");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim() || !email.trim() || !message.trim()) {
      setError("Merci de remplir votre nom, votre adresse e-mail et votre message.");
      return;
    }

    const mailSubject = encodeURIComponent(`[Kidenzo Media] ${subject} - ${name.trim()}`);
    const mailBody = encodeURIComponent(
      `Nom : ${name.trim()}\nEmail : ${email.trim()}\nObjet : ${subject}\n\nMessage :\n${message.trim()}`
    );

    setSent(true);
    window.location.href = `mailto:contact@kidenzo.store?subject=${mailSubject}&body=${mailBody}`;
  };

  return (
    <section className="p-6 sm:p-8 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-6">
      <div className="space-y-1">
        <h2 className="text-2xl font-black text-slate-900">
          Envoyer un Message à la Rédaction
        </h2>
        <p className="text-sm text-slate-600">
          Signalez une mise à jour officielle, proposez un sujet ou demandez une précision sur nos guides.
        </p>
      </div>

      {sent && (
        <div
          role="status"
          className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-semibold"
        >
          ✓ Votre message est prêt ! Votre messagerie vient de s&apos;ouvrir vers{" "}
          <strong>contact@kidenzo.store</strong>. Vous pouvez également nous écrire sur WhatsApp au +237 693 845 941.
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-semibold"
        >
          ⚠️ {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="contact-name" className="block text-sm font-bold text-slate-800">
              Votre nom complet
            </label>
            <input
              id="contact-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex. Jean-Paul Mbarga"
              className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none text-sm text-slate-900"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contact-email" className="block text-sm font-bold text-slate-800">
              Votre adresse e-mail
            </label>
            <input
              id="contact-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nom@exemple.com"
              className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none text-sm text-slate-900"
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="contact-subject" className="block text-sm font-bold text-slate-800">
            Sujet de votre demande
          </label>
          <select
            id="contact-subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none text-sm text-slate-900 bg-white"
          >
            <option value="Question éditoriale / Article">Question éditoriale / Précision sur un article</option>
            <option value="Signalement de mise à jour officielle">Signalement de mise à jour officielle</option>
            <option value="Devis technique (Solaire / Foncier / Douane)">Devis technique (Solaire / Foncier / Douane)</option>
            <option value="Partenariat presse & publicité">Partenariat presse &amp; publicité</option>
            <option value="Droits RGPD / Données personnelles">Droits RGPD / Données personnelles</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="contact-message" className="block text-sm font-bold text-slate-800">
            Votre message
          </label>
          <textarea
            id="contact-message"
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Décrivez votre question ou le lien de l'article concerné..."
            className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none text-sm text-slate-900"
            required
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-sm transition min-h-[48px]"
        >
          ✉️ Envoyer le message →
        </button>
      </form>
    </section>
  );
}
