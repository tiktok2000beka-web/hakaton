import React, { useState, useEffect, useRef } from "react";
import { AppProvider } from "./context";
import { SERVICES, DEFAULT_STAFF, SLOTS, todayStr, uid, money, serviceById, nowMinutes, timeToMin } from "./data";
import { EgaFolder } from "./pages/ega";
import { AgentFolder } from "./pages/agent";
import { MijozFolder } from "./pages/mijoz";

export default function App() {
/* top-level "papka" (folder) + per-folder sub-page state */
const [folder, setFolder] = useState("ega");
const [egaPage, setEgaPage] = useState("bugun");
const [agentPage, setAgentPage] = useState("navbat");
const [mijozPage, setMijozPage] = useState("buyurtma");

const [reportRange, setReportRange] = useState("bugun");
const [agentStatRange, setAgentStatRange] = useState("bugun");
const [historyRange, setHistoryRange] = useState("hafta");
const [historyQuery, setHistoryQuery] = useState("");

const [selectedStaff, setSelectedStaff] = useState(DEFAULT_STAFF[0].id);
const [newStaffName, setNewStaffName] = useState("");

const [bookService, setBookService] = useState(SERVICES[0].id);
const [bookStaff, setBookStaff] = useState("any");
const [bookSlot, setBookSlot] = useState(null);
const [bookDay, setBookDay] = useState("bugun");
const [custName, setCustName] = useState("");
const [custPhone, setCustPhone] = useState("");
const [bookError, setBookError] = useState("");
const [lookupPhone, setLookupPhone] = useState("");

const [orders, setOrders] = useState(seedOrders());
const [inventory, setInventory] = useState(seedInventory());
const [staffList, setStaffList] = useState(DEFAULT_STAFF);
const [payingId, setPayingId] = useState(null);

const [offline, setOffline] = useState(false);
const [simulateOffline, setSimulateOffline] = useState(false);
const [syncing, setSyncing] = useState(false);
const [lastSynced, setLastSynced] = useState(null);
const [toast, setToast] = useState("");
const toastTimer = useRef(null);
const retryTimer = useRef(null);
const loaded = useRef(false);

function showToast(msg) {
  setToast(msg);
  clearTimeout(toastTimer.current);
  toastTimer.current = setTimeout(() => setToast(""), 2200);
}

/* ---- "backend": window.storage is the only persistence available inside
   an artifact sandbox (no outbound network, so a real Node/Express server
   can't run here). It behaves like a real backend though: shared=true
   means every device/browser that opens this app reads and writes the
   same record, data survives refreshes, and writes retry quietly if the
   connection drops. ---- */
useEffect(() => {
  (async () => {
    try {
      const res = await window.storage.get("shop-data", true);
      if (res && res.value) {
        const parsed = JSON.parse(res.value);
        if (parsed.orders) setOrders(parsed.orders);
        if (parsed.inventory) setInventory(parsed.inventory);
        if (parsed.staffList && parsed.staffList.length) setStaffList(parsed.staffList);
      }
      setOffline(false);
    } catch (e) {
      setOffline(true);
    } finally {
      loaded.current = true;
    }
  })();
}, []);

useEffect(() => {
  if (!loaded.current) return;
  save();
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [orders, inventory, staffList]);

useEffect(() => {
  const todayHasFreeSlot = SLOTS.some((s) => timeToMin(s) >= nowMinutes());
  if (!todayHasFreeSlot) setBookDay("ertaga");
}, []);

async function save() {
  try {
    setSyncing(true);
    if (simulateOffline) throw new Error("offline-sim");
    await window.storage.set("shop-data", JSON.stringify({ orders, inventory, staffList }), true);
    setOffline(false);
    setLastSynced(new Date());
  } catch (e) {
    setOffline(true);
    scheduleRetry();
  } finally {
    setSyncing(false);
  }
}
function scheduleRetry() {
  if (retryTimer.current) return;
  retryTimer.current = setInterval(async () => {
    if (simulateOffline) return;
    try {
      await window.storage.set("shop-data", JSON.stringify({ orders, inventory, staffList }), true);
      setOffline(false);
      setLastSynced(new Date());
      clearInterval(retryTimer.current);
      retryTimer.current = null;
      showToast("Aloqa tiklandi — o'zgarishlar saqlandi");
    } catch (e) {
      /* still offline, keep trying */
    }
  }, 4000);
}

/* ---- derived helpers ---- */
const t = todayStr();
function staffById(id) {
  return staffList.find((s) => s.id === id);
}
function ordersForDate(date) {
  return orders.filter((o) => o.date === date);
}
function isSlotTaken(date, staffId, time) {
  return orders.some((o) => o.date === date && o.staffId === staffId && o.time === time && ["navbatda", "jarayonda", "tugadi"].includes(o.status));
}
function reportRangeDates(range) {
  if (range === "bugun") return [todayStr()];
  if (range === "kecha") return [todayStr(-1)];
  if (range === "hafta") {
    const arr = [];
    for (let i = 0; i < 7; i++) arr.push(todayStr(-i));
    return arr;
  }
  if (range === "oy") {
    const arr = [];
    for (let i = 0; i < 30; i++) arr.push(todayStr(-i));
    return arr;
  }
  if (range === "hammasi") {
    const arr = [];
    for (let i = 0; i < 60; i++) arr.push(todayStr(-i));
    return arr;
  }
  return [todayStr()];
}
function computeReport(dates, staffFilter) {
  let os = orders.filter((o) => dates.includes(o.date));
  if (staffFilter) os = os.filter((o) => o.staffId === staffFilter);
  const done = os.filter((o) => o.status === "tugadi");
  const revenue = done.reduce((sum, o) => sum + (serviceById(o.serviceId)?.price || 0), 0);
  const noShow = os.filter((o) => o.status === "kelmadi").length;
  const cancelled = os.filter((o) => o.status === "bekor").length;
  const byStaff = staffList.map((s) => {
    const so = done.filter((o) => o.staffId === s.id);
    return { id: s.id, name: s.name, count: so.length, revenue: so.reduce((sum, o) => sum + (serviceById(o.serviceId)?.price || 0), 0) };
  });
  const byService = SERVICES.map((sv) => ({ name: sv.name, count: done.filter((o) => o.serviceId === sv.id).length }));

  const hourCounts = {};
  os.filter((o) => o.status !== "bekor").forEach((o) => {
    const h = o.time.slice(0, 2) + ":00";
    hourCounts[h] = (hourCounts[h] || 0) + 1;
  });
  const busiestHour = Object.entries(hourCounts).sort((a, b) => b[1] - a[1])[0] || null;

  const customerCounts = {};
  os.filter((o) => o.status !== "bekor").forEach((o) => {
    const key = o.phone;
    if (!customerCounts[key]) customerCounts[key] = { name: o.customerName, phone: o.phone, count: 0 };
    customerCounts[key].count += 1;
  });
  const topCustomers = Object.values(customerCounts).sort((a, b) => b.count - a.count).slice(0, 3);

  const sortedDates = dates.slice().sort();
  const trend = sortedDates.map((d) => {
    const dayDone = done.filter((o) => o.date === d);
    return {
      date: d,
      label: shortDate(d),
      revenue: dayDone.reduce((sum, o) => sum + (serviceById(o.serviceId)?.price || 0), 0),
      count: dayDone.length,
    };
  });

  const avgTicket = done.length ? Math.round(revenue / done.length) : 0;

  return { revenue, doneCount: done.length, noShow, cancelled, byStaff, byService, busiestHour, topCustomers, trend, avgTicket };
}

/* ---- mutations: orders / inventory ---- */
function nextTicketNo(forDate) {
  const dayOrders = orders.filter((o) => o.date === forDate);
  return dayOrders.length ? Math.max(...dayOrders.map((o) => o.ticketNo)) + 1 : 1;
}
function updateOrder(id, patch) {
  setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, ...patch } : o)));
}
function adjustInventory(id, delta) {
  setInventory((prev) => prev.map((i) => (i.id === id ? { ...i, qty: Math.max(0, i.qty + delta) } : i)));
}
function startOrder(id) {
  updateOrder(id, { status: "jarayonda" });
}
function markNoShow(id) {
  updateOrder(id, { status: "kelmadi" });
  showToast("Mijoz kelmadi deb belgilandi");
}
function cancelOrder(id) {
  updateOrder(id, { status: "bekor" });
  showToast("Buyurtma bekor qilindi, vaqt bo'shadi");
}
function reopenOrder(id) {
  updateOrder(id, { status: "navbatda" });
  showToast("Qayta navbatga qo'yildi");
}
function confirmPay(id, method) {
  updateOrder(id, { status: "tugadi", paid: true, method });
  setPayingId(null);
  showToast("To'lov qabul qilindi, xizmat yakunlandi");
}
function submitBooking() {
  if (!custName.trim() || !custPhone.trim()) {
    setBookError("Ism va telefon raqamini kiriting");
    showToast("Ism va telefon raqamini kiriting");
    return;
  }
  if (!bookSlot) {
    setBookError("Iltimos, yuqoridan bo'sh vaqtni tanlang");
    showToast("Vaqtni tanlang");
    return;
  }
  const bookDate = bookDay === "ertaga" ? todayStr(1) : t;
  let staffId = bookStaff;
  if (staffId === "any") {
    const free = staffList.find((s) => !isSlotTaken(bookDate, s.id, bookSlot));
    if (!free) {
      setBookError("Bu vaqtga bo'sh usta yo'q, boshqa vaqt tanlang");
      showToast("Bu vaqtga bo'sh usta yo'q, boshqa vaqt tanlang");
      return;
    }
    staffId = free.id;
  } else if (isSlotTaken(bookDate, staffId, bookSlot)) {
    setBookError("Bu vaqt band bo'lib qoldi, boshqasini tanlang");
    showToast("Bu vaqt band bo'lib qoldi, boshqasini tanlang");
    return;
  }
  const order = { id: uid(), ticketNo: nextTicketNo(bookDate), customerName: custName.trim(), phone: custPhone.trim(), serviceId: bookService, staffId, date: bookDate, time: bookSlot, status: "navbatda", paid: false, method: null };
  setOrders((prev) => [...prev, order]);
  setLookupPhone(custPhone.trim());
  setBookSlot(null);
  setCustName("");
  setCustPhone("");
  setBookError("");
  setMijozPage("mening");
  showToast(`Navbatga yozildingiz — chipta №${String(order.ticketNo).padStart(3, "0")}`);
}

