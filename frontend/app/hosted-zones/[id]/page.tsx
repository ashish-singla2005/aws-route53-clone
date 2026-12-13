
"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useState,
  type FormEvent,
  type ChangeEvent,
} from "react";
import { useParams, useRouter } from "next/navigation";
import AwsLayout from "../../components/AwsLayout";
import { useAuth } from "../../auth/context";
import {
  Plus,
  Download,
  Upload,
  Trash2,
  ChevronLeft,
  ChevronRight,
  FileText,
} from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
const RECORD_TYPES = [
  "A", "AAAA", "CNAME", "TXT", "MX",
  "NS", "PTR", "SRV", "CAA",
];

type DNSRecord = {
  id: number;
  hosted_zone_id: number;
  name: string;
  record_type: string;
  ttl: number;
  value: string;
};

type DNSRecordListResponse = {
  records: DNSRecord[];
  total: number;
  page: number;
  limit: number;
};

function HostedZoneDetailsContent() {
  const router = useRouter();
const { id: zoneId } = useParams<{ id: string }>();
const { token, loading: authLoading } = useAuth();

useEffect(() => {
  if (!authLoading && !token) {
    router.replace("/login");
  }
}, [authLoading, token, router]);

  const [records, setRecords] = useState<DNSRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [bulkDeleting, setBulkDeleting] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showBulkConfirm, setShowBulkConfirm] = useState(false);

  const [name, setName] = useState("");
  const [recordType, setRecordType] = useState("A");
  const [ttl, setTtl] = useState(300);
  const [value, setValue] = useState("");

  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("ALL");

  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 5;
  const [totalRecords, setTotalRecords] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [selectAll, setSelectAll] = useState(false);

  const [error, setError] = useState("");
  const [importMessage, setImportMessage] = useState("");

  const fetchRecords = useCallback(async () => {
    if (authLoading) return;

    if (!token) {
      setRecords([]);
      setTotalRecords(0);
      setTotalPages(1);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: recordsPerPage.toString(),
      });

      if (search) params.append("search", search);
      if (filterType !== "ALL") {
        params.append("record_type", filterType);
      }

      const response = await fetch(
        `${API}/hosted-zones/${zoneId}/records/?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch DNS records");
      }

      const data: DNSRecordListResponse = await response.json();

      setRecords(data.records);
      setTotalRecords(data.total);
      setTotalPages(Math.max(1, Math.ceil(data.total / data.limit)));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load DNS records"
      );
    } finally {
      setLoading(false);
    }
  }, [zoneId, currentPage, search, filterType, token, authLoading]);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  useEffect(() => {
    setSelectedIds(new Set());
    setSelectAll(false);
  }, [records]);

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(records.map((r) => r.id)));
    }

    setSelectAll(!selectAll);
  };

  const handleSelectOne = (id: number) => {
    const newSelected = new Set(selectedIds);

    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }

    setSelectedIds(newSelected);
    setSelectAll(
      newSelected.size === records.length && records.length > 0
    );
  };

  function resetForm() {
    setName("");
    setRecordType("A");
    setTtl(300);
    setValue("");
    setEditingId(null);
    setShowForm(false);
  }

  async function saveRecord(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!token) {
      setError("Please log in first.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const url = editingId
        ? `${API}/hosted-zones/${zoneId}/records/${editingId}`
        : `${API}/hosted-zones/${zoneId}/records/`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
          record_type: recordType,
          ttl: Number(ttl),
          value,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.detail || "Could not save DNS record"
        );
      }

      resetForm();
      setCurrentPage(1);
      await fetchRecords();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not save DNS record"
      );
    } finally {
      setSaving(false);
    }
  }

  function editRecord(record: DNSRecord) {
    setEditingId(record.id);
    setName(record.name);
    setRecordType(record.record_type);
    setTtl(record.ttl);
    setValue(record.value);
    setShowForm(true);
  }

  async function deleteRecord(recordId: number) {
    if (!token) {
      setError("Please log in first.");
      return;
    }

    if (!confirm("Are you sure you want to delete this record?")) {
      return;
    }

    try {
      setError("");

      const response = await fetch(
        `${API}/hosted-zones/${zoneId}/records/${recordId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete DNS record");
      }

      await fetchRecords();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not delete DNS record"
      );
    }
  }

  async function bulkDelete() {
    if (selectedIds.size === 0) return;

    if (!token) {
      setError("Please log in first.");
      return;
    }

    if (!confirm(`Delete ${selectedIds.size} selected records?`)) {
      return;
    }

    try {
      setBulkDeleting(true);
      setError("");

      const response = await fetch(
        `${API}/hosted-zones/${zoneId}/records/bulk-delete`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(Array.from(selectedIds)),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete records");
      }

      setSelectedIds(new Set());
      setSelectAll(false);
      await fetchRecords();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not delete records"
      );
    } finally {
      setBulkDeleting(false);
      setShowBulkConfirm(false);
    }
  }

  async function exportCSV() {
    if (!token) {
      setError("Please log in first.");
      return;
    }

    try {
      setExporting(true);
      setError("");

      const response = await fetch(
        `${API}/hosted-zones/${zoneId}/records/export/csv`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) throw new Error("Export failed");

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `${zoneId}-records.csv`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Export failed");
    } finally {
      setExporting(false);
    }
  }

  async function exportJSON() {
    if (!token) {
      setError("Please log in first.");
      return;
    }

    try {
      setExporting(true);
      setError("");

      const response = await fetch(
        `${API}/hosted-zones/${zoneId}/records/export/json`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) throw new Error("Export failed");

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `${zoneId}-records.json`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Export failed");
    } finally {
      setExporting(false);
    }
  }

  async function importCSV(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!token) {
      setError("Please log in first.");
      e.target.value = "";
      return;
    }

    setImportMessage("");
    setError("");

    try {
      setImporting(true);

      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(
        `${API}/hosted-zones/${zoneId}/records/import/csv`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Import failed");
      }

      setCurrentPage(1);
      await fetchRecords();

      setImportMessage(
        `Import completed: ${data.imported} record(s) imported.`
      );

      if (data.errors && data.errors.length > 0) {
        setError(
          `${data.errors.length} row(s) failed:\n${data.errors.join("\n")}`
        );
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not import CSV"
      );
    } finally {
      setImporting(false);
      e.target.value = "";
    }
  }

  async function importBIND(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!token) {
      setError("Please log in first.");
      e.target.value = "";
      return;
    }

    setImportMessage("");
    setError("");

    try {
      setImporting(true);

      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(
        `${API}/hosted-zones/${zoneId}/records/import/bind`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Import failed");
      }

      setCurrentPage(1);
      await fetchRecords();

      setImportMessage(
        `BIND import completed: ${data.imported} record(s) imported.`
      );

      if (data.errors && data.errors.length > 0) {
        setError(
          `${data.errors.length} error(s):\n${data.errors.join("\n")}`
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not import BIND file"
      );
    } finally {
      setImporting(false);
      e.target.value = "";
    }
  }

