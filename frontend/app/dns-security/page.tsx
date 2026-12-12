
"use client";

import { useState } from "react";
import AwsLayout from "../components/AwsLayout";
import {
  ShieldCheck,
  ShieldAlert,
  Lock,
  Plus,
} from "lucide-react";

export default function DNSSecurityPage() {
  const [showForm, setShowForm] = useState(false);

  return (
    <AwsLayout>
      <main className="aws-content">
        <div className="breadcrumb">
          AWS Services / Networking & Content Delivery / Route 53 / DNS Security
        </div>

        <div className="dashboard-heading">
          <div>
            <h1 className="page-title">DNS Security</h1>
            <p className="page-description">
              Manage DNS security settings and protect your domains.
            </p>
          </div>

          <button
            type="button"
            className="aws-button"
            onClick={() => setShowForm(!showForm)}
          >
            <Plus size={16} /> Add security rule
          </button>
        </div>

        <div className="dashboard-stats">
          <div className="dashboard-stat-card">
            <ShieldCheck size={22} />
            <p>Protected Zones</p>
            <h2>0</h2>
          </div>

          <div className="dashboard-stat-card">
            <ShieldAlert size={22} />
            <p>Security Alerts</p>
            <h2>0</h2>
          </div>

          <div className="dashboard-stat-card">
            <Lock size={22} />
            <p>Security Rules</p>
            <h2>0</h2>
          </div>
        </div>

        {showForm && (
          <section className="aws-card" style={{ marginBottom: "20px" }}>
            <h2>Add Security Rule</h2>

            <p style={{ marginTop: "10px", color: "#545b64" }}>
              Security rule management is not connected to the backend yet.
              This is a UI placeholder.
            </p>

            <button
              type="button"
              className="aws-button secondary"
              style={{ marginTop: "15px" }}
              onClick={() => setShowForm(false)}
            >
              Close
            </button>
          </section>
        )}

        <section className="aws-card">
          <h2 style={{ fontSize: "20px", fontWeight: "bold" }}>
            Security Overview
          </h2>

          <p style={{ color: "#545b64", marginTop: "8px" }}>
            Your DNS security configuration will appear here.
          </p>

          <div className="dashboard-empty">
            <ShieldCheck size={35} />

            <h3>No security rules configured</h3>

            <p>
              Add security rules to organize your DNS protection settings.
            </p>
          </div>
        </section>
      </main>
    </AwsLayout>
  );
}
