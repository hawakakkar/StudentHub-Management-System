
import { useRef, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import {
  Settings,
  Globe,
  CalendarDays,
  Database,
  Server,
  Info,
  Palette,
  Star,
  Zap,
  Trash2,
  Download,
  Upload,
  Save,
  ImagePlus,
  Mail,
  Phone,
  Link,
  Clock,
  CheckCircle2,
} from "lucide-react";

const STORAGE_KEY = "lms_general_settings";

const defaultSettings = {
  siteName: "EduSphere",
  description: "Learn, Practice, and Grow with EduSphere",
  email: "admin@edusphere.com",
  phone: "+93 700 000 000",
  website: "https://edusphere.com",
  logo: "/logo-images/logo1.png",
  primaryColor: "#345A70",
  secondaryColor: "#A9C8DD",
  theme: "light",
  language: "English",
  registration: true,
  onlinePayments: true,
  notifications: true,
  liveSupport: false,
  approval: "Automatic",
  timezone: "Asia/Kabul",
};

function GeneralSettings() {
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const oldSettings = saved ? JSON.parse(saved) : {};

      return {
        ...defaultSettings,
        ...oldSettings,

        // Always use the new EduSphere information
        siteName: "EduSphere",
        description: "Learn, Practice, and Grow with EduSphere",
        email: "admin@edusphere.com",
        website: "https://edusphere.com",
        logo: "/logo-images/logo1.png",
      };
    } catch {
      return defaultSettings;
    }
  });

  const [savedMessage, setSavedMessage] = useState("");
  const fileInputRef = useRef(null);

  const updateSetting = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setSavedMessage("");
  };

  const handleSave = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));

    document.documentElement.style.setProperty(
      "--lms-primary",
      settings.primaryColor
    );

    document.documentElement.style.setProperty(
      "--lms-secondary",
      settings.secondaryColor
    );

    setSavedMessage("Settings saved successfully.");
  };

  const handleExport = () => {
    const file = new Blob([JSON.stringify(settings, null, 2)], {
      type: "application/json",
    });

    const url = URL.createObjectURL(file);
    const link = document.createElement("a");

    link.href = url;
    link.download = "lms-settings.json";
    link.click();

    URL.revokeObjectURL(url);
  };

  const handleImport = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      try {
        const imported = JSON.parse(reader.result);

        setSettings({
          ...defaultSettings,
          ...imported,
          siteName: "EduSphere",
          description: "Learn, Practice, and Grow with EduSphere",
          email: "admin@edusphere.com",
          website: "https://edusphere.com",
          logo: "/logo-images/logo1.png",
        });

        setSavedMessage(
          "Settings imported. Click Save Changes to apply them."
        );
      } catch {
        alert("Invalid settings file.");
      }
    };

    reader.readAsText(file);
    event.target.value = "";
  };

  const handleClearCache = () => {
    if (!window.confirm("Clear temporary LMS cache data?")) return;

    Object.keys(localStorage)
      .filter((key) => key.startsWith("lms_cache_"))
      .forEach((key) => localStorage.removeItem(key));

    alert("Temporary cache cleared.");
  };

  const handleLogoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => updateSetting("logo", reader.result);
    reader.readAsDataURL(file);
  };

  const Toggle = ({ label, description, setting }) => (
    <div className="flex items-center justify-between gap-3 border-b border-slate-100 py-3 last:border-0">
      <div>
        <p className="text-sm font-medium text-[#071739]">{label}</p>
        <p className="mt-1 text-xs text-[#71808B]">{description}</p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={settings[setting]}
        onClick={() => updateSetting(setting, !settings[setting])}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          settings[setting] ? "bg-[#345A70]" : "bg-slate-300"
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
            settings[setting] ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );

  const SectionTitle = ({ icon: Icon, children }) => (
    <div className="mb-4 flex items-center gap-2">
      <Icon size={18} className="text-[#345A70]" />
      <h2 className="font-bold text-[#071739]">{children}</h2>
    </div>
  );

  const InputField = ({
    label,
    icon: Icon,
    value,
    setting,
    type = "text",
  }) => (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-[#345A70]">
        {label}
      </span>

      <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3">
        {Icon && (
          <Icon size={15} className="shrink-0 text-slate-400" />
        )}

        <input
          type={type}
          value={value}
          onChange={(e) => updateSetting(setting, e.target.value)}
          className="w-full min-w-0 py-2.5 text-sm text-[#071739] outline-none"
        />
      </div>
    </label>
  );

  return (
    <AdminLayout>
      <div className="space-y-5">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="mb-1 flex items-center gap-2 text-xs text-[#71808B]">
              <Settings size={14} />
              <span>System Settings</span>
              <span>/</span>
              <span className="font-semibold text-[#345A70]">
                General Settings
              </span>
            </div>

            <h1 className="text-2xl font-bold text-[#071739]">
              General Settings
            </h1>

            <p className="mt-1 text-sm text-[#71808B]">
              Configure your LMS website's basic settings.
            </p>
          </div>

          <button
            onClick={handleSave}
            className="flex items-center gap-2 rounded-lg bg-[#345A70] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#263F52]"
          >
            <Save size={16} />
            Save Changes
          </button>
        </div>

        {savedMessage && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
            <CheckCircle2 size={17} />
            {savedMessage}
          </div>
        )}

        {/* System Overview */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              title: "Site Status",
              value: "Active",
              detail: "Website is running",
              icon: Globe,
              color: "text-emerald-600",
              bg: "bg-emerald-50",
            },
            {
              title: "Last Updated",
              value: "Today",
              detail: "Settings overview",
              icon: CalendarDays,
              color: "text-blue-600",
              bg: "bg-blue-50",
            },
            {
              title: "Local Storage",
              value: `${(
                new Blob(Object.values(localStorage)).size / 1024
              ).toFixed(1)} KB`,
              detail: "Browser stored data",
              icon: Database,
              color: "text-violet-600",
              bg: "bg-violet-50",
            },
            {
              title: "System Status",
              value: "Online",
              detail: "Frontend application",
              icon: Server,
              color: "text-emerald-600",
              bg: "bg-emerald-50",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className={`rounded-xl p-3 ${item.bg} ${item.color}`}>
                  <Icon size={21} />
                </div>

                <div>
                  <p className="text-xs text-[#71808B]">{item.title}</p>
                  <p className="mt-1 font-bold text-[#071739]">
                    {item.value}
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#71808B]">
                    {item.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Site Information and Appearance */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

          {/* Site Information */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <SectionTitle icon={Info}>Site Information</SectionTitle>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-[145px_1fr]">
              <div className="flex flex-col items-center">
                <div className="flex h-32 w-full items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-[#F3F8FC]">
                  {settings.logo ? (
                    <img
                      src={settings.logo}
                      alt="EduSphere Logo"
                      className="h-full w-full object-contain p-2"
                    />
                  ) : (
                    <div className="text-center">
                      <Globe
                        size={35}
                        className="mx-auto text-[#345A70]"
                      />
                      <p className="mt-2 text-sm font-bold text-[#345A70]">
                        {settings.siteName}
                      </p>
                    </div>
                  )}
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                  className="hidden"
                />

                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-3 flex items-center gap-1 text-xs font-semibold text-[#345A70] hover:underline"
                >
                  <ImagePlus size={14} />
                  Change Logo
                </button>
              </div>

              <div className="space-y-3">
                <InputField
                  label="Site Name"
                  setting="siteName"
                  value={settings.siteName}
                />

                <InputField
                  label="Site Description"
                  setting="description"
                  value={settings.description}
                />

                <InputField
                  label="Contact Email"
                  setting="email"
                  value={settings.email}
                  icon={Mail}
                  type="email"
                />

                <InputField
                  label="Phone Number"
                  setting="phone"
                  value={settings.phone}
                  icon={Phone}
                />

                <InputField
                  label="Website URL"
                  setting="website"
                  value={settings.website}
                  icon={Link}
                />
              </div>
            </div>
          </section>

          {/* Appearance Settings */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <SectionTitle icon={Palette}>Appearance Settings</SectionTitle>

            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label>
                  <span className="mb-2 block text-xs font-semibold text-[#345A70]">
                    Primary Color
                  </span>

                  <div className="flex items-center gap-2 rounded-lg border border-slate-200 p-2">
                    <input
                      type="color"
                      value={settings.primaryColor}
                      onChange={(e) =>
                        updateSetting("primaryColor", e.target.value)
                      }
                      className="h-8 w-10 cursor-pointer"
                    />

                    <span className="text-xs text-[#071739]">
                      {settings.primaryColor}
                    </span>
                  </div>
                </label>

                <label>
                  <span className="mb-2 block text-xs font-semibold text-[#345A70]">
                    Secondary Color
                  </span>

                  <div className="flex items-center gap-2 rounded-lg border border-slate-200 p-2">
                    <input
                      type="color"
                      value={settings.secondaryColor}
                      onChange={(e) =>
                        updateSetting("secondaryColor", e.target.value)
                      }
                      className="h-8 w-10 cursor-pointer"
                    />

                    <span className="text-xs text-[#071739]">
                      {settings.secondaryColor}
                    </span>
                  </div>
                </label>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold text-[#345A70]">
                  Theme Mode
                </p>

                <div className="flex flex-wrap gap-2">
                  {["light", "dark", "auto"].map((theme) => (
                    <button
                      key={theme}
                      onClick={() => updateSetting("theme", theme)}
                      className={`rounded-lg border px-4 py-2 text-xs capitalize ${
                        settings.theme === theme
                          ? "border-[#345A70] bg-[#345A70] text-white"
                          : "border-slate-200 text-[#71808B] hover:bg-slate-50"
                      }`}
                    >
                      {theme === "light"
                        ? "☀ Light"
                        : theme === "dark"
                        ? "☾ Dark"
                        : "◉ Auto"}
                    </button>
                  ))}
                </div>
              </div>

              <label className="block">
                <span className="mb-2 block text-xs font-semibold text-[#345A70]">
                  Default Language
                </span>

                <select
                  value={settings.language}
                  onChange={(e) =>
                    updateSetting("language", e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-sm outline-none"
                >
                  <option>English</option>
                  <option>Dari</option>
                  <option>Pashto</option>
                </select>
              </label>

              {/* Live Preview */}
              <div className="rounded-xl border border-slate-100 p-3">
                <p className="mb-2 text-xs font-semibold text-[#345A70]">
                  Live Preview
                </p>

                <div
                  className="flex min-h-28 flex-col items-center justify-center rounded-lg p-4 text-center"
                  style={{
                    backgroundColor: settings.secondaryColor,
                    color: settings.primaryColor,
                  }}
                >
                  {settings.logo ? (
                    <img
                      src={settings.logo}
                      alt="Logo preview"
                      className="mb-1 h-10 max-w-24 object-contain"
                    />
                  ) : (
                    <Globe size={27} />
                  )}

                  <p className="mt-1 font-bold">{settings.siteName}</p>
                  <p className="text-xs">{settings.description}</p>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Feature Settings */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <SectionTitle icon={Star}>Feature Settings</SectionTitle>

            <Toggle
              label="Enable Student Registration"
              description="Allow new students to create accounts."
              setting="registration"
            />

            <Toggle
              label="Enable Online Payments"
              description="Allow online payment features."
              setting="onlinePayments"
            />

            <Toggle
              label="Enable Notifications"
              description="Send system notifications to users."
              setting="notifications"
            />

            <Toggle
              label="Enable Live Chat Support"
              description="Allow users to contact support."
              setting="liveSupport"
            />
          </section>

          {/* Regional Settings */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <SectionTitle icon={Clock}>Regional Settings</SectionTitle>

            <label className="mb-4 block">
              <span className="mb-2 block text-xs font-semibold text-[#345A70]">
                Registration Approval
              </span>

              <select
                value={settings.approval}
                onChange={(e) =>
                  updateSetting("approval", e.target.value)
                }
                className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-sm outline-none"
              >
                <option>Automatic</option>
                <option>Manual Approval</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-semibold text-[#345A70]">
                Default Timezone
              </span>

              <select
                value={settings.timezone}
                onChange={(e) =>
                  updateSetting("timezone", e.target.value)
                }
                className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-sm outline-none"
              >
                <option value="Asia/Kabul">UTC +04:30 — Kabul</option>
                <option value="Europe/Berlin">UTC +01:00 — Berlin</option>
                <option value="UTC">
                  UTC — Coordinated Universal Time
                </option>
                <option value="Asia/Dubai">UTC +04:00 — Dubai</option>
              </select>
            </label>

            <div className="mt-5 rounded-lg bg-[#F3F8FC] p-3 text-xs text-[#71808B]">
              These options are saved locally in this browser.
            </div>
          </section>
        </div>

        {/* Quick Actions */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <SectionTitle icon={Zap}>Quick Actions</SectionTitle>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <button
              onClick={handleClearCache}
              className="flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-100 bg-[#F8FAFC] p-5 text-center transition hover:border-[#A9C8DD] hover:bg-[#F0F6FA]"
            >
              <Trash2 size={23} className="text-[#345A70]" />
              <span className="text-xs font-semibold text-[#071739]">
                Clear Cache
              </span>
            </button>

            <button
              onClick={() =>
                alert("Database optimization requires a backend connection.")
              }
              className="flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-100 bg-[#F8FAFC] p-5 text-center transition hover:border-[#A9C8DD] hover:bg-[#F0F6FA]"
            >
              <Database size={23} className="text-[#345A70]" />
              <span className="text-xs font-semibold text-[#071739]">
                Optimize Database
              </span>
            </button>

            <button
              onClick={handleExport}
              className="flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-100 bg-[#F8FAFC] p-5 text-center transition hover:border-[#A9C8DD] hover:bg-[#F0F6FA]"
            >
              <Download size={23} className="text-[#345A70]" />
              <span className="text-xs font-semibold text-[#071739]">
                Export Settings
              </span>
            </button>

            <button
              onClick={() =>
                document.getElementById("settings-import").click()
              }
              className="flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-100 bg-[#F8FAFC] p-5 text-center transition hover:border-[#A9C8DD] hover:bg-[#F0F6FA]"
            >
              <Upload size={23} className="text-[#345A70]" />
              <span className="text-xs font-semibold text-[#071739]">
                Import Settings
              </span>
            </button>

            <input
              id="settings-import"
              type="file"
              accept=".json,application/json"
              onChange={handleImport}
              className="hidden"
            />
          </div>
        </section>

        {/* Footer */}
        <p className="pb-2 text-center text-xs text-[#71808B]">
          General Settings • EduSphere
        </p>

      </div>
    </AdminLayout>
  );
}

export default GeneralSettings;
