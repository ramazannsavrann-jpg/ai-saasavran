// Herkese açık sayfalar için küçük yardımcı (sayfa bu dosya olmadan da tam çalışır).
(function () {
  // Giriş/doğrulama dönüşü yanlışlıkla ana sayfaya düşerse uygulamaya aktar
  var h = location.hash || "";
  if (/access_token=|error_description=|type=recovery/.test(h) || /[?&]code=/.test(location.search)) {
    location.replace("/panel" + location.search + h);
    return;
  }
  // Oturum açıksa "Giriş yap" yerine "Panele git"
  try {
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i) || "";
      if (/^sb-.*-auth-token$/.test(k)) {
        document.querySelectorAll("[data-cta]").forEach(function (a) { a.textContent = "Panele git"; a.setAttribute("href", "/panel"); });
        break;
      }
    }
  } catch (e) { /* depolama kapalı olabilir */ }
})();

// Bugünün ölçümü: her gün Growth Lab'in gerçek bir sonucu (marka adları gizli). Gelmezse sabit örnek kalır.
(function () {
  var box = document.getElementById("daily");
  if (!box || !window.fetch) return;
  var en = box.getAttribute("data-lang") === "en";
  var T = en ? {
    h: "From our measurements", sub: "Real questions from our own lab, changing every hour. Brand names are hidden; the numbers are as measured.", next: "Show another measurement",
    q: "Question", trNote: " (asked in Turkish)", eng: { openai: "ChatGPT", claude: "Claude", gemini: "Gemini", perplexity: "Perplexity" },
    live: "live web search", know: "no web search (model knowledge)", answers: "answers", res: "What we measured",
    rec: function (b, n) { return "recommended in " + b.recommended + " of " + n + (b.first ? ", first pick " + b.first + "×" : ""); },
    brand: "Brand ", src: function (k) { return "The AI read " + k + " different websites."; },
    note: "In your report every question is asked again each week and shown with confidence ranges.",
    c1: "See a sample report", c1h: "/sample-report/", c2: "Measure your own brand"
  } : {
    h: "Ölçümlerimizden", sub: "Kendi laboratuvarımızdan gerçek sorular; her saat değişir. Marka adlarını gizledik; sayılar ölçüldüğü gibi.", next: "Başka bir ölçüm göster",
    q: "Soru", trNote: "", eng: { openai: "ChatGPT", claude: "Claude", gemini: "Gemini", perplexity: "Perplexity" },
    live: "canlı web araması", know: "web araması yok (model bilgisi)", answers: "cevap", res: "Ölçtüğümüz",
    rec: function (b, n) { return n + " cevabın " + b.recommended + " tanesinde önerildi" + (b.first ? ", " + b.first + " kez ilk sırada" : ""); },
    brand: "Marka ", src: function (k) { return "Yapay zekâ " + k + " farklı siteye baktı."; },
    note: "Raporunuzda her soru her hafta yeniden sorulur ve güven aralığıyla gösterilir.",
    c1: "Örnek raporu gör", c1h: "/tr/ornek-rapor/", c2: "Kendi markanızı ölçün"
  };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  // Örnek her saat değişir; "Başka bir ölçüm göster" sıradakine geçer (18 Kasım: hep aynı sorunun görünmesi düzeltildi)
  var off = 0;
  function render(x) {
    if (!x || !x.brands || x.brands.length < 2) return false;
    while (box.firstChild) box.removeChild(box.firstChild);
    var d = new Date(x.at);
    var date = isNaN(d) ? "" : d.toLocaleDateString(en ? "en-GB" : "tr-TR", { day: "numeric", month: "long", year: "numeric" });
    var h = el("h2", null, T.h); h.id = "daily-h"; box.appendChild(h);
    box.appendChild(el("p", "muted", T.sub));
    var ol = el("ol", "demo-steps");
    var li1 = el("li"); li1.appendChild(el("h3", null, T.q)); li1.appendChild(el("p", "demo-q", x.question));
    li1.appendChild(el("p", "small", (T.eng[x.provider] || x.provider) + ", " + (x.measurement_type === "live_search" ? T.live : T.know) + " · " + date + " · " + x.answers + " " + T.answers + (/[çğışöüÇĞİŞÖÜ]/.test(x.question) ? T.trNote : "")));
    ol.appendChild(li1);
    var li2 = el("li"); li2.appendChild(el("h3", null, T.res + " (" + x.answers + " " + T.answers + ")"));
    var ul = el("ul", "demo-bars");
    x.brands.forEach(function (b) {
      var row = el("li");
      row.appendChild(el("span", "nm", T.brand + b.label));
      var tr = el("span", "track"); var f = el("span", "fill"); f.style.width = Math.round(100 * b.recommended / Math.max(1, x.answers)) + "%"; tr.appendChild(f); row.appendChild(tr);
      row.appendChild(el("span", "k", b.recommended + "/" + x.answers));
      row.appendChild(el("span", "d", T.rec(b, x.answers)));
      ul.appendChild(row);
    });
    li2.appendChild(ul);
    if (x.sources > 0) li2.appendChild(el("p", "small", T.src(x.sources)));
    li2.appendChild(el("p", "small", T.note));
    ol.appendChild(li2);
    box.appendChild(ol);
    var act = el("p", "actions");
    var a1 = el("a", "btn", T.c1); a1.href = T.c1h; act.appendChild(a1);
    var a2 = el("a", "btn ghost", T.c2); a2.href = "/kayit"; act.appendChild(a2);
    var nb = el("button", "btn ghost", T.next); nb.type = "button"; nb.addEventListener("click", function () { nb.disabled = true; load(off + 1).then(function (ok) { if (ok) off++; else nb.disabled = false; }); }); act.appendChild(nb);
    box.appendChild(act);
    box.hidden = false;
    var stat = box.nextElementSibling;
    if (stat && stat.classList.contains("demo")) stat.hidden = true;
    return true;
  }
  function load(i) {
    return fetch("/api/example" + (i ? "?i=" + i : "")).then(function (r) { return r.ok ? r.json() : null; }).then(render).catch(function () { return false; });
  }
  load(0);

})();


