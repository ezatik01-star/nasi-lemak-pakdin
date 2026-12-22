import PakDinLanding from "@/components/PakDinLanding";
import { getAllMenuItems } from "@/lib/menu";
import {
  PAKDIN_DEFAULT_MENU,
  type PakDinMenuItem,
} from "@/lib/pakdin-data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let initialMenu: PakDinMenuItem[] = PAKDIN_DEFAULT_MENU;

  try {
    const remoteItems = await getAllMenuItems();
    // Gunakan item dari Supabase apabila admin sudah mengisi menu berharga Rupiah (>= 1000)
    const rupiahItems = remoteItems.filter(
      (item) => item.is_available && item.price >= 1000
    );
    if (rupiahItems.length > 0) {
      initialMenu = rupiahItems.map((item) => {
        const isDrink =
          item.category.toLowerCase().includes("drink") ||
          item.category.toLowerCase().includes("minuman");
        return {
          id: String(item.id),
          name: item.name,
          category: isDrink ? "minuman" : "makanan",
          categoryLabel: isDrink ? "Minuman" : "Makanan",
          price: item.price,
          badge: item.is_featured ? "Best Seller" : item.category,
          isFavorite: item.is_featured,
          description: item.description,
          image: item.image_url,
          photoUrl: item.image_url,
          prepTime: "5-10 menit",
        };
      });
    }
  } catch {
    // Fallback ke menu default Nasi Lemak Pak Din Jakarta
  }

  return <PakDinLanding initialMenu={initialMenu} />;
}
