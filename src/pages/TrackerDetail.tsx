import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import {
  ArrowLeft,
  Activity,
  Clock,
  AlertTriangle,
  ServerCrash,
  Zap,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { formatDistanceStrict, format } from "date-fns";
import api from "../services/api";

interface SummaryData {
  last_hour_average_ms: number;
  last_downtime_at: string;
  seven_day_uptime_percentage: number;
  chart_7d: { day: string; avg_ms: number }[];
}

interface Incident {
  id: number;
  started_at: string;
  resolved_at: string | null;
  cause: string;
}

// 1. Data types for our context
export default function TrackerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [liveChart, setLiveChart] = useState<any[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [monitorInfo, setMonitorInfo] = useState<any>(null);
  const chartStats = React.useMemo(() => {
    const pings = liveChart
      .map((d: any) => d.ping)
      .filter((p: number) => p > 0);
    if (pings.length === 0) return { min: 0, max: 0, avg: 0 };

    return {
      min: Math.min(...pings),
      max: Math.max(...pings),
      avg: Math.round(pings.reduce((a, b) => a + b, 0) / pings.length),
    };
  }, [liveChart]);
  const [chartTimeframe, setChartTimeframe] = useState<number>(2);

  // Fetch initial data when the component mounts
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [summaryRes, chartRes, incidentRes, monitorsRes] =
          await Promise.all([
            api.get(`/monitors/${id}/summary`),
            api.get(`/monitors/${id}/chart/24h`),
            api.get(`/monitors/${id}/incidents`),
            api.get("/monitors"),
          ]);

        setSummary(summaryRes.data);
        setLiveChart(chartRes.data);
        setIncidents(incidentRes.data);

        const thisMonitor = monitorsRes.data.find(
          (m: any) => m.id === Number(id),
        );
        setMonitorInfo(thisMonitor);
      } catch (error) {
        console.error("Failed to load monitor details", error);
        navigate("/dashboard");
      } finally {
        setIsLoading(false);
      }
    };

    fetchInitialData();
  }, [id, navigate]);

  useEffect(() => {
    const timer = setInterval(async () => {
      try {
        // 1. Fetch latest chart point
        const checkRes = await api.get(`/monitors/${id}/checks/latest`);
        setLiveChart((prev) =>
          prev.length === 0
            ? [checkRes.data]
            : [...prev.slice(1), checkRes.data],
        );

        // 2. Fetch the rest of the dashboard data quietly in the background
        const [summaryRes, incidentRes, monitorsRes] = await Promise.all([
          api.get(`/monitors/${id}/summary`),
          api.get(`/monitors/${id}/incidents`),
          api.get("/monitors"),
        ]);

        // 3. Update the states so the UI reacts
        setSummary(summaryRes.data);
        setIncidents(incidentRes.data);
        const thisMonitor = monitorsRes.data.find(
          (m: any) => m.id === Number(id),
        );
        setMonitorInfo(thisMonitor);
      } catch (error) {
        console.error("Background sync failed", error);
      }
    }, 60000);

    return () => clearInterval(timer);
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-950 flex justify-center items-center text-emerald-500">
        Loading Analytics...
      </div>
    );
  }

  // --- HELPER FUNCTIONS ---
  const getSSLStatus = (dateString: string | null) => {
    if (!dateString)
      return {
        icon: <AlertTriangle size={14} />,
        color: "text-gray-400 border-gray-700/50 bg-gray-800/30",
        text: "No SSL",
      };
    const daysLeft = Math.ceil(
      (new Date(dateString).getTime() - new Date().getTime()) /
        (1000 * 3600 * 24),
    );
    if (daysLeft < 0)
      return {
        icon: <AlertTriangle size={14} />,
        color: "text-red-400 border-red-500/20 bg-red-500/10",
        text: "Expired",
      };
    if (daysLeft < 14)
      return {
        icon: <Lock size={14} />,
        color: "text-amber-400 border-amber-500/20 bg-amber-500/10",
        text: `SSL: ${daysLeft}d`,
      };
    return {
      icon: <ShieldCheck size={14} />,
      color: "text-emerald-400 border-emerald-500/20 bg-emerald-500/10",
      text: "SSL Secure",
    };
  };

  const isUp = monitorInfo?.current_status === "UP";
  const ssl = getSSLStatus(monitorInfo?.ssl_expires_at);
  const hostname = monitorInfo ? new URL(monitorInfo.url).hostname : "";

  const intervalMins = monitorInfo?.check_interval_mins || 2;
  const timeframeMins = chartTimeframe * 60;
  const pointsToShow = Math.floor(timeframeMins / intervalMins);
  const chartData = liveChart.slice(
    Math.max(liveChart.length - pointsToShow, 0),
  );

  // --- REUSABLE STAT CARD COMPONENT ---
  const StatCard = ({
    title,
    value,
    unit,
    color = "text-white",
    icon: Icon,
  }: any) => (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex flex-col justify-center">
      <div className="text-gray-500 mb-1.5 text-[10px] sm:text-xs uppercase tracking-wider font-semibold flex items-center gap-1.5">
        {Icon && <Icon size={14} className="shrink-0" />}
        {title}
      </div>
      <div className="flex items-baseline gap-1">
        <p className={`text-xl sm:text-2xl font-bold truncate ${color}`}>
          {value}
        </p>
        {unit && (
          <span className="text-xs sm:text-sm text-gray-500 font-medium">
            {unit}
          </span>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-950 text-white p-4 sm:p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* --- 1. HEADER WITH CONTEXT & BADGES --- */}
        <div className="flex flex-col gap-4 mb-8">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors w-fit pb-1 sm:pb-0"
          >
            <ArrowLeft size={18} />{" "}
            <span className="text-sm sm:text-base">Back</span>
          </button>

          {monitorInfo && (
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              {/* Identity */}
              <div className="flex items-center gap-3 bg-gray-900 border border-gray-800 px-4 py-3 rounded-xl w-full lg:w-auto overflow-hidden">
                <img
                  src={`https://www.google.com/s2/favicons?domain=${hostname}&sz=64`}
                  className="w-8 h-8 rounded-full bg-white p-1 shrink-0"
                  alt="logo"
                />
                <div className="flex flex-col min-w-0">
                  <span className="font-bold text-base sm:text-lg truncate text-white leading-tight">
                    {monitorInfo.name}
                  </span>
                  <span className="text-gray-500 text-xs sm:text-sm truncate leading-tight mt-0.5">
                    {monitorInfo.url}
                  </span>
                </div>
              </div>

              {/* Status Badges */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <div
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs sm:text-sm font-bold shadow-sm ${
                    isUp
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                      : "bg-red-500/10 text-red-400 border-red-500/20 animate-pulse"
                  }`}
                >
                  <div
                    className={`w-2 h-2 rounded-full ${isUp ? "bg-emerald-500" : "bg-red-500"}`}
                  ></div>
                  {monitorInfo.current_status}
                </div>

                <div
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs sm:text-sm font-bold shadow-sm ${ssl.color}`}
                >
                  {ssl.icon}
                  {ssl.text}
                </div>

                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border bg-gray-800/50 border-gray-700/50 text-gray-300 text-xs sm:text-sm font-bold shadow-sm">
                  <ServerCrash size={14} className="text-gray-400" />
                  {incidents.length}{" "}
                  {incidents.length === 1 ? "Incident" : "Incidents"}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* --- 2. UNIFIED KPI & MATH GRID --- */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 mb-8">
          <StatCard
            title="7-Day Uptime"
            value={summary?.seven_day_uptime_percentage}
            unit="%"
            icon={Activity}
          />
          <StatCard
            title="1H Average"
            value={summary?.last_hour_average_ms}
            unit="ms"
            icon={Clock}
          />
          <StatCard
            title="24H Average"
            value={chartStats.avg}
            unit="ms"
            icon={Zap}
            color="text-emerald-400"
          />
          <StatCard
            title="24H Fastest"
            value={chartStats.min}
            unit="ms"
            color="text-blue-400"
          />
          <StatCard
            title="24H Slowest"
            value={chartStats.max}
            unit="ms"
            color="text-amber-400"
          />
          <StatCard
            title="Last Outage"
            value={
              summary?.last_downtime_at === "Never"
                ? "100%"
                : formatDistanceStrict(
                    new Date(summary!.last_downtime_at),
                    new Date(),
                  )
            }
            unit={summary?.last_downtime_at === "Never" ? "Stable" : "ago"}
            icon={AlertTriangle}
          />
        </div>

        {/* --- 3. VISUAL CHARTS --- */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mb-8">
          {/* 6-Hour Clean Line Chart */}
          <div className="lg:col-span-2 bg-gray-900 border border-gray-800 rounded-xl p-4 sm:p-6">
            <div className="flex justify-between items-center mb-6 pl-1">
              <h3 className="text-sm sm:text-lg font-semibold">
                Recent Latency Trend
              </h3>

              {/* ADDED DROPDOWN HERE */}
              <select
                value={chartTimeframe}
                onChange={(e) => setChartTimeframe(Number(e.target.value))}
                className="text-xs font-medium px-2 py-1 bg-gray-800 text-gray-400 hover:text-white rounded-md border border-gray-700 outline-none cursor-pointer transition-colors"
              >
                <option value={1}>Last 1 Hour</option>
                <option value={2}>Last 2 Hours</option>
                <option value={4}>Last 4 Hours</option>
                <option value={6}>Last 6 Hours</option>
                <option value={8}>Last 8 Hours</option>
              </select>
            </div>
            <div className="h-48 sm:h-64 w-full -ml-2 sm:ml-0">
              <ResponsiveContainer width="100%" height="100%">
                {/* UPDATED data PROP HERE */}
                <LineChart data={chartData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#1f2937"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="time"
                    stroke="#4b5563"
                    tick={{ fill: "#6b7280", fontSize: 10 }}
                    tickMargin={8}
                    minTickGap={30}
                  />
                  <YAxis
                    stroke="#4b5563"
                    tick={{ fill: "#6b7280", fontSize: 10 }}
                    tickFormatter={(val) => `${val}ms`}
                    width={40}
                    sm:width={45}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#111827",
                      borderColor: "#374151",
                      borderRadius: "8px",
                      fontSize: "12px",
                      padding: "8px",
                    }}
                    itemStyle={{ color: "#10b981" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="ping"
                    stroke="#10b981"
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 7-Day Professional Status Bar */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 sm:p-6 flex flex-col">
            <h3 className="text-sm sm:text-lg font-semibold mb-6 pl-1">
              7-Day History
            </h3>

            <div className="flex-1 flex flex-col justify-center">
              <div className="flex items-center gap-1 sm:gap-1.5 h-12 sm:h-16 w-full mb-3">
                {summary?.chart_7d.map((dayData, idx) => {
                  // Determine color based on average response time
                  let bgColor = "bg-emerald-500";
                  if (dayData.avg_ms === 0)
                    bgColor = "bg-gray-800"; // No Data collected yet
                  else if (dayData.avg_ms > 1000) bgColor = "bg-red-500";
                  else if (dayData.avg_ms > 500) bgColor = "bg-amber-500";

                  return (
                    <div key={idx} className="relative group flex-1 h-full">
                      <div
                        className={`w-full h-full rounded-sm ${bgColor} hover:opacity-80 transition-opacity cursor-pointer shadow-sm`}
                      ></div>

                      {/* CSS-Only Tooltip on Hover */}
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1.5 bg-gray-950 border border-gray-800 shadow-xl text-xs text-white rounded-md opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-10 transition-opacity duration-200">
                        <span className="text-gray-400 mr-2">
                          {dayData.day}
                        </span>
                        <span className="font-bold">
                          {dayData.avg_ms > 0
                            ? `${dayData.avg_ms} ms`
                            : "No Data"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-between text-xs text-gray-500 font-medium px-1">
                <span>7 days ago</span>
                <span>Today</span>
              </div>
            </div>
          </div>
        </div>

        {/* --- 4. INCIDENT LEDGER --- */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden mb-8">
          {/* ... (Keep your exact incident ledger table code here, it was already perfect) ... */}
          <div className="p-3 sm:p-5 border-b border-gray-800 flex items-center gap-2 sm:gap-3">
            <ServerCrash className="text-gray-400" size={16} />
            <h3 className="text-sm sm:text-lg font-semibold">
              Incident Ledger
            </h3>
          </div>

          {incidents.length === 0 ? (
            <div className="p-6 sm:p-10 text-center text-xs sm:text-sm text-gray-500">
              No incidents recorded. System has been perfectly stable.
            </div>
          ) : (
            <>
              {/* MOBILE VIEW: CARDS */}
              <div className="block sm:hidden divide-y divide-gray-800/50">
                {incidents.map((incident) => {
                  const isOngoing = incident.resolved_at === null;
                  const duration = isOngoing
                    ? formatDistanceStrict(
                        new Date(incident.started_at),
                        new Date(),
                      )
                    : formatDistanceStrict(
                        new Date(incident.started_at),
                        new Date(incident.resolved_at!),
                      );

                  return (
                    <div
                      key={incident.id}
                      className="p-4 bg-gray-900/50 hover:bg-gray-800/30 transition-colors"
                    >
                      <div className="flex justify-between items-start mb-2">
                        {isOngoing ? (
                          <span className="px-2 py-0.5 bg-red-500/10 text-red-400 border border-red-500/20 rounded font-semibold text-[10px] animate-pulse">
                            ONGOING
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 bg-gray-800 text-gray-300 rounded font-semibold text-[10px]">
                            RESOLVED
                          </span>
                        )}
                        <span className="text-gray-400 text-[11px] font-medium">
                          {duration}
                        </span>
                      </div>
                      <div className="text-gray-300 text-[11px] mb-1.5">
                        {format(
                          new Date(incident.started_at),
                          "MMM d, yyyy • HH:mm",
                        )}
                      </div>
                      <div className="text-gray-400 font-mono text-[10px] break-words bg-gray-950 p-2 rounded border border-gray-800/50 mt-2">
                        {incident.cause}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* TABLET/DESKTOP VIEW: TABLE */}
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-950/50 text-gray-400 text-xs sm:text-sm whitespace-nowrap">
                      <th className="px-5 py-3 font-medium">Status</th>
                      <th className="px-5 py-3 font-medium">Date & Time</th>
                      <th className="px-5 py-3 font-medium">Root Cause</th>
                      <th className="px-5 py-3 font-medium">Duration</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {incidents.map((incident) => {
                      const isOngoing = incident.resolved_at === null;
                      const duration = isOngoing
                        ? formatDistanceStrict(
                            new Date(incident.started_at),
                            new Date(),
                          )
                        : formatDistanceStrict(
                            new Date(incident.started_at),
                            new Date(incident.resolved_at!),
                          );

                      return (
                        <tr
                          key={incident.id}
                          className="border-b border-gray-800/50 hover:bg-gray-800/20 transition-colors"
                        >
                          <td className="px-5 py-3.5 whitespace-nowrap">
                            {isOngoing ? (
                              <span className="px-2 py-1 bg-red-500/10 text-red-400 border border-red-500/20 rounded-md font-semibold text-xs animate-pulse">
                                ONGOING
                              </span>
                            ) : (
                              <span className="px-2 py-1 bg-gray-800 text-gray-300 rounded-md font-semibold text-xs">
                                RESOLVED
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-3.5 text-gray-300 whitespace-nowrap text-xs">
                            {format(
                              new Date(incident.started_at),
                              "MMM d, yyyy • HH:mm",
                            )}
                          </td>
                          <td className="px-5 py-3.5 text-gray-300 font-mono text-[11px] min-w-[200px]">
                            {incident.cause}
                          </td>
                          <td className="px-5 py-3.5 text-gray-400 whitespace-nowrap text-xs">
                            {duration}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
