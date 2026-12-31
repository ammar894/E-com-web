import Link from "next/link";

export default function Logo({ name }: { name: string }) {
  return (
    <Link href="/" className="logo brand">
      <svg viewBox="0 0 30 40" width="27" height="36" aria-hidden>
        <path d="M1 39V12.5C1 8 5 7 9 5.7 12 4.700 14 3.200 15 1c1 2.200 3 3.700 6 4.700C25 7 29 8 29 12.500V39Z" fill="currentColor" />
        <path d="M15 12c3.600 4 3.600 8 0 12-3.600-4-3.600-8 0-12Zm-8 9c4.500.3 7.300 2.600 8 7-4.500-.3-7.300-2.600-8-7Zm16 0c-4.500.3-7.300 2.600-8 7 4.500-.3 7.300-2.600 8-7ZM15 28v6" className="brand-flower" strokeWidth="1.300" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <span>{name}</span>
    </Link>
  );
}
