import React from "react";
import { useApp } from "../context";
import { SERVICES, SLOTS, money, serviceById, nowMinutes, timeToMin, todayStr, shortDate } from "../data";
import { Badge, SectionTitle, Btn, SubNav, Ticket, TrendChart } from "../components/UI";

export function EgaBugunPage() {
  const {t, reportRangeDates, computeReport, nextTicketNo, updateOrder, adjustInventory, startOrder, markNoShow, cancelOrder, reopenOrder, confirmPay, submitBooking, addStaff, removeStaff, copyObsidianNote, downloadObsidianNote, buildTodaySummary, lowStock, todays, repToday, inventory, staffList, selectedStaff, setSelectedStaff, newStaffName, setNewStaffName, reportRange, setReportRange, historyRange, setHistoryRange, historyQuery, setHistoryQuery, agentStatRange, setAgentStatRange, payingId, setPayingId, orders, bookService, setBookService, bookStaff, setBookStaff, bookSlot, setBookSlot, bookDay, setBookDay, custName, setCustName, custPhone, setCustPhone, bookError, setBookError, lookupPhone, setLookupPhone, setMijozPage, mijozPage, setAgentPage, agentPage, setEgaPage, egaPage, showToast, staffById, ordersForDate, isSlotTaken} = useApp();
  return (
    <section aria-label="Bugungi holat">
      <div className="bg-gradient-to-br from-amber-950/60 to-stone-800 border border-amber-800 rounded-lg p-4 mb-4">
        <p className="text-amber-500 uppercase font-extrabold text-xs tracking-wide mb-2">Bugun menda nima bor?</p>
        <ul className="text-sm space-y-1.5 text-stone-200">
          {buildTodaySummary().map((line, i) => (
            <li key={i} className="flex gap-2">
              <span className="text-amber-500 flex-none">•</span>
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="bg-stone-800 border border-amber-900 rounded-lg p-4">
          <p className="font-mono text-2xl font-bold text-emerald-400">{money(repToday.revenue)}</p>
          <p className="text-xs uppercase text-stone-400 tracking-wide mt-1">Bugungi tushum</p>
        </div>
        <div className="bg-stone-800 border border-amber-900 rounded-lg p-4">
          <p className="font-mono text-2xl font-bold">{todays.filter((o) => o.status === "navbatda").length}</p>
          <p className="text-xs uppercase text-stone-400 tracking-wide mt-1">Navbatda</p>
        </div>
        <div className="bg-stone-800 border border-amber-900 rounded-lg p-4">
          <p className="font-mono text-2xl font-bold text-emerald-400">{repToday.doneCount}</p>
          <p className="text-xs uppercase text-stone-400 tracking-wide mt-1">Bajarildi</p>
        </div>
        <div className="bg-stone-800 border border-amber-900 rounded-lg p-4">
          <p className="font-mono text-2xl font-bold text-red-400">{repToday.noShow + repToday.cancelled}</p>
          <p className="text-xs uppercase text-stone-400 tracking-wide mt-1">Kelmadi / Bekor</p>
        </div>
      </div>

      {lowStock.length > 0 && (
        <>
          <SectionTitle>Diqqat: omborda kam qoldi</SectionTitle>
          <ul className="border border-red-700 rounded-lg p-3 text-sm space-y-1">
            {lowStock.map((i) => (
              <li key={i.id}>• {i.name} — {i.qty} dona qoldi</li>
            ))}
          </ul>
        </>
      )}

      <SectionTitle>Bugungi buyurtmalar</SectionTitle>
      {todays.length ? (
        todays.map((o) => (
          <Ticket
            key={o.id}
            order={o}
            staffList={staffList}
            actions
            onStart={() => startOrder(o.id)}
            onNoShow={() => markNoShow(o.id)}
            onCancel={() => cancelOrder(o.id)}
            onReopen={() => reopenOrder(o.id)}
            onPay={() => setPayingId(o.id)}
          />
        ))
      ) : (
        <p className="text-center text-stone-400 text-sm border border-dashed border-amber-900 rounded-lg py-6">Bugun hali buyurtma yo'q</p>
      )}
    </section>
  );
}


export function EgaOmborPage() {
  const {t, reportRangeDates, computeReport, nextTicketNo, updateOrder, adjustInventory, startOrder, markNoShow, cancelOrder, reopenOrder, confirmPay, submitBooking, addStaff, removeStaff, copyObsidianNote, downloadObsidianNote, buildTodaySummary, lowStock, todays, repToday, inventory, staffList, selectedStaff, setSelectedStaff, newStaffName, setNewStaffName, reportRange, setReportRange, historyRange, setHistoryRange, historyQuery, setHistoryQuery, agentStatRange, setAgentStatRange, payingId, setPayingId, orders, bookService, setBookService, bookStaff, setBookStaff, bookSlot, setBookSlot, bookDay, setBookDay, custName, setCustName, custPhone, setCustPhone, bookError, setBookError, lookupPhone, setLookupPhone, setMijozPage, mijozPage, setAgentPage, agentPage, setEgaPage, egaPage, showToast, staffById, ordersForDate, isSlotTaken} = useApp();
  return (
    <section aria-label="Ombor">
      <SectionTitle>Ombor</SectionTitle>
      <ul className="space-y-2">
        {inventory.map((i) => (
          <li key={i.id} className={`flex items-center gap-3 bg-stone-800 border rounded-lg px-3 py-2.5 ${i.qty <= i.low ? "border-red-600" : "border-amber-900"}`}>
            <span className="flex-1 text-sm font-semibold">
              {i.name} {i.qty <= i.low && <span className="text-red-400 text-xs font-bold uppercase ml-1">Kam qoldi</span>}
            </span>
            <button onClick={() => adjustInventory(i.id, -1)} className="w-7 h-7 rounded-md border border-amber-800 font-bold">−</button>
            <span className="font-mono w-10 text-center">{i.qty}</span>
            <button onClick={() => adjustInventory(i.id, 1)} className="w-7 h-7 rounded-md border border-amber-800 font-bold">+</button>
          </li>
        ))}
      </ul>
    </section>
  );
}


export function EgaKadrlarPage() {
  const {t, reportRangeDates, computeReport, nextTicketNo, updateOrder, adjustInventory, startOrder, markNoShow, cancelOrder, reopenOrder, confirmPay, submitBooking, addStaff, removeStaff, copyObsidianNote, downloadObsidianNote, buildTodaySummary, lowStock, todays, repToday, inventory, staffList, selectedStaff, setSelectedStaff, newStaffName, setNewStaffName, reportRange, setReportRange, historyRange, setHistoryRange, historyQuery, setHistoryQuery, agentStatRange, setAgentStatRange, payingId, setPayingId, orders, bookService, setBookService, bookStaff, setBookStaff, bookSlot, setBookSlot, bookDay, setBookDay, custName, setCustName, custPhone, setCustPhone, bookError, setBookError, lookupPhone, setLookupPhone, setMijozPage, mijozPage, setAgentPage, agentPage, setEgaPage, egaPage, showToast, staffById, ordersForDate, isSlotTaken} = useApp();
  const rep = computeReport([t]);
  return (
    <section aria-label="Kadrlar">
      <SectionTitle>Yangi xodim qo'shish</SectionTitle>
      <div className="bg-stone-800 border border-amber-900 rounded-lg p-4 flex gap-2 flex-wrap">
        <input
          type="text"
          value={newStaffName}
          onChange={(e) => setNewStaffName(e.target.value)}
          placeholder="Xodim ismi, masalan: Farhod"
          className="flex-1 min-w-[160px] bg-stone-900 border border-amber-900 rounded-md px-3 py-2 text-sm"
        />
        <Btn variant="primary" onClick={addStaff}>Qo'shish</Btn>
      </div>

      <SectionTitle>Kadrlar ro'yxati — bugungi ko'rsatkich</SectionTitle>
      <ul className="space-y-2">
        {staffList.map((s) => {
          const perf = rep.byStaff.find((b) => b.id === s.id) || { count: 0, revenue: 0 };
          return (
            <li key={s.id} className="bg-stone-800 border border-amber-900 rounded-lg px-3 py-2.5">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 flex-none rounded-full bg-amber-900/40 border border-amber-700 flex items-center justify-center font-bold text-amber-400 text-sm">
                  {s.name.slice(0, 1).toUpperCase()}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm">{s.name}</p>
                  <p className="text-xs text-stone-400">{perf.count} ta xizmat · {money(perf.revenue)}</p>
                </div>
                <Btn variant="ghost" onClick={() => removeStaff(s.id)}>O'chirish</Btn>
              </div>
            </li>
          );
        })}
        {staffList.length === 0 && (
          <p className="text-center text-stone-400 text-sm border border-dashed border-amber-900 rounded-lg py-6">Hozircha kadrlar yo'q</p>
        )}
      </ul>
    </section>
  );
}


export function EgaAnalitikaPage() {
  const {t, reportRangeDates, computeReport, nextTicketNo, updateOrder, adjustInventory, startOrder, markNoShow, cancelOrder, reopenOrder, confirmPay, submitBooking, addStaff, removeStaff, copyObsidianNote, downloadObsidianNote, buildTodaySummary, lowStock, todays, repToday, inventory, staffList, selectedStaff, setSelectedStaff, newStaffName, setNewStaffName, reportRange, setReportRange, historyRange, setHistoryRange, historyQuery, setHistoryQuery, agentStatRange, setAgentStatRange, payingId, setPayingId, orders, bookService, setBookService, bookStaff, setBookStaff, bookSlot, setBookSlot, bookDay, setBookDay, custName, setCustName, custPhone, setCustPhone, bookError, setBookError, lookupPhone, setLookupPhone, setMijozPage, mijozPage, setAgentPage, agentPage, setEgaPage, egaPage, showToast, staffById, ordersForDate, isSlotTaken} = useApp();
  const rep = computeReport(reportRangeDates(reportRange));
  const rangeLabel = { bugun: "kunlik", kecha: "kechagi", hafta: "haftalik", oy: "oylik" }[reportRange];
  return (
    <section aria-label="Do'kon analitikasi">
      <SectionTitle>Do'kon analitikasi</SectionTitle>
      <div className="flex gap-1.5 mb-3 flex-wrap">
        {[
          ["bugun", "Kunlik"],
          ["kecha", "Kecha"],
          ["hafta", "Haftalik"],
          ["oy", "Oylik"],
        ].map(([key, label]) => (
          <button
            key={key}
            onClick={() => setReportRange(key)}
            className={`text-xs font-semibold px-3 py-1.5 rounded-full border ${reportRange === key ? "bg-stone-700 border-stone-400" : "border-amber-900 text-stone-400"}`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="bg-stone-800 border border-amber-900 rounded-lg p-4">
          <p className="font-mono text-xl font-bold text-emerald-400">{money(rep.revenue)}</p>
          <p className="text-xs uppercase text-stone-400 tracking-wide mt-1">Jami tushum ({rangeLabel})</p>
        </div>
        <div className="bg-stone-800 border border-amber-900 rounded-lg p-4">
          <p className="font-mono text-xl font-bold">{rep.doneCount}</p>
          <p className="text-xs uppercase text-stone-400 tracking-wide mt-1">Bajarilgan xizmat</p>
        </div>
        <div className="bg-stone-800 border border-amber-900 rounded-lg p-4">
          <p className="font-mono text-xl font-bold text-amber-400">{money(rep.avgTicket)}</p>
          <p className="text-xs uppercase text-stone-400 tracking-wide mt-1">O'rtacha chek</p>
        </div>
        <div className="bg-stone-800 border border-amber-900 rounded-lg p-4">
          <p className="font-mono text-xl font-bold text-red-400">{rep.noShow + rep.cancelled}</p>
          <p className="text-xs uppercase text-stone-400 tracking-wide mt-1">Kelmadi / Bekor</p>
        </div>
      </div>

      {rep.trend.length > 1 && (
        <>
          <SectionTitle>Kunlar bo'yicha tushum</SectionTitle>
          {TrendChart({ data: rep.trend })}
        </>
      )}

      {rep.busiestHour && (
        <p className="text-sm text-stone-400 mt-3">
          Eng band soat: <span className="text-amber-400 font-bold font-mono">{rep.busiestHour[0]}</span> ({rep.busiestHour[1]} ta buyurtma)
        </p>
      )}

      {rep.topCustomers.length > 0 && (
        <>
          <SectionTitle>Doimiy mijozlar</SectionTitle>
          <div className="bg-stone-800 border border-amber-900 rounded-lg p-4 text-sm divide-y divide-white/5">
            {rep.topCustomers.map((c) => (
              <div key={c.phone} className="flex justify-between py-2">
                <span>{c.name}</span>
                <span className="font-mono text-amber-400 font-bold">{c.count} marta</span>
              </div>
            ))}
          </div>
        </>
      )}

      <SectionTitle>Agentlar bo'yicha</SectionTitle>
      <div className="bg-stone-800 border border-amber-900 rounded-lg p-4 text-sm space-y-2.5">
        {(() => {
          const maxRev = Math.max(1, ...rep.byStaff.map((s) => s.revenue));
          return rep.byStaff
            .slice()
            .sort((a, b) => b.revenue - a.revenue)
            .map((s) => (
              <div key={s.name}>
                <div className="flex justify-between text-xs mb-1">
                  <span>{s.name} · {s.count} ta xizmat</span>
                  <span className="font-mono text-amber-400 font-bold">{money(s.revenue)}</span>
                </div>
                <div className="h-1.5 rounded-full bg-stone-700 overflow-hidden">
                  <div className="h-full rounded-full bg-amber-500" style={{ width: `${(s.revenue / maxRev) * 100}%` }} />
                </div>
              </div>
            ));
        })()}
      </div>

      <SectionTitle>Xizmatlar bo'yicha</SectionTitle>
      <div className="bg-stone-800 border border-amber-900 rounded-lg p-4 text-sm divide-y divide-white/5">
        {rep.byService.map((s) => (
          <div key={s.name} className="flex justify-between py-2">
            <span>{s.name}</span>
            <span className="font-mono text-amber-400 font-bold">{s.count} ta</span>
          </div>
        ))}
      </div>

      <SectionTitle>Obsidian'ga eksport</SectionTitle>
      <div className="bg-stone-800 border border-amber-900 rounded-lg p-4">
        <p className="text-xs text-stone-400 mb-3">
          Bu hisobotni Obsidian formatidagi (frontmatter + Markdown) eslatma sifatida oling va vault papkangizga qo'shing.
        </p>
        <div className="flex gap-2 flex-wrap">
          <Btn variant="primary" onClick={() => downloadObsidianNote(reportRange)}>.md faylni yuklab olish</Btn>
          <Btn onClick={() => copyObsidianNote(reportRange)}>Matnni nusxalash</Btn>
        </div>
      </div>
    </section>
  );
}


export function EgaTarixPage() {
  const {t, reportRangeDates, computeReport, nextTicketNo, updateOrder, adjustInventory, startOrder, markNoShow, cancelOrder, reopenOrder, confirmPay, submitBooking, addStaff, removeStaff, copyObsidianNote, downloadObsidianNote, buildTodaySummary, lowStock, todays, repToday, inventory, staffList, selectedStaff, setSelectedStaff, newStaffName, setNewStaffName, reportRange, setReportRange, historyRange, setHistoryRange, historyQuery, setHistoryQuery, agentStatRange, setAgentStatRange, payingId, setPayingId, orders, bookService, setBookService, bookStaff, setBookStaff, bookSlot, setBookSlot, bookDay, setBookDay, custName, setCustName, custPhone, setCustPhone, bookError, setBookError, lookupPhone, setLookupPhone, setMijozPage, mijozPage, setAgentPage, agentPage, setEgaPage, egaPage, showToast, staffById, ordersForDate, isSlotTaken} = useApp();
  const dates = reportRangeDates(historyRange);
  const q = historyQuery.trim().toLowerCase();
  const rows = orders
    .filter((o) => dates.includes(o.date))
    .filter((o) => !q || o.customerName.toLowerCase().includes(q) || o.phone.includes(q))
    .sort((a, b) => (a.date === b.date ? timeToMin(b.time) - timeToMin(a.time) : b.date.localeCompare(a.date)));
  return (
    <section aria-label="Buyurtmalar tarixi">
      <SectionTitle>Buyurtmalar tarixi</SectionTitle>
      <div className="flex gap-1.5 mb-3 flex-wrap items-center">
        {[
          ["hafta", "So'nggi 7 kun"],
          ["oy", "So'nggi 30 kun"],
          ["hammasi", "So'nggi 60 kun"],
        ].map(([key, label]) => (
          <button
            key={key}
            onClick={() => setHistoryRange(key)}
            className={`text-xs font-semibold px-3 py-1.5 rounded-full border ${historyRange === key ? "bg-stone-700 border-stone-400" : "border-amber-900 text-stone-400"}`}
          >
            {label}
          </button>
        ))}
        <input
          type="text"
          value={historyQuery}
          onChange={(e) => setHistoryQuery(e.target.value)}
          placeholder="Ism yoki telefon bo'yicha qidirish"
          className="flex-1 min-w-[160px] bg-stone-900 border border-amber-900 rounded-md px-3 py-1.5 text-sm"
        />
      </div>
      <p className="text-xs text-stone-500 mb-2">{rows.length} ta yozuv topildi</p>
      <div className="space-y-2">
        {rows.slice(0, 100).map((o) => {
          const sv = serviceById(o.serviceId);
          const st = staffById(o.staffId);
          return (
            <div key={o.id} className="bg-stone-800 border border-amber-900 rounded-lg px-3 py-2 flex items-center gap-3 text-sm">
              <span className="font-mono text-xs text-stone-400 w-20 flex-none">{shortDate(o.date)} {o.time}</span>
              <span className="flex-1 min-w-0 truncate">{o.customerName} · {sv?.name} · {st?.name || "—"}</span>
              <Badge status={o.status} />
            </div>
          );
        })}
        {rows.length === 0 && (
          <p className="text-center text-stone-400 text-sm border border-dashed border-amber-900 rounded-lg py-6">Hech narsa topilmadi</p>
        )}
      </div>
    </section>
  );
}



export function EgaFolder() {
  const {t, reportRangeDates, computeReport, nextTicketNo, updateOrder, adjustInventory, startOrder, markNoShow, cancelOrder, reopenOrder, confirmPay, submitBooking, addStaff, removeStaff, copyObsidianNote, downloadObsidianNote, buildTodaySummary, lowStock, todays, repToday, inventory, staffList, selectedStaff, setSelectedStaff, newStaffName, setNewStaffName, reportRange, setReportRange, historyRange, setHistoryRange, historyQuery, setHistoryQuery, agentStatRange, setAgentStatRange, payingId, setPayingId, orders, bookService, setBookService, bookStaff, setBookStaff, bookSlot, setBookSlot, bookDay, setBookDay, custName, setCustName, custPhone, setCustPhone, bookError, setBookError, lookupPhone, setLookupPhone, setMijozPage, mijozPage, setAgentPage, agentPage, setEgaPage, egaPage, showToast, staffById, ordersForDate, isSlotTaken} = useApp();
  return (
    <>
      <SubNav
        label="Ega bo'limlari"
        active={egaPage}
        onChange={setEgaPage}
        items={[
          ["bugun", "Bugun"],
          ["ombor", `Ombor${lowStock.length ? ` (${lowStock.length})` : ""}`],
          ["kadrlar", "Kadrlar"],
          ["analitika", "Analitika"],
          ["tarix", "Tarix"],
        ]}
      />
      {egaPage === "bugun" && <EgaBugunPage />}
      {egaPage === "ombor" && <EgaOmborPage />}
      {egaPage === "kadrlar" && <EgaKadrlarPage />}
      {egaPage === "analitika" && <EgaAnalitikaPage />}
      {egaPage === "tarix" && <EgaTarixPage />}
    </>
  );
}


