import Image from "next/image";
import Link from "next/link";
import DeleteButton from "@/components/admin/DeleteButton";
import Price from "@/components/Price";
import { requireAdmin } from "@/lib/auth";
import { categoryName } from "@/lib/shop";
import { getLiveStore } from "@/lib/store";

export default async function AdminProducts({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { products } = await getLiveStore();
  const { saved } = await searchParams;
  return (
    <>
      <div className="section-head">
        <h1>Products</h1>
        <Link className="btn" href="/admin/products/new">Add product</Link>
      </div>
      {saved && <p className="notice ok" role="status">Product saved. It&apos;s live in the shop.</p>}
      {products.length === 0 && <p className="empty">No products yet. Add your first one.</p>}
      <ul className="admin-list">
        {products.map((p) => (
          <li key={p.id}>
            <Image src={p.images[0]} alt="" width={60} height={80} />
            <div className="admin-item">
              <Link href={`/admin/products/${p.id}`}>{p.name}</Link>
              <p className="muted">{[categoryName(p.category), !p.inStock && "Sold out", p.featured && "In home page hero"].filter(Boolean).join(", ")}</p>
            </div>
            <Price product={p} />
            <div className="admin-actions">
              <Link className="text-btn" href={`/admin/products/${p.id}`}>Edit</Link>
              <Link className="text-btn" href={`/product/${p.slug}`}>View</Link>
              <DeleteButton id={p.id} name={p.name} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
