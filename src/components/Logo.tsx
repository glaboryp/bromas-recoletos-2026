import Image from "next/image";
import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" style={{ display: "inline-block" }}>
      <Image src="/logo.png" alt="Recoletos" width={170} height={38} priority />
    </Link>
  );
}
