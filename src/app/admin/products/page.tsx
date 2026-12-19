import ContentManager from "@/components/dashboard/ContentManager";

export default function AdminProductsPage() {
  return (
    <ContentManager
      cfg={{
        table: "products",
        titleAr: "المنتجات",
        titleEn: "Products",
        arCol: "name_ar",
        enCol: "name_en",
        hasPrice: true,
        categories: [
          { id: "decor", ar: "ديكور خشبي", en: "Wood Decor" },
          { id: "tools", ar: "أدوات نجارة", en: "Tools" },
          { id: "accessories", ar: "إكسسوارات", en: "Accessories" },
          { id: "art", ar: "قطع فنية", en: "Art Pieces" },
        ],
      }}
    />
  );
}