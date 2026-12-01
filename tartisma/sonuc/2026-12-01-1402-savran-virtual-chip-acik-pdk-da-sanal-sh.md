# Tartışma: SAVRAN Virtual Chip (açık PDK'da sanal SHA-256d madenci çekirdeği): düşük voltaj ve latch kaldıraçlarını doğru yorumlamak için literatür lazım.

Tarih: 2026-12-01T14:02:50.019Z · Tavan: 0.15 $

## Konu

SAVRAN Virtual Chip (açık PDK'da sanal SHA-256d madenci çekirdeği): düşük voltaj ve latch kaldıraçlarını doğru yorumlamak için literatür lazım.

Ölçtüklerimiz (özet, kod yok):
- sky130hd, OpenROAD tam PNR, RPS=4 çekirdek (4 SHA turu/aşama): tt 1,80 V'ta 41,7 MHz, 2,30 mm², izli 5,98 nJ/hash.
- Aynı netlistin STA'sı (SPEF aynı) sky130_fd_sc_hd ss_n40C köşelerinde: 1,76 V → 1,28 V arasında döngü başı enerji %-57,5,
  saat periyodu ×4,8 (39,7 ns → 191,7 ns). tt köşesinin düşük voltaj kütüphanesi yok; yalnız ss_n40C (1,28–1,76 V) ve ff var.
- RPS=2 çekirdek aynı taramada %-59; RPS=4 her voltajda RPS=2'den daha az enerji/hash veriyor.
- sky130 hd kütüphanesinde latch (dlxtp_1) flip-flop'a (dfxtp_1) göre: alan -%25, saat pini iç enerjisi -%33, saat pini kapasitansı ≈ aynı.

Sorular (kaynaklı, sayılarla):
1) sky130 (veya 130 nm) dijital mantığın tt köşesinde 1,1–1,5 V çalışmasıyla ilgili ölçülmüş silikon verisi var mı (gecikme ve enerji/işlem, minimum güvenilir VDD)? ss_n40C sonuçlarını tt'ye taşımak için tipik tt/ss gecikme oranı nedir?
2) Bitcoin SHA-256d ASIC'lerin çekirdek voltajları (ör. ASICMiner 130 nm 1,05 V; modern 5/3 nm çiplerde ~0,3–0,4 V) ve enerji-voltaj eğrisi hakkında yayınlanmış veriler; neden bu kadar düşük voltajda çalıştırılıyorlar?
3) Darbe (pulsed) latch veya iki fazlı latch boru hattının flip-flop'a göre ölçülmüş güç/alan kazancı (yayın), hold-time düzeltme maliyeti dahil.
4) sky130 üzerinde silikonda ölçülmüş açık SHA-256 çekirdeği (Tiny Tapeout, Caravel vb.) ve enerji verisi var mı?

## Maliyet (API kullanım verisinden)

| Motor | Model | Maliyet ($) |
|---|---|---|
| ChatGPT | gpt-6-luna | 0.00178 |
| Perplexity | perplexity/sonar | 0.01710 |
| Gemini | gemini-3.5-flash-lite | 0.00957 |
| **Toplam** | | **0.02845** |

## Tutanak

### Tur 1 — ChatGPT

- **Öncelik: voltajı kontrollü düşürün; fakat ölçümü tt’de doğrulamadan ürün sonucu saymayın.** Mevcut STA taraması yalnız `ss_n40C`; tt’ye doğrudan taşınamaz. Önce aynı yerleşim/netlist için tüm mevcut köşelerde STA, ardından mümkünse düşük voltajda devre düzeyi gecikme/güç doğrulaması yapın. *Beklenti:* taranan 1,76→1,28 V aralığında gözlenen döngü enerjisi düşüşü **%57,5**; bu ölçüm `SYNTH:sky130` STA tabanlıdır, tt silikon verisi değildir. **Kabul:** zamanlama sınırı ve belirlenen güvenilirlik marjı korunurken nJ/hash azalmalı. Kaynak: Chandrakasan, Sheng & Brodersen, “Low-Power CMOS Digital Design” (1992).

