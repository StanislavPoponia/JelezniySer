import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/types/product";
import { IMAGES_BUCKET } from "./storage";

export const PRODUCT_COLUMNS =
  "id, name, article, category, name_en, category_en, description, image_path, price, stock";

type ProductRow = {
  id: string;
  name: string;
  article: string;
  category: string;
  name_en: string | null;
  category_en: string | null;
  description: string | null;
  image_path: string | null;
  price: number | null;
  stock: number;
};

type ServerClient = Awaited<ReturnType<typeof createClient>>;

export function toProduct(row: ProductRow, supabase: ServerClient): Product {
  return {
    id: row.id,
    name: row.name,
    article: row.article,
    category: row.category,
    price: row.price === null ? null : Number(row.price),
    stock: row.stock,
    nameEn: row.name_en,
    categoryEn: row.category_en,
    description: row.description,
    imagePath: row.image_path,
    imageUrl: row.image_path
      ? supabase.storage.from(IMAGES_BUCKET).getPublicUrl(row.image_path).data.publicUrl
      : null,
  };
}

/** Увесь каталог. null — каталог не вдалося завантажити. */
export async function getProducts(): Promise<Product[] | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_COLUMNS)
    .order("name");

  if (error) {
    console.error("getProducts:", error.message);
    return null;
  }

  return data.map((row) => toProduct(row, supabase));
}
