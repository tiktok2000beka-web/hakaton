import React from "react";
import { useApp } from "../context";
import { SERVICES, SLOTS, money, serviceById, nowMinutes, timeToMin, todayStr, shortDate } from "../data";
import { Badge, SectionTitle, Btn, SubNav, Ticket, TrendChart } from "../components/UI";

export function MijozBuyurtmaPage() {
  const {t, reportRangeDates, computeReport, nextTicketNo, updateOrder, adjustInventory, startOrder, markNoShow, cancelOrder, reopenOrder, confirmPay, submitBooking, addStaff, removeStaff, copyObsidianNote, downloadObsidianNote, buildTodaySummary, lowStock, todays, repToday, inventory, staffList, selectedStaff, setSelectedStaff, newStaffName, setNewStaffName, reportRange, setReportRange, historyRange, setHistoryRange, historyQuery, setHistoryQuery, agentStatRange, setAgentStatRange, payingId, setPayingId, orders, bookService, setBookService, bookStaff, setBookStaff, bookSlot, setBookSlot, bookDay, setBookDay, custName, setCustName, custPhone, setCustPhone, bookError, setBookError, lookupPhone, setLookupPhone, setMijozPage, mijozPage, setAgentPage, agentPage, setEgaPage, egaPage, showToast, staffById, ordersForDate, isSlotTaken} = useApp();
  const nm = nowMinutes();
  const relevantStaff = bookStaff === "any" ? staffList.map((s) => s.id) : [bookStaff];
  const tomorrowDate = todayStr(1);
  const effectiveBookDate = bookDay === "ertaga" ? tomorrowDate : t;
  const todayHasFreeSlot = SLOTS.some((s) => timeToMin(s) >= nm);
  const availableSlots = bookDay === "ertaga" ? SLOTS : SLOTS.filter((s) => timeToMin(s) >= nm);
  return (
    <form onSubmit={(e) => { e.preventDefault(); submitBooking(); }} className="bg-stone-800 border border-amber-900 rounded-lg p-4">
      <label className="block text-xs uppercase text-stone-400 tracking-wide mt-1 mb-1.5">Kun</label>
      <div className="flex gap-1.5 mb-3">
        <button
          type="button"
          onClick={() => { setBookDay("bugun"); setBookSlot(null); setBookError(""); }}
          disabled={!todayHasFreeSlot}
          className={`text-xs font-semibold px-3 py-1.5 rounded-full border ${!todayHasFreeSlot ? "opacity-30 line-through border-dashed cursor-not-allowed" : bookDay === "bugun" ? "bg-amber-500 text-stone-900 border-amber-500" : "border-amber-800"}`}
        >
          Bugun
        </button>
        <button
          type="button"
          onClick={() => { setBookDay("ertaga"); setBookSlot(null); setBookError(""); }}
          className={`text-xs font-semibold px-3 py-1.5 rounded-full border ${bookDay === "ertaga" ? "bg-amber-500 text-stone-900 border-amber-500" : "border-amber-800"}`}
        >
          Ertaga
        </button>
      </div>
      {!todayHasFreeSlot && bookDay === "bugun" && (
        <p className="text-amber-400 text-xs font-semibold mb-3">Bugun uchun bo'sh vaqt qolmadi — "Ertaga" ni tanlang</p>
      )}

      <label className="block text-xs uppercase text-stone-400 tracking-wide mt-1 mb-1.5" htmlFor="svc">Xizmat turi</label>
      <select id="svc" value={bookService} onChange={(e) => setBookService(e.target.value)} className="w-full bg-stone-900 border border-amber-900 rounded-md px-3 py-2 text-sm">
        {SERVICES.map((s) => (
          <option key={s.id} value={s.id}>{s.name} — {money(s.price)} ({s.duration} daq)</option>
        ))}
      </select>

      <label className="block text-xs uppercase text-stone-400 tracking-wide mt-3 mb-1.5" htmlFor="stf">Agent</label>
      <select id="stf" value={bookStaff} onChange={(e) => { setBookStaff(e.target.value); setBookSlot(null); }} className="w-full bg-stone-900 border border-amber-900 rounded-md px-3 py-2 text-sm">
        <option value="any">Istalgan agent</option>
        {staffList.map((s) => (
          <option key={s.id} value={s.id}>{s.name}</option>
        ))}
      </select>

      <p className="block text-xs uppercase text-stone-400 tracking-wide mt-3 mb-1.5">Bo'sh vaqt ({bookDay === "ertaga" ? "ertaga" : "bugun"}) <span className="text-red-400">*</span></p>
      <div className={`flex flex-wrap gap-1.5 p-1.5 rounded-md ${!bookSlot && bookError ? "ring-2 ring-red-500" : ""}`}>
        {availableSlots.length === 0 && <p className="text-stone-400 text-sm">Bu kun uchun bo'sh vaqt qolmadi</p>}
        {availableSlots.map((s) => {
          const taken = relevantStaff.length > 0 && relevantStaff.every((sid) => isSlotTaken(effectiveBookDate, sid, s));
          const selected = bookSlot === s;
          return (
            <button
              type="button"
              key={s}
              disabled={taken}
              onClick={() => { setBookSlot(s); setBookError(""); }}
              className={`font-mono text-xs px-3 py-1.5 rounded-full border ${taken ? "opacity-30 line-through border-dashed cursor-not-allowed" : selected ? "bg-amber-500 text-stone-900 border-amber-500" : "border-amber-800"}`}
            >
              {s}
            </button>
          );
        })}
      </div>

      <label className="block text-xs uppercase text-stone-400 tracking-wide mt-3 mb-1.5" htmlFor="nm">Ismingiz</label>
      <input id="nm" type="text" value={custName} onChange={(e) => { setCustName(e.target.value); setBookError(""); }} placeholder="Masalan: Bekzod Aliyev" className="w-full bg-stone-900 border border-amber-900 rounded-md px-3 py-2 text-sm" />

      <label className="block text-xs uppercase text-stone-400 tracking-wide mt-3 mb-1.5" htmlFor="ph">Telefon raqamingiz</label>
      <input id="ph" type="tel" value={custPhone} onChange={(e) => { setCustPhone(e.target.value); setBookError(""); }} placeholder="90 123 45 67" className="w-full bg-stone-900 border border-amber-900 rounded-md px-3 py-2 text-sm" />

      {bookError && (
        <p className="text-red-400 text-xs font-semibold mt-3" role="alert">{bookError}</p>
      )}

      <button type="submit" className="mt-4 bg-amber-500 text-stone-900 font-bold px-4 py-2 rounded-md">Navbatga yozilish</button>
    </form>
  );
}


export function MijozMeningPage() {
  const {t, reportRangeDates, computeReport, nextTicketNo, updateOrder, adjustInventory, startOrder, markNoShow, cancelOrder, reopenOrder, confirmPay, submitBooking, addStaff, removeStaff, copyObsidianNote, downloadObsidianNote, buildTodaySummary, lowStock, todays, repToday, inventory, staffList, selectedStaff, setSelectedStaff, newStaffName, setNewStaffName, reportRange, setReportRange, historyRange, setHistoryRange, historyQuery, setHistoryQuery, agentStatRange, setAgentStatRange, payingId, setPayingId, orders, bookService, setBookService, bookStaff, setBookStaff, bookSlot, setBookSlot, bookDay, setBookDay, custName, setCustName, custPhone, setCustPhone, bookError, setBookError, lookupPhone, setLookupPhone, setMijozPage, mijozPage, setAgentPage, agentPage, setEgaPage, egaPage, showToast, staffById, ordersForDate, isSlotTaken} = useApp();
  const lookupDates = [t, todayStr(1)];
  const mineActive = orders.filter((o) => lookupDates.includes(o.date) && o.phone === lookupPhone && ["navbatda", "jarayonda"].includes(o.status));
  const mineOther = orders.filter((o) => lookupDates.includes(o.date) && o.phone === lookupPhone && !["navbatda", "jarayonda"].includes(o.status));
  return (
    <>
      <div className="bg-stone-800 border border-amber-900 rounded-lg p-4">
        <label className="block text-xs uppercase text-stone-400 tracking-wide mb-1.5" htmlFor="lk">Telefon raqamingiz</label>
        <div className="flex gap-2">
          <input id="lk" type="tel" value={lookupPhone} onChange={(e) => setLookupPhone(e.target.value)} placeholder="90 123 45 67" className="flex-1 bg-stone-900 border border-amber-900 rounded-md px-3 py-2 text-sm" />
        </div>
      </div>
      <div className="mt-4">
        {!lookupPhone ? null : mineActive.length === 0 && mineOther.length === 0 ? (
          <p className="text-center text-stone-400 text-sm border border-dashed border-amber-900 rounded-lg py-6">Bu raqam bo'yicha navbat topilmadi</p>
        ) : (
          <>
            {mineActive.map((o) => {
              const ahead = orders.filter((x) => x.date === o.date && x.staffId === o.staffId && x.status === "navbatda" && timeToMin(x.time) < timeToMin(o.time)).length;
              const yourTurn = o.date === t && o.status === "navbatda" && ahead === 0;
              return (
                <div key={o.id}>
                  <Ticket order={o} staffList={staffList} customerCancel onCancel={() => cancelOrder(o.id)} />
                  {o.status === "jarayonda" ? (
                    <p className="text-emerald-400 text-xs font-bold -mt-2 mb-3">Siz hozir xizmat olyapsiz</p>
                  ) : yourTurn ? (
                    <p className="text-amber-400 text-xs font-bold -mt-2 mb-3">Navbat sizga keldi — usta tez orada qabul qiladi</p>
                  ) : (
                    <p className="text-stone-400 text-xs -mt-2 mb-3">Sizdan oldin navbatda: <strong className="text-stone-200">{ahead}</strong> kishi</p>
                  )}
                </div>
              );
            })}
            {mineOther.map((o) => <Ticket key={o.id} order={o} staffList={staffList} />)}
          </>
        )}
      </div>
    </>
  );
}


export function MijozNarxlarPage() {
  const {t, reportRangeDates, computeReport, nextTicketNo, updateOrder, adjustInventory, startOrder, markNoShow, cancelOrder, reopenOrder, confirmPay, submitBooking, addStaff, removeStaff, copyObsidianNote, downloadObsidianNote, buildTodaySummary, lowStock, todays, repToday, inventory, staffList, selectedStaff, setSelectedStaff, newStaffName, setNewStaffName, reportRange, setReportRange, historyRange, setHistoryRange, historyQuery, setHistoryQuery, agentStatRange, setAgentStatRange, payingId, setPayingId, orders, bookService, setBookService, bookStaff, setBookStaff, bookSlot, setBookSlot, bookDay, setBookDay, custName, setCustName, custPhone, setCustPhone, bookError, setBookError, lookupPhone, setLookupPhone, setMijozPage, mijozPage, setAgentPage, agentPage, setEgaPage, egaPage, showToast, staffById, ordersForDate, isSlotTaken} = useApp();
  return (
    <section aria-label="Narxlar ro'yxati">
      <SectionTitle>Xizmatlar va narxlar</SectionTitle>
      <div className="bg-stone-800 border border-amber-900 rounded-lg divide-y divide-white/5">
        {SERVICES.map((s) => (
          <div key={s.id} className="flex justify-between items-center px-4 py-3 text-sm">
            <div>
              <p className="font-bold">{s.name}</p>
              <p className="text-xs text-stone-400">{s.duration} daqiqa</p>
            </div>
            <span className="font-mono text-amber-400 font-bold">{money(s.price)}</span>
          </div>
        ))}
      </div>
      <SectionTitle>Ish vaqti</SectionTitle>
      <p className="bg-stone-800 border border-amber-900 rounded-lg p-4 text-sm text-stone-300">
        Har kuni 09:00 dan 20:00 gacha, oxirgi yozilish 19:30.
      </p>
    </section>
  );
}



export function MijozFolder() {
  const {t, reportRangeDates, computeReport, nextTicketNo, updateOrder, adjustInventory, startOrder, markNoShow, cancelOrder, reopenOrder, confirmPay, submitBooking, addStaff, removeStaff, copyObsidianNote, downloadObsidianNote, buildTodaySummary, lowStock, todays, repToday, inventory, staffList, selectedStaff, setSelectedStaff, newStaffName, setNewStaffName, reportRange, setReportRange, historyRange, setHistoryRange, historyQuery, setHistoryQuery, agentStatRange, setAgentStatRange, payingId, setPayingId, orders, bookService, setBookService, bookStaff, setBookStaff, bookSlot, setBookSlot, bookDay, setBookDay, custName, setCustName, custPhone, setCustPhone, bookError, setBookError, lookupPhone, setLookupPhone, setMijozPage, mijozPage, setAgentPage, agentPage, setEgaPage, egaPage, showToast, staffById, ordersForDate, isSlotTaken} = useApp();
  return (
    <>
      <SubNav
        label="Mijoz bo'limlari"
        active={mijozPage}
        onChange={setMijozPage}
        items={[
          ["buyurtma", "Yangi navbat"],
          ["mening", "Mening navbatim"],
          ["narxlar", "Narxlar"],
        ]}
      />
      {mijozPage === "buyurtma" && <MijozBuyurtmaPage />}
      {mijozPage === "mening" && <MijozMeningPage />}
      {mijozPage === "narxlar" && <MijozNarxlarPage />}
    </>
  );
}

