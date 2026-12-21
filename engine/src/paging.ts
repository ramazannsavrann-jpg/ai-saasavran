// Supabase (PostgREST) tek istekte en çok 1.000 satır döndürür ve fazlasını SESSİZCE keser. Altın pakette bir ölçüm
// 180 cevap × 7 marka = 1.260 anılma satırıdır; bu yüzden büyüyebilen sorgular sayfa sayfa okunur (21 Aralık incelemesi).
export const PAGE_SIZE = 1000;
/** Adres satırı uzamasın diye .in() listesi bu boyda parçalanır */
export const ID_CHUNK = 100;
interface Page<T> { data: T[] | null; count?: number | null; error: { message: string } | null }

/**
 * Bütün satırları okur. page(from, to): aynı sorgu + .range(from, to). Sorguda TEKİL bir sıralama olmalı (ör. .order("id")),
 * yoksa sayfalar arasında satır atlanabilir. Sorgu { count: "exact" } isterse toplam bilinir ve fazladan istek atılmaz;
 * istemezse boş sayfa gelene kadar okunur (sunucu sınırı 1.000'den küçük olsa da doğru çalışır).
 */
export async function allRows<T>(page: (from: number, to: number) => PromiseLike<Page<T>>): Promise<T[]> {
  const out: T[] = [];
  for (;;) {
    const r = await page(out.length, out.length + PAGE_SIZE - 1);
    if (r.error) throw new Error(r.error.message || "request_failed");
    const rows = r.data ?? [];
    for (const x of rows) out.push(x);
    if (!rows.length || (r.count != null && out.length >= r.count)) return out;
  }
}

/** .in("id", …) sorguları: kimlikleri parçalar, her parçayı sonuna kadar okur; sıra kimlik sırasına göredir. */
export async function allRowsIn<T>(ids: string[], page: (chunk: string[], from: number, to: number) => PromiseLike<Page<T>>): Promise<T[]> {
  const chunks: string[][] = [];
  for (let i = 0; i < ids.length; i += ID_CHUNK) chunks.push(ids.slice(i, i + ID_CHUNK));
  return (await Promise.all(chunks.map((c) => allRows<T>((from, to) => page(c, from, to))))).flat();
}
