# Ustanavbat — pagesga ajratilgan

Original `Ustanavbat (1).jsx` funksional tuzilmasi saqlangan holda sahifalar alohida fayllarga ajratildi.

## Tuzilishi

- `src/App.jsx` — umumiy state, storage, booking/payment logic va asosiy layout
- `src/data.js` — xizmatlar, xodimlar, seed ma'lumotlar va helperlar
- `src/context.jsx` — AppContext
- `src/components/UI.jsx` — Badge, Button, Ticket, SubNav, TrendChart kabi umumiy komponentlar
- `src/pages/ega.jsx` — Ega: Bugun, Ombor, Kadrlar, Analitika, Tarix
- `src/pages/agent.jsx` — Agent: Mening navbatim, Statistikam
- `src/pages/mijoz.jsx` — Mijoz: Yangi navbat, Mening navbatim, Narxlar

## Ishga tushirish

```bash
npm install
npm run dev
```

Tailwind CSS va Recharts dependency sifatida qo'shilgan.
