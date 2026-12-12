
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Search, Trash2, RefreshCw, X } from "lucide-react";
import AwsLayout from "./components/AwsLayout";

type HostedZone = {
  id: number;
  name: string;
  description: string | null;
  zone_type: string;
  created_at: string;
};

const API = "http://127.0.0.1:8000";

export default function HomePage() {
  const [zones, setZones] = useState<HostedZone[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [showModal, setShowModal] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [zoneType, setZoneType] = useState("Public");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchZones = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API}/hosted-zones/?search=${encodeURIComponent(search)}`
      );

      if (!response.ok) {
        throw new Error("Could not load Hosted Zones");
      }

      const data: HostedZone[] = await response.json();
      setZones(data);
    } catch {
      setError(
        "Unable to connect to backend. Check if FastAPI is running."
      );
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchZones();
  }, [fetchZones]);

  async function createZone(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setMessage("");
    setError("");
    setSaving(true);

    try {
      const response = await fetch(`${API}/hosted-zones/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          description,
          zone_type: zoneType,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Failed to create Hosted Zone");
      }

      setShowModal(false);
      setName("");
      setDescription("");
      setZoneType("Public");
      setMessage("Hosted Zone created successfully!");

      await fetchZones();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteZone(id: number) {
    if (
      !window.confirm("Are you sure you want to delete this Hosted Zone?")
    ) {
      return;
    }

    setError("");
    setMessage("");
    setDeletingId(id);

    try {
      const response = await fetch(`${API}/hosted-zones/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Could not delete Hosted Zone");
      }

      setMessage("Hosted Zone deleted successfully!");
      await fetchZones();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <AwsLayout>
      <main className="aws-content">
        <div className="breadcrumb">
          AWS Services / Networking & Content Delivery / Route 53
        </div>

        <h1 className="page-title">Hosted zones</h1>

        <p className="page-description">
          A hosted zone is a container for records that define how you want
          to route traffic for a domain.
        </p>

        {message && (
          <div
            style={{
              background: "#e7f6ec",
              padding: "12px",
              borderRadius: "5px",
              marginBottom: "18px",
              color: "#146c2e",
            }}
          >
            {message}
          </div>
        )}

        {error && (
          <div
            style={{
              background: "#fff1f0",
              padding: "12px",
              borderRadius: "5px",
              marginBottom: "18px",
              color: "#b42318",
            }}
          >
            {error}
          </div>
        )}

        <section className="aws-card">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "15px",
              flexWrap: "wrap",
            }}
          >
            <div>
              <h2 style={{ fontSize: "20px", fontWeight: "bold" }}>
                Hosted zones ({zones.length})
              </h2>

              <p
                style={{
                  fontSize: "13px",
                  color: "#545b64",
                  marginTop: "8px",
                }}
              >
                Manage your hosted zones and DNS records.
              </p>
            </div>

            <button
              type="button"
              className="aws-button"
              onClick={() => {
                setError("");
                setShowModal(true);
              }}
            >
              <Plus size={15} style={{ display: "inline" }} /> Create hosted
              zone
            </button>
          </div>

          <div
            style={{
              display: "flex",
              gap: "12px",
              marginTop: "25px",
              alignItems: "center",
            }}
          >
            <div style={{ position: "relative", flex: 1 }}>
              <Search
                size={17}
                style={{
                  position: "absolute",
                  left: "12px",
                  top: "12px",
                  color: "#545b64",
                }}
              />

              <input
                className="aws-input"
                style={{ paddingLeft: "38px" }}
                placeholder="Search hosted zones by domain name"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <button
              type="button"
              className="aws-button secondary"
              onClick={fetchZones}
              aria-label="Refresh"
              title="Refresh hosted zones"
              disabled={loading}
            >
              <RefreshCw
                size={16}
                style={{
                  animation: loading ? "spin 1s linear infinite" : "none",
                }}
              />
            </button>
          </div>

          <table className="aws-table">
            <thead>
              <tr>
                <th>Domain name</th>
                <th>Hosted zone ID</th>
                <th>Type</th>
                <th>Description</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center", padding: 30 }}>
                    Loading Hosted Zones...
                  </td>
                </tr>
              ) : zones.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    style={{ textAlign: "center", padding: 35 }}
                  >
                    No hosted zones found. Create your first hosted zone.
                  </td>
                </tr>
              ) : (
                zones.map((zone) => (
                  <tr key={zone.id}>
                    <td>
                      <Link
                        className="aws-link"
                        href={`/hosted-zones/${zone.id}`}
                      >
                        {zone.name}
                      </Link>
                    </td>

                    <td>{zone.id}</td>
                    <td>{zone.zone_type}</td>
                    <td>{zone.description || "—"}</td>

                    <td>
                      <button
                        type="button"
                        onClick={() => deleteZone(zone.id)}
                        title="Delete hosted zone"
                        aria-label={`Delete ${zone.name}`}
                        disabled={deletingId !== null}
                        style={{
                          border: "none",
                          background: "transparent",
                          color: "#b42318",
                          cursor:
                            deletingId !== null ? "not-allowed" : "pointer",
                          opacity: deletingId !== null ? 0.5 : 1,
                        }}
                      >
                        {deletingId === zone.id ? (
                          "Deleting..."
                        ) : (
                          <Trash2 size={17} />
                        )}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>
      </main>

      {showModal && (
        <div
          className="aws-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget && !saving) {
              setShowModal(false);
            }
          }}
        >
          <div className="aws-modal">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <h2>Create hosted zone</h2>

              <button
                type="button"
                onClick={() => setShowModal(false)}
                aria-label="Close"
                disabled={saving}
                style={{
                  border: "none",
                  background: "transparent",
                }}
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={createZone}>
              <div className="aws-field">
                <label>Domain name *</label>

                <input
                  className="aws-input"
                  placeholder="example.com"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="aws-field">
                <label>Description</label>

                <input
                  className="aws-input"
                  placeholder="Enter description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="aws-field">
                <label>Hosted zone type *</label>

                <select
                  className="aws-input"
                  value={zoneType}
                  onChange={(e) => setZoneType(e.target.value)}
                >
                  <option value="Public">Public hosted zone</option>
                  <option value="Private">Private hosted zone</option>
                </select>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "12px",
                  marginTop: "25px",
                }}
              >
                <button
                  type="button"
                  className="aws-button secondary"
                  onClick={() => setShowModal(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="aws-button"
                  disabled={saving}
                >
                  {saving ? "Creating..." : "Create hosted zone"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AwsLayout>
  );
}
