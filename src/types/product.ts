export type Product = {
  id: string;
  name: string;
  /** Артикул / код запчастини */
  article: string;
  category: string;
  /** Ціна в гривнях (null — ціну не вказано) */
  price: number | null;
  /** Скільки штук є в наявності */
  stock: number;
  /** Назва англійською (null — використовується українська) */
  nameEn: string | null;
  /** Категорія англійською (null — використовується українська) */
  categoryEn: string | null;
  /** Докладний опис (null — опису немає) */
  description: string | null;
  /** Шлях файлу у сховищі (null — фото немає) */
  imagePath: string | null;
  /** Готове посилання на фото (null — фото немає) */
  imageUrl: string | null;
};
