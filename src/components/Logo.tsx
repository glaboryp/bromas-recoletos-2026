import Image from "next/image";
import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" style={{ display: "inline-block" }}>
      <Image src="/logo.png" alt="Recoletos, centro universitario" width={170} height={50} priority />
    </Link>
  );
}
