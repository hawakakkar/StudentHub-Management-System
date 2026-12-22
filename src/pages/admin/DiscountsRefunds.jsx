import React, { useEffect, useMemo, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import {
  Tag,
  RefreshCw,
  Percent,
  Users,
  Plus,
  Search,
  Eye,
  X,
  Save,
  Trash2,
  BarChart3,
  PieChart,
  List,
  Zap,
  FileText,
  Settings,
  CalendarDays,
  CheckCircle2,
  AlertCircle,
  Download,
} from "lucide-react";

const DISCOUNT_KEY = "edusphere_discounts_v1";
const TRANSACTION_KEY = "edusphere_transactions_v1";
const POLICY_KEY = "edusphere_discount_refund_policies_v1";

const COLORS = {
  primary: "#5f839b",
  secondary: "#2d526f",
  light: "#c4d8e7",
  dark: "#263F52",
  accent: "#A68868",
};

const DEFAULT_POLICIES = {
  maxDiscountPercentage: 100,
  defaultRefundMethod: "Cash",
  allowSpecialOffers: true,
};

const readArray = (key) => {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
};

const writeArray = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const money = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const makeId = (prefix) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const today = () => new Date().toISOString().slice(0, 10);

const initialForm = {
  student: "",
  type: "Discount",
  discountType: "Percentage",
  amount: "",
  percentage: "",
  reason: "",
  course: "",
  notes: "",
  status: "Pending",
};

// ثبت یا به‌روزرسانی تراکنش Refund در Transactions & Payments
const syncRefundTransaction = (refund, paymentMethod = "Cash") => {
  const transactions = readArray(TRANSACTION_KEY);

  const existingIndex = transactions.findIndex(
    (transaction) =>
      transaction.reference === refund.id && transaction.category === "Refunds",
  );

  const transactionData = {
    id: existingIndex >= 0 ? transactions[existingIndex].id : makeId("TRX"),
    date: refund.date || today(),
    description: `Refund - ${refund.student} - ${refund.reason}`,
    type: "Expense",
    category: "Refunds",
    amount: Number(refund.amount),
    status: "Completed",
    paymentMethod,
    reference: refund.id,
    notes: refund.notes || "",
    updatedAt: new Date().toISOString(),
  };

  if (existingIndex >= 0) {
    transactions[existingIndex] = {
      ...transactions[existingIndex],
      ...transactionData,
    };
  } else {
    transactions.unshift(transactionData);
  }

  writeArray(TRANSACTION_KEY, transactions);
  window.dispatchEvent(new Event("edusphere-data-updated"));
};

export default function DiscountsRefunds() {
  const [records, setRecords] = useState(() => readArray(DISCOUNT_KEY));

  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [showDetails, setShowDetails] = useState(null);
  const [showPolicies, setShowPolicies] = useState(false);

  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState("");

  const [policies, setPolicies] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(POLICY_KEY) || "null");

      return saved ? { ...DEFAULT_POLICIES, ...saved } : DEFAULT_POLICIES;
    } catch {
      return DEFAULT_POLICIES;
    }
  });

  // ذخیره رکوردها
  useEffect(() => {
    writeArray(DISCOUNT_KEY, records);
    window.dispatchEvent(new Event("edusphere-data-updated"));
  }, [records]);

  // ذخیره تنظیمات Policy
  useEffect(() => {
    localStorage.setItem(POLICY_KEY, JSON.stringify(policies));
  }, [policies]);

  // گوش‌دادن به تغییرات اطلاعات از صفحات دیگر
  useEffect(() => {
    const handleUpdate = () => {
      setRecords(readArray(DISCOUNT_KEY));
    };

    window.addEventListener("edusphere-data-updated", handleUpdate);

    return () => {
      window.removeEventListener("edusphere-data-updated", handleUpdate);
    };
  }, []);

  const discounts = useMemo(
    () => records.filter((item) => item.type === "Discount"),
    [records],
  );

  const refunds = useMemo(
    () => records.filter((item) => item.type === "Refund"),
    [records],
  );

  const totalDiscounts = discounts
    .filter((item) => item.status === "Applied")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const totalRefunds = refunds
    .filter((item) => item.status === "Processed")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const benefitedStudents = new Set(
    discounts
      .filter((item) => item.status === "Applied")
      .map((item) =>
        String(item.student || "")
          .trim()
          .toLowerCase(),
      )
      .filter(Boolean),
  ).size;

  const totalDiscountBase = discounts.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0,
  );

  const discountRate =
    totalDiscountBase > 0
      ? ((totalDiscounts / totalDiscountBase) * 100).toFixed(1)
      : "0.0";

  const filteredRecords = useMemo(() => {
    return [...records]
      .filter((item) => {
        const text = [item.student, item.id, item.reason, item.course]
          .join(" ")
          .toLowerCase();

        const matchesSearch = text.includes(search.toLowerCase());

        const matchesType = filterType === "All" || item.type === filterType;

        const matchesStatus =
          filterStatus === "All" || item.status === filterStatus;

        return matchesSearch && matchesType && matchesStatus;
      })
      .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
  }, [records, search, filterType, filterStatus]);

  // آمار شش ماه اخیر
  const chartMonths = useMemo(() => {
    const months = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);

      const month = date.getMonth();
      const year = date.getFullYear();

      const monthRecords = records.filter((item) => {
        const d = new Date(`${item.date}T00:00:00`);

        return d.getMonth() === month && d.getFullYear() === year;
      });

      months.push({
        label: date.toLocaleString("en-US", {
          month: "short",
        }),

        discounts: monthRecords
          .filter(
            (item) => item.type === "Discount" && item.status === "Applied",
          )
          .reduce((sum, item) => sum + Number(item.amount || 0), 0),

        refunds: monthRecords
          .filter(
            (item) => item.type === "Refund" && item.status === "Processed",
          )
          .reduce((sum, item) => sum + Number(item.amount || 0), 0),
      });
    }

    return months;
  }, [records]);

  const maxChartValue = Math.max(
    100,
    ...chartMonths.flatMap((item) => [item.discounts, item.refunds]),
  );

  const discountTypes = useMemo(() => {
    const types = ["Percentage", "Fixed Amount", "Special Offer"];

    const total = discounts
      .filter((item) => item.status === "Applied")
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    return types.map((type) => {
      const amount = discounts
        .filter(
          (item) => item.discountType === type && item.status === "Applied",
        )
        .reduce((sum, item) => sum + Number(item.amount || 0), 0);

      return {
        name: type,
        amount,
        percent: total ? (amount / total) * 100 : 0,
      };
    });
  }, [discounts]);

  const openCreate = (type = "Discount") => {
    setEditingId(null);

    setForm({
      ...initialForm,
      type,
    });

    setFormError("");
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);

    setForm({
      student: item.student || "",
      type: item.type || "Discount",
      discountType: item.discountType || "Percentage",
      amount: String(item.amount ?? ""),
      percentage: String(item.percentage ?? ""),
      reason: item.reason || "",
      course: item.course || "",
      notes: item.notes || "",
      status: item.status || "Pending",
    });

    setFormError("");
    setShowDetails(null);
    setShowModal(true);
  };

  // ذخیره Discount یا Refund
  const saveRecord = (event) => {
    event.preventDefault();

    const amount = Number(form.amount);
    const percentage = Number(form.percentage);

    if (!form.student.trim() || !form.reason.trim()) {
      setFormError("Please enter the student name and reason.");
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      setFormError("Please enter a valid amount greater than zero.");
      return;
    }

    if (
      form.type === "Discount" &&
      form.discountType === "Percentage" &&
      (!Number.isFinite(percentage) ||
        percentage <= 0 ||
        percentage > policies.maxDiscountPercentage)
    ) {
      setFormError(
        `Percentage must be between 1 and ${policies.maxDiscountPercentage}.`,
      );
      return;
    }

    if (
      form.type === "Discount" &&
      form.discountType === "Special Offer" &&
      !policies.allowSpecialOffers
    ) {
      setFormError("Special Offers are currently disabled in Policies.");
      return;
    }

    const existing = editingId
      ? records.find((item) => item.id === editingId)
      : null;

    // جلوگیری از لغو بازپرداختی که قبلاً انجام شده است
    if (
      existing?.type === "Refund" &&
      existing.status === "Processed" &&
      (form.type !== "Refund" || form.status !== "Processed")
    ) {
      setFormError(
        "A processed refund cannot be changed to another type or status.",
      );
      return;
    }

    const record = {
      ...(existing || {}),
      id: editingId || makeId(form.type === "Refund" ? "REF" : "DSC"),
      ...form,
      amount,
      percentage: Number.isFinite(percentage) ? percentage : 0,
      date: existing?.date || today(),
      createdAt: existing?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // اگر Refund به Processed تغییر کند، تراکنش ثبت می‌شود
    if (record.type === "Refund" && record.status === "Processed") {
      syncRefundTransaction(record, policies.defaultRefundMethod);

      record.processedAt = existing?.processedAt || new Date().toISOString();
    }

    setRecords((previous) =>
      editingId
        ? previous.map((item) => (item.id === editingId ? record : item))
        : [record, ...previous],
    );

    setShowModal(false);
    setForm(initialForm);
    setEditingId(null);
    setFormError("");
  };

  // اعمال تخفیف
  const applyDiscount = (item) => {
    if (item.type !== "Discount" || item.status !== "Pending") {
      return;
    }

    const confirmed = window.confirm(
      `Apply discount of ${money(item.amount)} for ${item.student}?`,
    );

    if (!confirmed) return;

    setRecords((previous) =>
      previous.map((record) =>
        record.id === item.id
          ? {
              ...record,
              status: "Applied",
              appliedAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            }
          : record,
      ),
    );
  };

  // پردازش Refund
  const processRefund = (item) => {
    if (item.type !== "Refund" || item.status !== "Pending") {
      return;
    }

    const confirmed = window.confirm(
      `Confirm that ${money(item.amount)} has been refunded to ${item.student}?`,
    );

    if (!confirmed) return;

    syncRefundTransaction(item, policies.defaultRefundMethod);

    setRecords((previous) =>
      previous.map((record) =>
        record.id === item.id
          ? {
              ...record,
              status: "Processed",
              processedAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            }
          : record,
      ),
    );
  };

  // حذف رکورد
  const deleteRecord = (id) => {
    const item = records.find((record) => record.id === id);

    if (!item) return;

    if (item.type === "Refund" && item.status === "Processed") {
      window.alert(
        "This refund has already been processed. It cannot be deleted because it has a completed financial transaction.",
      );
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete this ${item.type.toLowerCase()}?`,
    );

    if (!confirmed) return;

    setRecords((previous) => previous.filter((record) => record.id !== id));

    if (showDetails?.id === id) {
      setShowDetails(null);
    }
  };

  // خروجی CSV
  const exportCSV = () => {
    const headers = [
      "ID",
      "Date",
      "Student",
      "Type",
      "Discount Type",
      "Amount",
      "Reason",
      "Status",
      "Course",
    ];

    const rows = records.map((item) => [
      item.id,
      item.date,
      item.student,
      item.type,
      item.discountType,
      item.amount,
      item.reason,
      item.status,
      item.course,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(","),
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "edusphere-discounts-refunds.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const statusStyle = (status) => {
    if (status === "Applied" || status === "Processed") {
      return "bg-emerald-50 text-emerald-700";
    }

    if (status === "Pending") {
      return "bg-amber-50 text-amber-700";
    }

    return "bg-red-50 text-red-700";
  };

  return (
    <AdminLayout>
      <div className="min-h-screen  p-4 md:p-6">
        {/* Page Header */}
        <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#5f839b] to-[#2d526f] text-white shadow-lg">
              <Tag size={38} />
            </div>

            <div>
              <p className="mb-1 text-sm font-medium text-[#5f839b]">
                Finance Management
              </p>

              <h1 className="text-2xl font-bold text-[#263F52] md:text-3xl">
                Discounts & Refunds
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Manage discounts and process refunds
              </p>
            </div>
          </div>

          <button
            onClick={() => openCreate("Discount")}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#5f839b] px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#2d526f]"
          >
            <Plus size={19} />
            New Discount
          </button>
        </div>

        {/* Statistics */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Discounts"
            value={money(totalDiscounts)}
            change={`${discounts.length} records`}
            icon={<Tag size={25} />}
            color="blue"
          />

          <StatCard
            title="Total Refunds"
            value={money(totalRefunds)}
            change={`${refunds.length} records`}
            icon={<RefreshCw size={25} />}
            color="orange"
          />

          <StatCard
            title="Discount Rate"
            value={`${discountRate}%`}
            change="Applied discounts"
            icon={<Percent size={27} />}
            color="green"
          />

          <StatCard
            title="Benefited Students"
            value={benefitedStudents.toLocaleString()}
            change="Unique students"
            icon={<Users size={26} />}
            color="purple"
          />
        </div>

        {/* Charts */}
        <div className="mb-6 grid grid-cols-1 gap-5 xl:grid-cols-[1.6fr_1fr]">
          <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <BarChart3 className="text-[#5f839b]" size={23} />
                <h2 className="font-bold text-[#263F52]">
                  Discounts & Refunds Overview
                </h2>
              </div>

              <span className="rounded-lg border border-[#c4d8e7] px-3 py-2 text-xs font-medium text-[#2d526f]">
                Last 6 Months
              </span>
            </div>

            <div className="mb-4 flex justify-center gap-6 text-xs">
              <span className="flex items-center gap-2 text-slate-600">
                <span className="h-3 w-3 rounded-full bg-[#79b8e5]" />
                Discounts
              </span>

              <span className="flex items-center gap-2 text-slate-600">
                <span className="h-3 w-3 rounded-full bg-[#e8bb82]" />
                Refunds
              </span>
            </div>

            <div className="relative flex h-52">
              <div className="flex flex-col justify-between pb-6 pr-3 text-xs text-[#2d526f]">
                <span>{money(maxChartValue)}</span>
                <span>{money(maxChartValue * 0.75)}</span>
                <span>{money(maxChartValue * 0.5)}</span>
                <span>{money(maxChartValue * 0.25)}</span>
                <span>$0</span>
              </div>

              <div className="relative flex flex-1 items-end justify-around border-b border-l border-slate-200 px-2">
                <div className="pointer-events-none absolute inset-0 flex flex-col justify-between pb-6">
                  {[0, 1, 2, 3, 4].map((line) => (
                    <div
                      key={line}
                      className="w-full border-t border-dashed border-slate-100"
                    />
                  ))}
                </div>

                {chartMonths.map((month) => (
                  <div
                    key={month.label}
                    className="relative z-10 flex h-full flex-1 items-end justify-center gap-1"
                  >
                    <div
                      title={`Discounts: ${money(month.discounts)}`}
                      className="w-4 rounded-t-md bg-[#79b8e5] transition-all sm:w-7"
                      style={{
                        height: `${Math.max(
                          2,
                          (month.discounts / maxChartValue) * 88,
                        )}%`,
                      }}
                    />

                    <div
                      title={`Refunds: ${money(month.refunds)}`}
                      className="w-4 rounded-t-md bg-[#e8bb82] transition-all sm:w-7"
                      style={{
                        height: `${Math.max(
                          2,
                          (month.refunds / maxChartValue) * 88,
                        )}%`,
                      }}
                    />

                    <span className="absolute -bottom-6 text-xs text-[#2d526f]">
                      {month.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <PieChart className="text-[#5f839b]" size={23} />
              <h2 className="font-bold text-[#263F52]">Discount Types</h2>
            </div>

            <div className="flex flex-col items-center gap-5 sm:flex-row xl:flex-col 2xl:flex-row">
              <div
                className="relative flex h-44 w-44 shrink-0 items-center justify-center rounded-full"
                style={{
                  background: `conic-gradient(
                    #79b8e5 0% ${discountTypes[0].percent}%,
                    #54c9a4 ${discountTypes[0].percent}% ${
                      discountTypes[0].percent + discountTypes[1].percent
                    }%,
                    #e8bb82 ${
                      discountTypes[0].percent + discountTypes[1].percent
                    }% 100%
                  )`,
                }}
              >
                <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white text-center">
                  <strong className="text-xl text-[#263F52]">
                    {money(totalDiscounts)}
                  </strong>

                  <span className="text-xs text-slate-500">
                    Total Discounts
                  </span>
                </div>
              </div>

              <div className="w-full space-y-4">
                {discountTypes.map((item, index) => (
                  <div key={item.name}>
                    <div className="mb-1 flex items-center justify-between gap-2 text-sm">
                      <span className="flex items-center gap-2 text-slate-600">
                        <span
                          className={`h-3 w-3 rounded-full ${
                            index === 0
                              ? "bg-[#79b8e5]"
                              : index === 1
                                ? "bg-[#54c9a4]"
                                : "bg-[#e8bb82]"
                          }`}
                        />
                        {item.name}
                      </span>

                      <strong className="text-[#2d526f]">
                        {item.percent.toFixed(1)}%
                      </strong>
                    </div>

                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${
                          index === 0
                            ? "bg-[#79b8e5]"
                            : index === 1
                              ? "bg-[#54c9a4]"
                              : "bg-[#e8bb82]"
                        }`}
                        style={{
                          width: `${item.percent}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* Recent Records and Quick Actions */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.8fr_0.8fr]">
          <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 p-5">
              <div className="flex items-center gap-3">
                <List className="text-[#5f839b]" size={23} />

                <h2 className="font-bold text-[#263F52]">
                  Recent Discounts & Refunds
                </h2>
              </div>

              <button
                onClick={() => {
                  setFilterType("All");
                  setFilterStatus("All");
                  setSearch("");
                }}
                className="text-sm font-semibold text-[#5f839b] hover:text-[#2d526f]"
              >
                View All
              </button>
            </div>

            {/* Search and Filters */}
            <div className="grid grid-cols-1 gap-3 px-5 pb-4 md:grid-cols-3">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search student..."
                  className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#5f839b]"
                />
              </div>

              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-[#5f839b]"
              >
                <option value="All">All Types</option>
                <option value="Discount">Discount</option>
                <option value="Refund">Refund</option>
              </select>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-[#5f839b]"
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Applied">Applied</option>
                <option value="Processed">Processed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-[#edf5fa] text-[#2d526f]">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Date</th>
                    <th className="px-4 py-3 font-semibold">Student</th>
                    <th className="px-4 py-3 font-semibold">Type</th>
                    <th className="px-4 py-3 font-semibold">Amount</th>
                    <th className="px-4 py-3 font-semibold">Reason</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 text-center font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredRecords.length ? (
                    filteredRecords.slice(0, 10).map((item) => (
                      <tr
                        key={item.id}
                        className="transition hover:bg-[#f8fbfd]"
                      >
                        <td className="whitespace-nowrap px-5 py-3 text-slate-600">
                          {item.date
                            ? new Date(
                                `${item.date}T00:00:00`,
                              ).toLocaleDateString("en-US", {
                                month: "short",
                                day: "2-digit",
                                year: "numeric",
                              })
                            : "—"}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3 font-medium text-[#263F52]">
                          {item.student}
                        </td>

                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${
                              item.type === "Discount"
                                ? "bg-sky-50 text-sky-700"
                                : "bg-orange-50 text-orange-700"
                            }`}
                          >
                            {item.type}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-4 py-3 font-semibold text-[#263F52]">
                          {money(item.amount)}
                        </td>

                        <td className="px-4 py-3 text-slate-500">
                          {item.reason}
                        </td>

                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${statusStyle(
                              item.status,
                            )}`}
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                            {item.status}
                          </span>
                        </td>

                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              title="View details"
                              onClick={() => setShowDetails(item)}
                              className="rounded-lg p-2 text-[#5f839b] hover:bg-[#edf5fa]"
                            >
                              <Eye size={17} />
                            </button>

                            {item.status === "Pending" && (
                              <button
                                title={
                                  item.type === "Refund"
                                    ? "Process refund"
                                    : "Apply discount"
                                }
                                onClick={() =>
                                  item.type === "Refund"
                                    ? processRefund(item)
                                    : applyDiscount(item)
                                }
                                className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-50"
                              >
                                <CheckCircle2 size={17} />
                              </button>
                            )}

                            {!(
                              item.type === "Refund" &&
                              item.status === "Processed"
                            ) && (
                              <button
                                title="Delete"
                                onClick={() => deleteRecord(item.id)}
                                className="rounded-lg p-2 text-red-400 hover:bg-red-50"
                              >
                                <Trash2 size={16} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="7"
                        className="px-5 py-12 text-center text-slate-400"
                      >
                        <FileText className="mx-auto mb-2" size={30} />
                        No discounts or refunds found.
                        <p className="mt-2 text-xs">
                          Click New Discount or Process Refund to add a record.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-400">
              Showing {Math.min(filteredRecords.length, 10)} of{" "}
              {filteredRecords.length} records
            </div>
          </section>

          {/* Quick Actions */}
          <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <Zap className="text-[#A68868]" size={23} />

              <h2 className="font-bold text-[#263F52]">Quick Actions</h2>
            </div>

            <div className="space-y-3">
              <QuickAction
                icon={<Tag size={20} />}
                label="Create Discount"
                onClick={() => openCreate("Discount")}
              />

              <QuickAction
                icon={<RefreshCw size={20} />}
                label="Process Refund"
                onClick={() => openCreate("Refund")}
              />

              <QuickAction
                icon={<FileText size={20} />}
                label="View Reports"
                onClick={exportCSV}
              />

              <QuickAction
                icon={<Settings size={20} />}
                label="Manage Policies"
                onClick={() => setShowPolicies(true)}
              />
            </div>

            <div className="mt-6 rounded-xl bg-[#edf5fa] p-4">
              <div className="mb-2 flex items-center gap-2 text-[#2d526f]">
                <CalendarDays size={18} />

                <span className="text-sm font-semibold">Pending Actions</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">
                  Awaiting approval
                </span>

                <strong className="text-xl text-[#263F52]">
                  {records.filter((item) => item.status === "Pending").length}
                </strong>
              </div>
            </div>

            <button
              onClick={exportCSV}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[#c4d8e7] py-3 text-sm font-semibold text-[#2d526f] transition hover:bg-[#edf5fa]"
            >
              <Download size={17} />
              Export CSV
            </button>
          </section>
        </div>

        {/* Create / Edit Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4">
            <div className="my-8 w-full max-w-xl rounded-2xl bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-100 p-5">
                <div>
                  <h3 className="text-lg font-bold text-[#263F52]">
                    {editingId ? "Edit Record" : `Create ${form.type}`}
                  </h3>

                  <p className="mt-1 text-xs text-slate-400">
                    Enter the information below
                  </p>
                </div>

                <button
                  onClick={() => setShowModal(false)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={saveRecord} className="space-y-4 p-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField label="Record Type">
                    <select
                      value={form.type}
                      disabled={
                        !!records.find(
                          (item) =>
                            item.id === editingId &&
                            item.type === "Refund" &&
                            item.status === "Processed",
                        )
                      }
                      onChange={(e) => {
                        const type = e.target.value;

                        setForm({
                          ...form,
                          type,
                          status: "Pending",
                        });
                      }}
                      className="form-control"
                    >
                      <option value="Discount">Discount</option>
                      <option value="Refund">Refund</option>
                    </select>
                  </FormField>

                  <FormField label="Student Name">
                    <input
                      value={form.student}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          student: e.target.value,
                        })
                      }
                      placeholder="Enter student name"
                      className="form-control"
                    />
                  </FormField>

                  {/* Admin-controlled Status */}
                  <FormField label="Status">
                    <select
                      value={form.status}
                      disabled={
                        !!records.find(
                          (item) =>
                            item.id === editingId &&
                            item.type === "Refund" &&
                            item.status === "Processed",
                        )
                      }
                      onChange={(e) =>
                        setForm({
                          ...form,
                          status: e.target.value,
                        })
                      }
                      className="form-control"
                    >
                      <option value="Pending">Pending</option>

                      {form.type === "Discount" ? (
                        <option value="Applied">Applied</option>
                      ) : (
                        <option value="Processed">Processed</option>
                      )}

                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </FormField>

                  {form.type === "Discount" && (
                    <>
                      <FormField label="Discount Type">
                        <select
                          value={form.discountType}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              discountType: e.target.value,
                            })
                          }
                          className="form-control"
                        >
                          <option value="Percentage">Percentage</option>

                          <option value="Fixed Amount">Fixed Amount</option>

                          {policies.allowSpecialOffers && (
                            <option value="Special Offer">Special Offer</option>
                          )}
                        </select>
                      </FormField>

                      {form.discountType === "Percentage" && (
                        <FormField label="Percentage (%)">
                          <input
                            type="number"
                            min="1"
                            max={policies.maxDiscountPercentage}
                            value={form.percentage}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                percentage: e.target.value,
                              })
                            }
                            placeholder="Example: 10"
                            className="form-control"
                          />
                        </FormField>
                      )}
                    </>
                  )}

                  <FormField label="Amount ($)">
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={form.amount}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          amount: e.target.value,
                        })
                      }
                      placeholder="Enter amount"
                      className="form-control"
                    />
                  </FormField>

                  <FormField label="Course">
                    <input
                      value={form.course}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          course: e.target.value,
                        })
                      }
                      placeholder="Course name"
                      className="form-control"
                    />
                  </FormField>

                  <div className="sm:col-span-2">
                    <FormField label="Reason">
                      <input
                        value={form.reason}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            reason: e.target.value,
                          })
                        }
                        placeholder="Enter reason"
                        className="form-control"
                      />
                    </FormField>
                  </div>

                  <div className="sm:col-span-2">
                    <FormField label="Notes (Optional)">
                      <textarea
                        rows="3"
                        value={form.notes}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            notes: e.target.value,
                          })
                        }
                        placeholder="Additional information..."
                        className="form-control resize-none"
                      />
                    </FormField>
                  </div>
                </div>

                {formError && (
                  <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                    <AlertCircle size={17} />
                    {formError}
                  </div>
                )}

                <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      setFormError("");
                    }}
                    className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="flex items-center gap-2 rounded-xl bg-[#5f839b] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2d526f]"
                  >
                    <Save size={17} />
                    Save Record
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Details Modal */}
        {showDetails && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
              <div className="mb-5 flex items-center justify-between">
                <h3 className="text-lg font-bold text-[#263F52]">
                  Record Details
                </h3>

                <button
                  onClick={() => setShowDetails(null)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="mb-4 rounded-xl bg-[#edf5fa] p-4">
                <p className="text-xs text-slate-500">Record ID</p>

                <p className="mt-1 font-semibold text-[#2d526f]">
                  {showDetails.id}
                </p>
              </div>

              <div className="space-y-4">
                <DetailRow label="Student" value={showDetails.student} />

                <DetailRow label="Type" value={showDetails.type} />

                <DetailRow label="Amount" value={money(showDetails.amount)} />

                <DetailRow label="Reason" value={showDetails.reason} />

                <DetailRow label="Course" value={showDetails.course || "—"} />

                <DetailRow label="Date" value={showDetails.date || "—"} />

                <DetailRow label="Status" value={showDetails.status} />

                <DetailRow
                  label="Discount Type"
                  value={showDetails.discountType || "—"}
                />

                <DetailRow label="Notes" value={showDetails.notes || "—"} />
              </div>

              <div className="mt-6 flex justify-end gap-2">
                <button
                  onClick={() => openEdit(showDetails)}
                  className="rounded-xl bg-[#5f839b] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#2d526f]"
                >
                  Edit
                </button>

                <button
                  onClick={() => setShowDetails(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Manage Policies Modal */}
        {showPolicies && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4">
            <div className="my-8 w-full max-w-lg rounded-2xl bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-100 p-5">
                <div>
                  <h3 className="text-lg font-bold text-[#263F52]">
                    Discount & Refund Policies
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    Configure your finance management rules.
                  </p>
                </div>

                <button
                  onClick={() => setShowPolicies(false)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-5 p-5">
                <FormField label="Maximum Discount Percentage">
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={policies.maxDiscountPercentage}
                    onChange={(e) =>
                      setPolicies((previous) => ({
                        ...previous,
                        maxDiscountPercentage: Math.min(
                          100,
                          Math.max(1, Number(e.target.value) || 1),
                        ),
                      }))
                    }
                    className="form-control"
                  />
                </FormField>

                <FormField label="Default Refund Payment Method">
                  <select
                    value={policies.defaultRefundMethod}
                    onChange={(e) =>
                      setPolicies((previous) => ({
                        ...previous,
                        defaultRefundMethod: e.target.value,
                      }))
                    }
                    className="form-control"
                  >
                    <option value="Cash">Cash</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Card">Card</option>
                    <option value="Online">Online</option>
                  </select>
                </FormField>

                <label className="flex items-center justify-between gap-3 rounded-xl bg-[#edf5fa] p-4">
                  <span>
                    <span className="block text-sm font-semibold text-[#263F52]">
                      Allow Special Offers
                    </span>

                    <span className="text-xs text-slate-500">
                      Allow admins to create special offer discounts.
                    </span>
                  </span>

                  <input
                    type="checkbox"
                    checked={policies.allowSpecialOffers}
                    onChange={(e) =>
                      setPolicies((previous) => ({
                        ...previous,
                        allowSpecialOffers: e.target.checked,
                      }))
                    }
                    className="h-5 w-5 accent-[#5f839b]"
                  />
                </label>

                <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                  <button
                    onClick={() => setPolicies(DEFAULT_POLICIES)}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600"
                  >
                    Reset Defaults
                  </button>

                  <button
                    onClick={() => setShowPolicies(false)}
                    className="rounded-xl bg-[#5f839b] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2d526f]"
                  >
                    Save Policies
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

// Reusable Components

function StatCard({ title, value, change, icon, color }) {
  const styles = {
    blue: "bg-sky-50 text-sky-600",
    orange: "bg-orange-50 text-orange-500",
    green: "bg-emerald-50 text-emerald-500",
    purple: "bg-indigo-50 text-indigo-500",
  };

  return (
    <div className="flex min-h-[112px] items-center justify-between rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="min-w-0">
        <p className="text-sm text-slate-500">{title}</p>

        <h3 className="mt-1 text-2xl font-bold text-[#263F52]">{value}</h3>

        <p className="mt-1 text-xs text-emerald-600">{change}</p>
      </div>

      <div
        className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${styles[color]}`}
      >
        {icon}
      </div>
    </div>
  );
}

function QuickAction({ icon, label, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-xl bg-[#edf5fa] px-4 py-3 text-left text-sm font-semibold text-[#2d526f] transition hover:bg-[#c4d8e7]"
    >
      <span className="text-[#5f839b]">{icon}</span>

      {label}
    </button>
  );
}

function FormField({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-[#263F52]">
        {label}
      </span>

      {children}

      <style>{`
        .form-control {
          width: 100%;
          border: 1px solid #dbe5ec;
          border-radius: 9px;
          padding: 10px 12px;
          font-size: 14px;
          color: #263F52;
          outline: none;
          background: white;
        }

        .form-control:focus {
          border-color: #5f839b;
          box-shadow: 0 0 0 3px rgba(95, 131, 155, 0.12);
        }

        .form-control:disabled {
          background: #f1f5f9;
          cursor: not-allowed;
        }
      `}</style>
    </label>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3 text-sm">
      <span className="text-slate-500">{label}</span>

      <span className="text-right font-medium text-[#263F52]">{value}</span>
    </div>
  );
}
