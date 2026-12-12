
"use client";

import { useState } from "react";
import AwsLayout from "../components/AwsLayout";
import { Plus, Activity, CheckCircle, AlertCircle } from "lucide-react";

export default function HealthChecksPage() {
  const [showForm, setShowForm] = useState(false);

  return (
    <AwsLayout>
      <main className="aws-content">
        <div className="breadcrumb">
          AWS Services / Networking & Content Delivery / Route 53 / Health Checks
        </div>

        <div className="dashboard-heading">
          <div>
            <h1 className="page-title">Health Checks</h1>
            <p className="page-description">
              Monitor the health and availability of your endpoints.
            </p>
          </div>

          <button
            className="aws-button"
            onClick={() => setShowForm(!showForm)}
          >
            <Plus size={16} /> Create health check
          </button>
        </div>

        <div className="dashboard-stats">
          <div className="dashboard-stat-card">
            <Activity size={22} />
            <p>Total Health Checks</p>
            <h2>0</h2>
          </div>

          <div className="dashboard-stat-card">
            <CheckCircle size={22} />
            <p>Healthy</p>
            <h2>0</h2>
          </div>

          <div className="dashboard-stat-card">
            <AlertCircle size={22} />
            <p>Unhealthy</p>
            <h2>0</h2>
          </div>
        </div>

        {showForm && (
          <section className="aws-card" style={{ marginBottom: "20px" }}>
            <h2>Create Health Check</h2>
            <p style={{ marginTop: "10px", color: "#545b64" }}>
              Health check creation is not connected to the backend yet.
              This form is a UI placeholder.
            </p>

            <button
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
            Health Checks
          </h2>

          <p style={{ color: "#545b64", marginTop: "8px" }}>
            Your configured endpoint health checks will appear here.
          </p>

          <div className="dashboard-empty">
            <Activity size={35} />
            <h3>No health checks created</h3>
            <p>
              Create a health check to monitor an endpoint's availability.
            </p>
          </div>
        </section>
      </main>
    </AwsLayout>
  );
}
