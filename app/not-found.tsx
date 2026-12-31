import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap empty">
      <h1>We can&apos;t find that page</h1>
      <p>The piece may have sold out and been taken down.</p>
      <Link className="btn" href="/shop">See what&apos;s in the shop</Link>
    </main>
  );
}
