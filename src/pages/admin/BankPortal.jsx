import { useEffect, useMemo, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import {
  Landmark,
  Wallet,
  CreditCard,
  Database,
  Plus,
  ArrowUpRight,
  Eye,
  Pencil,
  Search,
  ChevronRight,
  ChartNoAxesColumnIncreasing,
  List,
  Zap,
  FileText,
  Settings,
  X,
  Check,
  Trash2,
  RefreshCw,
} from "lucide-react";

const STORAGE_KEY = "edusphere_bank_portal_v1";

const initialData = {
  bankAccounts: [
    {
      id: "bank-001",
      bankName: "Afghanistan International Bank",
      accountNumber: "0012 3456 7890",
      accountHolder: "EduSphere Ltd.",
      status: "active",
      balance: 25000,
      createdAt: "2025-01-12T10:00:00.000Z",
    },
    {
      id: "bank-002",
      bankName: "Kabul Bank",
      accountNumber: "0456 7890 1234",
      accountHolder: "EduSphere Ltd.",
      status: "active",
      balance: 18000,
      createdAt: "2025-02-10T10:00:00.000Z",
    },
    {
      id: "bank-003",
      bankName: "Islamic Bank of Afghanistan",
      accountNumber: "0987 6543 2109",
      accountHolder: "EduSphere Ltd.",
      status: "inactive",
      balance: 12000,
      createdAt: "2025-03-05T10:00:00.000Z",
    },
  ],

  gateways: [
    {
      id: "gateway-001",
      name: "Stripe",
      method: "Card (Visa/MasterCard)",
      status: "active",
    },
    {
      id: "gateway-002",
      name: "PayPal",
      method: "Online Payment",
      status: "active",
    },
    {
      id: "gateway-003",
      name: "2Checkout",
      method: "Global Payment",
      status: "active",
    },
    {
      id: "gateway-004",
      name: "Local Gateway",
      method: "Bank Transfer / E-Payment",
      status: "inactive",
    },
  ],

  transactions: [
    {
      id: "TX58421",
      student: "Ali Rahimi",
      amount: 120,
      method: "Stripe",
      status: "paid",
      date: "2025-06-12T10:00:00.000Z",
    },
    {
      id: "TX58420",
      student: "Fatima Nouri",
      amount: 80,
      method: "PayPal",
      status: "paid",
      date: "2025-06-11T10:00:00.000Z",
    },
    {
      id: "TX58419",
      student: "Omar Sediqi",
      amount: 150,
      method: "Card",
      status: "paid",
      date: "2025-06-10T10:00:00.000Z",
    },
    {
      id: "TX58418",
      student: "Laila Ahmadi",
      amount: 60,
      method: "Bank Transfer",
      status: "paid",
      date: "2025-06-09T10:00:00.000Z",
    },
    {
      id: "TX58417",
      student: "Zahir Khan",
      amount: 100,
      method: "Stripe",
      status: "pending",
      date: "2025-06-08T10:00:00.000Z",
    },
  ],

  paymentSettings: {
    currency: "USD",
    defaultGateway: "Stripe",
    bankTransferEnabled: true,
    paymentNotifications: true,
    automaticReceipts: true,
  },
};

/* -------------------- LOCAL STORAGE -------------------- */

function readBankData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return initialData;

    const parsed = JSON.parse(saved);

    return {
      bankAccounts: Array.isArray(parsed.bankAccounts)
        ? parsed.bankAccounts
        : initialData.bankAccounts,

      gateways: Array.isArray(parsed.gateways)
        ? parsed.gateways
        : initialData.gateways,

      transactions: Array.isArray(parsed.transactions)
        ? parsed.transactions
        : initialData.transactions,

      paymentSettings: {
        ...initialData.paymentSettings,
        ...(parsed.paymentSettings || {}),
      },
    };
  } catch (error) {
    console.error("Bank Portal storage read error:", error);
    return initialData;
  }
}

function saveBankData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error("Bank Portal storage save error:", error);
    return false;
  }
}

/* -------------------- HELPERS -------------------- */

const money = (amount, currency = "USD") =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const dateFormat = (date) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });

/* -------------------- STATUS BADGE -------------------- */

