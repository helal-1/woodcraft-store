import ContentManager from "@/components/dashboard/ContentManager";

export default function AdminProjectsPage() {
  return (
    <ContentManager
      cfg={{
        table: "projects",
        titleAr: "إدارة الأعمال",
        titleEn: "Projects",
        arCol: "title_ar",
        enCol: "title_en",
        categories: [
          { id: "furniture", ar: "أثاث منزلي", en: "Furniture" },
          { id: "kitchens", ar: "مطابخ", en: "Kitchens" },
          { id: "decor", ar: "ديكور خشبي", en: "Wood Decor" },
          { id: "doors", ar: "أبواب ونوافذ", en: "Doors & Windows" },
        ],
      }}
    />
  );
}