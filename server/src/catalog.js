/**
 * Məhsul kataloqu — default dəyərlər.
 * Canlı qiymət/vid mənbəyi: data/catalog.json (admin paneldən idarə olunur).
 *
 * cjVid: CJ Dropshipping variant ID-si — sifariş bu ID ilə CJ-ə gedir.
 * cost:  maya (USD, məhsul + Çin→AZ kargo). Kâr hesabı üçün.
 */
export const CATALOG = [
  {
    id: "fountain",
    name: "Axan Su Fontanı",
    cjVid: "2602030646461611000",
    price: 45,
    old: 59,
    cost: 6.97,
    weight: 140
  },
  {
    id: "glove",
    name: "Tük Təmizləyici Əlcək",
    cjVid: "2503191148021601500",
    price: 19,
    old: 25,
    cost: 2.74,
    weight: 40
  },
  {
    id: "ball",
    name: "Pəncə Aktiv Top",
    cjVid: "2409030737241626400",
    price: 29,
    old: 39,
    cost: 4.16,
    weight: 68
  },
  {
    id: "brush",
    name: "Tükləmə Fırçası",
    cjVid: "1803019858301833216",
    price: 25,
    old: 32,
    cost: 5.25,
    weight: 81
  },
  {
    id: "clipper",
    name: "Dırnaq Qayçısı",
    cjVid: "1681560433485946880",
    price: 15,
    old: 22,
    cost: 2.19,
    weight: 25
  },
  {
    id: "sisal",
    name: "Dönən Oyuncaq Platforması",
    cjVid: "1838095334976147456",
    price: 35,
    old: 45,
    cost: 8.17,
    weight: 200
  }
];

export function findProduct(id) {
  return CATALOG.find((p) => p.id === id) || null;
}
