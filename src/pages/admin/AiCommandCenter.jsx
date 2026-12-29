import { useEffect, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../lib/firebase";

export default function AICommandCenter() {
  const [tools, setTools] = useState([]);
  const [usage, setUsage] = useState([]);
  const [activities, setActivities] = useState([]);
  const [systemStatus, setSystemStatus] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const collectionNames = [
        "ai_tools",
        "ai_usage",
        "ai_activities",
        "ai_system_status",
      ];

      const results = await Promise.all(
        collectionNames.map(async (collectionName) => {
          const snapshot = await getDocs(collection(db, collectionName));

          return snapshot.docs.map((document) => ({
            ...document.data(),
            id: document.id,
          }));
        }),
      );

      const [toolsData, usageData, activitiesData, statusData] = results;

      const getDate = (value) => {
        if (!value) return null;

        if (typeof value.toDate === "function") {
          return value.toDate();
        }

        const date = new Date(value);

        return Number.isNaN(date.getTime()) ? null : date;
      };

      const sortByDate = (items) =>
        [...items].sort((a, b) => {
          const dateA = getDate(a.created_at)?.getTime() || 0;
          const dateB = getDate(b.created_at)?.getTime() || 0;

          return dateB - dateA;
        });

      setTools(toolsData);
      setUsage(sortByDate(usageData));
      setActivities(sortByDate(activitiesData).slice(0, 10));

      setSystemStatus(
        [...statusData].sort((a, b) =>
          (a.service_name || "").localeCompare(b.service_name || ""),
        ),
      );

      setLastUpdated(new Date());
    } catch (err) {
      console.error("Firebase dashboard error:", err);

      setError(err.message || "Failed to load Firebase dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  // Statistics
  const totalRequests = usage.length;

  const totalTokens = usage.reduce(
    (sum, item) => sum + Number(item.tokens_used || 0),
    0,
  );

  const totalCost = usage.reduce(
    (sum, item) => sum + Number(item.cost || 0),
    0,
  );

  const successfulRequests = usage.filter(
    (item) => item.status === "success",
  ).length;

  const successRate =
    totalRequests > 0
      ? ((successfulRequests / totalRequests) * 100).toFixed(1)
      : "0.0";

  const activeTools = tools.filter((tool) => tool.status === "active").length;

  // Last 7 days usage
  const dailyUsage = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));

    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + 1);

    const dayRequests = usage.filter((item) => {
      const itemDate =
        typeof item.created_at?.toDate === "function"
          ? item.created_at.toDate()
          : new Date(item.created_at);

      return (
        !Number.isNaN(itemDate.getTime()) &&
        itemDate >= date &&
        itemDate < nextDate
      );
    });

    return {
      label: date.toLocaleDateString("en-US", {
        weekday: "short",
      }),
      requests: dayRequests.length,
      tokens: dayRequests.reduce(
        (sum, item) => sum + Number(item.tokens_used || 0),
        0,
      ),
    };
  });

  const maxDailyRequests = Math.max(
    ...dailyUsage.map((day) => day.requests),
    1,
  );

  // Most used tools
  const toolUsage = tools
    .map((tool) => {
      const relatedUsage = usage.filter((item) => item.tool_id === tool.id);

      return {
        ...tool,
        requests: relatedUsage.length,
        tokens: relatedUsage.reduce(
          (sum, item) => sum + Number(item.tokens_used || 0),
          0,
        ),
      };
    })
    .sort((a, b) => b.requests - a.requests);

  const operationalCount = systemStatus.filter(
    (service) => service.status === "operational",
  ).length;

  const formatNumber = (value) => new Intl.NumberFormat("en-US").format(value);

  const formatDate = (value) => {
    if (!value) return "—";

    const date =
      typeof value.toDate === "function" ? value.toDate() : new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const statusClass = (status) => {
    if (
      status === "operational" ||
      status === "active" ||
      status === "success"
    ) {
      return "ai-status-success";
    }

    if (
      status === "degraded" ||
      status === "maintenance" ||
      status === "pending"
    ) {
      return "ai-status-warning";
    }

    return "ai-status-danger";
  };

  return (
    <AdminLayout>
      <div className="ai-command-page">
        <style>{`
          .ai-command-page {
            --ai-primary: #5f839b;
            --ai-hover: #c4d8e7;
            --ai-text: #263f52;
            --ai-card: #ffffff;
            --ai-border: #dce5ec;
            --ai-muted: #718494;

            width: 100%;
            min-height: 100vh;
            padding: 26px;
            color: var(--ai-text);
            box-sizing: border-box;
          }

          .ai-command-page * {
            box-sizing: border-box;
          }

          .ai-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 16px;
            flex-wrap: wrap;
            margin-bottom: 28px;
          }

          .ai-heading h1 {
            font-size: 27px;
            margin: 0 0 8px;
            font-weight: 750;
          }

          .ai-heading p {
            color: var(--ai-muted);
            margin: 0;
            font-size: 14px;
          }

          .ai-refresh {
            background: var(--ai-primary);
            color: white;
            border: none;
            border-radius: 9px;
            padding: 11px 18px;
            font-size: 13px;
            font-weight: 600;
            cursor: pointer;
          }

          .ai-refresh:hover {
            background: #496d85;
          }

          .ai-refresh:disabled {
            opacity: .6;
            cursor: not-allowed;
          }

          .ai-updated {
            font-size: 11px;
            color: var(--ai-muted);
            margin-top: 9px;
            text-align: right;
          }

          .ai-stats-grid {
            display: grid;
            grid-template-columns: repeat(4, minmax(0, 1fr));
            gap: 17px;
            margin-bottom: 22px;
          }

          .ai-card {
            background: var(--ai-card);
            border: 1px solid var(--ai-border);
            border-radius: 13px;
            padding: 20px;
            min-width: 0;
          }

          .ai-stat-top {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 10px;
            margin-bottom: 18px;
          }

          .ai-stat-label {
            color: var(--ai-muted);
            font-size: 13px;
            font-weight: 500;
          }

          .ai-stat-icon {
            width: 38px;
            height: 38px;
            display: grid;
            place-items: center;
            background: #eaf1f6;
            color: var(--ai-primary);
            border-radius: 10px;
            font-size: 19px;
          }

          .ai-stat-value {
            font-size: 26px;
            font-weight: 750;
            color: var(--ai-text);
            overflow-wrap: anywhere;
          }

          .ai-stat-description {
            color: var(--ai-muted);
            font-size: 11px;
            margin-top: 7px;
          }

          .ai-main-grid {
            display: grid;
            grid-template-columns: minmax(0, 1.6fr) minmax(280px, 1fr);
            gap: 18px;
            margin-bottom: 20px;
          }

          .ai-card-heading {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 10px;
            margin-bottom: 22px;
          }

          .ai-card-heading h3 {
            font-size: 16px;
            font-weight: 700;
            margin: 0;
          }

          .ai-card-subtitle {
            font-size: 11px;
            color: var(--ai-muted);
            margin-top: 5px;
          }

          .ai-chart {
            height: 205px;
            display: flex;
            align-items: flex-end;
            justify-content: space-around;
            gap: 12px;
            padding-top: 12px;
            border-bottom: 1px solid var(--ai-border);
          }

          .ai-chart-column {
            flex: 1;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: flex-end;
            height: 100%;
            gap: 8px;
            min-width: 0;
          }

          .ai-chart-value {
            font-size: 10px;
            color: var(--ai-muted);
          }

          .ai-chart-bar {
            width: min(34px, 75%);
            min-height: 3px;
            background: var(--ai-primary);
            border-radius: 6px 6px 0 0;
            transition: height .3s ease;
          }

          .ai-chart-label {
            font-size: 11px;
            color: var(--ai-muted);
            padding-top: 9px;
          }

          .ai-tool-list {
            display: flex;
            flex-direction: column;
            gap: 17px;
          }

          .ai-tool-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
          }

          .ai-tool-name {
            font-size: 13px;
            font-weight: 650;
            overflow-wrap: anywhere;
          }

          .ai-tool-meta {
            font-size: 11px;
            color: var(--ai-muted);
            margin-top: 5px;
          }

          .ai-tool-count {
            font-size: 13px;
            font-weight: 700;
            white-space: nowrap;
          }

          .ai-lower-grid {
            display: grid;
            grid-template-columns: minmax(0, 1.4fr) minmax(280px, 1fr);
            gap: 18px;
          }

          .ai-activity-list {
            display: flex;
            flex-direction: column;
          }

          .ai-activity-item {
            display: flex;
            justify-content: space-between;
            gap: 12px;
            padding: 14px 0;
            border-bottom: 1px solid var(--ai-border);
          }

          .ai-activity-item:last-child {
            border-bottom: none;
          }

          .ai-activity-title {
            font-size: 13px;
            font-weight: 650;
            margin-bottom: 5px;
          }

          .ai-activity-description {
            color: var(--ai-muted);
            font-size: 11px;
            line-height: 1.5;
          }

          .ai-activity-date {
            color: var(--ai-muted);
            font-size: 10px;
            white-space: nowrap;
          }

          .ai-status-list {
            display: flex;
            flex-direction: column;
          }

          .ai-status-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 10px;
            padding: 14px 0;
            border-bottom: 1px solid var(--ai-border);
          }

          .ai-status-item:last-child {
            border-bottom: none;
          }

          .ai-status-name {
            font-size: 13px;
            font-weight: 600;
          }

          .ai-status-pill {
            padding: 5px 9px;
            border-radius: 20px;
            font-size: 10px;
            font-weight: 700;
            text-transform: capitalize;
            white-space: nowrap;
          }

          .ai-status-success {
            background: #e3f4e9;
            color: #267746;
          }

          .ai-status-warning {
            background: #fff3d9;
            color: #a46a08;
          }

          .ai-status-danger {
            background: #fde8e8;
            color: #b63838;
          }

          .ai-response-time {
            font-size: 10px;
            color: var(--ai-muted);
            margin-top: 5px;
          }

          .ai-empty {
            padding: 25px 10px;
            text-align: center;
            color: var(--ai-muted);
            font-size: 12px;
          }

          .ai-error {
            padding: 14px 17px;
            margin-bottom: 20px;
            border-radius: 9px;
            background: #fde8e8;
            color: #a52c2c;
            font-size: 13px;
          }

          .ai-loading {
            padding: 65px 20px;
            text-align: center;
            color: var(--ai-muted);
          }

          @media (max-width: 1050px) {
            .ai-stats-grid {
              grid-template-columns: repeat(2, minmax(0, 1fr));
            }
          }

          @media (max-width: 750px) {
            .ai-command-page {
              padding: 17px;
            }

            .ai-main-grid,
            .ai-lower-grid {
              grid-template-columns: 1fr;
            }
          }

          @media (max-width: 450px) {
            .ai-stats-grid {
              grid-template-columns: 1fr;
            }

            .ai-heading h1 {
              font-size: 23px;
            }
          }
        `}</style>

        <div className="ai-header">
          <div className="ai-heading">
            <h1>AI Command Center</h1>
            <p>Monitor AI tools, usage, performance and system health.</p>
          </div>

          <div>
            <button
              className="ai-refresh"
              onClick={loadDashboard}
              disabled={loading}
            >
              {loading ? "Loading..." : "↻ Refresh Data"}
            </button>

            <div className="ai-updated">
              Last updated:{" "}
              {lastUpdated ? lastUpdated.toLocaleTimeString() : "Not available"}
            </div>
          </div>
        </div>

        {error && (
          <div className="ai-error">
            <strong>Database Error:</strong> {error}
          </div>
        )}

        {loading ? (
          <div className="ai-loading">Loading AI Command Center data...</div>
        ) : (
          <>
            <div className="ai-stats-grid">
              <div className="ai-card">
                <div className="ai-stat-top">
                  <span className="ai-stat-label">Total AI Requests</span>
                  <span className="ai-stat-icon">◈</span>
                </div>
                <div className="ai-stat-value">
                  {formatNumber(totalRequests)}
                </div>
                <div className="ai-stat-description">
                  Recorded usage entries
                </div>
              </div>

              <div className="ai-card">
                <div className="ai-stat-top">
                  <span className="ai-stat-label">Total Tokens</span>
                  <span className="ai-stat-icon">⌘</span>
                </div>
                <div className="ai-stat-value">{formatNumber(totalTokens)}</div>
                <div className="ai-stat-description">
                  Tokens recorded in usage
                </div>
              </div>

              <div className="ai-card">
                <div className="ai-stat-top">
                  <span className="ai-stat-label">Total AI Cost</span>
                  <span className="ai-stat-icon">$</span>
                </div>
                <div className="ai-stat-value">${totalCost.toFixed(4)}</div>
                <div className="ai-stat-description">Sum of recorded costs</div>
              </div>

              <div className="ai-card">
                <div className="ai-stat-top">
                  <span className="ai-stat-label">Active AI Tools</span>
                  <span className="ai-stat-icon">✧</span>
                </div>
                <div className="ai-stat-value">
                  {activeTools} / {tools.length}
                </div>
                <div className="ai-stat-description">
                  {successRate}% successful recorded requests
                </div>
              </div>
            </div>

            <div className="ai-main-grid">
              <div className="ai-card">
                <div className="ai-card-heading">
                  <div>
                    <h3>AI Usage Overview</h3>
                    <div className="ai-card-subtitle">
                      Recorded requests over the last 7 days
                    </div>
                  </div>
                  <span className="ai-stat-label">7 Days</span>
                </div>

                <div className="ai-chart">
                  {dailyUsage.map((day, index) => (
                    <div className="ai-chart-column" key={index}>
                      <span className="ai-chart-value">{day.requests}</span>
                      <div
                        className="ai-chart-bar"
                        style={{
                          height: `${Math.max(
                            (day.requests / maxDailyRequests) * 145,
                            3,
                          )}px`,
                        }}
                        title={`${day.requests} requests`}
                      />
                      <span className="ai-chart-label">{day.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="ai-card">
                <div className="ai-card-heading">
                  <div>
                    <h3>Most Used AI Tools</h3>
                    <div className="ai-card-subtitle">
                      Based on recorded usage
                    </div>
                  </div>
                </div>

                {toolUsage.length === 0 ? (
                  <div className="ai-empty">
                    No AI tools have been added yet.
                  </div>
                ) : (
                  <div className="ai-tool-list">
                    {toolUsage.slice(0, 6).map((tool) => (
                      <div className="ai-tool-row" key={tool.id}>
                        <div>
                          <div className="ai-tool-name">{tool.name}</div>
                          <div className="ai-tool-meta">
                            {tool.status} · {formatNumber(tool.tokens)} tokens
                          </div>
                        </div>

                        <div className="ai-tool-count">
                          {formatNumber(tool.requests)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="ai-lower-grid">
              <div className="ai-card">
                <div className="ai-card-heading">
                  <div>
                    <h3>Recent Activities</h3>
                    <div className="ai-card-subtitle">
                      Latest recorded system activities
                    </div>
                  </div>
                </div>

                {activities.length === 0 ? (
                  <div className="ai-empty">No activities recorded yet.</div>
                ) : (
                  <div className="ai-activity-list">
                    {activities.map((activity) => (
                      <div className="ai-activity-item" key={activity.id}>
                        <div>
                          <div className="ai-activity-title">
                            {activity.title}
                          </div>
                          <div className="ai-activity-description">
                            {activity.description || "No description"}
                          </div>
                        </div>

                        <div>
                          <span
                            className={`ai-status-pill ${statusClass(
                              activity.status,
                            )}`}
                          >
                            {activity.status || "unknown"}
                          </span>
                          <div className="ai-activity-date">
                            {formatDate(activity.created_at)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="ai-card">
                <div className="ai-card-heading">
                  <div>
                    <h3>System Health</h3>
                    <div className="ai-card-subtitle">
                      {operationalCount} of {systemStatus.length} services
                      operational
                    </div>
                  </div>
                </div>

                {systemStatus.length === 0 ? (
                  <div className="ai-empty">
                    No system status records found.
                  </div>
                ) : (
                  <div className="ai-status-list">
                    {systemStatus.map((service) => (
                      <div className="ai-status-item" key={service.id}>
                        <div>
                          <div className="ai-status-name">
                            {service.service_name}
                          </div>
                          <div className="ai-response-time">
                            Response time:{" "}
                            {service.response_time_ms != null
                              ? `${service.response_time_ms} ms`
                              : "Not recorded"}
                          </div>
                        </div>

                        <span
                          className={`ai-status-pill ${statusClass(
                            service.status,
                          )}`}
                        >
                          {service.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
