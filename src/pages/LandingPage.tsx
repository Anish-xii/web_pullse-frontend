import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  ShieldCheck,
  Zap,
  ServerCrash,
  Lock,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Clock,
  BarChart3,
} from "lucide-react";
import { LineChart, Line, ResponsiveContainer, YAxis, Tooltip } from "recharts";
import { useAuth } from "../contexts/AuthContext";

// Define the interactive scenarios to showcase features
const SCENARIOS = {
  healthy: {
    label: "Healthy Traffic",
    icon: <CheckCircle2 size={16} className="text-emerald-500" />,
    status: "UP",
    statusColor: "emerald",
    chartColor: "#10b981",
    ping: 42,
    avg: 45,
    ssl: {
      text: "SSL Secure",
      color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
      icon: <ShieldCheck size={14} />,
    },
    ledger: {
      status: "RESOLVED",
      cause: "No recent issues",
      time: "System Stable",
    },
  },
  degraded: {
    label: "High Latency",
    icon: <Clock size={16} className="text-amber-500" />,
    status: "UP",
    statusColor: "amber",
    chartColor: "#f59e0b",
    ping: 854,
    avg: 210,
    ssl: {
      text: "SSL Secure",
      color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
      icon: <ShieldCheck size={14} />,
    },
    ledger: {
      status: "RESOLVED",
      cause: "Database slow query",
      time: "Resolved 2h ago",
    },
  },
  outage: {
    label: "Server Outage",
    icon: <ServerCrash size={16} className="text-red-500" />,
    status: "DOWN",
    statusColor: "red",
    chartColor: "#ef4444",
    ping: 0,
    avg: 0,
    ssl: {
      text: "SSL Secure",
      color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
      icon: <ShieldCheck size={14} />,
    },
    ledger: {
      status: "ONGOING",
      cause: "502 Bad Gateway",
      time: "Started 4m ago",
    },
  },
  ssl: {
    label: "SSL Expired",
    icon: <Lock size={16} className="text-red-500" />,
    status: "UP",
    statusColor: "emerald",
    chartColor: "#10b981",
    ping: 55,
    avg: 50,
    ssl: {
      text: "Expired",
      color: "text-red-400 bg-red-500/10 border-red-500/20",
      icon: <AlertTriangle size={14} />,
    },
    ledger: {
      status: "RESOLVED",
      cause: "Certificate Renewal",
      time: "Resolved 1d ago",
    },
  },
};

// Generates dynamic chart data based on the selected scenario
const generateChartData = (
  scenarioKey: keyof typeof SCENARIOS,
  basePing: number,
) => {
  const data = [];
  for (let i = 20; i >= 0; i--) {
    let pingValue = 0;

    if (scenarioKey === "outage") {
      pingValue = i < 4 ? 0 : 40 + Math.floor(Math.random() * 15);
    } else if (scenarioKey === "degraded") {
      pingValue = basePing - 200 + Math.floor(Math.random() * 400);
    } else {
      pingValue = basePing - 10 + Math.floor(Math.random() * 20);
    }

    data.push({
      time: `-${i}m`,
      ping: pingValue < 0 ? 0 : pingValue,
    });
  }
  return data;
};

