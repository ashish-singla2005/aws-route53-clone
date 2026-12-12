
"use client";

import { useState } from "react";
import AwsLayout from "../components/AwsLayout";
import { Settings as SettingsIcon, User, Globe, Bell } from "lucide-react";

export default function SettingsPage() {
  const [accountName, setAccountName] = useState("Route 53 Administrator");
  const [region, setRegion] = useState("ap-south-1");
  const [notifications, setNotifications] = useState(true);
  const [message, setMessage] = useState("");

  function saveSettings(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setMessage("Settings saved successfully!");
  }

  return (
    <AwsLayout>
      <main className="aws-content">
        <div className="breadcrumb">
          AWS Services / Networking & Content Delivery / Route 53 / Settings
        </div>

        <div className="dashboard-heading">
          <div>
            <h1 className="page-title">Settings</h1>
            <p className="page-description">
              Manage your Route 53 application preferences.
            </p>
          </div>
        </div>

        {message && (
          <div
            style={{
              background: "#e7f6ec",
              color: "#146c2e",
              padding: "12px",
              borderRadius: "5px",
              marginBottom: "18px",
            }}
          >
            {message}
          </div>
        )}

        <form onSubmit={saveSettings}>
          <section className="aws-card" style={{ marginBottom: "20px" }}>
            <h2 style={{ fontSize: "19px", fontWeight: "bold" }}>
              <User size={19} style={{ display: "inline" }} /> Account Settings
            </h2>

            <div className="aws-field" style={{ marginTop: "20px" }}>
              <label>Account Name</label>

              <input
                className="aws-input"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                required
              />
            </div>
          </section>

          <section className="aws-card" style={{ marginBottom: "20px" }}>
            <h2 style={{ fontSize: "19px", fontWeight: "bold" }}>
              <Globe size={19} style={{ display: "inline" }} /> General Settings
            </h2>

            <div className="aws-field" style={{ marginTop: "20px" }}>
              <label>Preferred Region</label>

              <select
                className="aws-input"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
              >
                <option value="ap-south-1">Asia Pacific (Mumbai)</option>
                <option value="us-east-1">US East (N. Virginia)</option>
                <option value="us-west-2">US West (Oregon)</option>
                <option value="eu-west-1">Europe (Ireland)</option>
              </select>
            </div>
          </section>

          <section className="aws-card" style={{ marginBottom: "20px" }}>
            <h2 style={{ fontSize: "19px", fontWeight: "bold" }}>
              <Bell size={19} style={{ display: "inline" }} /> Notifications
            </h2>

            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                marginTop: "20px",
              }}
            >
              <input
                type="checkbox"
                checked={notifications}
                onChange={(e) => setNotifications(e.target.checked)}
              />

              Enable application notifications
            </label>
          </section>

          <button type="submit" className="aws-button">
            <SettingsIcon size={16} style={{ display: "inline" }} /> Save Settings
          </button>
        </form>
      </main>
    </AwsLayout>
  );
}
