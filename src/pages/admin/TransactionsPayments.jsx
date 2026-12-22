import React, { useEffect, useMemo, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import {
  Wallet,
  CreditCard,
  Scale,
  BarChart3,
  Users,
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  X,
  Save,
  Download,
  AlertCircle,
} from "lucide-react";

const STORAGE_KEY = "edusphere_transactions_v1";
const CATEGORIES = [
  "Tuition Fees",
  "Course Fees",
  "Other Income",
  "Salary",
  "Maintenance",
  "Software",
  "Utilities",
  "Other",
];
const blank = {
  date: new Date().toISOString().slice(0, 10),
  description: "",
  type: "Income",
  category: "Tuition Fees",
  amount: "",
  status: "Completed",
  paymentMethod: "Bank Transfer",
  reference: "",
  notes: "",
};
const seed = [
  {
    id: "txn_seed_1",
    date: "2026-12-18",
    description: "Mathematics Course Fee",
    type: "Income",
    category: "Tuition Fees",
    amount: 200,
    status: "Completed",
    paymentMethod: "Card",
    reference: "EDU-1001",
    notes: "",
  },
  {
    id: "txn_seed_2",
    date: "2026-12-17",
    description: "System Maintenance",
    type: "Expense",
    category: "Maintenance",
    amount: 150,
    status: "Completed",
    paymentMethod: "Bank Transfer",
    reference: "EDU-1002",
    notes: "",
  },
  {
    id: "txn_seed_3",
    date: "2026-12-16",
    description: "Physics Course Fee",
    type: "Income",
    category: "Course Fees",
    amount: 250,
    status: "Completed",
    paymentMethod: "Cash",
    reference: "EDU-1003",
    notes: "",
  },
  {
    id: "txn_seed_4",
    date: "2026-12-15",
    description: "Software License",
    type: "Expense",
    category: "Software",
    amount: 120,
    status: "Completed",
    paymentMethod: "Card",
    reference: "EDU-1004",
    notes: "",
  },
];
const read = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const data = JSON.parse(raw);
    return Array.isArray(data)
      ? data
          .filter((x) => x && x.id && x.description)
          .map((x) => ({
            ...x,
            amount: Math.abs(Number(x.amount) || 0),
            type: x.type === "Expense" ? "Expense" : "Income",
          }))
      : [];
  } catch {
    return [];
  }
};
const id = () =>
  globalThis.crypto?.randomUUID?.() ||
  `txn_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
const money = (n) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n || 0);
const Stat = ({ title, value, sub, Icon, tone }) => (
  <div className="flex items-center justify-between rounded-2xl border border-[#E6F0F8] bg-white p-4 shadow-sm">
    <div className="flex items-center gap-3">
      <div className={`grid h-12 w-12 place-items-center rounded-full ${tone}`}>
        <Icon size={23} />
      </div>
      <div>
        <p className="text-xs text-[#55718B]">{title}</p>
        <p className="mt-1 text-2xl font-bold text-[#123E70]">{value}</p>
        <p className="text-[10px] text-[#20A879]">{sub}</p>
      </div>
    </div>
    <svg viewBox="0 0 80 34" className="w-16 text-[#67B7ED]" fill="none">
      <path
        d="M1 29C12 27 14 15 24 20S38 27 47 13 60 20 68 7 75 12 79 2"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  </div>
);

function Modal({ open, initial, onClose, onSave, error }) {
  const [f, setF] = useState(initial || blank);
  useEffect(() => setF(initial || blank), [initial, open]);
  if (!open) return null;
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#102D4D]/50 p-4">
      <div className="my-auto w-full max-w-2xl rounded-2xl bg-white p-5 shadow-2xl">
        <div className="mb-4 flex justify-between border-b border-[#E8F0F6] pb-3">
          <div>
            <h3 className="font-bold text-[#123E70]">
              {initial?.id ? "Edit Transaction" : "New Transaction"}
            </h3>
            <p className="mt-1 text-xs text-[#7189A0]">
              Enter transaction details.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg bg-[#EEF6FC] p-2 text-[#477FAE]}"
          >
            <X size={18} />
          </button>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave(f);
          }}
          className="space-y-4"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-semibold text-[#315675]">
              Date *
              <input
                required
                type="date"
                value={f.date}
                onChange={(e) => set("date", e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#DCEAF5] px-3 py-2.5"
              />
            </label>
            <label className="text-xs font-semibold text-[#315675]">
              Type
              <select
                value={f.type}
                onChange={(e) => {
                  set("type", e.target.value);
                  set(
                    "category",
                    e.target.value === "Income"
                      ? "Tuition Fees"
                      : "Maintenance",
                  );
                }}
                className="mt-1.5 w-full rounded-xl border border-[#DCEAF5] bg-white px-3 py-2.5"
              >
                <option>Income</option>
                <option>Expense</option>
              </select>
            </label>
            <label className="text-xs font-semibold text-[#315675] sm:col-span-2">
              Description *
              <input
                required
                value={f.description}
                onChange={(e) => set("description", e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#DCEAF5] px-3 py-2.5"
                placeholder="Transaction description"
              />
            </label>
            <label className="text-xs font-semibold text-[#315675]">
              Category
              <select
                value={f.category}
                onChange={(e) => set("category", e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#DCEAF5] bg-white px-3 py-2.5"
              >
                {CATEGORIES.filter((c) =>
                  f.type === "Income"
                    ? [
                        "Tuition Fees",
                        "Course Fees",
                        "Other Income",
                        "Other",
                      ].includes(c)
                    : [
                        "Salary",
                        "Maintenance",
                        "Software",
                        "Utilities",
                        "Other",
                      ].includes(c),
                ).map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="text-xs font-semibold text-[#315675]">
              Amount (USD) *
              <input
                required
                type="number"
                min="0.01"
                step="0.01"
                value={f.amount}
                onChange={(e) => set("amount", e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#DCEAF5] px-3 py-2.5"
              />
            </label>
            <label className="text-xs font-semibold text-[#315675]">
              Status
              <select
                value={f.status}
                onChange={(e) => set("status", e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#DCEAF5] bg-white px-3 py-2.5"
              >
                <option>Completed</option>
                <option>Pending</option>
                <option>Cancelled</option>
              </select>
            </label>
            <label className="text-xs font-semibold text-[#315675]">
              Payment Method
              <select
                value={f.paymentMethod}
                onChange={(e) => set("paymentMethod", e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#DCEAF5] bg-white px-3 py-2.5"
              >
                <option>Bank Transfer</option>
                <option>Card</option>
                <option>Cash</option>
                <option>Mobile Payment</option>
              </select>
            </label>
            <label className="text-xs font-semibold text-[#315675] sm:col-span-2">
              Reference
              <input
                value={f.reference}
                onChange={(e) => set("reference", e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#DCEAF5] px-3 py-2.5"
              />
            </label>
            <label className="text-xs font-semibold text-[#315675] sm:col-span-2">
              Notes
              <textarea
                rows="2"
                value={f.notes}
                onChange={(e) => set("notes", e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#DCEAF5] px-3 py-2.5"
              />
            </label>
          </div>
          {error && (
            <p className="flex gap-2 rounded-xl bg-red-50 p-3 text-xs text-red-600">
              <AlertCircle size={15} />
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2 border-t pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border px-4 py-2 text-xs"
            >
              Cancel
            </button>
            <button className="flex items-center gap-2 rounded-xl bg-[#3695DA] px-5 py-2 text-xs font-semibold text-white">
              <Save size={15} />
              Save Transaction
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function TransactionsPayments() {
  const [items, setItems] = useState(read),
    [search, setSearch] = useState(""),
    [type, setType] = useState("All"),
    [status, setStatus] = useState("All"),
    [months, setMonths] = useState("6"),
    [open, setOpen] = useState(false),
    [editing, setEditing] = useState(null),
    [view, setView] = useState(null),
    [error, setError] = useState("");
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.error(e);
    }
  }, [items]);
  useEffect(() => {
    const sync = (e) => {
      if (e.key && e.key !== STORAGE_KEY) return;
      setItems(read());
    };
    window.addEventListener("storage", sync);
    window.addEventListener("edusphere-data-updated", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("edusphere-data-updated", sync);
    };
  }, []);
  const done = useMemo(
    () => items.filter((x) => x.status === "Completed"),
    [items],
  );
  const totals = useMemo(() => {
    const income = done
        .filter((x) => x.type === "Income")
        .reduce((s, x) => s + Number(x.amount), 0),
      expense = done
        .filter((x) => x.type === "Expense")
        .reduce((s, x) => s + Number(x.amount), 0);
    const d = new Date();
    const month = done
      .filter(
        (x) =>
          x.type === "Income" &&
          x.date?.slice(0, 7) ===
            `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
      )
      .reduce((s, x) => s + Number(x.amount), 0);
    return { income, expense, balance: income - expense, month };
  }, [done]);
  const chart = useMemo(
    () =>
      Array.from({ length: Number(months) }, (_, i) => {
        const d = new Date();
        d.setDate(1);
        d.setMonth(d.getMonth() - (Number(months) - 1 - i));
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        const a = done.filter((x) => x.date?.slice(0, 7) === key);
        return {
          label: d.toLocaleDateString("en-US", { month: "short" }),
          income: a
            .filter((x) => x.type === "Income")
            .reduce((s, x) => s + Number(x.amount), 0),
          expense: a
            .filter((x) => x.type === "Expense")
            .reduce((s, x) => s + Number(x.amount), 0),
        };
      }),
    [done, months],
  );
  const max = Math.max(1, ...chart.flatMap((x) => [x.income, x.expense]));
  const categories = useMemo(
    () =>
      ["Tuition Fees", "Course Fees", "Other Income"]
        .map((name) => ({
          name,
          value: done
            .filter((x) => x.type === "Income" && x.category === name)
            .reduce((s, x) => s + Number(x.amount), 0),
        }))
        .filter((x) => x.value > 0),
    [done],
  );
  const catTotal = categories.reduce((s, x) => s + x.value, 0);
  let pos = 0;
  const palette = ["#55AEEF", "#4CCDB6", "#F6C58F"];
  const gradient = categories.length
    ? `conic-gradient(${categories
        .map((x, i) => {
          const start = pos;
          pos += (x.value / catTotal) * 100;
          return `${palette[i % 3]} ${start}% ${pos}%`;
        })
        .join(",")})`
    : "#E8F1F8";
  const filtered = useMemo(
    () =>
      items
        .filter(
          (x) =>
            (!search ||
              [x.description, x.category, x.reference, x.paymentMethod].some(
                (v) =>
                  String(v || "")
                    .toLowerCase()
                    .includes(search.toLowerCase()),
              )) &&
            (type === "All" || x.type === type) &&
            (status === "All" || x.status === status),
        )
        .sort((a, b) => String(b.date).localeCompare(String(a.date))),
    [items, search, type, status],
  );
  const save = (f) => {
    const amount = Number(f.amount);
    if (
      !f.date ||
      !f.description.trim() ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      setError("Enter a valid date, description and amount greater than zero.");
      return;
    }
    const row = {
      ...f,
      id: editing?.id || id(),
      description: f.description.trim(),
      amount,
      reference: f.reference.trim(),
      notes: f.notes.trim(),
      updatedAt: new Date().toISOString(),
    };
    setItems((p) =>
      editing ? p.map((x) => (x.id === editing.id ? row : x)) : [row, ...p],
    );
    setOpen(false);
    setEditing(null);
    setError("");
  };
  const exportCSV = () => {
    const rows = [
      [
        "Date",
        "Description",
        "Type",
        "Category",
        "Amount",
        "Status",
        "Payment Method",
        "Reference",
      ],
      ...filtered.map((x) => [
        x.date,
        x.description,
        x.type,
        x.category,
        x.amount,
        x.status,
        x.paymentMethod,
        x.reference,
      ]),
    ];
    const csv = rows
      .map((r) =>
        r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","),
      )
      .join("\\n");
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "edusphere-transactions.csv";
    a.click();
    URL.revokeObjectURL(url);
  };
  const remove = (id) => {
    if (window.confirm("Delete this transaction?"))
      setItems((p) => p.filter((x) => x.id !== id));
  };
  return (
    <AdminLayout>
      <div className="space-y-4 bg-[#F4F9FE] pb-6">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#EAF5FF] via-[#F5FAFF] to-[#E9F4FF] px-5 py-5">
          <div className="flex items-center gap-4">
            <div className="grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-[#69C7F1] to-[#348ED2] text-white shadow">
              <CreditCard size={31} />
            </div>
            <div>
              <p className="text-sm text-[#3695DA]">Finance Management</p>
              <h1 className="text-2xl font-bold text-[#123E70] sm:text-[28px]">
                Transactions &amp; Payments
              </h1>
              <p className="mt-1 text-sm text-[#315F8A]">
                Manage financial transactions and payments
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={exportCSV}
              className="flex items-center gap-2 rounded-xl border border-[#B9DDF6] bg-white px-4 py-3 text-sm font-semibold text-[#287DBB]"
            >
              <Download size={16} />
              Export CSV
            </button>
            <button
              onClick={() => {
                setEditing(null);
                setError("");
                setOpen(true);
              }}
              className="flex items-center gap-2 rounded-xl bg-[#3695DA] px-5 py-3 text-sm font-semibold text-white"
            >
              <Plus size={17} />
              New Transaction
            </button>
          </div>
        </header>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-4">
          <Stat
            title="Total Revenue"
            value={money(totals.income)}
            sub="Completed income"
            Icon={Wallet}
            tone="bg-[#E8F5FF] text-[#3695DA]"
          />
          <Stat
            title="Total Expenses"
            value={money(totals.expense)}
            sub="Completed expenses"
            Icon={CreditCard}
            tone="bg-[#FFF3E6] text-[#E8A04D]"
          />
          <Stat
            title="Balance"
            value={money(totals.balance)}
            sub="Revenue minus expenses"
            Icon={Scale}
            tone="bg-[#E4FAF4] text-[#35B99E]"
          />
          <Stat
            title="This Month"
            value={money(totals.month)}
            sub="Income this month"
            Icon={BarChart3}
            tone="bg-[#EAF4FF] text-[#4D9DDB]"
          />
        </div>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.55fr_1fr]">
          <section className="rounded-2xl border border-[#E5EFF7] bg-white p-4 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-bold text-[#123E70]">
                <BarChart3 className="text-[#3695DA}" />
                Financial Overview
              </h2>
              <select
                value={months}
                onChange={(e) => setMonths(e.target.value)}
                className="rounded-xl border border-[#DCEAF5] px-3 py-2 text-xs"
              >
                <option value="6">Last 6 Months</option>
                <option value="3">Last 3 Months</option>
                <option value="12">Last 12 Months</option>
              </select>
            </div>
            <div className="mb-3 flex justify-center gap-5 text-xs text-[#54718B]">
              <span>🔵 Revenue</span>
              <span>🟠 Expenses</span>
            </div>
            <div className="flex h-56 items-end justify-around border-b border-l border-[#D9E7F2] bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_43px,#EAF1F7_44px)] px-3">
              {chart.map((m) => (
                <div
                  key={m.label}
                  className="flex h-full flex-1 items-end justify-center gap-1 pb-0"
                >
                  <div
                    title={money(m.income)}
                    className="w-[22%] max-w-9 rounded-t bg-[#62B6EF]"
                    style={{ height: `${Math.max(1, (m.income / max) * 82)}%` }}
                  />
                  <div
                    title={money(m.expense)}
                    className="w-[22%] max-w-9 rounded-t bg-[#F5C18D]"
                    style={{
                      height: `${Math.max(1, (m.expense / max) * 82)}%`,
                    }}
                  />
                  <span className="absolute translate-y-7 text-[11px] text-[#315675]">
                    {m.label}
                  </span>
                </div>
              ))}
            </div>
          </section>
          <section className="rounded-2xl border border-[#E5EFF7] bg-white p-4 shadow-sm">
            <h2 className="mb-5 flex items-center gap-2 font-bold text-[#123E70]">
              <Users className="text-[#3695DA}" />
              Transaction Summary
            </h2>
            <div className="flex flex-wrap items-center justify-center gap-5 py-3">
              <div
                className="relative h-44 w-44 shrink-0 rounded-full"
                style={{ background: gradient }}
              >
                <div className="absolute inset-[18%] grid place-content-center rounded-full bg-white text-center">
                  <b className="text-xl text-[#123E70]">{money(catTotal)}</b>
                  <span className="text-xs text-[#315675]">Revenue</span>
                </div>
              </div>
              <div className="min-w-[140px] flex-1 space-y-4">
                {categories.length ? (
                  categories.map((x, i) => (
                    <div
                      key={x.name}
                      className="flex justify-between gap-2 text-xs text-[#315675]"
                    >
                      <span className="flex items-center gap-2">
                        <i
                          className="h-3 w-3 rounded-full"
                          style={{ background: palette[i % 3] }}
                        />
                        {x.name}
                      </span>
                      <b>{((x.value / (catTotal || 1)) * 100).toFixed(1)}%</b>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-[#8298AA]">
                    No completed income transactions yet.
                  </p>
                )}
              </div>
            </div>
          </section>
        </div>
        <section className="overflow-hidden rounded-2xl border border-[#E5EFF7] bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 pb-3 pt-4">
            <h2 className="flex items-center gap-2 font-bold text-[#123E70]">
              <BarChart3 className="text-[#3695DA}" />
              Recent Transactions
            </h2>
            <span className="rounded-lg bg-[#EEF7FE] px-3 py-1.5 text-xs font-semibold text-[#3488C7]">
              {filtered.length} records
            </span>
          </div>
          <div className="flex flex-wrap gap-2 border-b border-[#EAF1F7] px-4 pb-3">
            <div className="relative min-w-[190px] flex-1">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#86A0B5]"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search transactions..."
                className="w-full rounded-xl border border-[#DCEAF5] py-2 pl-9 pr-3 text-xs outline-none"
              />
            </div>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="rounded-xl border border-[#DCEAF5] bg-white px-3 py-2 text-xs"
            >
              <option>All</option>
              <option>Income</option>
              <option>Expense</option>
            </select>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-xl border border-[#DCEAF5] bg-white px-3 py-2 text-xs"
            >
              <option>All</option>
              <option>Completed</option>
              <option>Pending</option>
              <option>Cancelled</option>
            </select>
          </div>
          {filtered.length === 0 ? (
            <div className="p-12 text-center">
              <CreditCard className="mx-auto mb-2 text-[#9AB6CC]" size={32} />
              <p className="text-sm font-semibold text-[#315675]">
                No transactions found
              </p>
              <p className="mt-1 text-xs text-[#8298AA]">
                Add a transaction or change your filters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-[#EFF7FD] text-[11px] font-semibold text-[#123E70]">
                  <tr>
                    {[
                      "Date",
                      "Description",
                      "Type",
                      "Amount",
                      "Status",
                      "Action",
                    ].map((x) => (
                      <th key={x} className="px-4 py-3">
                        {x}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF3F8]">
                  {filtered.map((t) => (
                    <tr
                      key={t.id}
                      className="text-xs text-[#315675] hover:bg-[#F8FBFE]"
                    >
                      <td className="whitespace-nowrap px-4 py-3">{t.date}</td>
                      <td className="px-4 py-3">
                        <b className="text-[#234F78]">{t.description}</b>
                        <p className="mt-0.5 text-[10px] text-[#8AA0B2]">
                          {t.category}
                          {t.reference ? ` · ${t.reference}` : ""}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-3 py-1 text-[10px] font-semibold ${t.type === "Income" ? "bg-[#E2F8F1] text-[#169B78]" : "bg-[#FFF0E9] text-[#D97855]"}`}
                        >
                          {t.type}
                        </span>
                      </td>
                      <td
                        className={`whitespace-nowrap px-4 py-3 font-semibold ${t.type === "Income" ? "text-[#168F70]" : "text-[#D47A53]"}`}
                      >
                        {t.type === "Income" ? "+" : "−"} {money(t.amount)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-3 py-1 text-[10px] font-semibold ${t.status === "Completed" ? "bg-[#E2F8F1] text-[#169B78]" : t.status === "Pending" ? "bg-[#FFF5E5] text-[#B77C26]" : "bg-[#FCEAEA] text-[#C45B5B]"}`}
                        >
                          {t.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1.5">
                          <button
                            title="View"
                            onClick={() => setView(t)}
                            className="rounded-lg border border-[#DCEAF5] p-2 text-[#3695DA]"
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            title="Edit"
                            onClick={() => {
                              setEditing(t);
                              setError("");
                              setOpen(true);
                            }}
                            className="rounded-lg border border-[#DCEAF5] p-2 text-[#3695DA]"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            title="Delete"
                            onClick={() => remove(t.id)}
                            className="rounded-lg border border-[#F4DEDE] p-2 text-[#C45B5B]"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
      <Modal
        open={open}
        initial={
          editing ? { ...editing, amount: String(editing.amount) } : blank
        }
        onClose={() => {
          setOpen(false);
          setEditing(null);
          setError("");
        }}
        onSave={save}
        error={error}
      />
      {view && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#102D4D]/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex justify-between">
              <h3 className="font-bold text-[#123E70]">Transaction Details</h3>
              <button
                onClick={() => setView(null)}
                className="rounded-lg bg-[#EEF6FC] p-2 text-[#477FAE]"
              >
                <X size={17} />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              {[
                ["Description", view.description],
                ["Date", view.date],
                ["Type", view.type],
                ["Category", view.category],
                ["Amount", money(view.amount)],
                ["Status", view.status],
                ["Payment Method", view.paymentMethod],
                ["Reference", view.reference || "—"],
                ["Notes", view.notes || "—"],
              ].map(([k, v]) => (
                <div
                  key={k}
                  className="flex justify-between gap-4 border-b border-[#EDF3F8] pb-2"
                >
                  <span className="text-[#8298AA]">{k}</span>
                  <b className="text-right text-[#315675]">{v}</b>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
