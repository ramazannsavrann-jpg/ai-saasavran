// Örnek rapor sayfası (14 Aralık, tasarım yenilemesi): uygulamadaki rapor kartlarının (10'da X, kim önde, soru haritası,
// ne yapmalıyım) sitede bir örneği. Veri UYDURMA DEĞİL: Growth Lab'in gerçek ölçümü (web/site/data/measurements.json,
// her pazartesi yenilenir). Marka yalnız örnek için seçildi, müşterimiz değil; sayfada açıkça yazar.
// Ana ölçü canlı web aramalı cevaplardır; Gemini web araması olmadan ölçüldüğü için bu karta katılmaz (ölçüm standardı).
import { readFileSync } from "node:fs";
import { MEASUREMENTS, mPath } from "./measurements.mjs";
import { sectorOf } from "./visibility-index.mjs";

// "?" açıklamaları (20 Aralık): uygulamayla aynı metin (web/src/lib/glossary.json). Düğme site.js yoksa gizli kalır.
const GLOSS = JSON.parse(readFileSync(new URL("../src/lib/glossary.json", import.meta.url), "utf8")).terms;
export function termBtn(k, en, esc) {
  const [t, b] = GLOSS[k][en ? "en" : "tr"];
  return `<button type="button" class="term-q" hidden aria-expanded="false" aria-label="${esc(en ? `What does “${t}” mean?` : `“${t}” ne demek?`)}" data-term-title="${esc(t)}" data-term-body="${esc(b)}"><span aria-hidden="true">?</span></button>`;
}

const ENG = { openai: "ChatGPT", claude: "Claude", perplexity: "Perplexity", gemini: "Gemini" };
const SAMPLE = { sector: "phones", lang: "tr", brand: "Xiaomi" };
export const sPath = (lang) => (lang === "tr" ? "/tr/ornek-rapor/" : "/sample-report/");

// Uygulamayla aynı kural: 0 yalnız hiç önerilmediyse, 10 yalnız her cevapta önerildiyse
export const ofTen = (k, n) => (n <= 0 || k <= 0 ? 0 : k >= n ? 10 : Math.min(9, Math.max(1, Math.round((k / n) * 10))));

/** Örnek markanın canlı aramalı sonuçları; yeterli veri yoksa null (sayfa üretilmez). */
export function sampleData(items = MEASUREMENTS.items) {
  const qs = items.filter((m) => m.lang === SAMPLE.lang && sectorOf(m.question) === SAMPLE.sector)
    .map((m) => ({ m, live: m.engines.filter((e) => e.measurement_type === "live_search") }))
    .filter((x) => x.live.length > 0);
  if (qs.length < 5) return null;
  const target = SAMPLE.brand;
  let n = 0, k = 0;
  const brands = new Map(), engines = new Map();
  const questions = qs.map(({ m, live }) => {
    let a = 0, rec = 0, men = 0;
    const rivals = new Map();
    for (const e of live) {
      a += e.answers;
      const eng = engines.get(e.provider) ?? { n: 0, k: 0 };
      eng.n += e.answers;
      for (const b of e.brands) {
        brands.set(b.name, (brands.get(b.name) ?? 0) + b.recommended);
        if (b.name === target) { rec += b.recommended; men += b.mentioned; eng.k += b.recommended; }
        else rivals.set(b.name, (rivals.get(b.name) ?? 0) + b.recommended);
      }
      engines.set(e.provider, eng);
    }
    n += a; k += rec;
    const top = [...rivals.entries()].sort((x, y) => y[1] - x[1])[0];
    return { q: m.question, path: mPath(m), a, rec, men, state: rec > 0 ? "yes" : men > 0 ? "mid" : "no", top: top && top[1] > 0 ? { name: top[0], rec: top[1] } : null };
  });
  if (!n || !brands.has(target)) return null;
  const at = qs.map(({ live }) => live.map((e) => e.at)).flat().sort().at(-1);
  const race = [...brands.entries()].sort((x, y) => y[1] - x[1]);
  const rivals = race.filter(([b]) => b !== target).slice(0, 3);
  const rank = race.findIndex(([b]) => b === target) + 1;
  // Ne yapmalıyım: hiç önerilmediği, rakibin en çok öne çıktığı soru
  const lost = questions.filter((q) => q.state !== "yes" && q.top).sort((x, y) => y.top.rec / y.a - x.top.rec / x.a)[0] ?? null;
  return { target, n, k, at, questions, rivals, rank, total: race.length, lost,
    engines: [...engines.entries()].map(([p, v]) => ({ name: ENG[p] ?? p, ...v })).sort((x, y) => x.name.localeCompare(y.name)) };
}

