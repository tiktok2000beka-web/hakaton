
/* ============ DATA MODEL ============ */
const SERVICES = [
  { id: "s1", name: "Soch olish", price: 30000, duration: 30 },
  { id: "s2", name: "Soqol olish", price: 20000, duration: 20 },
  { id: "s3", name: "Soch + Soqol", price: 45000, duration: 45 },
  { id: "s4", name: "Bolalar uchun soch olish", price: 20000, duration: 20 },
  { id: "s5", name: "Ustara bilan qirtishlash", price: 25000, duration: 25 },
  { id: "s6", name: "Soch bo'yash", price: 60000, duration: 50 },
  { id: "s7", name: "Yuz uchun SPA parvarish", price: 40000, duration: 35 },
  { id: "s8", name: "VIP xizmat (soch + soqol + SPA)", price: 90000, duration: 70 },
];
const DEFAULT_STAFF = [
  { id: "u1", name: "Aziz" },
  { id: "u2", name: "Bobur" },
  { id: "u3", name: "Sardor" },
  { id: "u4", name: "Jaloliddin" },
  { id: "u5", name: "Farrux" },
];
const SHOP_OPEN = 9 * 60;
const SHOP_CLOSE = 20 * 60;
const STEP = 30;

function todayStr(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}
function uid() {
  return Math.random().toString(36).slice(2, 9);
}
function money(n) {
  return n.toLocaleString("uz-UZ") + " so'm";
}
function moneyShort(n) {
  if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, "") + "mln";
  if (n >= 1000) return Math.round(n / 1000) + "ming";
  return String(n);
}
function serviceById(id) {
  return SERVICES.find((s) => s.id === id);
}
function nowMinutes() {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
}
function timeToMin(t) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}
function shortDate(dateStr) {
  const [, m, d] = dateStr.split("-");
  return `${d}.${m}`;
}
function genSlots() {
  const arr = [];
  for (let m = SHOP_OPEN; m < SHOP_CLOSE; m += STEP) {
    const h = String(Math.floor(m / 60)).padStart(2, "0");
    const mi = String(m % 60).padStart(2, "0");
    arr.push(`${h}:${mi}`);
  }
  return arr;
}
const SLOTS = genSlots();

function seedOrders() {
  const t = todayStr();
  const y = todayStr(-1);
  const w = todayStr(-3);
  const out = [
    { id: uid(), ticketNo: 1, customerName: "Jasur Karimov", phone: "901234567", serviceId: "s3", staffId: "u2", date: t, time: "09:30", status: "tugadi", paid: true, method: "naqd" },
    { id: uid(), ticketNo: 2, customerName: "Otabek Yusupov", phone: "901112233", serviceId: "s1", staffId: "u1", date: t, time: "10:00", status: "tugadi", paid: true, method: "karta" },
    { id: uid(), ticketNo: 3, customerName: "Nodir Aliyev", phone: "933334455", serviceId: "s2", staffId: "u3", date: t, time: "10:30", status: "kelmadi", paid: false, method: null },
    { id: uid(), ticketNo: 4, customerName: "Sherzod Nabiyev", phone: "977778899", serviceId: "s5", staffId: "u2", date: t, time: "11:00", status: "navbatda", paid: false, method: null },
    { id: uid(), ticketNo: 5, customerName: "Diyor Rashidov", phone: "955556677", serviceId: "s4", staffId: "u1", date: y, time: "15:00", status: "tugadi", paid: true, method: "naqd" },
    { id: uid(), ticketNo: 6, customerName: "Elyor Tosh", phone: "944445566", serviceId: "s3", staffId: "u3", date: w, time: "13:00", status: "tugadi", paid: true, method: "karta" },
    { id: uid(), ticketNo: 7, customerName: "Jamshid Ochilov", phone: "998887766", serviceId: "s6", staffId: "u4", date: t, time: "11:30", status: "navbatda", paid: false, method: null },
    { id: uid(), ticketNo: 8, customerName: "Ravshan Xolmatov", phone: "912223344", serviceId: "s8", staffId: "u5", date: t, time: "12:00", status: "navbatda", paid: false, method: null },
  ];
  // extra seed spread across the last 30 days so weekly/monthly/history pages have real shape
  const CUSTOMER_POOL = [
    "Bekzod Aliyev", "Farrux Ergashev", "Shoxrux Yoldoshev", "Timur Nazarov",
    "Ilhom Qodirov", "Davron Mirzayev", "Anvar Saidov", "Bahodir Tursunov",
    "Rustam Xoliqov", "Umid Jo'rayev", "Sirojiddin Ahmedov", "Alisher Nematov",
  ];
  let tk = 100;
  for (let i = 4; i < 45; i += 2) {
    const d = todayStr(-i);
    const sv = SERVICES[i % SERVICES.length];
    const st = DEFAULT_STAFF[i % DEFAULT_STAFF.length];
    const hour = 9 + (i % 9);
    out.push({
      id: uid(),
      ticketNo: tk++,
      customerName: CUSTOMER_POOL[i % CUSTOMER_POOL.length],
      phone: `93${(1000000 + i * 137).toString().slice(0, 7)}`,
      serviceId: sv.id,
      staffId: st.id,
      date: d,
      time: `${String(hour).padStart(2, "0")}:00`,
      status: i % 11 === 0 ? "kelmadi" : i % 13 === 0 ? "bekor" : "tugadi",
      paid: i % 11 !== 0 && i % 13 !== 0,
      method: i % 2 === 0 ? "naqd" : "karta",
    });
  }
  return out;
}
function seedInventory() {
  return [
    { id: uid(), name: "Shampun (500ml flakon)", qty: 8, low: 3 },
    { id: uid(), name: "Soqol kremi", qty: 5, low: 2 },
    { id: uid(), name: "Ustara pichoqlari (dona)", qty: 20, low: 6 },
    { id: uid(), name: "Sochiq", qty: 15, low: 5 },
    { id: uid(), name: "Losyon", qty: 6, low: 2 },
    { id: uid(), name: "Bir martalik salfetka (o'ram)", qty: 4, low: 2 },
    { id: uid(), name: "Soch bo'yog'i (turli ranglar)", qty: 10, low: 3 },
    { id: uid(), name: "SPA niqob (yuz uchun)", qty: 7, low: 2 },
    { id: uid(), name: "Dezinfeksiyalovchi sprey", qty: 9, low: 3 },
    { id: uid(), name: "Bir martalik qalpoqcha", qty: 12, low: 4 },
  ];
}

const STATUS_LABEL = { navbatda: "Navbatda", jarayonda: "Jarayonda", tugadi: "Tugadi", kelmadi: "Kelmadi", bekor: "Bekor qilindi" };
const STATUS_CLASS = {
  navbatda: "bg-blue-900/40 text-blue-300 border-blue-600",
  jarayonda: "bg-amber-900/40 text-amber-300 border-amber-500",
  tugadi: "bg-emerald-900/40 text-emerald-300 border-emerald-600",
  kelmadi: "bg-red-900/40 text-red-300 border-red-600",
  bekor: "bg-stone-700/40 text-stone-300 border-stone-500",
};

export {
  SERVICES, DEFAULT_STAFF, SHOP_OPEN, SHOP_CLOSE, STEP, SLOTS,
  STATUS_LABEL, STATUS_CLASS,
  todayStr, uid, money, moneyShort, serviceById, nowMinutes, timeToMin, shortDate,
  seedOrders, seedInventory
};
