import type { ElementType, ReactNode } from "react";

// عنوان بيطلع من تحت قناع (بتحركه useHomeAnimations)
export default function MaskText({ children, as: Tag = "h2", className = "" }: { children: ReactNode; as?: ElementType; className?: string }) {
  return (
    <div data-mask className="overflow-hidden py-1.5">
      <Tag data-mask-in className={`block leading-[1.35] ${className}`}>{children}</Tag>
    </div>
  );
}