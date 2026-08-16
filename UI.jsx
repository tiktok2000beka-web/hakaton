import React from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { STATUS_CLASS, STATUS_LABEL, serviceById, money, moneyShort, todayStr } from "../data";

export function Badge({ status }) {
return (
  <span className={`text-xs font-bold uppercase tracking-wide px-2 py-1 rounded-full border ${STATUS_CLASS[status]}`}>
    {STATUS_LABEL[status]}
  </span>
);
}

export function SectionTitle({ children }) {
return (
  <h2 className="flex items-center gap-2 text-amber-500 uppercase font-extrabold text-sm tracking-wide mt-6 mb-2">
    {children}
    <span className="flex-1 h-px bg-amber-900/60" />
  </h2>
);
}

export function Btn({ children, onClick, variant = "default", disabled }) {
const base = "text-sm font-semibold px-3 py-1.5 rounded-md border whitespace-nowrap";
const styles = {
  default: "border-amber-800 text-stone-100 hover:border-amber-500",
  primary: "bg-amber-500 text-stone-900 border-amber-500 hover:bg-amber-400",
  danger: "border-red-600 text-red-300 hover:bg-red-900/30",
  ghost: "border-transparent text-stone-400 hover:text-stone-100",
};
return (
  <button disabled={disabled} onClick={onClick} className={`${base} ${styles[variant]} ${disabled ? "opacity-40 cursor-not-allowed" : ""}`}>
    {children}
  </button>
);
}

/* Sub-page pill nav, used inside every "papka" (Ega / Agent / Mijoz) */
export function SubNav({ items, active, onChange, label }) {
return (
  <nav className="flex gap-1.5 mb-4 flex-wrap" aria-label={label}>
    {items.map(([key, text]) => (
      <button
        key={key}
        onClick={() => onChange(key)}
        className={`text-xs font-semibold px-3 py-1.5 rounded-full border ${active === key ? "bg-stone-700 border-stone-400 text-stone-100" : "border-amber-900 text-stone-400"}`}
      >
        {text}
      </button>
    ))}
  </nav>
);
}

/* Order card. React escapes all text content automatically, so
 customer-supplied name/phone can never break out into markup/HTML. */
export function Ticket({ order, staffList, actions, onStart, onNoShow, onCancel, onReopen, onPay, customerCancel }) {
const sv = serviceById(order.serviceId);
const st = staffList.find((s) => s.id === order.staffId);
return (
  <article className="flex border border-amber-900/70 bg-stone-800 rounded-lg overflow-hidden mb-3">
    <div className="w-16 flex-none flex items-center justify-center font-mono font-bold text-amber-500 border-r-2 border-dashed border-amber-900 bg-black/20">
      №{String(order.ticketNo).padStart(3, "0")}
    </div>
    <div className="flex-1 p-3 min-w-0">
      <time className="block font-mono text-xs text-stone-400">
        {order.time} · {order.date === todayStr() ? "bugun" : order.date}
      </time>
      <p className="font-bold text-sm mt-0.5">{order.customerName}</p>
      <p className="text-xs text-stone-400">
        {sv?.name} · {sv ? money(sv.price) : ""} · Agent: {st?.name || "—"}
      </p>
    </div>
    <div className="w-36 flex-none flex flex-col items-end justify-center gap-2 p-3">
      <div className="flex items-center gap-1 flex-wrap justify-end">
        <Badge status={order.status} />
        {order.paid && (
          <span className="text-xs font-bold uppercase px-2 py-1 rounded-full border bg-emerald-900/40 text-emerald-300 border-emerald-600">
            {order.method === "karta" ? "Karta" : "Naqd"}
          </span>
        )}
      </div>
      {actions && order.status === "navbatda" && (
        <div className="flex gap-1.5 flex-wrap justify-end">
          <Btn variant="primary" onClick={onStart}>Qabul qilish</Btn>
          <Btn variant="danger" onClick={onNoShow}>Kelmadi</Btn>
          <Btn variant="ghost" onClick={onCancel}>Bekor</Btn>
        </div>
      )}
      {actions && order.status === "jarayonda" && (
        <div className="flex gap-1.5 flex-wrap justify-end">
          <Btn variant="primary" onClick={onPay}>Tugatdim</Btn>
          <Btn variant="ghost" onClick={onCancel}>Bekor</Btn>
        </div>
      )}
      {actions && ["tugadi", "kelmadi", "bekor"].includes(order.status) && (
        <Btn variant="ghost" onClick={onReopen}>Qaytarish</Btn>
      )}
      {customerCancel && order.status === "navbatda" && (
        <Btn variant="danger" onClick={onCancel}>Navbatni bekor qilish</Btn>
      )}
    </div>
  </article>
);
}

/* small reusable trend chart, used by Analitika and Agent statistikam */
export function TrendChart({ data }) {
  if (data.length <= 1) return null;
  return (
    <div className="bg-stone-800 border border-amber-900 rounded-lg p-4" style={{ height: 220 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#44403c" vertical={false} />
          <XAxis dataKey="label" tick={{ fill: "#a8a29e", fontSize: 11 }} axisLine={{ stroke: "#57534e" }} tickLine={false} />
          <YAxis tick={{ fill: "#a8a29e", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={moneyShort} width={48} />
          <Tooltip
            contentStyle={{ background: "#292524", border: "1px solid #78350f", borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: "#fbbf24", fontWeight: 700 }}
            formatter={(value) => [money(value), "Tushum"]}
          />
          <Bar dataKey="revenue" fill="#f59e0b" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