export default function LandingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeScenario, setActiveScenario] =
    useState<keyof typeof SCENARIOS>("healthy");

  useEffect(() => {
    if (user) navigate("/dashboard");
  }, [user, navigate]);

  const current = SCENARIOS[activeScenario];

  // Re-calculate chart data whenever the scenario changes
  const chartData = useMemo(
    () => generateChartData(activeScenario, current.ping),
    [activeScenario, current.ping],
  );

  return (
    <div className="min-h-screen bg-gray-950 text-white font-sans selection:bg-emerald-500/30 overflow-x-hidden bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-gray-900 via-gray-950 to-gray-950">
      {/* Navigation */}
      <nav className="border-b border-gray-800/60 bg-gray-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="p-1.5 sm:p-2 bg-emerald-500/10 rounded-lg border border-emerald-500/20 shrink-0">
              <Activity className="text-emerald-500 w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <span className="text-lg sm:text-xl font-bold tracking-tight">
              PulseCheck
            </span>
          </div>
          <div className="flex items-center gap-3 sm:gap-4 lg:gap-6">
            <button
              onClick={() => navigate("/login")}
              className="text-sm font-medium text-gray-300 hover:text-white transition-colors"
            >
              Log in
            </button>
            <button
              onClick={() => navigate("/login")}
              className="text-sm font-semibold bg-white text-gray-950 px-4 sm:px-6 py-2 sm:py-2.5 rounded-full hover:bg-gray-200 transition-colors"
            >
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 md:pt-20 lg:pt-28 pb-20 md:pb-32">
        {/* Changed to a 12-column grid for precise desktop scaling */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Text Column - Takes up 5 columns on large screens */}
          <div className="lg:col-span-5 text-center lg:text-left flex flex-col items-center lg:items-start">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-900 border border-gray-800 text-xs sm:text-sm text-gray-300 mb-6 lg:mb-8 shadow-sm">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              v1.0 is now live
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-5xl xl:text-6xl font-bold tracking-tight mb-6 leading-[1.15]">
              Monitor your infrastructure,{" "}
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-500 mt-2">
                before your users do.
              </span>
            </h1>

            <p className="text-base sm:text-lg lg:text-xl text-gray-400 mb-8 lg:mb-10 leading-relaxed max-w-2xl lg:max-w-none">
              Don't wait for customer complaints. PulseCheck tracks your APIs,
              monitors SSL certificates, and logs every incident so you can
              diagnose outages instantly.
            </p>

            <button
              onClick={() => navigate("/login")}
              className="flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-gray-950 px-8 py-3.5 sm:py-4 rounded-full text-base sm:text-lg font-bold transition-all hover:shadow-[0_0_25px_rgba(16,185,129,0.35)] w-full sm:w-auto"
            >
              Start Monitoring Free
              <ArrowRight size={18} className="shrink-0" />
            </button>
          </div>

          {/* Right Column: Interactive Demo Board - Takes up 7 columns on large screens */}
          <div className="lg:col-span-7 w-full max-w-2xl mx-auto lg:max-w-none lg:pl-8 xl:pl-12">
            <div className="mb-4 text-center lg:text-left text-xs sm:text-sm font-semibold text-gray-400 uppercase tracking-wider">
              Interactive Demo: Click a scenario to test
            </div>

            {/* Responsive Scenario Buttons */}
            <div className="grid grid-cols-2 sm:flex sm:flex-row gap-2 sm:gap-3 mb-6 justify-center lg:justify-start">
              {(Object.keys(SCENARIOS) as Array<keyof typeof SCENARIOS>).map(
                (key) => (
                  <button
                    key={key}
                    onClick={() => setActiveScenario(key)}
                    className={`flex items-center justify-center sm:justify-start gap-2 px-3 py-2.5 sm:px-4 sm:py-2.5 rounded-xl text-xs sm:text-sm font-medium border transition-all duration-300 ${
                      activeScenario === key
                        ? "bg-gray-800 border-gray-600 text-white shadow-[0_0_15px_rgba(0,0,0,0.3)] scale-[1.02]"
                        : "bg-gray-900/50 border-gray-800 text-gray-400 hover:bg-gray-800 hover:text-gray-200"
                    }`}
                  >
                    <span className="shrink-0">{SCENARIOS[key].icon}</span>
                    <span className="truncate">{SCENARIOS[key].label}</span>
                  </button>
                ),
              )}
            </div>

            {/* The Mock Dashboard UI */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden transition-all duration-500">
              {/* Fake Tracker Header */}
              <div className="p-4 sm:p-5 md:p-6 border-b border-gray-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3 md:gap-4">
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white flex items-center justify-center p-1 shrink-0">
                    <img
                      src="https://www.google.com/s2/favicons?domain=reddit.com&sz=64"
                      alt="logo"
                      className="w-full h-full"
                    />
                  </div>
                  <div>
                    <h3 className="font-bold text-base md:text-lg text-white leading-tight">
                      Production API
                    </h3>
                    <p className="text-xs md:text-sm text-gray-500 mt-0.5">
                      api.yourcompany.com
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap sm:flex-nowrap gap-2">
                  <div
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold shadow-sm bg-${current.statusColor}-500/10 text-${current.statusColor}-400 border-${current.statusColor}-500/20 ${current.status === "DOWN" ? "animate-pulse" : ""}`}
                  >
                    <div
                      className={`w-2 h-2 rounded-full bg-${current.statusColor}-500`}
                    ></div>
                    {current.status}
                  </div>
                  <div
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold shadow-sm ${current.ssl.color}`}
                  >
                    <span className="shrink-0">{current.ssl.icon}</span>
                    {current.ssl.text}
                  </div>
                </div>
              </div>

              {/* Fake Math & Stats */}
              <div className="p-4 sm:p-5 md:p-6 bg-gray-900/30">
                <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-4 sm:mb-6">
                  <div className="bg-gray-950 border border-gray-800 rounded-xl p-3 sm:p-4 transition-colors duration-300">
                    <p className="text-[10px] sm:text-xs text-gray-500 mb-1 uppercase font-semibold tracking-wider">
                      Current Ping
                    </p>
                    <p
                      className={`text-xl sm:text-2xl font-bold transition-colors duration-300 ${current.ping === 0 ? "text-red-400" : current.ping > 200 ? "text-amber-400" : "text-emerald-400"}`}
                    >
                      {current.ping === 0 ? "ERR" : current.ping}{" "}
                      <span className="text-xs sm:text-sm font-normal opacity-70">
                        {current.ping !== 0 && "ms"}
                      </span>
                    </p>
                  </div>
                  <div className="bg-gray-950 border border-gray-800 rounded-xl p-3 sm:p-4 transition-colors duration-300">
                    <p className="text-[10px] sm:text-xs text-gray-500 mb-1 uppercase font-semibold tracking-wider">
                      24h Average
                    </p>
                    <p className="text-xl sm:text-2xl font-bold text-blue-400">
                      {current.avg}{" "}
                      <span className="text-xs sm:text-sm font-normal opacity-70">
                        ms
                      </span>
                    </p>
                  </div>
                </div>

                {/* THE NEW INTERACTIVE CHART */}
                <div className="bg-gray-950 border border-gray-800 rounded-xl p-3 sm:p-4 mb-4 sm:mb-6 h-32 sm:h-48 w-full relative group">
                  <div className="absolute top-3 left-4 text-[10px] sm:text-xs font-semibold text-gray-500 z-10">
                    Live Latency Trend
                  </div>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={chartData}
                      margin={{ top: 20, right: 5, left: 5, bottom: 5 }}
                    >
                      <YAxis domain={["auto", "auto"]} hide />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#111827",
                          borderColor: "#374151",
                          borderRadius: "8px",
                          fontSize: "12px",
                        }}
                        itemStyle={{ color: current.chartColor }}
                        labelStyle={{ color: "#9ca3af", marginBottom: "4px" }}
                        formatter={(value: number) => [`${value}ms`, "Ping"]}
                        labelFormatter={(label) => `Time: ${label}`}
                        isAnimationActive={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="ping"
                        stroke={current.chartColor}
                        strokeWidth={2}
                        dot={{ r: 0 }}
                        activeDot={{
                          r: 4,
                          fill: current.chartColor,
                          stroke: "#111827",
                          strokeWidth: 2,
                        }}
                        isAnimationActive={true}
                        animationDuration={600}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                {/* Fake Incident Ledger Row */}
                <div className="bg-gray-950 border border-gray-800 rounded-xl overflow-hidden transition-all duration-300">
                  <div className="px-3 py-2.5 sm:px-4 sm:py-3 border-b border-gray-800 flex items-center gap-2">
                    <ServerCrash size={14} className="text-gray-400" />
                    <span className="text-[10px] sm:text-xs font-semibold text-gray-300 uppercase tracking-wider">
                      Latest Incident Entry
                    </span>
                  </div>
                  <div className="p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
                    <div className="flex flex-row sm:flex-col items-center sm:items-start gap-3 sm:gap-0">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded w-fit sm:mb-1.5 transition-colors duration-300 ${current.ledger.status === "ONGOING" ? "bg-red-500/10 text-red-400 border border-red-500/20" : "bg-gray-800 text-gray-300 border border-gray-700"}`}
                      >
                        {current.ledger.status}
                      </span>
                      <span className="text-xs font-mono text-gray-400 truncate">
                        {current.ledger.cause}
                      </span>
                    </div>
                    <span className="text-xs text-gray-500 text-left sm:text-right">
                      {current.ledger.time}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Expanded Feature Grid */}
      <div className="border-t border-gray-800/60 bg-gray-950 relative z-10 pb-20 sm:pb-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Everything you need to sleep soundly.
            </h2>
            <p className="text-base sm:text-lg text-gray-400">
              Professional tooling without the enterprise price tag.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            <div className="p-6 sm:p-8 rounded-2xl bg-gray-900 border border-gray-800 hover:border-gray-700 transition-colors group">
              <Zap className="text-emerald-500 w-8 h-8 mb-5 group-hover:scale-110 transition-transform" />
              <h3 className="text-lg sm:text-xl font-bold mb-3 text-white">
                Live Latency Tracking
              </h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                Set custom ping intervals. Watch your 24-hour latency trend
                slide in real-time on our optimized frontend without ever
                refreshing the page.
              </p>
            </div>

            <div className="p-6 sm:p-8 rounded-2xl bg-gray-900 border border-gray-800 hover:border-gray-700 transition-colors group">
              <ShieldCheck className="text-blue-500 w-8 h-8 mb-5 group-hover:scale-110 transition-transform" />
              <h3 className="text-lg sm:text-xl font-bold mb-3 text-white">
                Automated SSL Security
              </h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                PulseCheck automatically reads the SSL certificates of your
                target URLs and flags them visually on your dashboard if they
                are approaching expiration.
              </p>
            </div>

            <div className="p-6 sm:p-8 rounded-2xl bg-gray-900 border border-gray-800 hover:border-gray-700 transition-colors group">
              <ServerCrash className="text-red-400 w-8 h-8 mb-5 group-hover:scale-110 transition-transform" />
              <h3 className="text-lg sm:text-xl font-bold mb-3 text-white">
                Incident Ledgers
              </h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                We track every state change. See exact timestamps, error codes
                (like `502 Bad Gateway`), and precise downtime durations for
                every recorded outage.
              </p>
            </div>

            <div className="p-6 sm:p-8 rounded-2xl bg-gray-900 border border-gray-800 hover:border-gray-700 transition-colors group">
              <BarChart3 className="text-amber-500 w-8 h-8 mb-5 group-hover:scale-110 transition-transform" />
              <h3 className="text-lg sm:text-xl font-bold mb-3 text-white">
                7-Day History Heatmaps
              </h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                Scan your site's weekly health instantly with our GitHub-style
                colored status bars. Hover to see exact daily average response
                times.
              </p>
            </div>

            <div className="p-6 sm:p-8 rounded-2xl bg-gray-900 border border-gray-800 hover:border-gray-700 transition-colors group">
              <Activity className="text-teal-400 w-8 h-8 mb-5 group-hover:scale-110 transition-transform" />
              <h3 className="text-lg sm:text-xl font-bold mb-3 text-white">
                Frontend Analytics
              </h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                Our React UI automatically crunches the numbers to show you your
                fastest, slowest, and average response times across any selected
                time window.
              </p>
            </div>

            <div className="p-6 sm:p-8 rounded-2xl bg-gray-900 border border-gray-800 hover:border-gray-700 transition-colors group">
              <Lock className="text-purple-400 w-8 h-8 mb-5 group-hover:scale-110 transition-transform" />
              <h3 className="text-lg sm:text-xl font-bold mb-3 text-white">
                Secure Authentication
              </h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                Built on top of FastAPI and JWT tokens, your infrastructure data
                is strictly protected. Manage settings, update passwords, and
                track privately.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
