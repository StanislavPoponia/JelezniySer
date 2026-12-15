export type OrderItem = {
  id: string;
  /** Товар у магазині (null — його вже видалили) */
  productId: string | null;
  name: string;
  nameEn: string | null;
  article: string;
  category: string | null;
  categoryEn: string | null;
  /** Ціна за одиницю на момент замовлення (null — ціну треба уточнити) */
  price: number | null;
  quantity: number;
  imageUrl: string | null;
};

export type Order = {
  id: string;
  /** completed — виконано; cancelled — адмін скасував, товари повернуто в магазин */
  status: "active" | "completed" | "cancelled";
  /** Дата створення, ISO */
  createdAt: string;
  /** Сума товарів із ціною */
  total: number;
  items: OrderItem[];
  /** Контакти клієнта (для адміна) */
  customer: { name: string | null; phone: string | null; email: string | null };
};
