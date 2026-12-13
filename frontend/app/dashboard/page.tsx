
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import AwsLayout from "../components/AwsLayout";
import { useAuth } from "../auth/context";
import { useRouter } from "next/navigation";
const API = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
type HostedZone = {
  id: number;
  name: string;
  description: string | null;
  zone_type: string;
  created_at: string;
};

type DNSRecord = {
  id: number;
  hosted_zone_id: number;
  name: string;
  record_type: string;
  ttl: number;
  value: string;
};

type ZoneListResponse = {
  zones: HostedZone[];
  total: number;
  page: number;
  limit: number;
};

type RecordListResponse = {
  records: DNSRecord[];
  total: number;
  page: number;
  limit: number;
};

export default function Dashboard() {
  const router = useRouter();
  const { token, loading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && !token) {
      router.replace("/login");
    }
  }, [authLoading, token, router]);

  const [zones, setZones] = useState<HostedZone[]>([]);
  const [recordCount, setRecordCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    if (authLoading) return;

    if (!token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API}/hosted-zones/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Could not load hosted zones");
      }

      const zoneData: ZoneListResponse = await response.json();
      setZones(zoneData.zones);

      const recordResults = await Promise.all(
        zoneData.zones.map(async (zone) => {
          const recordResponse = await fetch(
            `${API}/hosted-zones/${zone.id}/records/`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );

          if (!recordResponse.ok) {
            throw new Error("Could not load DNS records");
          }

          const records: RecordListResponse =
            await recordResponse.json();

          return records.records.length;
        })
      );

      setRecordCount(
        recordResults.reduce((total, count) => total + count, 0)
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }, [token, authLoading]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const recentZones = [...zones]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() -
        new Date(a.created_at).getTime()
    )
    .slice(0, 5);

  const publicZones = zones.filter(
    (zone) => zone.zone_type.toLowerCase() === "public"
  ).length;

  const privateZones = zones.filter(
    (zone) => zone.zone_type.toLowerCase() === "private"
  ).length;

 if (authLoading || !token) {
  return (
    <main className="aws-content">
      <p style={{ textAlign: "center", padding: 30 }}>
        Checking authentication...
      </p>
    </main>
  );
}

return (
    <AwsLayout>
      <main className="aws-content dashboard-page">
        <div className="breadcrumb">Route 53 / Dashboard</div>

        <div className="dashboard-heading">
          <div>
            <h1 className="page-title">Dashboard</h1>
            <p className="page-description">
              Overview of your DNS infrastructure and hosted zones.
            </p>
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            <button
              type="button"
              className="dashboard-primary-button"
              onClick={loadDashboard}
              disabled={loading}
            >
              {loading ? "Refreshing..." : "↻ Refresh"}
            </button>

            <Link href="/" className="dashboard-primary-button">
              + Create Hosted Zone
            </Link>
          </div>
        </div>

        {error && (
          <div className="dashboard-error">
            {error}
            <button
              type="button"
              onClick={loadDashboard}
              style={{ marginLeft: "12px" }}
            >
              Try Again
            </button>
          </div>
        )}

        <div className="dashboard-stats">
          <div className="dashboard-stat-card">
            <div className="dashboard-stat-top">
              <span>Total Hosted Zones</span>
              <span className="dashboard-stat-icon">◎</span>
            </div>
            <h2>{loading ? "..." : zones.length}</h2>
            <p>Hosted zones configured</p>
          </div>

          <div className="dashboard-stat-card">
            <div className="dashboard-stat-top">
              <span>Total DNS Records</span>
              <span className="dashboard-stat-icon">⌘</span>
            </div>
            <h2>{loading ? "..." : recordCount}</h2>
            <p>Records across all hosted zones</p>
          </div>

          <div className="dashboard-stat-card">
            <div className="dashboard-stat-top">
              <span>Public Zones</span>
              <span className="dashboard-stat-icon">🌐</span>
            </div>
            <h2>{loading ? "..." : publicZones}</h2>
            <p>Public hosted zones</p>
          </div>

          <div className="dashboard-stat-card">
            <div className="dashboard-stat-top">
              <span>Private Zones</span>
              <span className="dashboard-stat-icon">🔒</span>
            </div>
            <h2>{loading ? "..." : privateZones}</h2>
            <p>Private hosted zones</p>
          </div>
        </div>

        <div className="dashboard-content-grid">
          <section className="aws-card dashboard-recent-card">
            <div className="dashboard-section-heading">
              <div>
                <h2>Recent Hosted Zones</h2>
                <p>Your latest hosted zones</p>
              </div>
              <Link href="/">View all</Link>
            </div>

            {loading ? (
              <div className="dashboard-empty">
                <p>Loading hosted zones...</p>
              </div>
            ) : recentZones.length === 0 ? (
              <div className="dashboard-empty">
                <h3>No hosted zones yet</h3>
                <p>Create your first hosted zone to get started.</p>
                <Link href="/" className="dashboard-text-link">
                  Go to Hosted Zones
                </Link>
              </div>
            ) : (
              <div className="dashboard-table-wrapper">
                <table className="dashboard-table">
                  <thead>
                    <tr>
                      <th>Domain Name</th>
                      <th>Zone Type</th>
                      <th>Created</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentZones.map((zone) => (
                      <tr key={zone.id}>
                        <td className="dashboard-domain">
                          {zone.name}
                        </td>
                        <td>
                          <span className="dashboard-zone-badge">
                            {zone.zone_type}
                          </span>
                        </td>
                        <td>
                          {new Date(zone.created_at).toLocaleDateString()}
                        </td>
                        <td>
                          <Link
                            href={`/hosted-zones/${zone.id}`}
                            className="dashboard-text-link"
                          >
                            View records
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="aws-card dashboard-quick-card">
            <h2>Quick Actions</h2>
            <p>Manage your DNS resources.</p>

            <Link href="/" className="dashboard-action-link">
              <span>＋</span>
              <div>
                <strong>Create Hosted Zone</strong>
                <small>Add a new domain to Route 53</small>
              </div>
            </Link>

            <Link href="/" className="dashboard-action-link">
              <span>⌕</span>
              <div>
                <strong>Manage Hosted Zones</strong>
                <small>View and manage your domains</small>
              </div>
            </Link>
          </section>
        </div>
      </main>
    </AwsLayout>
  );
}
