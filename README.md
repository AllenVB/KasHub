# KasHub

Haftalık antrenman programını oluştur, çalışan kasları döndürülebilir 3D anatomi modelinde gör.

## Özellikler

- Gün gün hareket, set ve tekrar ekleme (veri cihazda saklanır)
- Kasların haftalık set sayısına göre renklenmesi
- Aşırı hacim, tek antrenmanda fazla set ve arka arkaya yoğun gün uyarıları
- Kasa dokununca set sayısı ve katkı veren hareketler

## Çalıştırma

Node 22.13 veya üstü gerekir.

```bash
npm install
npx expo start
```

Telefonda Expo Go ile QR kodu okut. Tarayıcı için `npm run web`.

```bash
npm test
npm run typecheck
```

## Hesaplama

Ana kas için set 1, yardımcı kas için 0,5 sayılır (Pelland ve ark., 2025).

| Haftalık set | Durum |
|---|---|
| 0 | Çalışmıyor |
| 0,5–3,5 | Düşük |
| 4–10,5 | Verimli |
| 11–18,5 | İyi |
| 19–29,5 | Verim düşük |
| 30+ | Aşırı |

Uyarı eşikleri uygulamanın tasarım kararıdır; makaleler kesin bir toparlanma sınırı vermez.
Hareket–kas eşlemesi tahmindir. Tıbbi tavsiye değildir.

## 3D model lisansı

`assets/anatomy/` altındaki model dosyaları **CC BY-SA 4.0** lisanslıdır (Z-Anatomy / BodyParts3D;
[Fit Mit With anatomy atlas](https://github.com/slfresh/fitmitwith-anatomy-atlas) uyarlaması).
Atıf ve değişiklik bilgisi: [assets/anatomy/ATTRIBUTION.txt](assets/anatomy/ATTRIBUTION.txt).
Uygulama bu dosyaları değiştirmez; renkleri ve karın kasının konumunu yalnızca ekranda değiştirir.