// "?" açıklamaları (20 Aralık, uygulamadaki Term ile aynı davranış): dokununca altında 1-2 cümle açılır;
// tekrar dokunma, dışarı dokunma ya da Esc kapatır; kayınca kelimeyle birlikte kayar. Bu dosya yoksa düğmeler gizli kalır.
(function () {
  var btns = document.querySelectorAll(".term-q[data-term-body]");
  if (!btns.length) return;
  var tip = null, owner = null;
  function close() {
    if (!tip) return;
    tip.remove(); tip = null;
    if (owner) { owner.setAttribute("aria-expanded", "false"); owner.removeAttribute("aria-describedby"); owner.classList.remove("on"); }
    owner = null;
  }
  function place() {
    if (!tip || !owner) return;
    var r = owner.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = window.innerHeight, m = 12, gap = 6;
    var w = Math.min(300, vw - 2 * m);
    tip.style.width = w + "px";
    var h = tip.offsetHeight;
    var left = Math.max(m, Math.min(r.left + r.width / 2 - w / 2, vw - m - w));
    var below = r.bottom - 8 + gap, flip = below + h > vh - m && r.top + 8 - gap - h > m;
    tip.style.left = left + "px";
    tip.style.top = (flip ? r.top + 8 - gap - h : below) + "px";
    tip.style.setProperty("--arrow", Math.max(14, Math.min(r.left + r.width / 2 - left, w - 14)) + "px");
    tip.classList.toggle("up", flip);
  }
  function open(b) {
    close();
    owner = b;
    tip = document.createElement("div");
    tip.className = "term-tip"; tip.id = "term-tip"; tip.setAttribute("role", "status");
    var t = document.createElement("b"); t.textContent = b.getAttribute("data-term-title");
    tip.appendChild(t); tip.appendChild(document.createTextNode(" " + b.getAttribute("data-term-body")));
    document.body.appendChild(tip);
    place();
    b.setAttribute("aria-expanded", "true"); b.setAttribute("aria-describedby", "term-tip"); b.classList.add("on");
  }
  btns.forEach(function (b) {
    b.hidden = false;
    b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); if (owner === b) close(); else open(b); });
  });
  document.addEventListener("pointerdown", function (e) { if (tip && !tip.contains(e.target) && !(owner && owner.contains(e.target))) close(); }, true);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && owner) { var o = owner; close(); o.focus(); } });
  window.addEventListener("scroll", place, true); // kayınca kelimeyle birlikte kayar
  window.addEventListener("resize", close);
})();
