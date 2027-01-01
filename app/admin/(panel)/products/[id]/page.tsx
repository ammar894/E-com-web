import { notFound } from "next/navigation";
import ProductForm from "@/components/admin/ProductForm";
import { requireAdmin } from "@/lib/auth";
import { getLiveStore } from "@/lib/store";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const product = (await getLiveStore()).products.find((p) => p.id === id);
  if (!product) notFound();
  return <><h1>Edit product</h1><ProductForm product={product} /></>;
}
