export default function WhatsAppFloatingBtn({ defaultMessage }: { defaultMessage?: string }) {
  const text = defaultMessage
    ? encodeURIComponent(defaultMessage)
    : encodeURIComponent("Bonjour, j'ai une question suite à ma lecture sur Kidenzo Media.");

  return (
    <aside aria-label="Assistance directe WhatsApp" className="fixed bottom-5 right-5 z-40">
      <a
        href={`https://wa.me/237693845941?text=${text}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Discuter directement sur WhatsApp avec notre rédaction"
        className="flex items-center space-x-2.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white px-4 py-3 rounded-full shadow-lg transition-transform transform hover:scale-105 active:scale-95 border border-white/20 min-h-[48px]"
      >
        <span className="text-xl leading-none">💬</span>
        <span className="text-sm font-bold tracking-tight">Assistance WhatsApp</span>
      </a>
    </aside>
  );
}
