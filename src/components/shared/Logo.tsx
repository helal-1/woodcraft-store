import Image from "next/image";
import Link from "next/link";

export default function Logo() {
  return (
    <Link href="/" dir="ltr" className="flex items-center gap-2">
      <Image src="/design/logo.jpg" alt="" width={60} height={35} className="mix-blend-lighten" />
      <span className="leading-tight">
        <span className="block text-base font-bold">Artisan Wood</span>
        <span className="block text-[10px] text-white/70">Carpentry &amp; More</span>
      </span>
    </Link>
  );
}