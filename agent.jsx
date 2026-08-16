import React from "react";
import { useApp } from "../context";
import { SERVICES, SLOTS, money, serviceById, nowMinutes, timeToMin, todayStr, shortDate } from "../data";
import { Badge, SectionTitle, Btn, SubNav, Ticket, TrendChart } from "../components/UI";

export function AgentNavbatPage() {
  const {t, reportRangeDates, computeReport, nextTicketNo, updateOrder, adjustInventory, startOrder, markNoShow, cancelOrder, reopenOrder, confirmPay, submitBooking, addStaff, removeStaff, copyObsidianNote, downloadObsidianNote, buildTodaySummary, lowStock, todays, repToday, inventory, staffList, selectedStaff, setSelectedStaff, newStaffName, setNewStaffName, reportRange, setReportRange, historyRange, setHistoryRange, historyQuery, setHistoryQuery, agentStatRange, setAgentStatRange, payingId, setPayingId, orders, bookService, setBookService, bookStaff, setBookStaff, bookSlot, setBookSlot, bookDay, setBookDay, custName, setCustName, custPhone, setCustPhone, bookError, setBookError, lookupPhone, setLookupPhone, setMijozPage, mijozPage, setAgentPage, agentPage, setEgaPage, egaPage, showToast, staffById, ordersForDate, isSlotTaken} = useApp();
  const mine = ordersForDate(t).filter((o) => o.staffId === selectedStaff).sort((a, b) => timeToMin(a.time) - timeToMin(b.time));
  const paying = orders.find((o) => o.id === payingId);
  return (
    <section aria-label="Mening navbatim">
      {paying && (
        <div className="bg-stone-800 border-2 border-amber-500 rounded-lg p-4 mb-4">
          <p className="text-amber-500 uppercase font-extrabold text-sm mb-3">
            To'lov: {paying.customerName} — {money(serviceById(paying.serviceId).price)}
          </p>
          <div className="flex gap-2 flex-wrap">
            <Btn variant="primary" onClick={() => confirmPay(paying.id, "naqd")}>Naqd pul</Btn>
            <Btn variant="primary" onClick={() => confirmPay(paying.id, "karta")}>Karta</Btn>
            <Btn variant="ghost" onClick={() => setPayingId(null)}>Bekor qilish</Btn>
          </div>
        </div>
      )}

      <SectionTitle>Mening bugungi navbatim</SectionTitle>
      {mine.length ? (
        mine.map((o) => (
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
        <p className="text-center text-stone-400 text-sm border border-dashed border-amber-900 rounded-lg py-6">Bugun sizga buyurtma yo'q</p>
      )}
    </section>
  );
}


export function AgentStatistikaPage() {
  const {t, reportRangeDates, computeReport, nextTicketNo, updateOrder, adjustInventory, startOrder, markNoShow, cancelOrder, reopenOrder, confirmPay, submitBooking, addStaff, removeStaff, copyObsidianNote, downloadObsidianNote, buildTodaySummary, lowStock, todays, repToday, inventory, staffList, selectedStaff, setSelectedStaff, newStaffName, setNewStaffName, reportRange, setReportRange, historyRange, setHistoryRange, historyQuery, setHistoryQuery, agentStatRange, setAgentStatRange, payingId, setPayingId, orders, bookService, setBookService, bookStaff, setBookStaff, bookSlot, setBookSlot, bookDay, setBookDay, custName, setCustName, custPhone, setCustPhone, bookError, setBookError, lookupPhone, setLookupPhone, setMijozPage, mijozPage, setAgentPage, agentPage, setEgaPage, egaPage, showToast, staffById, ordersForDate, isSlotTaken} = useApp();
  const rep = computeReport(reportRangeDates(agentStatRange), selectedStaff);
  const me = staffById(selectedStaff);
  return (
    <section aria-label="Mening statistikam">
      <SectionTitle>{me?.name || "Agent"} — statistika</SectionTitle>
      <div className="flex gap-1.5 mb-3 flex-wrap">
        {[
          ["bugun", "Kunlik"],
          ["hafta", "Haftalik"],
          ["oy", "Oylik"],
        ].map(([key, label]) => (
          <button
            key={key}
            onClick={() => setAgentStatRange(key)}
            className={`text-xs font-semibold px-3 py-1.5 rounded-full border ${agentStatRange === key ? "bg-stone-700 border-stone-400" : "border-amber-900 text-stone-400"}`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <div className="bg-stone-800 border border-amber-900 rounded-lg p-4">
          <p className="font-mono text-xl font-bold text-emerald-400">{money(rep.revenue)}</p>
          <p className="text-xs uppercase text-stone-400 tracking-wide mt-1">Mening tushumim</p>
        </div>
        <div className="bg-stone-800 border border-amber-900 rounded-lg p-4">
          <p className="font-mono text-xl font-bold">{rep.doneCount}</p>
          <p className="text-xs uppercase text-stone-400 tracking-wide mt-1">Bajarilgan xizmat</p>
        </div>
      </div>
      {rep.trend.length > 1 && (
        <>
          <SectionTitle>Kunlar bo'yicha</SectionTitle>
          {TrendChart({ data: rep.trend })}
        </>
      )}
    </section>
  );
}



export function AgentFolder() {
  const {t, reportRangeDates, computeReport, nextTicketNo, updateOrder, adjustInventory, startOrder, markNoShow, cancelOrder, reopenOrder, confirmPay, submitBooking, addStaff, removeStaff, copyObsidianNote, downloadObsidianNote, buildTodaySummary, lowStock, todays, repToday, inventory, staffList, selectedStaff, setSelectedStaff, newStaffName, setNewStaffName, reportRange, setReportRange, historyRange, setHistoryRange, historyQuery, setHistoryQuery, agentStatRange, setAgentStatRange, payingId, setPayingId, orders, bookService, setBookService, bookStaff, setBookStaff, bookSlot, setBookSlot, bookDay, setBookDay, custName, setCustName, custPhone, setCustPhone, bookError, setBookError, lookupPhone, setLookupPhone, setMijozPage, mijozPage, setAgentPage, agentPage, setEgaPage, egaPage, showToast, staffById, ordersForDate, isSlotTaken} = useApp();
  return (
    <>
      <div className="flex gap-2 flex-wrap mb-4" role="radiogroup" aria-label="Agentni tanlang">
        {staffList.map((s) => (
          <button
            key={s.id}
            onClick={() => setSelectedStaff(s.id)}
            className={`px-4 py-2 rounded-full border-2 font-bold text-sm ${selectedStaff === s.id ? "bg-amber-500 text-stone-900 border-amber-500" : "border-amber-900 text-stone-400"}`}
          >
            {s.name}
          </button>
        ))}
      </div>
      <SubNav
        label="Agent bo'limlari"
        active={agentPage}
        onChange={setAgentPage}
        items={[
          ["navbat", "Mening navbatim"],
          ["statistika", "Statistikam"],
        ]}
      />
      {agentPage === "navbat" && <AgentNavbatPage />}
      {agentPage === "statistika" && <AgentStatistikaPage />}
    </>
  );
}