if (authLoading || !token) {    return (
      <AwsLayout>
        <main className="aws-content dns-page">
          <p style={{ textAlign: "center", padding: 30 }}>
            Checking authentication...
          </p>
        </main>
      </AwsLayout>
    );
  }

  return (
    <AwsLayout>
      <main className="aws-content dns-page">
        <div className="breadcrumb">
          Route 53 / Hosted Zones / DNS Records
        </div>

        <div className="aws-card dns-card">
          <div className="dns-header">
            <div>
              <h1 className="dns-title">DNS Records</h1>
              <p className="dns-subtitle">
                Manage DNS records for Hosted Zone #{zoneId}
              </p>
            </div>

            <div className="dns-actions">
              <div
                style={{
                  display: "flex",
                  gap: "8px",
                  alignItems: "center",
                }}
              >
                <button
                  type="button"
                  className="dns-cancel-button"
                  onClick={exportCSV}
                  disabled={
                    records.length === 0 || loading || exporting
                  }
                >
                  <Download size={16} /> CSV
                </button>

                <button
                  type="button"
                  className="dns-cancel-button"
                  onClick={exportJSON}
                  disabled={
                    records.length === 0 || loading || exporting
                  }
                >
                  <FileText size={16} /> JSON
                </button>
              </div>

              <label
                className="dns-create-button"
                style={{
                  opacity: importing ? 0.6 : 1,
                  cursor: importing ? "not-allowed" : "pointer",
                }}
              >
                <Upload
                  size={16}
                  style={{
                    display: "inline",
                    marginRight: "6px",
                  }}
                />
                {importing ? "Importing..." : "Import CSV"}

                <input
                  type="file"
                  accept=".csv,text/csv"
                  onChange={importCSV}
                  disabled={importing}
                  style={{ display: "none" }}
                />
              </label>

              <label
                className="dns-create-button"
                style={{
                  opacity: importing ? 0.6 : 1,
                  cursor: importing ? "not-allowed" : "pointer",
                  background: "#232f3e",
                  borderColor: "#232f3e",
                }}
              >
                <FileText
                  size={16}
                  style={{
                    display: "inline",
                    marginRight: "6px",
                  }}
                />
                {importing ? "Importing..." : "Import BIND"}

                <input
                  type="file"
                  accept=".zone,.bind,.txt"
                  onChange={importBIND}
                  disabled={importing}
                  style={{ display: "none" }}
                />
              </label>

              <button
                type="button"
                className="dns-create-button"
                onClick={() => {
                  resetForm();
                  setShowForm(true);
                }}
                data-testid="create-record"
              >
                + Create Record
              </button>
            </div>
          </div>

          {error && (
            <div
              className="dashboard-error"
              style={{ whiteSpace: "pre-line" }}
            >
              {error}
            </div>
          )}

          {importMessage && (
            <div
              style={{
                padding: "12px",
                marginBottom: "15px",
                background: "#e8f5e9",
                color: "#256029",
                borderRadius: "6px",
              }}
            >
              {importMessage}
            </div>
          )}

          {showForm && (
            <form onSubmit={saveRecord} className="dns-form">
              <h2>
                {editingId
                  ? "Edit DNS Record"
                  : "Create DNS Record"}
              </h2>

              <label>Record Name</label>
              <input
                className="aws-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="www.example.com"
                required
              />

              <label>Record Type</label>
              <select
                className="aws-input"
                value={recordType}
                onChange={(e) => setRecordType(e.target.value)}
              >
                {RECORD_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>

              <label>TTL</label>
              <input
                className="aws-input"
                type="number"
                min="1"
                value={ttl}
                onChange={(e) => setTtl(Number(e.target.value))}
                required
              />

              <label>Value</label>
              <input
                className="aws-input"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Enter record value"
                required
              />

              <div className="dns-form-actions">
                <button
                  className="dns-create-button"
                  type="submit"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Record"
                      : "Save Record"}
                </button>

                <button
                  className="dns-cancel-button"
                  type="button"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="dns-record-heading">
            <h2>Records ({totalRecords})</h2>
          </div>

          <div className="dns-toolbar">
            <input
              className="aws-input dns-search"
              placeholder="Search by record name or value..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
            />

            <select
              className="aws-input dns-filter"
              value={filterType}
              onChange={(e) => {
                setFilterType(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="ALL">All Record Types</option>

              {RECORD_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>

            {selectedIds.size > 0 && (
              <div
                style={{
                  display: "flex",
                  gap: "8px",
                  alignItems: "center",
                }}
              >
                <span
                  style={{
                    color: "#545b64",
                    fontSize: "13px",
                  }}
                >
                  {selectedIds.size} selected
                </span>

                <button
                  type="button"
                  className="dns-delete-button"
                  onClick={() => setShowBulkConfirm(true)}
                  disabled={bulkDeleting}
                >
                  <Trash2
                    size={16}
                    style={{
                      display: "inline",
                      marginRight: "4px",
                    }}
                  />
                  Delete Selected
                </button>
              </div>
            )}
          </div>

          {loading ? (
            <p style={{ textAlign: "center", padding: 30 }}>
              Loading DNS records...
            </p>
          ) : records.length === 0 ? (
            <div className="dns-empty">
              <h3>No DNS records found</h3>
              <p>
                Create a record or change your search filters.
              </p>
            </div>
          ) : (
            <>
              <div className="dns-table">
                <table>
                  <thead>
                    <tr>
                      <th style={{ width: "40px" }}>
                        <input
                          type="checkbox"
                          checked={selectAll}
                          onChange={handleSelectAll}
                          style={{
                            width: "16px",
                            height: "16px",
                            cursor: "pointer",
                          }}
                        />
                      </th>
                      <th>Name</th>
                      <th>Type</th>
                      <th>TTL</th>
                      <th>Value</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {records.map((record) => (
                      <tr key={record.id}>
                        <td>
                          <input
                            type="checkbox"
                            checked={selectedIds.has(record.id)}
                            onChange={() =>
                              handleSelectOne(record.id)
                            }
                            style={{
                              width: "16px",
                              height: "16px",
                              cursor: "pointer",
                            }}
                          />
                        </td>

                        <td>{record.name}</td>

                        <td>
                          <span className="dns-type-badge">
                            {record.record_type}
                          </span>
                        </td>

                        <td>{record.ttl}</td>

                        <td className="dns-value">
                          {record.value}
                        </td>

                        <td>
                          <div className="dns-actions">
                            <button
                              type="button"
                              className="dns-edit-button"
                              onClick={() => editRecord(record)}
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              className="dns-delete-button"
                              onClick={() =>
                                deleteRecord(record.id)
                              }
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="dns-pagination">
                <p className="dns-count">
                  Showing{" "}
                  {((currentPage - 1) * recordsPerPage) + 1} -{" "}
                  {Math.min(
                    currentPage * recordsPerPage,
                    totalRecords
                  )}{" "}
                  of {totalRecords} records
                </p>

                <div className="dns-pagination-controls">
                  <button
                    type="button"
                    className="dns-page-btn"
                    disabled={currentPage === 1}
                    onClick={() =>
                      setCurrentPage(currentPage - 1)
                    }
                  >
                    <ChevronLeft size={16} />
                  </button>

                  <span>
                    Page {currentPage} of {totalPages}
                  </span>

                  <button
                    type="button"
                    className="dns-page-btn"
                    disabled={currentPage >= totalPages}
                    onClick={() =>
                      setCurrentPage(currentPage + 1)
                    }
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </>
          )}

          {showBulkConfirm && (
            <div
              className="aws-modal-overlay"
              onClick={(e) => {
                if (e.target === e.currentTarget) {
                  setShowBulkConfirm(false);
                }
              }}
            >
              <div
                className="aws-modal"
                style={{ maxWidth: "400px" }}
              >
                <h2>
                  Delete {selectedIds.size} Records
                </h2>

                <p
                  style={{
                    color: "#545b64",
                    marginBottom: "20px",
                  }}
                >
                  Are you sure you want to permanently delete{" "}
                  {selectedIds.size} selected DNS record(s)?
                  This action cannot be undone.
                </p>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: "12px",
                  }}
                >
                  <button
                    type="button"
                    className="aws-button secondary"
                    onClick={() => setShowBulkConfirm(false)}
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    className="aws-button"
                    style={{
                      background: "#d13212",
                      borderColor: "#d13212",
                    }}
                    onClick={bulkDelete}
                    disabled={bulkDeleting}
                  >
                    {bulkDeleting ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </AwsLayout>
  );
}

export default function HostedZoneDetails() {
  return (
    <Suspense fallback={<p>Loading DNS Records...</p>}>
      <HostedZoneDetailsContent />
    </Suspense>
  );
}
