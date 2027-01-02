# Harita Notları
Yeni harita eklerken önce buraya bak: engeller tekrar etmesin.

| Bölüm | Harita | Dosya | Engeller |
|---|---|---|---|
| 1–3 | Orman | harita.js | boşluk, diken, dönen kol, ince yol, platform (ek engeller engeller.js: tabela, mıknatıs, hindistan cevizi, kütük, kaya, kalkan, hız, zıplatıcı) |
| 4–6 | Volkan | volkan.js | balta, gülle, boşluk, ok, çöken zemin, ejder ateşi |
| 7–9 | Buz Mağarası | buz.js | sarkıt, buz duvarı, rampa, yeti, kızak, kaygan zemin |
| 10 | Çöl | haritalar.js | kum fırtınası, akrep |
| 11 | Çöl | | kum girdabı, gezen akrep |
| 12 | Çöl (karanlık) | | kum solucanı, girdap, akrep |
| 13 | Batık Şehir | | gezen denizanası (yavaş, yüksek zıplama: 13–15) |
| 14 | Batık Şehir | | istiridye, kirpi balığı |
| 15 | Batık Şehir (karanlık) | | mürekkep, ahtapot, istiridye |
| 16 | Gökyüzü | | rüzgâr, düşen yük |
| 17 | Gökyüzü | | elektrik hattı, rüzgâr |
| 18 | Gökyüzü (karanlık) | | dalan kartal, elektrik, sis |
| 19 | Oyuncak Odası | | devrilen domino, kutudan palyaço |
| 20 | Oyuncak Odası | | tren, gezen robot |
| 21 | Oyuncak Odası (karanlık) | | oyuncak ayı, topaç, sis |
| 22 | Lunapark | | çarpışan araba |
| 23 | Lunapark | | sahte aynalar, sis |
| 24+ | Lunapark (karanlık) | | hız treni vagonu, tek ray, ray parçası |

## Kurallar
- Her harita 3 bölüm.
- Engeller her zaman değişecek: yeni haritada önceki haritalardakine benzer engel olmayacak, sürekli farklı olacak.
- Ölünce bir önceki haritanın ilk bölümünden başlanır.
- "Yap" denmeden hiçbir şey yapılmaz; onay beklenir.
- Oyun konusu: Mango haritalarda koşup engelleri aşıyor (sonsuz koşu). Buna uygun davranılır.
- Fikir istenince daha önce yapılanlar dışında en fazla 5 fikir yazılır; seçimi kullanıcı yapar.
- Cevaplar kısa ve anlaşılır olur.

## Yeni harita ekleme
- Asset: Gemini'de tek parça 4x4 görsel (1–6 doku, 7 arka plan, 8–16 magenta fonlu nesne).
- Resimler `harita_resim.js`, harita ayarları `haritalar.js` içindeki `W` listesinde.
