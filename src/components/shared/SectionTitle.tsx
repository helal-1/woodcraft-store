export default function SectionTitle({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <header className="text-center">
      <h1 className="text-3xl font-bold text-cream md:text-4xl">{title}</h1>
      <div className="mt-2 flex items-center justify-center gap-4">
        <span className="h-px w-16 bg-gold/40" />
        <p className="text-sm text-white/80">{subtitle}</p>
        <span className="h-px w-16 bg-gold/40" />
      </div>
    </header>
  );
}