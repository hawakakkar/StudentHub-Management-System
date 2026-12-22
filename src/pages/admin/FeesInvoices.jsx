import React, { useEffect, useMemo, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import {
  Wallet,
  CreditCard,
  Hourglass,
  Users,
  Plus,
  Eye,
  Search,
  X,
  Save,
  FileText,
  Zap,
  List,
  BarChart3,
  AlertCircle,
  Download,
  Trash2,
  Pencil,
  Receipt,
} from "lucide-react";

const STORAGE_KEY = "edusphere_fees_invoices_v1";
const PAYMENT_KEY = "edusphere_fee_payments_v1";
const TRANSACTION_KEY = "edusphere_transactions_v1";

const money = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const today = () => new Date().toISOString().slice(0, 10);

const makeId = () =>
  `INV-${Date.now().toString().slice(-6)}-${Math.random()
    .toString(36)
    .slice(2, 5)
    .toUpperCase()}`;

const normalizeText = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

const readArray = (key) => {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
};

const seedInvoices = () => [
  {
    id: "INV-000482",
    student: "Ahmad Rahimi",
    studentId: "STU-1001",
    description: "Mathematics Course Fee",
    amount: 250,
    paidAmount: 250,
    status: "Paid",
    date: "2026-06-12",
    dueDate: "2026-06-20",
    createdAt: new Date().toISOString(),
  },
  {
    id: "INV-000481",
    student: "Maryam Farahani",
    studentId: "STU-1002",
    description: "Programming Course Fee",
    amount: 180,
    paidAmount: 0,
    status: "Pending",
    date: "2026-06-11",
    dueDate: "2026-06-25",
    createdAt: new Date().toISOString(),
  },
  {
    id: "INV-000480",
    student: "Saeed Kazemi",
    studentId: "STU-1003",
    description: "Physics Course Fee",
    amount: 220,
    paidAmount: 220,
    status: "Paid",
    date: "2026-06-10",
    dueDate: "2026-06-18",
    createdAt: new Date().toISOString(),
  },
];

const statusClass = {
  Paid: "bg-[#E3F5EF] text-[#249B79]",
  Pending: "bg-[#FFF2DF] text-[#C88732]",
  Overdue: "bg-[#FCE8E8] text-[#D65B5B]",
  Partial: "bg-[#EAF2FC] text-[#397FB9]",
};

const StatusPill = ({ status }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
      statusClass[status] || statusClass.Pending
    }`}
  >
    <span className="h-1.5 w-1.5 rounded-full bg-current" />
    {status}
  </span>
);

const StatCard = ({ title, value, trend, icon: Icon, tone }) => (
  <div className="rounded-2xl border border-[#E5EEF6] bg-white p-4 shadow-[0_4px_18px_rgba(40,100,150,0.06)]">
    <div className="flex items-center justify-between gap-3">
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${tone}`}
      >
        <Icon className="h-6 w-6" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-[#52718D]">{title}</p>
        <p className="mt-1 truncate text-[22px] font-bold text-[#123F73]">
          {value}
        </p>
        <p className="mt-0.5 text-[10px] text-[#299A7C]">{trend}</p>
      </div>
      <svg
        viewBox="0 0 90 42"
        className="hidden h-10 w-20 sm:block"
        aria-hidden="true"
      >
        <path
          d="M2 34 C14 30 16 15 27 22 S43 29 52 13 S67 19 75 8 S84 12 88 3"
          fill="none"
          stroke="#70B9E9"
          strokeWidth="2"
        />
      </svg>
    </div>
  </div>
);

const initialForm = {
  student: "",
  studentId: "",
  description: "",
  amount: "",
  paidAmount: "0",
  date: today(),
  dueDate: "",
};

