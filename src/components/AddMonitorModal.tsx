import React, { useState } from "react";
import { X } from "lucide-react";
import api from "../services/api";

interface AddMonitorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void; // trigger a refresh of the dashboard
}

export default function AddMonitorModal({
  isOpen,
  onClose,
  onSuccess,
}: AddMonitorModalProps) {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("https://");
  const [interval, setInterval] = useState(2);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      // Send the request to backend
      await api.post("/monitors", {
        name,
        url,
        expected_status: 200,
        check_interval_mins: interval,
      });

      // Reset form and close
      setName("");
      setUrl("https://");
      setInterval(2);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(
        err.response?.data?.detail?.[0]?.msg ||
          err.response?.data?.detail ||
          "Failed to add monitor",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-gray-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
        {/* Modal Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-800">
          <h2 className="text-xl font-bold text-white">Add New Tracker</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">
              Friendly Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-emerald-500"
              placeholder="e.g. Production Database"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">
              Target URL
            </label>
            <input
              type="url"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-emerald-500"
              placeholder="https://example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">
              Check Interval (Minutes)
            </label>
            <input
              type="number"
              min="1"
              max="60"
              required
              value={interval}
              onChange={(e) => setInterval(Number(e.target.value))}
              className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full mt-4 bg-emerald-500 hover:bg-emerald-600 text-gray-950 font-semibold rounded-lg px-4 py-2.5 transition-colors disabled:opacity-50"
          >
            {isLoading ? "Saving..." : "Create Tracker"}
          </button>
        </form>
      </div>
    </div>
  );
}
