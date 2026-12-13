# Andijon atlasi

Andijon viloyatining 14 tumani bo'yicha fotoarxiv ilovasi. Internetsiz ishlaydi: rasm va matnlar telefonning o'zida saqlanadi.

React, TypeScript, Vite, Tailwind va Capacitor (Android).

## Kompyuterda ochish

Node.js 22 yoki undan yangisi kerak.

```
npm install
npm run dev
```

Brauzerda http://localhost:5173 ochiladi. Ilova telefon ramkasi ichida ko'rinadi.

## Buyruqlar

| Buyruq | Vazifasi |
| --- | --- |
| `npm run dev` | Ishlab chiqish serveri |
| `npm test` | Testlar |
| `npm run build` | Tiplarni tekshirish va `dist` papkasiga yig'ish |
| `npm run android:sync` | Yig'ilgan ilovani `android` loyihasiga ko'chirish |

## APK

`.github/workflows/apk.yml` har `main` ga push qilinganda APK yig'adi. Asosiy APK uchun repozitoriyda uchta secret bo'lishi kerak:
`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`.

Secretlar bo'lmasa, faqat sinov uchun APK yig'iladi. U asosiy ilovadan alohida o'rnatiladi va uni yangilab bo'lmaydi.

Kalitni yo'qotmang: boshqa kalit bilan yig'ilgan APK eskisining ustiga o'rnatilmaydi.

## Ma'lumotlar

- Tumanlar ro'yxati: `src/data/districts.ts`
- Namuna rasmlar: `public/seed`, ularning nomi, tavsifi va muallifi: `src/data/seed.json`
- Har tumanda ko'pi bilan 10 ta rasm
- "Boshqaruv" sahifasidagi arxiv fayli (.zip) barcha rasm va matnni boshqa telefonga ko'chiradi

Namuna rasmlar Wikimedia Commons'dan ochiq litsenziya bilan olingan. Muallif va litsenziya har rasmning "Tavsif" oynasida ko'rsatiladi. Ilovani tarqatganda bu ma'lumotni olib tashlamang.
