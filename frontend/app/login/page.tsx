
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, User, AlertCircle } from "lucide-react";
import { useAuth } from "@/app/auth/context";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(username, password);
      router.push("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f2f3f3",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "20px",
    }}>
      <div style={{
        width: "100%",
        maxWidth: "400px",
        background: "white",
        border: "1px solid #d5dbdb",
        borderRadius: "8px",
        padding: "40px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
      }}>
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div style={{ fontSize: "28px", fontWeight: "bold", color: "#232f3e" }}>
            <span style={{ color: "#ff9900" }}>aws</span> Route 53
          </div>
          <p style={{ color: "#545b64", marginTop: "8px" }}>
            Sign in to manage your DNS
          </p>
        </div>

        {error && (
          <div style={{
            background: "#fff1f0",
            border: "1px solid #d13212",
            color: "#b42318",
            padding: "12px",
            borderRadius: "5px",
            marginBottom: "20px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontSize: "13px",
          }}>
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "20px" }}>
            <label style={{
              display: "block",
              fontSize: "13px",
              fontWeight: "bold",
              marginBottom: "8px",
              color: "#16191f",
            }}>
              Username
            </label>
            <div style={{ position: "relative" }}>
              <User size={18} style={{
                position: "absolute",
                left: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                color: "#545b64",
              }} />
              <input
                type="text"
                className="aws-input"
                style={{ paddingLeft: "42px" }}
                placeholder="admin"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                disabled={loading}
              />
            </div>
          </div>

          <div style={{ marginBottom: "24px" }}>
            <label style={{
              display: "block",
              fontSize: "13px",
              fontWeight: "bold",
              marginBottom: "8px",
              color: "#16191f",
            }}>
              Password
            </label>
            <div style={{ position: "relative" }}>
              <Lock size={18} style={{
                position: "absolute",
                left: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                color: "#545b64",
              }} />
              <input
                type="password"
                className="aws-input"
                style={{ paddingLeft: "42px" }}
                placeholder="admin123"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
              />
            </div>
          </div>

          <button
            type="submit"
            className="aws-button"
            style={{ width: "100%", padding: "12px" }}
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div style={{
          textAlign: "center",
          marginTop: "20px",
          fontSize: "13px",
          color: "#545b64",
        }}>
          Don't have an account?{" "}
          <Link href="/register" style={{
            color: "#0972d3",
            fontWeight: "bold",
            textDecoration: "none",
          }}>
            Create account
          </Link>
        </div>

        <div style={{
          marginTop: "24px",
          padding: "16px",
          background: "#f9fafb",
          border: "1px solid #d5dbdb",
          borderRadius: "6px",
          fontSize: "12px",
          color: "#545b64",
        }}>
          <strong>Demo Credentials:</strong>
          <div style={{ marginTop: "8px" }}>
            <div><strong>admin</strong> / admin123 (Administrator)</div>
            <div style={{ marginTop: "4px" }}>
              <strong>user</strong> / user123 (Regular User)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
