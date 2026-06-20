import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import {
  LogOut,
  Plus,
  Activity,
  Globe,
  Lock,
  AlertTriangle,
  ShieldCheck,
  Settings,
  Edit3,
} from "lucide-react";
import EditMonitorModal from "../components/EditMonitorModal";
import SettingsModal from "../components/SettingsModal";
import api from "../services/api";
import AddMonitorModal from "../components/AddMonitorModal";

interface Monitor {
  id: number;
  name: string;
  url: string;
  check_interval_mins: number;
  current_status: "UP" | "DOWN";
  ssl_expires_at: string | null;
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [monitors, setMonitors] = useState<Monitor[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [editingMonitor, setEditingMonitor] = useState<Monitor | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const fetchMonitors = async () => {
    setIsLoading(true);
    try {
      const response = await api.get("/monitors");
      setMonitors(response.data);
    } catch (error) {
      console.error("Failed to fetch monitors", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMonitors();
    const interval = setInterval(fetchMonitors, 20000);
    return () => clearInterval(interval);
  }, []);

  const getSSLStatus = (dateString: string | null) => {
    if (!dateString)
      return {
        icon: <AlertTriangle size={14} />,
        color: "text-gray-500",
        text: "No SSL",
      };

    const daysLeft = Math.ceil(
      (new Date(dateString).getTime() - new Date().getTime()) /
        (1000 * 3600 * 24),
    );

    if (daysLeft < 0)
      return {
        icon: <AlertTriangle size={14} />,
        color: "text-red-500",
        text: "Expired",
      };
    if (daysLeft < 14)
      return {
        icon: <Lock size={14} />,
        color: "text-amber-500",
        text: `Expires in ${daysLeft}d`,
      };
    return {
      icon: <ShieldCheck size={14} />,
      color: "text-emerald-500",
      text: "SSL Secure",
    };
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-4 sm:p-6 md:p-8">
      {/* Top Navigation Bar - Now stacks on mobile */}
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-6 mb-8 sm:mb-10">
        <div className="flex items-center gap-3 sm:gap-4 w-full sm:w-auto">
          <div className="p-2 sm:p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl shrink-0">
            <Activity className="text-emerald-500 w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight truncate">
              System Status
            </h1>
            <p className="text-xs sm:text-sm text-gray-400 truncate">
              {user?.email}
            </p>
          </div>
        </div>

        {/* Buttons - Fill width on mobile, auto width on desktop */}
        <div className="flex gap-2 sm:gap-4 w-full sm:w-auto">
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-gray-950 font-semibold rounded-lg transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:shadow-[0_0_25px_rgba(16,185,129,0.5)] text-sm sm:text-base"
          >
            <Plus size={18} />
            Add Tracker
          </button>
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="p-2.5 bg-gray-900 border border-gray-800 hover:bg-gray-800 rounded-lg shrink-0"
          >
            <Settings size={18} className="text-gray-400" />
          </button>
          <button
            onClick={() => {
              logout();
              navigate("/login");
            }}
            className="flex items-center justify-center p-2.5 bg-gray-900 border border-gray-800 hover:bg-gray-800 rounded-lg transition-colors shrink-0"
          >
            <LogOut size={18} className="text-gray-400" />
          </button>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="max-w-7xl mx-auto">
        {isLoading ? (
          <div className="text-center text-gray-500 mt-20 animate-pulse">
            Loading infrastructure...
          </div>
        ) : monitors.length === 0 ? (
          <div className="flex flex-col items-center justify-center border border-dashed border-gray-800 rounded-2xl py-16 sm:py-24 bg-gray-900/30 px-4 text-center">
            <Globe className="w-12 h-12 sm:w-16 sm:h-16 text-gray-700 mb-4" />
            <h2 className="text-lg sm:text-xl font-semibold text-gray-300">
              No trackers configured
            </h2>
            <p className="text-sm sm:text-base text-gray-500 mt-2">
              Deploy your first monitor to start collecting uptime data.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {monitors.map((monitor) => {
              const ssl = getSSLStatus(monitor.ssl_expires_at);
              const isUp = monitor.current_status === "UP";
              const hostname = new URL(monitor.url).hostname;

              return (
                <div
                  key={monitor.id}
                  onClick={() => navigate(`/dashboard/${monitor.id}`)}
                  className={`relative group bg-gray-900 border rounded-xl p-4 sm:p-6 cursor-pointer transition-all hover:-translate-y-1 ${
                    isUp
                      ? "border-gray-800 hover:border-emerald-500/50 hover:shadow-[0_8px_30px_rgba(16,185,129,0.1)]"
                      : "border-red-500/50 shadow-[0_0_20px_rgba(239,68,68,0.15)]"
                  }`}
                >
                  {/* EDIT BUTTON - Always visible on mobile, visible on hover for desktop */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingMonitor(monitor);
                    }}
                    className="absolute top-3 right-3 sm:top-4 sm:right-4 p-2 bg-gray-800 rounded-xl opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-700 z-10"
                  >
                    <Edit3 size={14} className="text-gray-300 sm:w-4 sm:h-4" />
                  </button>

                  {/* Top Section */}
                  <div className="flex justify-between items-start mb-4 sm:mb-6 pr-10">
                    <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
                      <img
                        src={`https://www.google.com/s2/favicons?domain=${hostname}&sz=64`}
                        alt="logo"
                        className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white p-1 shrink-0"
                      />

                      {/* Native flex truncation instead of hardcoded max-widths */}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-base sm:text-lg text-white mb-0.5 sm:mb-1 truncate">
                          {monitor.name}
                        </h3>
                        <p className="text-xs sm:text-sm text-gray-500 truncate">
                          {monitor.url}
                        </p>
                      </div>
                    </div>

                    {/* The Pulse Badge */}
                    <div
                      className={`shrink-0 flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-semibold mt-1 sm:mt-0 ${
                        isUp
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                          : "bg-red-500/10 text-red-400 border border-red-500/20 animate-pulse"
                      }`}
                    >
                      <div
                        className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${isUp ? "bg-emerald-500" : "bg-red-500"}`}
                      ></div>
                      {monitor.current_status}
                    </div>
                  </div>

                  {/* Bottom Section: SSL & Ping */}
                  <div className="flex items-center justify-between pt-3 sm:pt-4 border-t border-gray-800/50">
                    <div
                      className={`flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-medium ${ssl.color}`}
                    >
                      {ssl.icon}
                      {ssl.text}
                    </div>

                    <span className="text-[10px] sm:text-xs font-medium text-gray-500 bg-gray-950 px-2 py-1 sm:px-2.5 rounded-md border border-gray-800">
                      Ping: {monitor.check_interval_mins}m
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <AddMonitorModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchMonitors}
      />
      <EditMonitorModal
        isOpen={!!editingMonitor}
        monitor={editingMonitor}
        onClose={() => setEditingMonitor(null)}
        onSuccess={fetchMonitors}
      />
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
}