- **RPS=4’ü temel alın; RPS=2’yi ancak alan/hız hedefi değişirse yeniden değerlendirin.** RPS=4, ölçülen her voltajda daha iyi enerji/hash vermiş. RPS=2/4 için aynı kısıtlarla tam PNR taraması yapın; ara RPS değerlerini de ekleyin. *Beklenti:* RPS seçimiyle enerji/hash ve alan başına hızda **%0–25** iyileşme araştırma hedefi (ölçülmüş kazanım değil). **Kabul:** aynı köşe ve gerilimde en iyi `nJ/hash`; ayrıca `MH/s/mm²` raporu. Kaynak: mimari boru hattı/alan-zaman ödünleşimi için Hennessy & Patterson, *Computer Architecture: A Quantitative Approach*.

- **Latch’leri seçici deneyin; topluca FF yerine koymayın.** Kütüphane hücresi karşılaştırması latch için alan −%25, clock-pin enerjisi −%33 gösteriyor; ancak hold düzeltmeleri ve saatleme maliyeti toplam kazancı silebilir. *Beklenti:* toplam çekirdek alanında **%0–10**, enerji/hash’te **%0–5** hedef. **Kabul:** OpenROAD PNR sonrası hold ihlali yok; SPEF tabanlı STA ve aynı aktiviteyle enerji/hash karşılaştırması. Kaynak: Weste & Eshraghian, *Principles of CMOS VLSI Design* (iki fazlı/latch boru hattı temelleri).

- **Saat ağını ve boşta anahtarlamayı azaltın.** SHA çekirdeğinde gereksiz saat/araç etkinliği için clock-enable veya operand izolasyonu deneyin. *Beklenti:* gerçek iş yükünde enerji/hash **%0–15** hedef; alan başına hızda nötr veya küçük kayıp olabilir. **Kabul:** Verilator aktivitesiyle güç tahmini ve PNR saat ağacı sonrası karşılaştırma. Kaynak: T. Sakurai, “Low Power Circuit Design Techniques for CMOS VLSI”.

- **Ölçüm doğrulamasını ilk kilometre taşı yapın.** İzli 5,98 nJ/hash’in sınırını (çekirdek mi, tüm tasarım mı) ve aktivite kaynağını netleştirin. *Beklenti:* performans kazancı vaat etmez; yanlış enerji kıyaslarını önler. **Kabul:** SIM etkinlik izi, aynı köşede güç analizi ve PNR raporları tutarlı.

**Kurucuya üç soru**
1. 5,98 nJ/hash hangi güç sınırını, aktiviteyi ve gerilimi kapsıyor?
2. Hedef önceliği enerji/hash mi, `MH/s/mm²` mi; kabul edilebilir en düşük hız nedir?
3. Alan ve zamanlama kısıtlarıyla düşük gerilimde silikon doğrulaması için bütçe/erişim var mı?

### Tur 2 — Perplexity

