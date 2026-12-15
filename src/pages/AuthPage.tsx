import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Activity, Zap } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../contexts/AuthContext";

const DEMO_EMAIL = "demo@pulsecheck.dev";
const DEMO_PASSWORD = "superNot_strong1221@";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isDemoLoading, setIsDemoLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  // Shared OAuth2 login helper used by both normal login and 1-click demo
  const performLogin = async (loginEmail: string, loginPassword: string) => {
    const formData = new URLSearchParams();
    formData.append("username", loginEmail); // OAuth2 strictly expects 'username'
    formData.append("password", loginPassword);

    const response = await api.post("/auth/login", formData, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    });

    await login(response.data.access_token);
    navigate("/dashboard");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      if (!isLogin) {
        await api.post("/auth/register", { email, password });
      }
      await performLogin(email, password);
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "An error occurred. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError("");
    setIsDemoLoading(true);

    try {
      await performLogin(DEMO_EMAIL, DEMO_PASSWORD);
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
          "Demo login failed. The server may still be waking up—please try again."
      );
    } finally {
      setIsDemoLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 text-gray-100 p-4">
      <div className="max-w-md w-full bg-gray-900 border border-gray-800 rounded-xl shadow-2xl p-8">
        <div className="flex flex-col items-center mb-8">
          <div className="p-3 bg-emerald-500/10 rounded-full mb-4">
            <Activity className="w-8 h-8 text-emerald-500" />
          </div>
          <h2 className="text-2xl font-bold text-white">PulseCheck API</h2>
          <p className="text-gray-400 mt-2">
            {isLogin ? "Welcome back, engineer." : "Initialize your dashboard."}
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded-lg mb-6 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
              placeholder="admin@pulsecheck.io"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || isDemoLoading}
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-gray-950 font-semibold rounded-lg px-4 py-2.5 transition-colors disabled:opacity-50"
          >
            {isLoading ? "Authenticating..." : isLogin ? "Log In" : "Register"}
          </button>
        </form>

        {/* 1-Click Recruiter / Visitor Demo Access */}
        <div className="mt-4 pt-4 border-t border-gray-800">
          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={isLoading || isDemoLoading}
            className="w-full bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 font-medium rounded-lg px-4 py-2.5 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Zap className="w-4 h-4" />
            {isDemoLoading
              ? "Loading Demo Workspace..."
              : "1-Click Live Demo (No Sign-Up)"}
          </button>
        </div>

        <div className="mt-6 text-center">
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError("");
            }}
            className="text-sm text-gray-400 hover:text-white transition-colors"
          >
            {isLogin
              ? "Don't have an account? Register"
              : "Already have an account? Log in"}
          </button>
        </div>
      </div>
    </div>
  );
}