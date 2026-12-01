MOD: arge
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