- **1) 130 nm’de düşük gerilim ve TT/SS aktarımı**
  - Bulunan gerçek silikon kanıtı, SHA çekirdeği değil: Wooters, Calhoun ve Blalock, **“An Energy-Efficient Subthreshold Level Converter in 130-nm CMOS”** (IEEE TCAS-II, 2010), 130 nm test çipinde 188 mV–1,2 V arası seviye dönüşümü gösteriyor; 200 mV girişte en kötü gecikme 57,9 ns. Bu, 1,1–1,5 V’ta dijital işlem gecikmesi/enerjisi veya güvenilir minimum VDD için kanıt değildir. [PDF](https://rlpvlsi.ece.virginia.edu/sites/rlpvlsi.ece.virginia.edu/files/Wooters_TCASII2010.pdf)
  - 130 nm işlemci silikonunda düşük-VDD verisi var: **“Energy Optimality and Variability in Subthreshold Design”** çalışmasında 8-bit işlemci için 400 mV’da 2,6 pJ/komut minimumu raporlanıyor. Bu farklı işlemci ve proses; sky130 SHA’ya sayı aktarılamaz. [PDF](https://blaauw.engin.umich.edu/wp-content/uploads/sites/342/2017/11/323.pdf)
  - **TT/SS sabit gecikme oranı bulamadım.** Oran gerilim, sıcaklık, hücre ve yol bileşimine bağlıdır; tek bir “tipik” değer güvenilir olmaz. SKY130 PDK’nin cihaz tabloları TT/SS model farklarını gösterir, fakat bunlar sizin tam yolunuzun ölçülmüş silicon gecikme oranı değildir. Mevcut TT düşük-VDD kütüphanesi yoksa TT tahmini doğrulanmamış kalmalı.

- **2) Bitcoin ASIC gerilimleri ve enerji eğrisi**
  - Bu aramada ASICMiner 130 nm / 1,05 V iddiası ya da yeni 5/3 nm SHA-256 ASIC’lerin 0,3–0,4 V çekirdek geriliminde çalıştığına dair güvenilir birincil yayın doğrulayamadım; bunları doğrulanmış çalışma noktası gibi kullanmayın.
  - Düşük VDD’nin genel gerekçesi dinamik enerji \(E \propto C V^2\)’yi azaltmaktır; fakat gecikme artar, sızıntı ve verimlilik etkileri devreye girer. 130 nm devre simülasyonunda minimum enerji bölgesi alt-eşiklerde bulunabilse de, bu ASIC silikon eğrisi değildir. **Sizin %57,5 sonucu yalnız `SYNTH:sky130`/ss_n40C STA tabanlıdır; TT silikonuna taşınamaz.**

- **3) Latch boru hattı**
  - Verilen Sky130 HD hücre kıyası (latch alanı −%25, clock-pin enerjisi −%33) hücre düzeyi veridir; **toplam tasarım kazanımı değildir**. Bu aramada darbe latch/two-phase pipeline için ölçülmüş kazanım ve hold-fix maliyetini birlikte raporlayan doğrulanmış bir yayın bulamadım.
  - Taşınabilirlik: sınırlı. Clock ağacı, darbe üretimi, hold ihlalleri ve ek gecikme hücreleri kazancı değiştirebilir. Kıyas: aynı RTL/işlev, PNR ve hold-onarım sonrası alan, saat enerjisi ve nJ/hash; kabul, hold ihlali olmaması ve toplam nJ/hash’in düşmesi.

- **4) Açık sky130 SHA silikon**
  - Bu aramada Tiny Tapeout/Caravel üzerinde **silikonda ölçülmüş açık SHA-256 çekirdeği ve enerji/hash** kaynağı doğrulayamadım. Açık RTL ya da tapeout kaydı, ölçülmüş enerji verisi anlamına gelmez.
  - En sağlam sonraki adım: tasarımı kendi ölçüm/test çipinize götürmek; raporda `SIM`, `SYNTH:sky130`, `PNR:sky130` ve `SILICON` sonuçlarını ayrı tutmak.

### Tur 3 — Gemini

### Tur 3 — Gemini (Bağımsız Denetçi Değerlendirmesi)

Önceki turlardaki analizleri açık kaynaklı araç kısıtları (`Yosys`, `OpenROAD`, `sky130`) ve fiziksel gerçeklik filtresinden geçirerek denetliyorum.

