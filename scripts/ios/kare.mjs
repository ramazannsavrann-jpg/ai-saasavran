// ornek-ekran.mjs çıktısından başlıklı App Store görselleri (1320×2868). Kullanım: EKRAN=<klasör> node scripts/ios/kare.mjs
import { chromium } from "@playwright/test";
import { readFileSync, mkdirSync, rmSync } from "node:fs";
const E = process.env.EKRAN, b64 = (f) => readFileSync(f).toString("base64"), F = "web/node_modules/@fontsource/bricolage-grotesque/files/";
const H = readFileSync("scripts/ios/kare.html", "utf8").replace(/FONT\/([\w-]+\.woff2)/g, (_, f) => `data:font/woff2;base64,${b64(F + f)}`);
const K = {
  tr: ["Örnek işletme, örnek veri", ["10-ana", "Yapay zekâ işletmenizi öneriyor mu?"], ["11-rapor", "Dört yapay zekânın cevabı tek raporda"], ["12-sorular", "Hangi soruda adınız geçiyor, görün"], ["13-yapilacak", "Ne yapacağınızı adım adım görün"], ["14-olc", "Soruları siz seçin, yapay zekâya biz soralım"]],
  "en-US": ["Sample business, sample data", ["10-ana", "Does AI recommend your business?"], ["11-rapor", "Four AI assistants in one report"], ["12-sorular", "See which questions mention you"], ["13-yapilacak", "Know what to fix, step by step"], ["14-olc", "You pick the questions, we ask the AIs"]] };
const br = await chromium.launch(), p = await br.newPage({ viewport: { width: 1320, height: 2868 } });
for (const [l, [not, ...a]] of Object.entries(K)) {
  const d = `docs/store/apple/${l}`; rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true });
  for (const [i, [s, t]] of a.entries()) {
    await p.setContent(H.replace(">T<", `>${t}<`).replace(">N<", `>${not}<`).replace("src=S", `src="data:image/png;base64,${b64(`${E}/${l.slice(0, 2)}-${s}.png`)}"`));
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200);
    await p.screenshot({ path: `${d}/${i + 1}-${s.slice(3)}.png` });
  }
}
await br.close();