/* ---- mutations: staff (kadrlar) ---- */
function addStaff() {
  const name = newStaffName.trim();
  if (!name) {
    showToast("Xodim ismini kiriting");
    return;
  }
  setStaffList((prev) => [...prev, { id: uid(), name }]);
  setNewStaffName("");
  showToast(`${name} kadrlar ro'yxatiga qo'shildi`);
}
function removeStaff(id) {
  const hasToday = orders.some((o) => o.staffId === id && o.date === t && ["navbatda", "jarayonda"].includes(o.status));
  if (hasToday) {
    showToast("Bu xodimda bugun faol navbat bor, avval hal qiling");
    return;
  }
  setStaffList((prev) => prev.filter((s) => s.id !== id));
  if (selectedStaff === id && staffList.length > 1) setSelectedStaff(staffList.find((s) => s.id !== id).id);
  showToast("Xodim ro'yxatdan o'chirildi");
}

/* ---- Obsidian export ----
   Browser artifacts have no filesystem access to the user's local
   Obsidian vault, so this can't "connect" to Obsidian directly.
   What it can do — and what actually matters for Obsidian, since it
   just reads local markdown files — is produce a correctly-formatted
   .md note (with frontmatter) that the person drops into their vault. */
function buildObsidianNote(rangeKey) {
  const rangeLabel = { bugun: "Bugun", kecha: "Kecha", hafta: "Haftalik", oy: "Oylik" }[rangeKey] || rangeKey;
  const dates = reportRangeDates(rangeKey);
  const rep = computeReport(dates);
  const stamp = todayStr();
  const lines = [];
  lines.push("---");
  lines.push(`title: "Ustanavbat hisobot — ${rangeLabel} (${stamp})"`);
  lines.push(`date: ${stamp}`);
  lines.push(`tags: [ustanavbat, hisobot, sartaroshxona, analitika]`);
  lines.push("---");
  lines.push("");
  lines.push(`# Kunlik hisobot — ${rangeLabel}`);
  lines.push("");
  lines.push("## Umumiy");
  lines.push(`- Jami tushum: **${money(rep.revenue)}**`);
  lines.push(`- Bajarilgan xizmatlar: ${rep.doneCount}`);
  lines.push(`- O'rtacha chek: ${money(rep.avgTicket)}`);
  lines.push(`- Kelmagan mijozlar: ${rep.noShow}`);
  lines.push(`- Bekor qilingan: ${rep.cancelled}`);
  if (rep.busiestHour) lines.push(`- Eng band soat: ${rep.busiestHour[0]} (${rep.busiestHour[1]} ta buyurtma)`);
  lines.push("");
  lines.push("## Agentlar bo'yicha");
  rep.byStaff.forEach((s) => lines.push(`- ${s.name}: ${s.count} ta xizmat — ${money(s.revenue)}`));
  lines.push("");
  lines.push("## Xizmatlar bo'yicha");
  rep.byService.forEach((s) => lines.push(`- ${s.name}: ${s.count} ta`));
  if (rep.trend.length > 1) {
    lines.push("");
    lines.push("## Kunlar bo'yicha tushum");
    rep.trend.forEach((d) => lines.push(`- ${d.date}: ${money(d.revenue)} (${d.count} ta xizmat)`));
  }
  if (rep.topCustomers.length) {
    lines.push("");
    lines.push("## Doimiy mijozlar");
    rep.topCustomers.forEach((c) => lines.push(`- ${c.name} — ${c.count} marta`));
  }
  lines.push("");
  lines.push("#ustanavbat/hisobot");
  return lines.join("\n");
}
async function copyObsidianNote(rangeKey) {
  const text = buildObsidianNote(rangeKey);
  try {
    await navigator.clipboard.writeText(text);
    showToast("Nusxa olindi — Obsidian'ga joylashtiring");
  } catch (e) {
    showToast("Nusxa olib bo'lmadi, buning o'rniga .md faylni yuklab oling");
  }
}
function downloadObsidianNote(rangeKey) {
  const text = buildObsidianNote(rangeKey);
  const blob = new Blob([text], { type: "text/markdown" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Ustanavbat-hisobot-${todayStr()}.md`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast(".md fayl yuklandi — Obsidian vault papkangizga ko'chiring");
}

/* ---- shared derived data ---- */
const lowStock = inventory.filter((i) => i.qty <= i.low);
const todays = ordersForDate(t).slice().sort((a, b) => timeToMin(a.time) - timeToMin(b.time));
const repToday = computeReport([t]);

/* ---- "bugun menda nima bor?" — a plain-language answer built from
   today's live data, not a static message ---- */
function buildTodaySummary() {
  const nm = nowMinutes();
  const waiting = todays.filter((o) => o.status === "navbatda");
  const inProgress = todays.filter((o) => o.status === "jarayonda");
  const next = waiting.filter((o) => timeToMin(o.time) >= nm).sort((a, b) => timeToMin(a.time) - timeToMin(b.time))[0];
  const lines = [];

  if (todays.length === 0) {
    lines.push("Bugun hali birorta ham buyurtma yo'q.");
  } else {
    lines.push(`Bugun jami ${todays.length} ta buyurtma bor: ${repToday.doneCount} tasi bajarildi, ${waiting.length} tasi navbatda${inProgress.length ? `, ${inProgress.length} tasi hozir jarayonda` : ""}.`);
    lines.push(`Hozirgacha tushum: ${money(repToday.revenue)}${repToday.avgTicket ? ` (o'rtacha chek ${money(repToday.avgTicket)})` : ""}.`);
    if (next) {
      const sv = serviceById(next.serviceId);
      const st = staffById(next.staffId);
      lines.push(`Keyingi navbat: soat ${next.time} da ${next.customerName} — ${sv?.name} (${st?.name || "—"}).`);
    } else if (waiting.length === 0 && inProgress.length === 0) {
      lines.push("Navbatda hech kim qolmadi — bugungi ish deyarli yakunlandi.");
    }
    if (repToday.noShow + repToday.cancelled > 0) {
      lines.push(`Diqqat: ${repToday.noShow} ta mijoz kelmadi, ${repToday.cancelled} ta bekor qilindi.`);
    }
  }
  if (lowStock.length > 0) {
    lines.push(`Omborda ${lowStock.length} ta mahsulot kam qoldi: ${lowStock.map((i) => i.name).join(", ")}.`);
  }
  return lines;
}


  const ctx = {
    t, reportRangeDates, computeReport, nextTicketNo, updateOrder, adjustInventory, startOrder, markNoShow, cancelOrder, reopenOrder, confirmPay, submitBooking, addStaff, removeStaff, copyObsidianNote, downloadObsidianNote, buildTodaySummary, lowStock, todays, repToday, inventory, staffList, selectedStaff, setSelectedStaff, newStaffName, setNewStaffName, reportRange, setReportRange, historyRange, setHistoryRange, historyQuery, setHistoryQuery, agentStatRange, setAgentStatRange, payingId, setPayingId, orders, bookService, setBookService, bookStaff, setBookStaff, bookSlot, setBookSlot, bookDay, setBookDay, custName, setCustName, custPhone, setCustPhone, bookError, setBookError, lookupPhone, setLookupPhone, setMijozPage, mijozPage, setAgentPage, agentPage, setEgaPage, egaPage, showToast, staffById, ordersForDate, isSlotTaken
  };

return (
  <AppProvider value={ctx}>
    <div className="min-h-screen bg-stone-900 text-stone-100 pb-16">
    <div className="max-w-3xl mx-auto px-4 pt-5 pb-10">
      <header className="flex items-center gap-3 mb-4">
        <div className="w-3.5 h-11 rounded-full flex-none border-2 border-amber-700 bg-gradient-to-b from-red-600 via-stone-100 to-blue-700" aria-hidden="true" />
        <div>
          <h1 className="font-extrabold uppercase tracking-tight text-2xl">Ustanavbat</h1>
          <p className="text-xs text-stone-400">Sartaroshxona uchun kunlik boshqaruv — buyurtma, navbat, to'lov, ombor, kadrlar, analitika</p>
        </div>
      </header>

      {offline && (
        <div className="flex items-center gap-2 bg-red-900/25 border border-red-600 text-red-200 text-sm rounded-lg px-3.5 py-2.5 mb-4" role="alert">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse flex-none" />
          Internet aloqasi yo'q — o'zgarishlar shu qurilmada saqlanmoqda, aloqa tiklanishi bilan yuboriladi.
        </div>
      )}

      <nav className="flex gap-2 mb-5 flex-wrap" aria-label="Papkani tanlash">
        {[
          ["ega", "Ega"],
          ["agent", "Agent"],
          ["mijoz", "Mijoz"],
        ].map(([key, label]) => (
          <button
            key={key}
            onClick={() => setFolder(key)}
            className={`uppercase font-bold text-xs px-4 py-2.5 rounded-lg border-2 ${folder === key ? "bg-amber-500 text-stone-900 border-amber-500" : "border-amber-900 text-stone-400"}`}
          >
            {label}
          </button>
        ))}
      </nav>

      <main>
        {folder === "ega" && <EgaFolder />}
        {folder === "agent" && <AgentFolder />}
        {folder === "mijoz" && <MijozFolder />}
      </main>

      <footer className="mt-10 pt-4 border-t border-stone-800 text-xs text-stone-500 space-y-1">
        <p className="font-bold text-stone-400 uppercase tracking-wide mb-1">Har bir papka nimani boshqaradi</p>
        <p><strong className="text-stone-300">Ega</strong> — Bugun, Ombor, Kadrlar, Analitika va Tarix sahifalari orqali do'konni boshqaradi.</p>
        <p><strong className="text-stone-300">Agent</strong> — faqat o'zining bugungi navbatini va shaxsiy statistikasini ko'radi, xizmatni boshlaydi/yakunlaydi, to'lovni qabul qiladi.</p>
        <p><strong className="text-stone-300">Mijoz</strong> — yangi navbatga yoziladi, o'z chiptasini ko'radi/bekor qiladi, narxlar ro'yxatini ko'radi.</p>
        <p className="pt-1 text-stone-600">
          Ma'lumotlar bazasi: {syncing ? "saqlanmoqda…" : offline ? "oflayn, kutilmoqda" : lastSynced ? `so'nggi sinxronlash — ${lastSynced.toLocaleTimeString("uz-UZ")}` : "tayyor"}
        </p>
      </footer>
    </div>

    {toast && (
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-stone-800 border border-amber-500 text-stone-100 text-sm px-4 py-2.5 rounded-lg z-50" role="status">
        {toast}
      </div>
    )}

    <button
      onClick={() => {
        const next = !simulateOffline;
        setSimulateOffline(next);
        if (next) {
          setOffline(true);
          showToast("Internet uzildi (sinov rejimi)");
        } else {
          showToast("Internet tiklandi (sinov rejimi)");
          save();
        }
      }}
      className="fixed bottom-3 right-3 flex items-center gap-1.5 text-xs text-stone-400 bg-stone-800 border border-amber-900 rounded-full px-3 py-1.5"
    >
      <span className={`w-1.5 h-1.5 rounded-full ${simulateOffline ? "bg-red-500" : "bg-emerald-500"}`} />
      {simulateOffline ? "Offline (sinov)" : "Onlayn"}
    </button>
    </div>
  </AppProvider>
  );
}