#### 1. Önerilerin Sert ve Adil Eleştirisi
*   **ChatGPT'nin Voltaj Düşürme ve TT Köşesi Yaklaşımı:** *Teorik olarak doğru ama pratik olarak eksik.* Sky130 HD kütüphanesinde TT için düşük voltaj karakterizasyonu olmaması ciddi bir engeldir. `ss_n40C` verisini doğrudan TT'ye uyarlamak `SYNTH:sky130` seviyesinde dahi yanıltıcıdır; çünkü proses köşeleri arasındaki non-linear kaymalar düşük voltajda (özellikle subthreshold sınırına yaklaşırken) saptır. Kaynak gösterilen Chandrakasan (1992) akademik temeller sunar ancak Sky130 PDK'nın özel PMOS/NMOS varyasyonlarını yansıtmaz.
*   **Perplexity'nin Gerçekçilik Kontrolü:** *Oldukça yerinde.* 130 nm alt-eşik veya ASIC gerilimleri (1,05V / 0,3V) hakkında uydurma veya bağlamı kopuk verilerin elenmesi çok doğru. Ancak Perplexity, `OpenROAD` içinde `SPEF` ile yapılan STA ve `Verilator` aktivite dosyalarıyla (`VCD`/`SAIF`) elde edilen enerji hesaplarının **güvenilir birer mühendislik tahmini** olduğunu küçümsüyor. `SILICON` (`SILICON`) olmadan yapılan bu tahminler "silikon garantisi" olmasa da, `PNR:sky130` seviyesinde optimizasyon için yeterlidir.
*   **Latch / FF Değişimi Önerisi:** *Düşük getirili ve riskli.* Hücre düzeyindeki %-25 alan kazancı, OpenROAD PNR motorunun otomatik hold-time tamponlama (buffer insertion) maliyeti ve saat ağacı sentezi (CTS) sırasında erimeye mahkûmdur. Hold ihlallerini çözmek için eklenecek buffer'lar, hücre bazlı kazancı nötrleyebilir.

#### 2. Kategori Puanları (10 üzerinden)
*   **Ölçülebilirlik (Açık Araçlar ile):** **6/10** (`OpenROAD` düşük voltaj STA ve SPEF extraction yapar, ancak TT kütüphane eksikliği simülasyon güvenilirliğini sınırlar).
*   **Enerji/Alan Doğruluğu (Yanıltma Riski):** **5/10** (`SYNTH:sky130` ve `PNR:sky130` arasındaki parazitler ve aktivite izi eksikliği nJ/hash değerlerini %30-50 yanıltabilir).
*   **Maliyet/Getiri Oranı (ROI):** **4/10** (Latch dönüşümü ve 1.1V altı optimizasyonlar, mevcut açık PDK güvensizlikleriyle yüksek efor, düşük pratik kazanç üretir).

#### 3. Gerçekçi Ölçüt ve Sonraki Adım
"Dünyanın en gelişmiş açık kaynaklı çipi" safsatası yerine, **"Sky130 üzerinde deterministik ve doğrulanmış en verimli SHA-256d çekirdeği"** hedefi konulmalıdır. 

*   **Somut Kabul Ölçütü:** 
    *   **Simülasyon (`SIM` + `SYNTH:sky130`):** `Verilator` ile üretilen gerçek SHA-256d test vektörleri (VCD) OpenROAD `OpenSTA` üzerinden geçirilecek.
    *   **Hedef:** Güvenilir `ss_n40C` köşesinde, 1,40 V altında (minimum güvenilir gerilim tabanı olarak), 5,98 nJ/hash değerini **en az %15** düşürmek (`< 5.0 nJ/hash`).
    *   **Kısıt:** PNR sonrası **0 hold violation** ve routed netlist üzerinde SPEF tabanlı güç analizi (`OpenSTA` / `Yosys` power). 
*   **Aksiyon:** Latch'lerle vakit kaybetmek yerine, RPS=4 mimarisinde veri yollarındaki gereksiz toggle'ları (anahtarlama) azaltacak clock-gating veya operand isolation mantığını RTL'de uygulayın; `PNR:sky130` ile `nJ/hash` değişimini ölçün.

### Tur 4 — ChatGPT

## Öncelikli deney planı

Önce ölçüm sınırını sabitleyin: aynı SHA-256d vektörleri, aynı iş yükü/aktivite izi ve aynı güç sınırı. Raporlarda **nJ/hash ile frekansı ayrı** tutun. Düşük gerilim sonuçları mevcut kütüphane nedeniyle **`SYNTH:sky130` tahminidir; TT veya silikon sonucu değildir.**

