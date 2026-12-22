/** Bu paketin denenmesi gerekir mi: daha yeni olmalı; iki kez uygulanıp geri dönmüş (açılmayan) paket bir daha indirilmez. */
export function indirilmeli(yeni: number, bu: number, deneme: { no: number; kez: number } | null): boolean {
  return Number.isInteger(yeni) && yeni > bu && !(deneme && deneme.no === yeni && deneme.kez >= 2);
}