export default function FeesInvoices() {
  const [invoices, setInvoices] = useState(() => {
    const saved = readArray(STORAGE_KEY);

    const removedCourses = ["English Course Fee", "Web Development Fee"];

    return saved.length
      ? saved.filter(
          (invoice) =>
            !removedCourses.includes(String(invoice.description || "").trim()),
        )
      : seedInvoices();
  });

  const [payments, setPayments] = useState(() => readArray(PAYMENT_KEY));
  const [modal, setModal] = useState(false);
  const [paymentModal, setPaymentModal] = useState(false);
  const [viewInvoice, setViewInvoice] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);

  const [paymentForm, setPaymentForm] = useState({
    invoiceId: "",
    amount: "",
    date: today(),
    method: "Cash",
    note: "",
  });

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState("");
  const [transactionVersion, setTransactionVersion] = useState(0);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(invoices));
  }, [invoices]);

  useEffect(() => {
    localStorage.setItem(PAYMENT_KEY, JSON.stringify(payments));
  }, [payments]);

  // Synchronize with Transactions & Payments.
  useEffect(() => {
    const syncTransactions = (event) => {
      if (event?.key && event.key !== TRANSACTION_KEY) return;
      setTransactionVersion((version) => version + 1);
    };

    window.addEventListener("storage", syncTransactions);
    window.addEventListener("edusphere-data-updated", syncTransactions);

    return () => {
      window.removeEventListener("storage", syncTransactions);
      window.removeEventListener("edusphere-data-updated", syncTransactions);
    };
  }, []);

  // Transactions are used for chart and payment history.
  // Paid Amount in the invoice table is now read from the invoice itself.
  const transactions = useMemo(
    () => readArray(TRANSACTION_KEY),
    [transactionVersion],
  );

  // Calculate balances and statuses from the manually saved Paid Amount.
  const normalizedInvoices = useMemo(
    () =>
      invoices.map((invoice) => {
        const amount = Math.max(0, Number(invoice.amount) || 0);

        const paidAmount = Math.max(0, Number(invoice.paidAmount) || 0);

        const balance = Math.max(0, amount - paidAmount);
        const overpayment = Math.max(0, paidAmount - amount);

        const dueDate = String(invoice.dueDate || "").slice(0, 10);
        const currentDate = today();

        let status = "Pending";

        if (amount > 0 && paidAmount >= amount) {
          status = "Paid";
        } else if (dueDate && dueDate < currentDate) {
          status = "Overdue";
        } else if (paidAmount > 0) {
          status = "Partial";
        }

        const linkedTransactions = transactions.filter((transaction) => {
          const isValidPayment =
            transaction.type === "Income" && transaction.status === "Completed";

          if (!isValidPayment) return false;

          const referenceMatches =
            String(transaction.reference || "").trim() ===
            String(invoice.id || "").trim();

          const descriptionMatches =
            normalizeText(transaction.description) ===
            normalizeText(invoice.description);

          return referenceMatches || descriptionMatches;
        });

        return {
          ...invoice,
          amount,
          paidAmount,
          balance,
          overpayment,
          status,
          linkedTransactions,
        };
      }),
    [invoices, transactions],
  );

  const stats = useMemo(() => {
    const total = normalizedInvoices.reduce(
      (sum, item) => sum + item.amount,
      0,
    );

    const paid = normalizedInvoices.reduce(
      (sum, item) => sum + item.paidAmount,
      0,
    );

    const pending = normalizedInvoices.reduce(
      (sum, item) => sum + item.balance,
      0,
    );

    const overpayment = normalizedInvoices.reduce(
      (sum, item) => sum + item.overpayment,
      0,
    );

    return {
      total,
      paid,
      pending,
      overpayment,
      count: normalizedInvoices.length,
    };
  }, [normalizedInvoices]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return normalizedInvoices.filter((item) => {
      const matchesQuery = [
        item.id,
        item.student,
        item.studentId,
        item.description,
      ].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(q),
      );

      return matchesQuery && (filter === "All" || item.status === filter);
    });
  }, [normalizedInvoices, query, filter]);

  const chartData = useMemo(() => {
    const monthKeys = [
      ...new Set(
        [
          ...normalizedInvoices.map((item) =>
            String(item.date || "").slice(0, 7),
          ),
          ...transactions
            .filter(
              (item) => item.type === "Income" && item.status === "Completed",
            )
            .map((item) => String(item.date || "").slice(0, 7)),
        ].filter((key) => /^\d{4}-\d{2}$/.test(key)),
      ),
    ].sort();

    const current = new Date();
    const currentKey = `${current.getFullYear()}-${String(
      current.getMonth() + 1,
    ).padStart(2, "0")}`;

    if (!monthKeys.includes(currentKey)) monthKeys.push(currentKey);

    const keys = monthKeys.slice(-6);

    return keys.map((key) => {
      const date = new Date(`${key}-01T00:00:00`);

      const collected = transactions
        .filter(
          (item) =>
            item.type === "Income" &&
            item.status === "Completed" &&
            String(item.date || "").slice(0, 7) === key,
        )
        .reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

      const due = normalizedInvoices
        .filter((item) => String(item.date || "").slice(0, 7) === key)
        .reduce((sum, item) => sum + item.balance, 0);

      return {
        label: date.toLocaleDateString("en-US", { month: "short" }),
        collected,
        due,
      };
    });
  }, [normalizedInvoices, transactions]);

  const statusCounts = useMemo(
    () => ({
      Paid: normalizedInvoices.filter((x) => x.status === "Paid").length,
      Partial: normalizedInvoices.filter((x) => x.status === "Partial").length,
      Pending: normalizedInvoices.filter((x) => x.status === "Pending").length,
      Overdue: normalizedInvoices.filter((x) => x.status === "Overdue").length,
    }),
    [normalizedInvoices],
  );

  const openCreate = () => {
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setModal(true);
  };

  const openEdit = (invoice) => {
    setEditingId(invoice.id);

    setForm({
      student: invoice.student || "",
      studentId: invoice.studentId || "",
      description: invoice.description || "",
      amount: String(invoice.amount ?? ""),
      paidAmount: String(invoice.paidAmount ?? 0),
      date: invoice.date || today(),
      dueDate: invoice.dueDate || "",
    });

    setError("");
    setModal(true);
  };

  const saveInvoice = (event) => {
    event.preventDefault();

    const amount = Number(form.amount);
    const paidAmount = Number(form.paidAmount);

    if (!form.student.trim() || !form.description.trim()) {
      setError("Student name and description are required.");
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Please enter an amount greater than zero.");
      return;
    }

    if (!Number.isFinite(paidAmount) || paidAmount < 0) {
      setError("Please enter a valid paid amount.");
      return;
    }

    if (!form.date || (form.dueDate && form.dueDate < form.date)) {
      setError("Please check the invoice and due dates.");
      return;
    }

    if (editingId) {
      setInvoices((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                student: form.student.trim(),
                studentId: form.studentId.trim(),
                description: form.description.trim(),
                amount,
                paidAmount,
                date: form.date,
                dueDate: form.dueDate,
                updatedAt: new Date().toISOString(),
              }
            : item,
        ),
      );
    } else {
      setInvoices((prev) => [
        {
          id: makeId(),
          student: form.student.trim(),
          studentId: form.studentId.trim(),
          description: form.description.trim(),
          amount,
          paidAmount,
          status: "Pending",
          date: form.date,
          dueDate: form.dueDate,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
    }

    setModal(false);
  };

  const openPayment = (invoice = null) => {
    const target =
      invoice || normalizedInvoices.find((item) => item.balance > 0);

    if (!target) {
      setError("There are no outstanding invoice balances.");
      return;
    }

    setPaymentForm({
      invoiceId: target.id,
      amount: target.balance > 0 ? String(target.balance) : "",
      date: today(),
      method: "Cash",
      note: "",
    });

    setError("");
    setPaymentModal(true);
  };

  // Save payment in Transactions & Payments and update invoice Paid Amount.
  // Overpayments are allowed.
  const savePayment = (event) => {
    event.preventDefault();

    const invoice = normalizedInvoices.find(
      (item) => item.id === paymentForm.invoiceId,
    );

    const amount = Number(paymentForm.amount);

    if (!invoice) {
      setError("Please select a valid invoice.");
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Please enter a payment amount greater than zero.");
      return;
    }

    if (!paymentForm.date) {
      setError("Please select a payment date.");
      return;
    }

    const transactionRows = readArray(TRANSACTION_KEY);

    transactionRows.unshift({
      id: `txn_invoice_${Date.now()}`,
      date: paymentForm.date,
      description: invoice.description,
      type: "Income",
      category: "Course Fees",
      amount,
      status: "Completed",
      paymentMethod: paymentForm.method,
      reference: invoice.id,
      notes: paymentForm.note.trim(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    localStorage.setItem(TRANSACTION_KEY, JSON.stringify(transactionRows));

    // Update the manually stored Paid Amount on this invoice.
    setInvoices((prev) =>
      prev.map((item) =>
        item.id === invoice.id
          ? {
              ...item,
              paidAmount: (Number(item.paidAmount) || 0) + amount,
              updatedAt: new Date().toISOString(),
            }
          : item,
      ),
    );

    setTransactionVersion((version) => version + 1);

    window.dispatchEvent(new Event("edusphere-data-updated"));

    // Keep the old payment history store for compatibility.
    setPayments((prev) => [
      {
        id: `PAY-${Date.now()}`,
        invoiceId: invoice.id,
        student: invoice.student,
        amount,
        date: paymentForm.date,
        method: paymentForm.method,
        note: paymentForm.note.trim(),
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);

    setPaymentModal(false);
  };

  const deleteInvoice = (id) => {
    if (!window.confirm("Delete this invoice and its payment history?")) return;

    setInvoices((prev) => prev.filter((item) => item.id !== id));
    setPayments((prev) => prev.filter((item) => item.invoiceId !== id));

    if (viewInvoice?.id === id) setViewInvoice(null);
  };

  const exportCsv = () => {
    const rows = [
      [
        "Invoice #",
        "Student",
        "Student ID",
        "Description",
        "Amount",
        "Paid",
        "Balance Due",
        "Overpayment",
        "Status",
        "Date",
        "Due Date",
      ],
      ...normalizedInvoices.map((x) => [
        x.id,
        x.student,
        x.studentId,
        x.description,
        x.amount,
        x.paidAmount,
        x.balance,
        x.overpayment,
        x.status,
        x.date,
        x.dueDate,
      ]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`)
          .join(","),
      )
      .join("\n");

    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8;" }),
    );

    const link = document.createElement("a");
    link.href = url;
    link.download = "edusphere-invoices.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const maxChart = Math.max(
    1,
    ...chartData.flatMap((x) => [x.collected, x.due]),
  );

  const paidPercent = stats.total
    ? Math.min(100, Math.round((stats.paid / stats.total) * 1000) / 10)
    : 0;

  const pendingPercent = stats.total
    ? Math.round((stats.pending / stats.total) * 1000) / 10
    : 0;

  const overduePercent = stats.total
    ? Math.max(
        0,
        Math.round(
          (normalizedInvoices
            .filter((x) => x.status === "Overdue")
            .reduce((sum, x) => sum + x.balance, 0) /
            stats.total) *
            1000,
        ) / 10,
      )
    : 0;

  return (
    <AdminLayout>
      <div className="min-h-full space-y-4 bg-[#F4F9FE] p-1 text-[#123F73]">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#EFF7FF] via-white to-[#EAF4FE] px-4 py-5">
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#70C5EF] to-[#328ED4] text-white shadow-lg shadow-blue-200">
              <FileText className="h-10 w-10" />
            </div>

            <div>
              <p className="text-sm font-medium text-[#3996D5]">
                Finance Management
              </p>
              <h1 className="mt-0.5 text-2xl font-bold text-[#123F73]">
                Fees &amp; Invoices
              </h1>
              <p className="mt-1 text-sm text-[#426A91]">
                Manage student fees and invoices
              </p>
            </div>
          </div>

          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-[#3999DF] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-blue-200 transition hover:bg-[#247FC4]"
          >
            <Plus className="h-4 w-4" /> Create Invoice
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Fees"
            value={money(stats.total)}
            trend={`${stats.count} invoices recorded`}
            icon={Wallet}
            tone="bg-[#E8F4FF] text-[#3999DF]"
          />

          <StatCard
            title="Paid Amount"
            value={money(stats.paid)}
            trend={`${paidPercent}% of total fees`}
            icon={CreditCard}
            tone="bg-[#FFF3E4] text-[#E9A044]"
          />

          <StatCard
            title="Pending Amount"
            value={money(stats.pending)}
            trend={`${pendingPercent}% outstanding`}
            icon={Hourglass}
            tone="bg-[#E5FAF4] text-[#36B99A]"
          />

          <StatCard
            title="Total Invoices"
            value={stats.count.toLocaleString("en-US")}
            trend={`${statusCounts.Overdue} overdue invoices`}
            icon={Users}
            tone="bg-[#EAF3FF] text-[#438FCB]"
          />
        </div>

        {stats.overpayment > 0 && (
          <div className="rounded-xl border border-[#DCEAF5] bg-white p-4">
            <p className="text-xs font-semibold text-[#52718D]">
              Total Overpayment
            </p>
            <p className="mt-1 text-xl font-bold text-[#249B79]">
              {money(stats.overpayment)}
            </p>
            <p className="mt-1 text-xs text-[#7893AA]">
              Extra money received above invoice amounts.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.6fr_1fr]">
          <section className="rounded-2xl border border-[#E4EEF8] bg-white p-4 shadow-[0_4px_18px_rgba(40,100,150,0.06)]">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-bold">
                <BarChart3 className="h-5 w-5 text-[#3999DF]" /> Fees Overview
              </h2>

              <span className="rounded-lg border border-[#E2EDF8] bg-[#F8FBFF] px-3 py-2 text-xs text-[#426A91]">
                Last 6 Months
              </span>
            </div>

            <div className="mb-3 flex items-center justify-center gap-5 text-xs text-[#426A91]">
              <span className="flex items-center gap-2">
                <i className="h-2.5 w-2.5 rounded-full bg-[#61B5EA]" />
                Collected
              </span>

              <span className="flex items-center gap-2">
                <i className="h-2.5 w-2.5 rounded-full bg-[#F4BE7C]" />
                Due
              </span>
            </div>

            <div className="relative flex h-48">
              <div className="flex flex-col justify-between pb-7 pr-2 text-[11px] text-[#426A91]">
                {[4, 3, 2, 1, 0].map((n) => (
                  <span key={n}>
                    {money((maxChart * n) / 4).replace(".00", "")}
                  </span>
                ))}
              </div>

              <div className="relative grid flex-1 grid-cols-6 items-end gap-3 border-b border-l border-[#DCEAF6] px-3">
                {[0, 1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="pointer-events-none absolute left-0 right-0 border-t border-dashed border-[#E8F0F7]"
                    style={{ bottom: `${28 + n * 25}%` }}
                  />
                ))}

                {chartData.map((item) => (
                  <div
                    key={item.label}
                    className="relative z-10 flex h-full flex-col items-center justify-end gap-2"
                  >
                    <div className="flex h-[calc(100%-24px)] w-full items-end justify-center gap-1">
                      <div
                        title={`Collected ${money(item.collected)}`}
                        className="w-1/2 max-w-8 rounded-t-sm bg-[#65B8EA]"
                        style={{
                          height: `${Math.max(
                            2,
                            (item.collected / maxChart) * 100,
                          )}%`,
                        }}
                      />

                      <div
                        title={`Due ${money(item.due)}`}
                        className="w-1/2 max-w-8 rounded-t-sm bg-[#F5C58D]"
                        style={{
                          height: `${Math.max(
                            2,
                            (item.due / maxChart) * 100,
                          )}%`,
                        }}
                      />
                    </div>

                    <span className="pb-1 text-[11px] text-[#426A91]">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {stats.count === 0 && (
              <p className="mt-2 text-center text-xs text-[#8AA1B5]">
                Create invoices to see financial activity.
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-[#E4EEF8] bg-white p-4 shadow-[0_4px_18px_rgba(40,100,150,0.06)]">
            <h2 className="mb-5 flex items-center gap-2 text-base font-bold">
              <Receipt className="h-5 w-5 text-[#3999DF]" /> Invoice Status
            </h2>

            <div className="flex flex-wrap items-center justify-center gap-5 py-2">
              <div
                className="relative flex h-40 w-40 items-center justify-center rounded-full"
                style={{
                  background: `conic-gradient(#60B5E9 0 ${paidPercent}%, #F4BE7C ${paidPercent}% ${Math.min(
                    100,
                    paidPercent + pendingPercent,
                  )}%, #B695E9 ${Math.min(
                    100,
                    paidPercent + pendingPercent,
                  )}% 100%)`,
                }}
              >
                <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white">
                  <strong className="text-2xl text-[#123F73]">
                    {stats.count}
                  </strong>
                  <span className="text-xs text-[#52718D]">Total Invoices</span>
                </div>
              </div>

              <div className="space-y-4 text-xs">
                <div className="flex min-w-32 items-center justify-between gap-5">
                  <span className="flex items-center gap-2">
                    <i className="h-2.5 w-2.5 rounded-full bg-[#60B5E9]" />
                    Paid
                  </span>
                  <b>
                    {paidPercent}% ({statusCounts.Paid})
                  </b>
                </div>

                <div className="flex min-w-32 items-center justify-between gap-5">
                  <span className="flex items-center gap-2">
                    <i className="h-2.5 w-2.5 rounded-full bg-[#F4BE7C]" />
                    Pending
                  </span>
                  <b>
                    {pendingPercent}% ({statusCounts.Pending})
                  </b>
                </div>

                <div className="flex min-w-32 items-center justify-between gap-5">
                  <span className="flex items-center gap-2">
                    <i className="h-2.5 w-2.5 rounded-full bg-[#B695E9]" />
                    Overdue
                  </span>
                  <b>
                    {overduePercent}% ({statusCounts.Overdue})
                  </b>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.7fr_0.8fr]">
          <section className="overflow-hidden rounded-2xl border border-[#E4EEF8] bg-white shadow-[0_4px_18px_rgba(40,100,150,0.06)]">
            <div className="flex flex-wrap items-center justify-between gap-3 p-4">
              <h2 className="flex items-center gap-2 text-base font-bold">
                <List className="h-5 w-5 text-[#3999DF]" /> Recent Invoices
              </h2>

              <button
                onClick={exportCsv}
                className="rounded-lg bg-[#EFF7FF] px-3 py-2 text-xs font-semibold text-[#3289C9] hover:bg-[#E2F1FF]"
              >
                <Download className="mr-1 inline h-3.5 w-3.5" />
                Export CSV
              </button>
            </div>

            <div className="flex flex-wrap gap-2 border-y border-[#EAF1F8] bg-[#FBFDFF] p-3">
              <div className="relative min-w-[180px] flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#82A0B9]" />

                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search invoice or student..."
                  className="w-full rounded-lg border border-[#E2EDF8] bg-white py-2 pl-9 pr-3 text-xs outline-none focus:border-[#70B8E8]"
                />
              </div>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="rounded-lg border border-[#E2EDF8] bg-white px-3 py-2 text-xs text-[#426A91] outline-none"
              >
                <option>All</option>
                <option>Paid</option>
                <option>Partial</option>
                <option>Pending</option>
                <option>Overdue</option>
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] text-left text-xs">
                <thead className="bg-[#EFF6FD] text-[#244F7C]">
                  <tr>
                    <th className="px-4 py-3">Invoice #</th>
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Description / Course</th>
                    <th className="px-4 py-3">Fee</th>
                    <th className="px-4 py-3">Paid</th>
                    <th className="px-4 py-3">Balance / Extra</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#EDF3F8]">
                  {filtered.slice(0, 8).map((item) => (
                    <tr key={item.id} className="hover:bg-[#FAFCFF]">
                      <td className="whitespace-nowrap px-4 py-3 font-semibold text-[#1A4D7D]">
                        {item.id}
                      </td>

                      <td className="px-4 py-3 font-semibold text-[#244F7C]">
                        {item.student}
                      </td>

                      <td className="px-4 py-3 text-[#52718D]">
                        {item.description || "—"}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 font-semibold">
                        {money(item.amount)}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 font-semibold text-[#249B79]">
                        {money(item.paidAmount)}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3">
                        {item.balance > 0 ? (
                          <span className="font-semibold text-[#D65B5B]">
                            Due: {money(item.balance)}
                          </span>
                        ) : item.overpayment > 0 ? (
                          <span className="font-semibold text-[#249B79]">
                            Extra: {money(item.overpayment)}
                          </span>
                        ) : (
                          <span className="text-[#52718D]">$0.00</span>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        <StatusPill status={item.status} />
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-[#52718D]">
                        {item.date || "—"}
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <button
                            title="View"
                            onClick={() => setViewInvoice(item)}
                            className="rounded-lg border border-[#E1EDF7] p-2 text-[#3999DF] hover:bg-[#EFF7FF]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>

                          <button
                            title="Edit"
                            onClick={() => openEdit(item)}
                            className="rounded-lg border border-[#E1EDF7] p-2 text-[#3999DF] hover:bg-[#EFF7FF]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>

                          <button
                            title="Delete"
                            onClick={() => deleteInvoice(item.id)}
                            className="rounded-lg border border-[#F4E2E2] p-2 text-[#D65B5B] hover:bg-[#FFF4F4]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filtered.length === 0 && (
                    <tr>
                      <td
                        colSpan="9"
                        className="px-4 py-12 text-center text-[#8AA1B5]"
                      >
                        No invoices match your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-2xl border border-[#E4EEF8] bg-white p-4 shadow-[0_4px_18px_rgba(40,100,150,0.06)]">
            <h2 className="mb-4 flex items-center gap-2 text-base font-bold">
              <Zap className="h-5 w-5 text-[#E5A23D]" /> Quick Actions
            </h2>

            <div className="space-y-2.5">
              <button
                onClick={openCreate}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#EAF4FE] px-4 py-3 text-sm font-semibold text-[#245B8E] hover:bg-[#DDEEFF]"
              >
                <FileText className="h-5 w-5 text-[#3999DF]" />
                Create Invoice
              </button>

              <button
                onClick={() => openPayment()}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#EAF4FE] px-4 py-3 text-sm font-semibold text-[#245B8E] hover:bg-[#DDEEFF]"
              >
                <CreditCard className="h-5 w-5 text-[#3999DF]" />
                Record Payment
              </button>

              <button
                onClick={() => {
                  setFilter("All");
                  setQuery("");
                }}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#EAF4FE] px-4 py-3 text-sm font-semibold text-[#245B8E] hover:bg-[#DDEEFF]"
              >
                <List className="h-5 w-5 text-[#3999DF]" />
                View All Invoices
              </button>

              <button
                onClick={exportCsv}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#EAF4FE] px-4 py-3 text-sm font-semibold text-[#245B8E] hover:bg-[#DDEEFF]"
              >
                <BarChart3 className="h-5 w-5 text-[#3999DF]" />
                Payment Reports
              </button>
            </div>

            <div className="mt-5 rounded-xl bg-[#F7FBFF] p-3">
              <p className="text-xs font-semibold text-[#245B8E]">
                Outstanding balance
              </p>

              <p className="mt-1 text-xl font-bold text-[#123F73]">
                {money(stats.pending)}
              </p>

              <p className="mt-1 text-[10px] text-[#7893AA]">
                Unpaid balance across all invoices
              </p>
            </div>

            {stats.overpayment > 0 && (
              <div className="mt-3 rounded-xl bg-[#EAF8F2] p-3">
                <p className="text-xs font-semibold text-[#249B79]">
                  Extra money received
                </p>

                <p className="mt-1 text-xl font-bold text-[#249B79]">
                  {money(stats.overpayment)}
                </p>
              </div>
            )}
          </section>
        </div>

        {(modal || paymentModal || viewInvoice) && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#102F50]/45 p-4">
            <div className="my-auto w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl">
              <div className="mb-4 flex items-center justify-between border-b border-[#E8F0F7] pb-3">
                <div>
                  <h3 className="text-lg font-bold text-[#123F73]">
                    {modal
                      ? editingId
                        ? "Edit Invoice"
                        : "Create Invoice"
                      : paymentModal
                        ? "Record Payment"
                        : "Invoice Details"}
                  </h3>

                  <p className="mt-1 text-xs text-[#7893AA]">
                    Finance Management
                  </p>
                </div>

                <button
                  onClick={() => {
                    setModal(false);
                    setPaymentModal(false);
                    setViewInvoice(null);
                    setError("");
                  }}
                  className="rounded-lg bg-[#F0F6FC] p-2 text-[#52718D]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {modal && (
                <form onSubmit={saveInvoice} className="space-y-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="text-xs font-semibold text-[#426A91]">
                      Student Name *
                      <input
                        required
                        value={form.student}
                        onChange={(e) =>
                          setForm({ ...form, student: e.target.value })
                        }
                        className="mt-1.5 w-full rounded-lg border border-[#DDEAF5] px-3 py-2.5 font-normal outline-none focus:border-[#70B8E8]"
                        placeholder="Student full name"
                      />
                    </label>

                    <label className="text-xs font-semibold text-[#426A91]">
                      Student ID
                      <input
                        value={form.studentId}
                        onChange={(e) =>
                          setForm({ ...form, studentId: e.target.value })
                        }
                        className="mt-1.5 w-full rounded-lg border border-[#DDEAF5] px-3 py-2.5 font-normal outline-none focus:border-[#70B8E8]"
                        placeholder="Optional"
                      />
                    </label>

                    <label className="text-xs font-semibold text-[#426A91] sm:col-span-2">
                      Description *
                      <input
                        required
                        value={form.description}
                        onChange={(e) =>
                          setForm({ ...form, description: e.target.value })
                        }
                        className="mt-1.5 w-full rounded-lg border border-[#DDEAF5] px-3 py-2.5 font-normal outline-none focus:border-[#70B8E8]"
                        placeholder="Course fee or other charge"
                      />
                    </label>

                    <label className="text-xs font-semibold text-[#426A91]">
                      Amount (USD) *
                      <input
                        required
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={form.amount}
                        onChange={(e) =>
                          setForm({ ...form, amount: e.target.value })
                        }
                        className="mt-1.5 w-full rounded-lg border border-[#DDEAF5] px-3 py-2.5 font-normal outline-none focus:border-[#70B8E8]"
                        placeholder="250"
                      />
                    </label>

                    <label className="text-xs font-semibold text-[#426A91]">
                      Paid Amount (USD)
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={form.paidAmount}
                        onChange={(e) =>
                          setForm({ ...form, paidAmount: e.target.value })
                        }
                        className="mt-1.5 w-full rounded-lg border border-[#DDEAF5] px-3 py-2.5 font-normal outline-none focus:border-[#70B8E8]"
                        placeholder="0"
                      />
                      <span className="mt-1 block text-[10px] font-normal text-[#7893AA]">
                        Enter the amount paid by this student.
                      </span>
                    </label>

                    <label className="text-xs font-semibold text-[#426A91]">
                      Invoice Date *
                      <input
                        required
                        type="date"
                        value={form.date}
                        onChange={(e) =>
                          setForm({ ...form, date: e.target.value })
                        }
                        className="mt-1.5 w-full rounded-lg border border-[#DDEAF5] px-3 py-2.5 font-normal outline-none focus:border-[#70B8E8]"
                      />
                    </label>

                    <label className="text-xs font-semibold text-[#426A91] sm:col-span-2">
                      Due Date
                      <input
                        type="date"
                        min={form.date}
                        value={form.dueDate}
                        onChange={(e) =>
                          setForm({ ...form, dueDate: e.target.value })
                        }
                        className="mt-1.5 w-full rounded-lg border border-[#DDEAF5] px-3 py-2.5 font-normal outline-none focus:border-[#70B8E8]"
                      />
                    </label>
                  </div>

                  {error && (
                    <p className="rounded-lg bg-[#FFF0F0] p-2.5 text-xs text-[#C65B5B]">
                      <AlertCircle className="mr-1 inline h-4 w-4" />
                      {error}
                    </p>
                  )}

                  <div className="flex justify-end gap-2 border-t border-[#E8F0F7] pt-3">
                    <button
                      type="button"
                      onClick={() => setModal(false)}
                      className="rounded-lg border border-[#DDEAF5] px-4 py-2.5 text-xs font-semibold text-[#52718D]"
                    >
                      Cancel
                    </button>

                    <button className="rounded-lg bg-[#3999DF] px-5 py-2.5 text-xs font-semibold text-white">
                      <Save className="mr-1 inline h-4 w-4" />
                      {editingId ? "Update Invoice" : "Save Invoice"}
                    </button>
                  </div>
                </form>
              )}

              {paymentModal && (
                <form onSubmit={savePayment} className="space-y-3">
                  <label className="block text-xs font-semibold text-[#426A91]">
                    Invoice *
                    <select
                      required
                      value={paymentForm.invoiceId}
                      onChange={(e) => {
                        const inv = normalizedInvoices.find(
                          (x) => x.id === e.target.value,
                        );

                        setPaymentForm({
                          ...paymentForm,
                          invoiceId: e.target.value,
                          amount:
                            inv && inv.balance > 0 ? String(inv.balance) : "",
                        });
                      }}
                      className="mt-1.5 w-full rounded-lg border border-[#DDEAF5] px-3 py-2.5 font-normal"
                    >
                      <option value="">Select invoice</option>

                      {normalizedInvoices.map((x) => (
                        <option key={x.id} value={x.id}>
                          {x.id} — {x.student} ({money(x.balance)} due)
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block text-xs font-semibold text-[#426A91]">
                    Payment Amount (USD) *
                    <input
                      required
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={paymentForm.amount}
                      onChange={(e) =>
                        setPaymentForm({
                          ...paymentForm,
                          amount: e.target.value,
                        })
                      }
                      className="mt-1.5 w-full rounded-lg border border-[#DDEAF5] px-3 py-2.5 font-normal"
                    />
                    <span className="mt-1 block text-[10px] font-normal text-[#7893AA]">
                      You can enter an amount higher than the remaining balance.
                      The extra amount will be recorded as overpayment.
                    </span>
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs font-semibold text-[#426A91]">
                      Payment Date
                      <input
                        required
                        type="date"
                        value={paymentForm.date}
                        onChange={(e) =>
                          setPaymentForm({
                            ...paymentForm,
                            date: e.target.value,
                          })
                        }
                        className="mt-1.5 w-full rounded-lg border border-[#DDEAF5] px-3 py-2.5 font-normal"
                      />
                    </label>

                    <label className="text-xs font-semibold text-[#426A91]">
                      Method
                      <select
                        value={paymentForm.method}
                        onChange={(e) =>
                          setPaymentForm({
                            ...paymentForm,
                            method: e.target.value,
                          })
                        }
                        className="mt-1.5 w-full rounded-lg border border-[#DDEAF5] px-3 py-2.5 font-normal"
                      >
                        <option>Cash</option>
                        <option>Bank Transfer</option>
                        <option>Card</option>
                        <option>Mobile Payment</option>
                      </select>
                    </label>
                  </div>

                  <label className="block text-xs font-semibold text-[#426A91]">
                    Note
                    <textarea
                      rows="2"
                      value={paymentForm.note}
                      onChange={(e) =>
                        setPaymentForm({
                          ...paymentForm,
                          note: e.target.value,
                        })
                      }
                      className="mt-1.5 w-full rounded-lg border border-[#DDEAF5] px-3 py-2.5 font-normal"
                      placeholder="Optional payment note"
                    />
                  </label>

                  {error && (
                    <p className="rounded-lg bg-[#FFF0F0] p-2.5 text-xs text-[#C65B5B]">
                      <AlertCircle className="mr-1 inline h-4 w-4" />
                      {error}
                    </p>
                  )}

                  <div className="flex justify-end gap-2 border-t border-[#E8F0F7] pt-3">
                    <button
                      type="button"
                      onClick={() => setPaymentModal(false)}
                      className="rounded-lg border border-[#DDEAF5] px-4 py-2.5 text-xs font-semibold text-[#52718D]"
                    >
                      Cancel
                    </button>

                    <button className="rounded-lg bg-[#3999DF] px-5 py-2.5 text-xs font-semibold text-white">
                      <Save className="mr-1 inline h-4 w-4" />
                      Save Payment
                    </button>
                  </div>
                </form>
              )}

              {viewInvoice && (
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-[#7893AA]">Invoice number</span>
                    <b>{viewInvoice.id}</b>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[#7893AA]">Student</span>
                    <b>{viewInvoice.student}</b>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[#7893AA]">Description</span>
                    <b>{viewInvoice.description}</b>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[#7893AA]">Invoice amount</span>
                    <b>{money(viewInvoice.amount)}</b>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[#7893AA]">Paid amount</span>
                    <b className="text-[#249B79]">
                      {money(viewInvoice.paidAmount)}
                    </b>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[#7893AA]">Balance Due</span>
                    <b className="text-[#D65B5B]">
                      {money(viewInvoice.balance)}
                    </b>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[#7893AA]">Overpayment</span>
                    <b className="text-[#249B79]">
                      {money(viewInvoice.overpayment)}
                    </b>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[#7893AA]">Status</span>
                    <StatusPill status={viewInvoice.status} />
                  </div>

                  <div className="border-t border-[#E8F0F7] pt-3">
                    <p className="mb-2 text-xs font-bold text-[#426A91]">
                      Transactions Payment History
                    </p>

                    {viewInvoice.linkedTransactions.length > 0 ? (
                      viewInvoice.linkedTransactions.map((transaction) => (
                        <div
                          key={transaction.id}
                          className="flex justify-between gap-3 border-b border-[#F0F5FA] py-2 text-xs"
                        >
                          <span>
                            {transaction.date} ·{" "}
                            {transaction.paymentMethod || "—"}
                          </span>

                          <b>{money(transaction.amount)}</b>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-[#8AA1B5]">
                        No completed income transactions recorded yet.
                      </p>
                    )}
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      onClick={() => setViewInvoice(null)}
                      className="rounded-lg border border-[#DDEAF5] px-4 py-2 text-xs font-semibold text-[#52718D]"
                    >
                      Close
                    </button>

                    <button
                      onClick={() => {
                        const selected = viewInvoice;
                        setViewInvoice(null);
                        openPayment(selected);
                      }}
                      className="rounded-lg bg-[#3999DF] px-4 py-2 text-xs font-semibold text-white"
                    >
                      Record Payment
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
