import React, { useState } from "react";
import { X, Key } from "lucide-react";
import api from "../services/api";

export default function SettingsModal({ isOpen, onClose }: any) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [status, setStatus] = useState({ type: "", msg: "" });

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.patch("/auth/password", {
        current_password: currentPassword,
        new_password: newPassword,
      });
      setStatus({ type: "success", msg: "Password updated successfully!" });
      setCurrentPassword("");
      setNewPassword("");
    } catch (err: any) {
      setStatus({ type: "error", msg: "Incorrect current password" });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-gray-800 rounded-xl w-full max-w-md overflow-hidden">
        <div className="flex justify-between p-6 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <Key className="text-emerald-500" />
            <h2 className="text-xl font-bold text-white">Security Settings</h2>
          </div>
          <button onClick={onClose}>
            <X size={20} className="text-gray-400" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {status.msg && (
            <div
              className={`text-sm ${status.type === "error" ? "text-red-400" : "text-emerald-400"}`}
            >
              {status.msg}
            </div>
          )}
          <input
            type="password"
            placeholder="Current Password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white"
          />
          <input
            type="password"
            placeholder="New Password"
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white"
          />
          <button
            type="submit"
            className="w-full bg-emerald-500 text-gray-950 font-bold rounded-lg py-2"
          >
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}
