export const SERVICES_KEY = "smartEducationApiServices";
export const WEBHOOKS_KEY = "smartEducationWebhooks";
export const API_ACTIVITY_KEY = "smartEducationApiActivity";

export const DEFAULT_SERVICES = [
  {
    id: 1,
    name: "OpenAI",
    description: "GPT-4 for advanced AI features",
    category: "AI",
    iconText: "AI",
    iconBg: "bg-[#E2ECE9]",
    iconColor: "text-[#2E6B5E]",
    endpoint: "https://openai.com",
    apiKey: "sk-proj-••••••••••••••••9a4F",
    responseTime: 240,
    active: true,
  },
  {
    id: 2,
    name: "Supabase",
    description: "Database & Authentication",
    category: "Database",
    iconText: "SB",
    iconBg: "bg-[#E3F1E8]",
    iconColor: "text-[#3D7A58]",
    endpoint: "https://supabase.co",
    apiKey: "sbp_live_••••••••••••••••71cD",
    responseTime: 185,
    active: true,
  },
  {
    id: 3,
    name: "Stripe",
    description: "Payment Processing",
    category: "Finance",
    iconText: "S",
    iconBg: "bg-[#E5E8F5]",
    iconColor: "text-[#4D5BCE]",
    endpoint: "https://stripe.com",
    apiKey: "sk_live_••••••••••••••••42mK",
    responseTime: 260,
    active: true,
  },
  {
    id: 4,
    name: "Google Analytics",
    description: "Analytics & Tracking",
    category: "Analytics",
    iconText: "GA",
    iconBg: "bg-[#F5EBE0]",
    iconColor: "text-[#C97A2B]",
    endpoint: "https://googleapis.com",
    apiKey: "G-EDU9827140",
    responseTime: 210,
    active: true,
  },
  {
    id: 5,
    name: "SendGrid",
    description: "Automated Email Notifications",
    category: "Communication",
    iconText: "SG",
    iconBg: "bg-[#DCE8EC]",
    iconColor: "text-[#345A70]",
    endpoint: "https://sendgrid.com",
    apiKey: "SG.••••••••••••••••88xP",
    responseTime: 290,
    active: true,
  },
  {
    id: 6,
    name: "Zoom Education",
    description: "Live Virtual Classrooms",
    category: "Video",
    iconText: "ZM",
    iconBg: "bg-[#E1ECF7]",
    iconColor: "text-[#2B6CB0]",
    endpoint: "https://zoom.us",
    apiKey: "zm_oauth_••••••••••••••••33rT",
    responseTime: 275,
    active: true,
  },
  {
    id: 7,
    name: "AWS S3 Storage",
    description: "Course Video & PDF Hosting",
    category: "Storage",
    iconText: "S3",
    iconBg: "bg-[#F5EBE0]",
    iconColor: "text-[#A68868]",
    endpoint: "https://amazonaws.com",
    apiKey: "AKIA••••••••••••••••91LQ",
    responseTime: 230,
    active: true,
  },
  {
    id: 8,
    name: "Twilio SMS",
    description: "2FA & Exam Reminder Alerts",
    category: "Security",
    iconText: "TW",
    iconBg: "bg-[#F3E6E6]",
    iconColor: "text-[#A65A5A]",
    endpoint: "https://twilio.com",
    apiKey: "AC••••••••••••••••54vN",
    responseTime: 310,
    active: false,
  },
];

export const DEFAULT_WEBHOOKS = [
  {
    id: 1,
    endpoint: "POST /webhook/student-updated",
    code: 200,
    timeAgo: "2m ago",
    active: true,
  },
  {
    id: 2,
    endpoint: "POST /webhook/payment",
    code: 200,
    timeAgo: "5m ago",
    active: true,
  },
  {
    id: 3,
    endpoint: "POST /webhook/report-ready",
    code: 200,
    timeAgo: "10m ago",
    active: true,
  },
  {
    id: 4,
    endpoint: "POST /webhook/notification",
    code: 200,
    timeAgo: "1h ago",
    active: true,
  },
];

export const DEFAULT_API_ACTIVITY = [
  {
    id: 1,
    text: "New API request from OpenAI",
    timeAgo: "2 minutes ago",
    tone: "blue",
  },
  {
    id: 2,
    text: "Service connected: Google Analytics",
    timeAgo: "15 minutes ago",
    tone: "green",
  },
  {
    id: 3,
    text: "Webhook triggered: Student Update",
    timeAgo: "1 hour ago",
    tone: "amber",
  },
  {
    id: 4,
    text: "Payment API call completed",
    timeAgo: "2 hours ago",
    tone: "blue",
  },
];

export const loadIntegrationData = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
};

export const saveIntegrationData = (key, list) => {
  localStorage.setItem(key, JSON.stringify(list));
  window.dispatchEvent(new Event("apiServicesChange"));
};

export const isServiceEnabled = (serviceName) => {
  const list = loadIntegrationData(SERVICES_KEY, DEFAULT_SERVICES);
  const found = list.find(
    (s) => s.name.trim().toLowerCase() === serviceName.trim().toLowerCase(),
  );
  return found ? !!found.active : true;
};

export const getLiveSystemActivity = () => {
  const readArr = (k) => {
    try {
      const parsed = JSON.parse(localStorage.getItem(k) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const loginLogs = readArr("smartEducationLoginHistory");
  const secEvents = readArr("smartEducationSecurityEvents");
  const apiEvents = loadIntegrationData(API_ACTIVITY_KEY, DEFAULT_API_ACTIVITY);

  const syncedFromSystem = [
    ...secEvents.slice(0, 3).map((ev) => ({
      id: `sec_${ev.id}`,
      text: `Security API: ${ev.event} (${ev.details})`,
      timeAgo: ev.time || "Recent",
      tone: ev.status === "Blocked" ? "amber" : "blue",
    })),
    ...loginLogs.slice(0, 2).map((lg) => ({
      id: `auth_${lg.id}`,
      text: `Supabase Auth verified: ${lg.name || lg.email}`,
      timeAgo: lg.browser || "Session",
      tone: "green",
    })),
  ];

  const totalLiveCount = loginLogs.length + secEvents.length + apiEvents.length;

  return {
    mergedFeed: [...apiEvents, ...syncedFromSystem],
    totalLiveCount,
  };
};