const fmt = (iso, tr) => new Date(iso).toLocaleDateString(tr ? "tr-TR" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Istanbul" });
const dots = (t, label) => `<ol class="dots" aria-label="${label}">${Array.from({ length: 10 }, (_, i) => `<li${i < t ? ` class="on" style="--i:${i}"` : ""}></li>`).join("")}</ol>`;
// Türkçe "…'sinde / 'ünde / 'unda" eki: sayının okunuşundaki son kelimeye göre (16 → on altı → 'sında)
const ONES = ["", "inde", "sinde", "ünde", "ünde", "inde", "sında", "sinde", "inde", "unda"];
const TENS = ["", "unda", "sinde", "unda", "ında", "sinde", "ında", "inde", "inde", "ında"];
export function trIn(n) {
  if (n % 1000 === 0 && n) return `${n}'inde`;
  if (n % 100 === 0 && n) return `${n}'ünde`;
  const suf = n % 10 ? ONES[n % 10] : TENS[Math.floor(n / 10) % 10];
  return `${n}'${suf}`;
}
const ord = (n) => { const s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
const ten = (x, en) => (en ? `${x} in 10` : `10'da ${x}`);

export function sampleReportBody(lang, esc) {
  const d = sampleData();
  if (!d) return null;
  const en = lang === "en";
  const t = ofTen(d.k, d.n);
  const max = Math.max(d.k, ...d.rivals.map(([, v]) => v), 1);
  const rows = [...d.rivals.map(([name, v]) => ({ name, v, me: false })), { name: d.target, v: d.k, me: true }].sort((a, b) => b.v - a.v);
  const mark = { yes: ["✓", en ? "Recommended" : "Önerildi"], mid: ["~", en ? "Mentioned, not recommended" : "Adı geçti, önerilmedi"], no: ["✗", en ? "Not recommended" : "Önerilmedi"] };
  const engs = d.engines.map((e) => e.name).join(en ? " and " : " ve ");
  return `
<section class="sample">
  <p class="eyebrow">${en ? "Sample report" : "Örnek rapor"}</p>
  <h1>${en ? `What does a report look like?` : `Rapor nasıl görünür?`}</h1>
  <p class="lede">${en
    ? `This is the report you get in the app, filled with one of our real measurements. We picked ${esc(d.target)} only as an example: they are not our customer.`
    : `Uygulamada göreceğiniz raporun aynısı, kendi ölçümlerimizden biriyle dolduruldu. ${esc(d.target)} yalnız örnek için seçildi, müşterimiz değil.`}</p>
  <p class="sample-tag" role="note"><b>${en ? "Real data" : "Gerçek veri"}</b> ${en
    ? `${fmt(d.at, false)} · ${d.questions.length} questions asked in Turkey (in Turkish) · ${engs} with <span class="nw">live web search ${termBtn("canli", en, esc)}</span> · ${d.n} answers`
    : `${fmt(d.at, true)} · Türkiye'de sorulan ${d.questions.length} soru · ${engs}, <span class="nw">canlı web araması ${termBtn("canli", en, esc)}</span> · ${d.n} cevap`}</p>

  <div class="rcards">
    <article class="rc">
      <h2>${en ? `Does AI recommend ${esc(d.target)}?` : `Yapay zekâ ${esc(d.target)}'yi öneriyor mu?`} ${termBtn("oneri", en, esc)}</h2>
      <p class="big">${en ? `<span>${t}</span> in 10` : `10'da <span>${t}</span>`} ${termBtn("onda", en, esc)}</p>
      ${dots(t, ten(t, en))}
      <p class="sub">${en ? `Recommended in ${d.k} of ${d.n} answers. ${ord(d.rank)} of ${d.total} brands.` : `${d.n} cevabın ${trIn(d.k)} önerildi. ${d.total} marka arasında ${d.rank}. sırada.`}</p>
      ${d.engines.length > 1 ? `<ul class="ac-bars eng">${d.engines.map((e) => { const x = ofTen(e.k, e.n); return `<li><span class="nm">${e.name}</span><span class="track"><span class="fill" style="width:${x * 10}%"></span></span><span class="k">${ten(x, en)}</span></li>`; }).join("")}</ul>` : ""}
    </article>

    <article class="rc">
      <h2>${en ? "Who's ahead?" : "Kim önde?"}</h2>
      <ul class="ac-bars race">${rows.map((r) => `<li${r.me ? ' class="me"' : ""}><span class="nm">${esc(r.name)}${r.me ? (en ? " (you)" : " (siz)") : ""}</span><span class="track"><span class="fill" style="width:${Math.round((r.v / max) * 100)}%"></span></span><span class="k">${ten(ofTen(r.v, d.n), en)}</span></li>`).join("")}</ul>
      <p class="sub">${en ? "The three brands recommended most often, next to you." : "En çok önerilen üç marka ve siz."}</p>
    </article>

    <article class="rc">
      <h2>${en ? "Question map" : "Soru haritası"} ${termBtn("harita", en, esc)}</h2>
      <p class="sub">${en ? "Each question, and whether you were recommended. Tap one to see the full measurement." : "Her soru ve önerilip önerilmediğiniz. Dokununca o sorunun ölçümü açılır."}</p>
      <ul class="qmap-list">${d.questions.map((q) => `<li class="${q.state}"><a href="${q.path}"><span class="qm" aria-label="${mark[q.state][1]}">${mark[q.state][0]}</span><span class="qt"${en ? ' lang="tr"' : ""}>${esc(q.q)}</span><span class="qk">${q.rec}/${q.a}</span></a></li>`).join("")}</ul>
      <p class="legend"><span>✓ ${mark.yes[1]}</span><span>~ ${mark.mid[1]}</span><span>✗ ${mark.no[1]}</span></p>
    </article>

    ${d.lost ? `<article class="rc todo">
      <h2>${en ? "What should I do?" : "Ne yapmalıyım?"}</h2>
      <p>${en
        ? `In “<span lang="tr">${esc(d.lost.q)}</span>” ${esc(d.target)} was not recommended; ${esc(d.lost.top.name)} was, in ${d.lost.top.rec} of ${d.lost.a} answers. In the app this becomes a to-do: which pages the AI read for that answer, and what to add to your own site.`
        : `“${esc(d.lost.q)}” sorusunda ${esc(d.target)} önerilmedi; ${d.lost.a} cevabın ${trIn(d.lost.top.rec)} ${esc(d.lost.top.name)} önerildi. Uygulamada bu bir yapılacak işe dönüşür: yapay zekâ o cevap için hangi sayfalara baktı, sitenize ne eklemelisiniz.`}</p>
    </article>` : ""}
  </div>

  <p class="small">${en
    ? `Rates count live-web-search answers only; Gemini is measured without web search and shown separately in the app. With a single measurement there is no trend line yet: in the app it appears after the next measurement. <a href="/methodology/">Methodology</a>`
    : `Oranlar yalnız canlı web aramalı cevaplardan; Gemini web araması olmadan ölçüldüğü için uygulamada ayrı gösterilir. Tek ölçümde zaman çizgisi olmaz, uygulamada bir sonraki ölçümden sonra çıkar. <a href="/tr/metodoloji/">Yöntem</a>`}</p>
  <p class="actions"><a class="btn bright" href="${en ? "/check/" : "/tr/kontrol/"}">${en ? "Check your brand for free" : "Markanı ücretsiz kontrol et"}</a><a class="btn ghost" data-cta href="/kayit">${en ? "Create account" : "Hesap aç"}</a></p>
</section>`;
}