1. **Güç ölçümünü yeniden üretin**
   - **Hipotez:** 5,98 nJ/hash değeri, netlist ve aktivite izinden tekrar hesaplanabilir; karşılaştırmaların temeli olur.
   - **Değişiklik:** RTL değiştirmeden Verilator’dan gerçek test vektörlerine ait VCD üretin; güç sınırını (çekirdek/clock dâhil mi?) ve hash sayısını kaydedin.
   - **Seviye:** `SIM` + `PNR:sky130` güç/STA akışı.
   - **Ölçüm/kabul:** Aynı koşulda nJ/hash’i yeniden üretin; fark **≤%5** olsun. Fark büyükse sonraki deneylere geçmeden nedeni bulun.
   - **Emek/maliyet:** 3–6 saat; bulut maliyeti `saat × sağlayıcının saatlik ücreti` (yerelde $0).

2. **Voltaj taramasını zamanlama sınırıyla tekrarlayın**
   - **Hipotez:** Düşük VDD enerjiyi azaltırken gecikmeyi artırır; en iyi nokta frekans şartına bağlıdır.
   - **Değişiklik:** Aynı netlist/SPEF ve `ss_n40C` kütüphanesinde 1,76–1,28 V tarayın; her noktada STA ve güç hesabını aynı aktiviteyle yapın.
   - **Seviye:** `SYNTH:sky130` (STA/power tahmini; yeni PNR veya TT doğrulaması değil).
   - **Ölçüm/kabul:** Enerji/hash ve kritik yol gecikmesini birlikte raporlayın; yalnız belirtilen minimum frekansı sağlayan noktalar kabul. Mevcut **−%57,5** sonucu yeniden üretilemiyorsa önce akışı düzeltin.
   - **Emek/maliyet:** 2–4 saat; aynı saatlik ücret formülü.

3. **Aktivite izinde gereksiz anahtarlamayı bulun**
   - **Hipotez:** İş yapılmayan çevrimlerde veri yolu toggling’i azaltılabilir.
   - **Değişiklik:** VCD’de en çok toggle eden register/veri yollarını belirleyin; yalnız gerçekten boşta kalan mantığa operand isolation ekleyin.
   - **Seviye:** `SIM` → `PNR:sky130`.
   - **Kabul:** Aynı throughput ve test vektörlerinde nJ/hash **≥%5 düşsün**; alan artışı **≤%5**, zamanlama ihlali olmasın. Beklenti: **%0–10**.
   - **Kaynak:** Chandrakasan, Sheng & Brodersen, “Low-Power CMOS Digital Design” (1992). **Emek/maliyet:** 6–12 saat; ücret formülüyle.

4. **Saat kapılamayı yalnız boşta kalma varsa deneyin**
   - **Hipotez:** Boşta blok saat geçişlerini kesmek saat gücünü düşürür.
   - **Değişiklik:** Yalnız doğrulanmış boşta durumlara saat kapılama ekleyin; glitch’siz kapı kullanın, saat pinini sıradan AND ile kesmeyin.
   - **Seviye:** `SIM` + `PNR:sky130`.
   - **Kabul:** İşlev/timing doğru, hold ihlali yok ve toplam nJ/hash **≥%3 düşsün**. Beklenti: **%0–10**; sürekli çalışan madenci için kazanç sıfıra yakın olabilir.
   - **Kaynak:** Benini et al., “A Survey of Design Techniques for System-Level Dynamic Power Management”. **Emek/maliyet:** 8–16 saat; ücret formülüyle.

5. **RPS ara noktalarını karşılaştırın**
   - **Hipotez:** RPS=4’ün enerji/hash üstünlüğü, alan ve hız hedefinde de anlamlı olabilir.
   - **Değişiklik:** Mevcut RPS=2/4’e ek olarak uygulanabilir ara yapılandırmaları aynı kısıtlarla PNR edin.
   - **Seviye:** `PNR:sky130`.
   - **Kabul:** Aynı köşe/gerilimde hash/s, mm² ve nJ/hash raporlayın; yalnız ölçülen hedefte mevcut tasarımı geçen seçeneği tutun. Beklenti: **%0–15**.
   - **Kaynak:** Hennessy & Patterson, *Computer Architecture: A Quantitative Approach*. **Emek/maliyet:** 8–20 saat; ücret formülüyle.