function StatusBadge({ status }) {
  const active = status === "active" || status === "paid";

  const colorClass = active
    ? "bg-emerald-50 text-emerald-600"
    : status === "pending"
      ? "bg-amber-50 text-amber-600"
      : "bg-orange-50 text-orange-600";

  const dotClass = active
    ? "bg-emerald-500"
    : status === "pending"
      ? "bg-amber-500"
      : "bg-orange-500";

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${colorClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

/* -------------------- MODAL -------------------- */

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#263F52]/40 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
        <div className="mb-6 flex items-center justify-between gap-3">
          <h2 className="text-xl font-black text-[#263F52]">{title}</h2>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-[#5f839b] transition hover:bg-[#c4d8e7]/40"
          >
            <X size={20} />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}

/* -------------------- CHART -------------------- */

function BankChart({ transactions }) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];

  const chartData = useMemo(() => {
    return months.map((month, index) => {
      const amount = transactions
        .filter((transaction) => {
          const date = new Date(transaction.date);

          return (
            date.getMonth() === index &&
            date.getFullYear() === 2025 &&
            transaction.status === "paid"
          );
        })
        .reduce((sum, transaction) => sum + Number(transaction.amount), 0);

      return { month, amount };
    });
  }, [transactions]);

  const maxValue = Math.max(...chartData.map((item) => item.amount), 100);

  const points = chartData.map((item, index) => ({
    x: 30 + index * 76,
    y: 170 - (item.amount / maxValue) * 135,
    ...item,
  }));

  const line = points.map((point) => `${point.x},${point.y}`).join(" ");

  const area = `30,170 ${line} 410,170`;

  return (
    <div className="w-full">
      <div className="relative h-[210px] w-full">
        <div className="absolute inset-0 flex flex-col justify-between pb-7 pt-2 text-xs font-semibold text-[#5f839b]">
          {[100, 75, 50, 25, 0].map((value) => (
            <div key={value} className="flex items-center gap-3">
              <span className="w-8">
                {Math.round((maxValue * value) / 100 / 1000)}K
              </span>

              <div className="h-px flex-1 border-t border-dashed border-[#c4d8e7]" />
            </div>
          ))}
        </div>

        <svg
          viewBox="0 0 440 205"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full overflow-visible"
        >
          <defs>
            <linearGradient id="bankChartFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5f839b" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#c4d8e7" stopOpacity="0.03" />
            </linearGradient>
          </defs>

          <polygon points={area} fill="url(#bankChartFill)" />

          <polyline
            points={line}
            fill="none"
            stroke="#168DE0"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {points.map((point) => (
            <circle
              key={point.month}
              cx={point.x}
              cy={point.y}
              r="4"
              fill="white"
              stroke="#168DE0"
              strokeWidth="2.5"
            />
          ))}
        </svg>

        <div className="absolute bottom-0 left-11 right-0 flex justify-between text-xs font-semibold text-[#263F52]">
          {months.map((month) => (
            <span key={month}>{month}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------- MAIN PAGE -------------------- */

export default function BankPortal() {
  const [data, setData] = useState(readBankData);

  const [search, setSearch] = useState("");
  const [searchedAccounts, setSearchedAccounts] = useState(null);

  const [modal, setModal] = useState(null);
  const [editingAccount, setEditingAccount] = useState(null);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [notice, setNotice] = useState("");

  const [selectedAccount, setSelectedAccount] = useState(null);

  useEffect(() => {
    saveBankData(data);
  }, [data]);

  function notify(message) {
    setNotice(message);

    window.setTimeout(() => {
      setNotice("");
    }, 3000);
  }

  function updateData(section, nextValue) {
    setData((previous) => ({
      ...previous,
      [section]:
        typeof nextValue === "function"
          ? nextValue(previous[section])
          : nextValue,
    }));
  }

  /* -------------------- STATISTICS -------------------- */

  const totalAccounts = data.bankAccounts.length;
  const totalGateways = data.gateways.length;
  const totalTransactions = data.transactions.length;

  const totalAmount = data.transactions
    .filter((item) => item.status === "paid")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const activeGateways = data.gateways.filter(
    (gateway) => gateway.status === "active",
  ).length;

  const paidTransactions = data.transactions.filter(
    (transaction) => transaction.status === "paid",
  ).length;

  const currency = data.paymentSettings?.currency || "USD";

  /* -------------------- FIND BANK ACCOUNT -------------------- */

  function findBankAccount() {
    const query = search.trim().toLowerCase();

    if (!query) {
      setSearchedAccounts(null);
      setSelectedAccount(null);
      notify("Please enter a bank name or account number.");
      return;
    }

    const results = data.bankAccounts.filter((account) =>
      [
        account.bankName,
        account.accountNumber,
        account.accountHolder,
        account.id,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query),
    );

    setSearchedAccounts(results);
    setSelectedAccount(results.length === 1 ? results[0] : null);

    if (results.length === 0) {
      notify("No matching bank account found.");
    } else if (results.length === 1) {
      notify("Bank account found.");
    } else {
      notify(`${results.length} bank accounts found.`);
    }
  }

  const displayedAccounts =
    searchedAccounts === null ? data.bankAccounts : searchedAccounts;

  /* -------------------- TRANSACTIONS -------------------- */

  const recentTransactions = [...data.transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  /* -------------------- ACCOUNT ACTIONS -------------------- */

  function openAddAccount() {
    setEditingAccount(null);
    setModal("account");
  }

  function openEditAccount(account) {
    setEditingAccount(account);
    setModal("account");
  }

  function saveAccount(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const account = {
      id: editingAccount?.id || `bank-${Date.now()}`,
      bankName: formData.get("bankName").trim(),
      accountNumber: formData.get("accountNumber").trim(),
      accountHolder: formData.get("accountHolder").trim(),
      balance: Number(formData.get("balance")) || 0,
      status: formData.get("status"),
      createdAt: editingAccount?.createdAt || new Date().toISOString(),
    };

    if (!account.bankName || !account.accountNumber || !account.accountHolder) {
      notify("Please complete all required fields.");
      return;
    }

    const duplicate = data.bankAccounts.some(
      (item) =>
        item.accountNumber === account.accountNumber && item.id !== account.id,
    );

    if (duplicate) {
      notify("This account number already exists.");
      return;
    }

    updateData("bankAccounts", (previous) =>
      editingAccount
        ? previous.map((item) => (item.id === account.id ? account : item))
        : [account, ...previous],
    );

    setSearchedAccounts(null);
    setSearch("");
    setModal(null);

    notify(editingAccount ? "Bank account updated." : "Bank account added.");
  }

  function deleteAccount(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this bank account?",
    );

    if (!confirmed) return;

    updateData("bankAccounts", (previous) =>
      previous.filter((account) => account.id !== id),
    );

    setSearchedAccounts(null);
    setSelectedAccount(null);

    notify("Bank account deleted.");
  }

  /* -------------------- GATEWAY ACTIONS -------------------- */

  function toggleGateway(id) {
    const targetGateway = data.gateways.find((gateway) => gateway.id === id);

    if (!targetGateway) return;

    const nextStatus =
      targetGateway.status === "active" ? "inactive" : "active";

    updateData("gateways", (previous) =>
      previous.map((gateway) =>
        gateway.id === id ? { ...gateway, status: nextStatus } : gateway,
      ),
    );

    if (
      nextStatus === "inactive" &&
      data.paymentSettings.defaultGateway === targetGateway.name
    ) {
      updateData("paymentSettings", (previous) => ({
        ...previous,
        defaultGateway:
          data.gateways.find(
            (gateway) => gateway.id !== id && gateway.status === "active",
          )?.name || "",
      }));
    }

    notify("Gateway status updated.");
  }

  function saveGateway(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const name = formData.get("name").trim();
    const method = formData.get("method").trim();

    if (!name || !method) {
      notify("Please enter gateway name and payment method.");
      return;
    }

    if (
      data.gateways.some(
        (gateway) => gateway.name.toLowerCase() === name.toLowerCase(),
      )
    ) {
      notify("This gateway already exists.");
      return;
    }

    updateData("gateways", (previous) => [
      ...previous,
      {
        id: `gateway-${Date.now()}`,
        name,
        method,
        status: "inactive",
      },
    ]);

    setModal(null);
    notify("Payment gateway added.");
  }

  /* -------------------- PAYMENT SETTINGS -------------------- */

  function savePaymentSettings(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const settings = {
      currency: formData.get("currency"),
      defaultGateway: formData.get("defaultGateway"),
      bankTransferEnabled: formData.get("bankTransferEnabled") === "on",
      paymentNotifications: formData.get("paymentNotifications") === "on",
      automaticReceipts: formData.get("automaticReceipts") === "on",
    };

    updateData("paymentSettings", settings);

    setModal(null);
    notify("Payment settings saved successfully.");
  }

  /* -------------------- TRANSACTION ACTIONS -------------------- */

  function addTransaction(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const transaction = {
      id: `TX${Date.now().toString().slice(-7)}`,
      student: formData.get("student").trim(),
      amount: Number(formData.get("amount")),
      method: formData.get("method"),
      status: formData.get("status"),
      date: new Date().toISOString(),
    };

    if (
      !transaction.student ||
      !Number.isFinite(transaction.amount) ||
      transaction.amount <= 0
    ) {
      notify("Enter a valid student name and amount.");
      return;
    }

    updateData("transactions", (previous) => [transaction, ...previous]);

    setModal("reports");
    notify("Transaction recorded.");
  }

  /* -------------------- STYLES -------------------- */

  const cardClass =
    "rounded-2xl border border-[#c4d8e7]/70 bg-white shadow-[0_5px_22px_rgba(38,63,82,0.06)]";

  const inputClass =
    "w-full rounded-xl border border-[#c4d8e7] bg-white px-4 py-3 text-sm text-[#263F52] outline-none transition placeholder:text-[#8aa0af] focus:border-[#5f839b] focus:ring-4 focus:ring-[#c4d8e7]/40";

  return (
    <AdminLayout>
      <main className="min-h-screen px-4 py-6 text-[#263F52] sm:px-6 lg:px-8">
        {/* -------------------- PAGE HEADING -------------------- */}

        <div className="mb-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-5">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#c4d8e7] to-[#5f839b] text-white shadow-lg">
              <Landmark size={39} />
            </div>

            <div>
              <p className="text-sm font-bold text-[#5f839b]">
                System Settings
              </p>

              <h1 className="mt-1 text-3xl font-black tracking-tight text-[#263F52]">
                Bank Portal
              </h1>

              <p className="mt-1 text-sm text-[#5f839b]">
                Configure and manage bank accounts and payment gateway
                integrations
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openAddAccount}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#5f839b] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#5f839b]/20 transition hover:-translate-y-0.5 hover:bg-[#2d526f]"
          >
            <Plus size={19} />
            Add Bank Account
          </button>
        </div>

        {/* -------------------- STATISTICS -------------------- */}

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              title: "Total Bank Accounts",
              value: totalAccounts.toLocaleString(),
              icon: Landmark,
              color: "bg-sky-100 text-sky-600",
              trend: "Registered accounts",
            },
            {
              title: "Payment Gateways",
              value: totalGateways.toLocaleString(),
              icon: Wallet,
              color: "bg-orange-100 text-orange-500",
              trend: `${activeGateways} active`,
            },
            {
              title: "Total Transactions",
              value: totalTransactions.toLocaleString(),
              icon: CreditCard,
              color: "bg-emerald-100 text-emerald-600",
              trend: `${paidTransactions} paid`,
            },
            {
              title: "Total Amount",
              value: money(totalAmount, currency),
              icon: Database,
              color: "bg-violet-100 text-violet-600",
              trend: "Successful payments",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className={`${cardClass} flex min-w-0 items-center gap-4 p-4`}
              >
                <div
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${item.color}`}
                >
                  <Icon size={27} />
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#5f839b]">
                    {item.title}
                  </p>

                  <h2 className="mt-1 break-words text-2xl font-black text-[#263F52]">
                    {item.value}
                  </h2>

                  <p className="mt-1 text-xs font-semibold text-emerald-600">
                    {item.trend}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* -------------------- BANK ACCOUNTS AND GATEWAYS -------------------- */}

        <div className="mb-6 grid grid-cols-1 gap-5 xl:grid-cols-5">
          {/* BANK ACCOUNTS */}

          <section className={`${cardClass} min-w-0 xl:col-span-3`}>
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-4 pt-5">
              <div className="flex items-center gap-3">
                <Landmark size={22} className="text-[#5f839b]" />
                <h2 className="text-lg font-black">Bank Accounts</h2>
              </div>

              <button
                type="button"
                onClick={openAddAccount}
                className="inline-flex items-center gap-1 rounded-lg bg-[#c4d8e7]/35 px-3 py-2 text-xs font-bold text-[#2d526f] transition hover:bg-[#c4d8e7]"
              >
                <Plus size={15} />
                Add New
              </button>
            </div>

            <div className="px-4 pb-4">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto]">
                <div className="relative min-w-0">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5f839b]"
                  />

                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        findBankAccount();
                      }
                    }}
                    placeholder="Bank name, account number or holder..."
                    className="w-full rounded-xl border border-[#c4d8e7] bg-white py-2.5 pl-10 pr-3 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
                  />
                </div>

                <button
                  type="button"
                  onClick={findBankAccount}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#5f839b] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#2d526f]"
                >
                  <Search size={16} />
                  Find
                </button>
              </div>

              {searchedAccounts !== null && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#edf4f8] px-3 py-2">
                  <span className="text-xs font-semibold text-[#2d526f]">
                    {searchedAccounts.length} matching account(s)
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setSearchedAccounts(null);
                      setSelectedAccount(null);
                    }}
                    className="text-xs font-bold text-[#5f839b] hover:text-[#263F52]"
                  >
                    Clear search
                  </button>
                </div>
              )}
            </div>

            {selectedAccount && (
              <div className="mx-4 mb-3 rounded-xl border border-[#c4d8e7] bg-[#edf4f8] p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <p className="text-sm font-black text-[#263F52]">
                    Found Bank Account
                  </p>
                  <StatusBadge status={selectedAccount.status} />
                </div>

                <p className="text-sm font-bold text-[#2d526f]">
                  {selectedAccount.bankName}
                </p>

                <p className="mt-1 text-xs text-[#5f839b]">
                  Account: {selectedAccount.accountNumber}
                </p>

                <p className="mt-1 text-xs text-[#5f839b]">
                  Holder: {selectedAccount.accountHolder}
                </p>

                <p className="mt-1 text-xs font-bold text-[#263F52]">
                  Balance: {money(selectedAccount.balance, currency)}
                </p>
              </div>
            )}

            <div className="w-full">
              <table className="w-full table-fixed text-left text-xs sm:text-sm">
                <thead className="bg-[#edf4f8] text-[10px] font-bold text-[#2d526f] sm:text-xs">
                  <tr>
                    <th className="w-[27%] px-2 py-3 sm:px-4">Bank Name</th>
                    <th className="w-[23%] px-2 py-3 sm:px-3">
                      Account Number
                    </th>
                    <th className="w-[20%] px-2 py-3 sm:px-3">Holder</th>
                    <th className="w-[15%] px-1 py-3 sm:px-2">Status</th>
                    <th className="w-[15%] px-1 py-3 text-center">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#edf2f5]">
                  {displayedAccounts.map((account) => (
                    <tr
                      key={account.id}
                      className="transition hover:bg-[#f7fafc]"
                    >
                      <td className="break-words px-2 py-3 font-bold text-[#263F52] sm:px-4 sm:py-4">
                        {account.bankName}
                      </td>

                      <td className="break-words px-2 py-3 text-[#2d526f] sm:px-3 sm:py-4">
                        {account.accountNumber}
                      </td>

                      <td className="break-words px-2 py-3 text-[#2d526f] sm:px-3 sm:py-4">
                        {account.accountHolder}
                      </td>

                      <td className="px-1 py-3 sm:px-2 sm:py-4">
                        <StatusBadge status={account.status} />
                      </td>

                      <td className="px-1 py-3 sm:py-4">
                        <div className="flex flex-wrap items-center justify-center gap-0.5">
                          <button
                            type="button"
                            title="View account"
                            onClick={() => {
                              setEditingAccount(account);
                              setModal("view-account");
                            }}
                            className="rounded-lg p-1.5 text-[#5f839b] hover:bg-[#c4d8e7]/40 sm:p-2"
                          >
                            <Eye size={15} />
                          </button>

                          <button
                            type="button"
                            title="Edit account"
                            onClick={() => openEditAccount(account)}
                            className="rounded-lg p-1.5 text-[#5f839b] hover:bg-[#c4d8e7]/40 sm:p-2"
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            type="button"
                            title="Delete account"
                            onClick={() => deleteAccount(account.id)}
                            className="rounded-lg p-1.5 text-[#5f839b] hover:bg-red-50 hover:text-red-500 sm:p-2"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {displayedAccounts.length === 0 && (
                    <tr>
                      <td
                        colSpan="5"
                        className="px-5 py-10 text-center text-sm text-[#5f839b]"
                      >
                        No bank accounts found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* PAYMENT GATEWAYS */}

          <section className={`${cardClass} min-w-0 xl:col-span-2`}>
            <div className="flex items-center justify-between px-5 pb-4 pt-5">
              <div className="flex items-center gap-3">
                <CreditCard size={22} className="text-[#5f839b]" />
                <h2 className="text-lg font-black">Payment Gateways</h2>
              </div>

              <button
                type="button"
                onClick={() => setModal("gateway")}
                className="rounded-lg bg-[#c4d8e7]/35 p-2 text-[#2d526f] hover:bg-[#c4d8e7]"
                title="Add gateway"
              >
                <Plus size={17} />
              </button>
            </div>

            <table className="w-full table-fixed text-left text-xs sm:text-sm">
              <thead className="bg-[#edf4f8] text-[10px] font-bold text-[#2d526f] sm:text-xs">
                <tr>
                  <th className="w-[29%] px-2 py-3 sm:px-4">Gateway</th>
                  <th className="w-[32%] px-2 py-3">Method</th>
                  <th className="w-[23%] px-1 py-3">Status</th>
                  <th className="w-[16%] px-1 py-3 text-center">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#edf2f5]">
                {data.gateways.map((gateway) => (
                  <tr key={gateway.id} className="hover:bg-[#f7fafc]">
                    <td className="break-words px-2 py-3 font-bold text-[#263F52] sm:px-4 sm:py-4">
                      {gateway.name}
                    </td>

                    <td className="break-words px-2 py-3 text-xs text-[#2d526f]">
                      {gateway.method}
                    </td>

                    <td className="px-1 py-3">
                      <StatusBadge status={gateway.status} />
                    </td>

                    <td className="px-1 py-3 text-center">
                      <button
                        type="button"
                        title={
                          gateway.status === "active"
                            ? "Deactivate"
                            : "Activate"
                        }
                        onClick={() => toggleGateway(gateway.id)}
                        className={`rounded-lg p-2 transition ${
                          gateway.status === "active"
                            ? "text-emerald-600 hover:bg-emerald-50"
                            : "text-[#5f839b] hover:bg-[#c4d8e7]/40"
                        }`}
                      >
                        <Settings size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <p className="px-5 pb-4 pt-3 text-xs leading-5 text-[#8aa0af]">
              Gateway status is stored locally. Live payment processing requires
              provider API integration.
            </p>
          </section>
        </div>

        {/* -------------------- TRANSACTIONS OVERVIEW -------------------- */}

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* CHART */}

          <section className={`${cardClass} min-w-0 p-5 xl:col-span-4`}>
            <div className="mb-5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <ChartNoAxesColumnIncreasing
                  size={23}
                  className="text-[#5f839b]"
                />
                <h2 className="text-lg font-black">Transactions Overview</h2>
              </div>

              <span className="rounded-lg bg-[#edf4f8] px-3 py-2 text-xs font-bold text-[#2d526f]">
                2025
              </span>
            </div>

            <BankChart transactions={data.transactions} />

            <p className="mt-4 text-xs leading-5 text-[#8aa0af]">
              Monthly successful transaction amounts, based on stored records.
            </p>
          </section>

          {/* RECENT TRANSACTIONS */}

          <section className={`${cardClass} min-w-0 xl:col-span-5`}>
            <div className="flex items-center justify-between gap-3 px-5 pb-4 pt-5">
              <div className="flex items-center gap-3">
                <List size={22} className="text-[#5f839b]" />
                <h2 className="text-lg font-black">Recent Transactions</h2>
              </div>

              <button
                type="button"
                onClick={() => setModal("reports")}
                className="inline-flex items-center gap-1 rounded-lg bg-[#edf4f8] px-3 py-2 text-xs font-bold text-[#2d526f] hover:bg-[#c4d8e7]"
              >
                View All <ArrowUpRight size={14} />
              </button>
            </div>

            <table className="w-full table-fixed text-left text-xs">
              <thead className="bg-[#edf4f8] text-[10px] font-bold text-[#2d526f] sm:text-xs">
                <tr>
                  <th className="w-[17%] px-2 py-3">Trans. ID</th>
                  <th className="w-[20%] px-2 py-3">Student</th>
                  <th className="w-[17%] px-2 py-3">Amount</th>
                  <th className="w-[17%] px-2 py-3">Method</th>
                  <th className="w-[15%] px-1 py-3">Status</th>
                  <th className="w-[14%] px-1 py-3">Date</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#edf2f5]">
                {recentTransactions.map((transaction) => (
                  <tr
                    key={transaction.id}
                    onClick={() => setSelectedTransaction(transaction)}
                    className="cursor-pointer hover:bg-[#f7fafc]"
                  >
                    <td className="break-words px-2 py-3 font-bold text-[#2d526f]">
                      #{transaction.id}
                    </td>

                    <td className="break-words px-2 py-3 text-[#263F52]">
                      {transaction.student}
                    </td>

                    <td className="break-words px-2 py-3 font-bold text-[#263F52]">
                      {money(transaction.amount, currency)}
                    </td>

                    <td className="break-words px-2 py-3 text-[#5f839b]">
                      {transaction.method}
                    </td>

                    <td className="px-1 py-3">
                      <StatusBadge status={transaction.status} />
                    </td>

                    <td className="break-words px-1 py-3 text-[10px] text-[#5f839b]">
                      {dateFormat(transaction.date)}
                    </td>
                  </tr>
                ))}

                {recentTransactions.length === 0 && (
                  <tr>
                    <td
                      colSpan="6"
                      className="px-5 py-10 text-center text-[#5f839b]"
                    >
                      No transactions recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </section>

          {/* QUICK ACTIONS */}

          <section className={`${cardClass} min-w-0 p-5 xl:col-span-3`}>
            <div className="mb-5 flex items-center gap-3">
              <Zap size={23} className="text-[#5f839b]" />
              <h2 className="text-lg font-black">Quick Actions</h2>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={openAddAccount}
                className="flex w-full items-center gap-4 rounded-xl bg-[#edf4f8] px-4 py-4 text-left font-bold text-[#2d526f] transition hover:bg-[#c4d8e7]"
              >
                <Plus size={23} />
                <span className="text-sm">Add Bank Account</span>
                <ChevronRight size={17} className="ml-auto" />
              </button>

              <button
                type="button"
                onClick={() => setModal("gateway")}
                className="flex w-full items-center gap-4 rounded-xl bg-[#edf4f8] px-4 py-4 text-left font-bold text-[#2d526f] transition hover:bg-[#c4d8e7]"
              >
                <CreditCard size={22} />
                <span className="text-sm">Configure Gateway</span>
                <ChevronRight size={17} className="ml-auto" />
              </button>

              {/* PAYMENT SETTINGS - SEPARATE MODAL */}

              <button
                type="button"
                onClick={() => setModal("payment-settings")}
                className="flex w-full items-center gap-4 rounded-xl bg-[#edf4f8] px-4 py-4 text-left font-bold text-[#2d526f] transition hover:bg-[#c4d8e7]"
              >
                <Settings size={22} />
                <span className="text-sm">Payment Settings</span>
                <ChevronRight size={17} className="ml-auto" />
              </button>

              {/* TRANSACTION REPORTS - SEPARATE MODAL */}

              <button
                type="button"
                onClick={() => setModal("reports")}
                className="flex w-full items-center gap-4 rounded-xl bg-[#edf4f8] px-4 py-4 text-left font-bold text-[#2d526f] transition hover:bg-[#c4d8e7]"
              >
                <FileText size={22} />
                <span className="text-sm">Transaction Reports</span>
                <ChevronRight size={17} className="ml-auto" />
              </button>
            </div>
          </section>
        </div>

        {/* -------------------- NOTIFICATIONS -------------------- */}

        {notice && (
          <div className="fixed bottom-6 right-6 z-[120] flex max-w-[90vw] items-center gap-3 rounded-xl bg-[#263F52] px-5 py-4 text-sm font-semibold text-white shadow-2xl">
            <Check size={18} className="shrink-0 text-emerald-400" />
            {notice}
          </div>
        )}

        {/* -------------------- ADD / EDIT ACCOUNT MODAL -------------------- */}

        {modal === "account" && (
          <Modal
            title={editingAccount ? "Edit Bank Account" : "Add Bank Account"}
            onClose={() => setModal(null)}
          >
            <form onSubmit={saveAccount} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-bold text-[#263F52]">
                  Bank Name *
                </label>

                <input
                  name="bankName"
                  required
                  defaultValue={editingAccount?.bankName || ""}
                  placeholder="Enter bank name"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-[#263F52]">
                  Account Number *
                </label>

                <input
                  name="accountNumber"
                  required
                  defaultValue={editingAccount?.accountNumber || ""}
                  placeholder="Enter account number"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-[#263F52]">
                  Account Holder *
                </label>

                <input
                  name="accountHolder"
                  required
                  defaultValue={editingAccount?.accountHolder || ""}
                  placeholder="Enter account holder"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-[#263F52]">
                  Balance (USD)
                </label>

                <input
                  name="balance"
                  type="number"
                  min="0"
                  step="0.01"
                  defaultValue={editingAccount?.balance ?? 0}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-[#263F52]">
                  Status
                </label>

                <select
                  name="status"
                  defaultValue={editingAccount?.status || "active"}
                  className={inputClass}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#5f839b] px-5 py-3 font-bold text-white transition hover:bg-[#2d526f]"
              >
                <Check size={18} />
                {editingAccount ? "Save Changes" : "Add Account"}
              </button>
            </form>
          </Modal>
        )}

        {/* -------------------- VIEW ACCOUNT MODAL -------------------- */}

        {modal === "view-account" && editingAccount && (
          <Modal title="Bank Account Details" onClose={() => setModal(null)}>
            <div className="space-y-4">
              {[
                ["Bank Name", editingAccount.bankName],
                ["Account Number", editingAccount.accountNumber],
                ["Account Holder", editingAccount.accountHolder],
                ["Balance", money(editingAccount.balance, currency)],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex flex-wrap justify-between gap-2 rounded-xl bg-[#edf4f8] p-4"
                >
                  <span className="text-sm font-semibold text-[#5f839b]">
                    {label}
                  </span>

                  <span className="break-words text-sm font-bold text-[#263F52]">
                    {value}
                  </span>
                </div>
              ))}

              <div className="flex items-center justify-between rounded-xl bg-[#edf4f8] p-4">
                <span className="text-sm font-semibold text-[#5f839b]">
                  Status
                </span>

                <StatusBadge status={editingAccount.status} />
              </div>
            </div>
          </Modal>
        )}

        {/* -------------------- ADD GATEWAY MODAL -------------------- */}

        {modal === "gateway" && (
          <Modal title="Add Payment Gateway" onClose={() => setModal(null)}>
            <form onSubmit={saveGateway} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-bold text-[#263F52]">
                  Gateway Name *
                </label>

                <input
                  name="name"
                  required
                  placeholder="e.g. Stripe"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-[#263F52]">
                  Payment Method *
                </label>

                <input
                  name="method"
                  required
                  placeholder="e.g. Card Payment"
                  className={inputClass}
                />
              </div>

              <p className="rounded-xl bg-[#edf4f8] p-3 text-xs leading-5 text-[#5f839b]">
                New gateways are initially inactive. This page stores gateway
                settings locally; it does not connect to payment provider APIs.
              </p>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#5f839b] px-5 py-3 font-bold text-white hover:bg-[#2d526f]"
              >
                <Plus size={18} />
                Add Gateway
              </button>
            </form>
          </Modal>
        )}

        {/* -------------------- PAYMENT SETTINGS MODAL -------------------- */}

        {modal === "payment-settings" && (
          <Modal title="Payment Settings" onClose={() => setModal(null)}>
            <form onSubmit={savePaymentSettings} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-bold text-[#263F52]">
                  Currency
                </label>

                <select
                  name="currency"
                  defaultValue={data.paymentSettings?.currency || "USD"}
                  className={inputClass}
                >
                  <option value="USD">US Dollar (USD)</option>
                  <option value="AFN">Afghan Afghani (AFN)</option>
                  <option value="EUR">Euro (EUR)</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-[#263F52]">
                  Default Payment Gateway
                </label>

                <select
                  name="defaultGateway"
                  defaultValue={data.paymentSettings?.defaultGateway || ""}
                  className={inputClass}
                >
                  <option value="">Select a gateway</option>

                  {data.gateways
                    .filter((gateway) => gateway.status === "active")
                    .map((gateway) => (
                      <option key={gateway.id} value={gateway.name}>
                        {gateway.name}
                      </option>
                    ))}
                </select>
              </div>

              <div className="space-y-3 rounded-xl bg-[#edf4f8] p-4">
                {[
                  {
                    name: "bankTransferEnabled",
                    label: "Enable Bank Transfer",
                  },
                  {
                    name: "paymentNotifications",
                    label: "Payment Notifications",
                  },
                  {
                    name: "automaticReceipts",
                    label: "Automatic Payment Receipts",
                  },
                ].map((item) => (
                  <label
                    key={item.name}
                    className="flex cursor-pointer items-center justify-between gap-3 text-sm font-semibold text-[#263F52]"
                  >
                    <span>{item.label}</span>

                    <input
                      type="checkbox"
                      name={item.name}
                      defaultChecked={data.paymentSettings?.[item.name] ?? true}
                      className="h-5 w-5 accent-[#5f839b]"
                    />
                  </label>
                ))}
              </div>

              <p className="rounded-xl bg-[#edf4f8] p-3 text-xs leading-5 text-[#5f839b]">
                These preferences are saved in your browser's local storage.
                Actual payment processing requires a backend and payment
                provider API integration.
              </p>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#5f839b] px-5 py-3 font-bold text-white transition hover:bg-[#2d526f]"
              >
                <Check size={18} />
                Save Payment Settings
              </button>
            </form>
          </Modal>
        )}

        {/* -------------------- TRANSACTION REPORTS MODAL -------------------- */}

        {modal === "reports" && (
          <Modal title="Transaction Reports" onClose={() => setModal(null)}>
            <div className="mb-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#edf4f8] p-4">
                <p className="text-xs font-semibold text-[#5f839b]">
                  Total Transactions
                </p>

                <p className="mt-2 text-2xl font-black text-[#263F52]">
                  {totalTransactions}
                </p>
              </div>

              <div className="rounded-xl bg-[#edf4f8] p-4">
                <p className="text-xs font-semibold text-[#5f839b]">
                  Successful Amount
                </p>

                <p className="mt-2 break-words text-xl font-black text-[#263F52]">
                  {money(totalAmount, currency)}
                </p>
              </div>

              <div className="rounded-xl bg-[#edf4f8] p-4">
                <p className="text-xs font-semibold text-[#5f839b]">
                  Paid Transactions
                </p>

                <p className="mt-2 text-2xl font-black text-emerald-600">
                  {paidTransactions}
                </p>
              </div>

              <div className="rounded-xl bg-[#edf4f8] p-4">
                <p className="text-xs font-semibold text-[#5f839b]">
                  Pending Transactions
                </p>

                <p className="mt-2 text-2xl font-black text-amber-600">
                  {
                    data.transactions.filter(
                      (transaction) => transaction.status === "pending",
                    ).length
                  }
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setModal("transaction")}
              className="mb-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#5f839b] px-4 py-3 font-bold text-white hover:bg-[#2d526f]"
            >
              <Plus size={18} />
              Record Transaction
            </button>

            <div className="space-y-2">
              {[...data.transactions]
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .map((transaction) => (
                  <button
                    key={transaction.id}
                    type="button"
                    onClick={() => {
                      setSelectedTransaction(transaction);
                      setModal(null);
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-xl bg-[#edf4f8] p-3 text-left transition hover:bg-[#c4d8e7]/50"
                  >
                    <span className="min-w-0">
                      <span className="block break-words text-sm font-bold text-[#263F52]">
                        {transaction.student}
                      </span>

                      <span className="block break-words text-xs text-[#5f839b]">
                        #{transaction.id} · {dateFormat(transaction.date)}
                      </span>

                      <span className="block text-xs text-[#5f839b]">
                        {transaction.method}
                      </span>
                    </span>

                    <span className="shrink-0 text-right">
                      <span className="mb-1 block text-sm font-black text-[#263F52]">
                        {money(transaction.amount, currency)}
                      </span>

                      <StatusBadge status={transaction.status} />
                    </span>
                  </button>
                ))}

              {data.transactions.length === 0 && (
                <p className="rounded-xl bg-[#edf4f8] p-5 text-center text-sm text-[#5f839b]">
                  No transactions recorded yet.
                </p>
              )}
            </div>
          </Modal>
        )}

        {/* -------------------- ADD TRANSACTION MODAL -------------------- */}

        {modal === "transaction" && (
          <Modal title="Record Transaction" onClose={() => setModal(null)}>
            <form onSubmit={addTransaction} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-bold text-[#263F52]">
                  Student Name *
                </label>

                <input
                  name="student"
                  required
                  placeholder="Student name"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-[#263F52]">
                  Amount ({currency}) *
                </label>

                <input
                  name="amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  placeholder="0.00"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-[#263F52]">
                  Payment Method
                </label>

                <select name="method" className={inputClass}>
                  {data.gateways
                    .filter((gateway) => gateway.status === "active")
                    .map((gateway) => (
                      <option key={gateway.id} value={gateway.name}>
                        {gateway.name}
                      </option>
                    ))}

                  {data.paymentSettings?.bankTransferEnabled && (
                    <option value="Bank Transfer">Bank Transfer</option>
                  )}

                  <option value="Card">Card</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-[#263F52]">
                  Status
                </label>

                <select name="status" className={inputClass}>
                  <option value="paid">Paid</option>
                  <option value="pending">Pending</option>
                  <option value="inactive">Failed</option>
                </select>
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#5f839b] px-5 py-3 font-bold text-white hover:bg-[#2d526f]"
              >
                <Check size={18} />
                Save Transaction
              </button>
            </form>
          </Modal>
        )}

        {/* -------------------- TRANSACTION DETAILS MODAL -------------------- */}

        {selectedTransaction && (
          <Modal
            title="Transaction Details"
            onClose={() => setSelectedTransaction(null)}
          >
            <div className="space-y-3">
              {[
                ["Transaction ID", `#${selectedTransaction.id}`],
                ["Student", selectedTransaction.student],
                ["Amount", money(selectedTransaction.amount, currency)],
                ["Method", selectedTransaction.method],
                ["Date", dateFormat(selectedTransaction.date)],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex flex-wrap justify-between gap-3 rounded-xl bg-[#edf4f8] p-4"
                >
                  <span className="text-sm text-[#5f839b]">{label}</span>

                  <span className="break-words text-sm font-bold text-[#263F52]">
                    {value}
                  </span>
                </div>
              ))}

              <div className="flex items-center justify-between rounded-xl bg-[#edf4f8] p-4">
                <span className="text-sm text-[#5f839b]">Status</span>

                <StatusBadge status={selectedTransaction.status} />
              </div>
            </div>
          </Modal>
        )}
      </main>
    </AdminLayout>
  );
}
