import MaskText from "./MaskText";

export default function SectionHead({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  return (
    <header className="mx-auto max-w-3xl text-center">
      <div data-fade className="text-sm font-semibold text-gold">{eyebrow}</div>
      <MaskText className="mt-2 text-3xl font-bold md:text-5xl">{title}</MaskText>
      {subtitle && <p data-fade data-delay="0.15" className="mt-3 leading-8 text-muted">{subtitle}</p>}
    </header>
  );
}