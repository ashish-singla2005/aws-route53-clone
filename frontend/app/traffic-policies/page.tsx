
"use client";

import { useState } from "react";
import AwsLayout from "../components/AwsLayout";
import { Plus, GitBranch, Globe, Route } from "lucide-react";

export default function TrafficPoliciesPage() {
  const [showForm, setShowForm] = useState(false);

  return (
    <AwsLayout>
      <main className="aws-content">
        <div className="breadcrumb">
          AWS Services / Networking & Content Delivery / Route 53 / Traffic Policies
        </div>

        <div className="dashboard-heading">
          <div>
            <h1 className="page-title">Traffic Policies</h1>
            <p className="page-description">
              Manage traffic routing policies for your domains.
            </p>
          </div>

          <button
            type="button"
            className="aws-button"
            onClick={() => setShowForm(!showForm)}
          >
            <Plus size={16} /> Create traffic policy
          </button>
        </div>

        <div className="dashboard-stats">
          <div className="dashboard-stat-card">
            <GitBranch size={22} />
            <p>Total Policies</p>
            <h2>0</h2>
          </div>

          <div className="dashboard-stat-card">
            <Globe size={22} />
            <p>Domains Covered</p>
            <h2>0</h2>
          </div>

          <div className="dashboard-stat-card">
            <Route size={22} />
            <p>Routing Types</p>
            <h2>0</h2>
          </div>
        </div>

        {showForm && (
          <section className="aws-card" style={{ marginBottom: "20px" }}>
            <h2>Create Traffic Policy</h2>

            <p style={{ marginTop: "10px", color: "#545b64" }}>
              Traffic policy creation is not connected to the backend yet.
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
            Traffic Policies
          </h2>

          <p style={{ color: "#545b64", marginTop: "8px" }}>
            Your configured traffic policies will appear here.
          </p>

          <div className="dashboard-empty">
            <GitBranch size={35} />

            <h3>No traffic policies created</h3>

            <p>
              Create a policy to manage how DNS queries are routed.
            </p>
          </div>
        </section>
      </main>
    </AwsLayout>
  );
}
