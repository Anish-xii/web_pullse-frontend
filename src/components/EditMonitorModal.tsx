import React, { useState, useEffect } from "react";
import { X, Trash2 } from "lucide-react";
import api from "../services/api";

export default function EditMonitorModal({
  isOpen,
  onClose,
  onSuccess,
  monitor,
}: any) {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [interval, setInterval] = useState(2);
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  // Pre-fill the form when the modal opens
  useEffect(() => {
    if (monitor) {
      setName(monitor.name);
      setUrl(monitor.url);
      setInterval(monitor.check_interval_mins);
      setError("");
    }
  }, [monitor]);

  if (!isOpen || !monitor) return null;

  // Function to UPDATE the tracker
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await api.patch(`/monitors/${monitor.id}`, {
        name,
        url,
        check_interval_mins: interval,
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      setError("Failed to update monitor");
    } finally {
      setIsLoading(false);
    }
  };

  // Function to DELETE the tracker
  const handleDelete = async () => {
    // Confirm deletion with the user
    const confirmed = window.confirm(
      "Are you sure you want to delete this tracker? All historical data will be lost.",
    );
    if (!confirmed) return;

    setIsDeleting(true);
    try {
      await api.delete(`/monitors/${monitor.id}`);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError("Failed to delete monitor");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-gray-800 rounded-xl w-full max-w-md overflow-hidden">
        <div className="flex justify-between p-6 border-b border-gray-800">
          <h2 className="text-xl font-bold text-white">Edit Tracker</h2>
          <button onClick={onClose}>
            <X
              size={20}
              className="text-gray-400 hover:text-white transition-colors"
            />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="text-sm font-medium text-gray-400 mb-1 block">
              Friendly Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-emerald-500 outline-none transition-colors"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-400 mb-1 block">
              Target URL
            </label>
            <input
              type="url"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-emerald-500 outline-none transition-colors"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-400 mb-1 block">
              Check Interval (Minutes)
            </label>
            <input
              type="number"
              min="1"
              max="60"
              required
              value={interval}
              onChange={(e) => setInterval(Number(e.target.value))}
              className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-emerald-500 outline-none transition-colors"
            />
          </div>

          <div className="flex gap-3 pt-4">
            {/* The New Delete Button */}
            <button
              type="button"
              onClick={handleDelete}
              disabled={isDeleting || isLoading}
              className="flex items-center justify-center p-2.5 bg-gray-950 border border-red-500/30 text-red-400 hover:bg-red-500/10 hover:border-red-500/50 rounded-lg transition-colors disabled:opacity-50"
              title="Delete Tracker"
            >
              <Trash2 size={20} />
            </button>

            {/* The Save Button */}
            <button
              type="submit"
              disabled={isLoading || isDeleting}
              className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-gray-950 font-bold rounded-lg py-2.5 transition-colors disabled:opacity-50"
            >
              {isLoading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
