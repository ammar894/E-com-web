import ProductForm from "@/components/admin/ProductForm";
import { requireAdmin } from "@/lib/auth";

export default async function NewProduct() {
  await requireAdmin();
  return <><h1>Add product</h1><ProductForm /></>;
}