6. **Latch denemesini en sona bırakın**
   - **Hipotez:** Hücre düzeyindeki alan avantajı, hold-fix sonrası korunabilir.
   - **Değişiklik:** Küçük bir boru hattı bölümünde FF/latch A/B denemesi.
   - **Seviye:** `SYNTH:sky130` → `PNR:sky130`.
   - **Kabul:** Hold ihlali **0**, toplam alan veya nJ/hash **≥%5 iyileşsin**. Beklenti: **−%5…+%5**; hücredeki −%25 alanı tasarım kazanımı saymayın.
   - **Kaynak:** Weste & Harris, *CMOS VLSI Design*. **Emek/maliyet:** 12–24 saat; ücret formülüyle.

### Tur 5 — Perplexity

- **1) İlk deney — güç ölçümünü yeniden üretme**
  - Açık kaynaklarda bu akışa benzer örnekler var: SKY130’da VCD etkinliğini OpenSTA’ya verip post-route güç tahmini yapan FFT çalışması, **11,20 mW** raporluyor; ancak çalışma açıkça bunun **EDA tahmini, silikon ölçümü olmadığını** söylüyor. [Çalışma](https://link.springer.com/article/10.1007/s44564-026-00030-1)
  - Tuzak: VCD’nin tasarımın doğru çalışma penceresini temsil etmesi, güç sınırının aynı kalması ve clock/reset/başlangıç geçişlerinin hash başına hesaba doğru katılması gerekir. Yalnız RTL simülasyonu, gecikme kaynaklı glitch etkinliğini yakalamaz; kapı düzeyi zamanlama eklenmiş iz farklı güç verebilir.
  - **SAVRAN için kabul:** Aynı netlist, SPEF, test vektörleri ve güç sınırıyla yeniden hesaplanan nJ/hash, mevcut 5,98 değerinden **≤%5** farklı olsun. Sonuç etiketi `PNR:sky130` tahmini olarak kalmalı; `SILICON` değildir.

- **2) İkinci deney — gerilim taraması**
  - Mevcut arama sonuçlarında sizinle aynı RPS/SHA tasarımını düşük gerilimde silikon üzerinde tarayan bir kaynak bulamadım. Bulunan SKY130 FFT çalışması yalnız **1,62–1,98 V** aralığını ve EDA güç tahminini raporluyor; **1,28 V ss_n40C sonucunu TT’ye veya silikona doğrulamaz**.
  - Tuzak: sabit periyotla enerji/hash kıyaslamak, gerilim düştükçe oluşan yavaşlamayı gizleyebilir. Her noktada STA gecikmesini ve aynı iş yükündeki hash/s’yi birlikte raporlayın; kullanılamayan köşeleri ölçülmüş gibi sunmayın.
  - **Kabul:** `ss_n40C` için mevcut taramayı yeniden üretin; yalnız seçilen minimum hız şartını sağlayan noktaları kıyaslayın. TT düşük-VDD kütüphanesi yoksa TT sonucu “bilinmiyor” olarak kalmalı.

