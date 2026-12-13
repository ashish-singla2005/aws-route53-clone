
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { User, Mail, Lock, AlertCircle } from "lucide-react";
import { useAuth } from "@/app/auth/context";

const API =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Password must have at least 6 characters");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          full_name: fullName,
          username,
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Account registration failed"
        );
      }

      await login(username, password);
      router.push("/");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Registration failed"
      );
    } finally {
      setLoading(false);
    }
  }

  const inputStyle = {
    paddingLeft: "42px",
  };

  const iconStyle = {
    position: "absolute" as const,
    left: "12px",
    top: "50%",
    transform: "translateY(-50%)",
    color: "#545b64",
  };

  const labelStyle = {
    display: "block",
    fontSize: "13px",
    fontWeight: "bold" as const,
    marginBottom: "8px",
    color: "#16191f",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f2f3f3",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "430px",
          background: "white",
          border: "1px solid #d5dbdb",
          borderRadius: "8px",
          padding: "35px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <div style={{ fontSize: "28px", fontWeight: "bold", color: "#232f3e" }}>
            <span style={{ color: "#ff9900" }}>aws</span> Route 53
          </div>
          <p style={{ color: "#545b64", marginTop: "8px" }}>
            Create your account
          </p>
        </div>

        {error && (
          <div
            style={{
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
            }}
          >
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "16px" }}>
            <label style={labelStyle}>Full Name</label>
            <div style={{ position: "relative" }}>
              <User size={18} style={iconStyle} />
              <input
                className="aws-input"
                style={inputStyle}
                placeholder="Enter your full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                disabled={loading}
              />
            </div>
          </div>

          <div style={{ marginBottom: "16px" }}>
            <label style={labelStyle}>Username</label>
            <div style={{ position: "relative" }}>
              <User size={18} style={iconStyle} />
              <input
                className="aws-input"
                style={inputStyle}
                placeholder="Choose a username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                minLength={3}
                required
                disabled={loading}
              />
            </div>
          </div>

          <div style={{ marginBottom: "16px" }}>
            <label style={labelStyle}>Email</label>
            <div style={{ position: "relative" }}>
              <Mail size={18} style={iconStyle} />
              <input
                type="email"
                className="aws-input"
                style={inputStyle}
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />
            </div>
          </div>

          <div style={{ marginBottom: "16px" }}>
            <label style={labelStyle}>Password</label>
            <div style={{ position: "relative" }}>
              <Lock size={18} style={iconStyle} />
              <input
                type="password"
                className="aws-input"
                style={inputStyle}
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
                disabled={loading}
              />
            </div>
          </div>

          <div style={{ marginBottom: "22px" }}>
            <label style={labelStyle}>Confirm Password</label>
            <div style={{ position: "relative" }}>
              <Lock size={18} style={iconStyle} />
              <input
                type="password"
                className="aws-input"
                style={inputStyle}
                placeholder="Enter password again"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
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
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <div
          style={{
            textAlign: "center",
            marginTop: "22px",
            fontSize: "13px",
            color: "#545b64",
          }}
        >
          Already have an account?{" "}
          <Link
            href="/login"
            style={{
              color: "#0972d3",
              fontWeight: "bold",
              textDecoration: "none",
            }}
          >
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