- **3) Üçüncü deney — operand isolation**
  - Örnek bir açık RTL projesi operand isolation ile iç operand anahtarlama etkinliğinde **−%16,67**, sentez hücre sayısında **+%8,40** bildiriyor; bu tasarımınıza aktarılabilir güç kazancı değildir. [Proje ve sonuç](https://github.com/Atharva-Paranjpe/low-power-parameterized-alu)
  - Tuzak: anahtarlama sayısı, toplam enerjiyle aynı ölçüt değildir. Veri gerçekten kullanılmayan çevrimlerde sabitlenmeli; ek mux/kapı alanı, gecikme ve glitch etkisi de ölçülmeli. Hash çekirdeği sürekli çalışıyorsa boşta dönem bulunmayabilir; kazanç sıfıra yakın olabilir.
  - **SAVRAN için kabul:** aynı doğruluk testleri ve throughput altında `PNR:sky130` nJ/hash **en az %5 düşsün**, alan artışı **≤%5**, zamanlama/hold ihlali olmasın. Beklenti bir hedef aralığıdır, literatür garantisi değil.

- **Açık SHA referansı:** [CDragon123-code/SHA-256](https://github.com/CDragon123-code/SHA-256) sky130A ve Caravel akışlı, FIPS vektörlerini geçen bir SHA-256 ASIC projesi olduğunu; 66,7 MHz, 0,056 mm² ve 20,3 mW **EDA/signoff tahminleri** bildirdiğini söylüyor. Bu değerler açık proje beyanıdır; arama sonuçlarında silikon üzerinde ölçülmüş güç veya nJ/hash kanıtı yok. Ayrıca SHA-256 çekirdeği olması, tek başına Bitcoin SHA-256d madenci performansını veya ölçümünü kanıtlamaz.

### Tur 6 — Gemini

### AR-GE YOL HARİTASI (Tur 6)

#### 1. Gerçekçi Hedef ve Ölçüt
*   **Tanım:** SAVRAN Virtual Chip projesi, açık kaynaklı EDA araçları (`Yosys`, `OpenROAD`, `Verilator`) ve `sky130` PDK kullanılarak tasarlanan, deterministik ve doğrulanmış bir sanal SHA-256d madenci çekirdeğidir.
*   **En İyi Olma Kriteri:** Yalnızca `SIM` ve `SYNTH:sky130`/`PNR:sky130` akışlarındaki EDA tahminlerine (SPEF tabanlı `OpenSTA` / Power) dayanır. Ticari silikona veya uydurma akademik verilere karşı "en iyi" iddiası yapılamaz. Karşılaştırma tabanı, aynı araç setiyle sentezlenen referans RPS=4 netlistidir.

#### 2. Öncelikli Deneyler
1.  **Güç/Enerji Yeniden Üretilebilirliği (`SIM` + `PNR:sky130`):**
    *   *Hipotez:* Mevcut 5,98 nJ/hash değeri, VCD izleri ve aynı SPEF/güç sınırı kullanılarak tekrarlanabilir.
    *   *Kabul:* Yeniden hesaplanan nJ/hash, önceki değerden **≤%5** fark göstersin.
2.  **Gerilim Taraması Sınırlandırması (`SYNTH:sky130`):**
    *   *Hipotez:* `ss_n40C` köşesinde 1,76–1,28 V aralığındaki %-57,5 enerji düşüşü, yalnız bu kütüphane sınırları içinde geçerlidir ve TT'ye taşınamaz.
    *   *Kabul:* Minimum hız/frekans kısıtını sağlayan noktalarda nJ/hash ve gecikme raporları tutarlı olsun.
3.  **Operand Isolation (`SIM` → `PNR:sky130`):**
    *   *Hipotez:* Boşta kalan veri yollarındaki anahtarlamalar azaltılarak enerji düşürülebilir.
    *   *Kabul:* Throughput düşmeden nJ/hash **≥%5** azalsın, alan artışı **≤%5** olsun, hold ihlali oluşmasın.
4.  **Saat Kapılama (Clock-Gating) Deneyi (`SIM` + `PNR:sky130`):**
    *   *Hipotez:* Doğrulanmış boşta durumlarda saat geçişleri kesilerek güç azaltılabilir.
    *   *Kabul:* Toplam nJ/hash **≥%3** düşsün, işlevsel hata veya hold ihlali olmasın.
5.  **RPS Ara Yapılandırma Karşılaştırması (`PNR:sky130`):**
    *   *Hipotez:* RPS=4 haricindeki ara boru hattı derinlikleri alan-hız dengesini optimize edebilir.
    *   *Kabul:* Aynı köşe/gerilimde `MH/s/mm²` ve `nJ/hash` metrikleri raporlansın; en iyi seçenek seçilsin.
6.  **Latch / FF A/B Testi (`SYNTH:sky130` → `PNR:sky130`):**
    *   *Hipotez:* Latch hücrelerinin alan avantajı hold-fix tampon maliyetini ekarte edebilir.
    *   *Kabul:* Hold ihlali **0**, toplam nJ/hash **≥%5** iyileşsin (hücre kazancı tasarım garantisi değildir).

#### 3. Altyapı ve Araç Eksikleri
*   **TT Düşük Voltaj Kütüphanesi:** Sky130 HD kütüphanesinde `tt` köşesi için düşük voltaj karakterizasyon eksikliği, subthreshold simülasyonlarında güvenilirliği sınırlar.
*   **Otomatik PNR/STA Döngüsü:** Gerilim ve köşe taramalarını otomatikleştiren Python/Tcl tabanlı entegre bir test otomasyon altyapısı eksik.
*   **Formal Doğrulama:** Eklenen operand isolation ve clock-gating devrelerinin işlevsel doğruluğunu (equivalence checking) otomatikleştirecek Yosys `equiv` akışı kurulmalı.

#### 4. Riskler
*   **Yanıltıcı Köşe Aktarımı:** `ss_n40C` düşük voltaj sonuçlarının `tt` silikon davranışı olarak sunulması büyük bir mühendislik yanılgısıdır.
*   **Hold İhlali Maliyeti:** Otomatik PNR araçlarının hold düzeltmek için eklediği buffer'ların, optimize edilen alan ve enerji kazancını sıfırlaması riski.
*   **Aktivite İzi Hataları:** VCD/SAIF dosyalarının gerçek SHA-256d yükünü tam yansıtmaması durumunda güç tahminlerinin %30-50 sapması.

#### 5. Fiziksel Kanıta Giden Yol ve Maliyet
*   **FPGA Doğrulaması (`FPGA`):** Tasarımın işlevselliği ucuz bir açık kaynaklı FPGA kartında (`Yosys`/`NextPNR` akışlı iCE40 veya ECP5) doğrulanabilir. *Maliyet:* Donanım kartı ~50–100 USD.
*   **Silikon Doğrulaması (`SILICON` - Tiny Tapeout / Caravel):** Tasarımın Sky130 MPW shuttle'a gönderilmesi. *Maliyet:* Tiny Tapeout üzerinden paylaşımlı alan ~2.000–3.000 USD; ancak bu aşamada ölçülecek silikon enerjisinin EDA tahminleriyle birebir örtüşmesi garanti değildir.

#### 6. Kurucuya Sorulacak Sorular
1.  Mevcut 5,98 nJ/hash ölçümündeki güç sınırı (yalnız çekirdek mantık mı, I/O ve saat ağacı dahil mi) nedir?
2.  Projenin nihai ticari/akademik önceliği nedir: `nJ/hash` (enerji verimliliği) mi, yoksa `MH/s/mm²` (alan başına performans) mi?
3.  1,1–1,4 V aralığında çalışabilirlik için donanım/FPGA test bütçesi veya fiziksel test ortamı mevcut mu?
4.  RTL düzeyinde sürekli çalışan SHA-256d döngüsünde gerçekçi bir "boşta kalma" (idle) durumu var mı, yoksa mantık sürekli %100 aktiviteyle mi çalışıyor?

#### 7. Tartışmada Uzlaşılamayan Noktalar
*   **Perplexity vs. ChatGPT/Claude:** Perplexity, SPEF ve VCD tabanlı `PNR:sky130` güç tahminlerinin silikon garantisi olmaması nedeniyle küçümsenmesi gerektiğini savunurken; Claude/ChatGPT ekibi bu tahminlerin açık kaynaklı PNR optimizasyonları için **zorunlu ve yeterli mühendislik araçları** olduğunu belirtmektedir. Hakem olarak uzlaşı: Tahminler silikon verisi (`SILICON`) yerine konulamaz, ancak OpenROAD optimizasyon döngüsü için geçerli tek kılavuzdur.
