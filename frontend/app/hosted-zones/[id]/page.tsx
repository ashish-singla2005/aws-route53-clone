
"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useState,
  type FormEvent,
  type ChangeEvent,
} from "react";
import { useParams } from "next/navigation";
import AwsLayout from "../../components/AwsLayout";

const API = "http://127.0.0.1:8000";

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

function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let insideQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];

    if (char === '"') {
      if (insideQuotes && text[i + 1] === '"') {
        field += '"';
        i++;
      } else {
        insideQuotes = !insideQuotes;
      }
    } else if (char === "," && !insideQuotes) {
      row.push(field);
      field = "";
    } else if (
      (char === "\n" || char === "\r") &&
      !insideQuotes
    ) {
      if (char === "\r" && text[i + 1] === "\n") i++;

      row.push(field);

      if (row.some((item) => item.trim() !== "")) {
        rows.push(row);
      }

      row = [];
      field = "";
    } else {
      field += char;
    }
  }

  row.push(field);

  if (row.some((item) => item.trim() !== "")) {
    rows.push(row);
  }

  return rows;
}

function escapeCSV(value: string | number): string {
  const text = String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

function HostedZoneDetailsContent() {
  const { id: zoneId } = useParams<{ id: string }>();

  const [records, setRecords] = useState<DNSRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [name, setName] = useState("");
  const [recordType, setRecordType] = useState("A");
  const [ttl, setTtl] = useState(300);
  const [value, setValue] = useState("");

  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("ALL");

  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 5;

  const [error, setError] = useState("");
  const [importMessage, setImportMessage] = useState("");

  const fetchRecords = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API}/hosted-zones/${zoneId}/records/`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch DNS records");
      }

      const data: DNSRecord[] = await response.json();
      setRecords(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load DNS records"
      );
    } finally {
      setLoading(false);
    }
  }, [zoneId]);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const filteredRecords = records.filter((record) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      record.name.toLowerCase().includes(searchText) ||
      record.value.toLowerCase().includes(searchText);

    const matchesType =
      filterType === "ALL" ||
      record.record_type === filterType;

    return matchesSearch && matchesType;
  });

  const totalPages = Math.ceil(
    filteredRecords.length / recordsPerPage
  );

  const startIndex = (currentPage - 1) * recordsPerPage;

  const paginatedRecords = filteredRecords.slice(
    startIndex,
    startIndex + recordsPerPage
  );

  useEffect(() => {
    if (currentPage > Math.max(totalPages, 1)) {
      setCurrentPage(Math.max(totalPages, 1));
    }
  }, [currentPage, totalPages]);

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
    if (!confirm("Are you sure you want to delete this record?")) {
      return;
    }

    try {
      setError("");

      const response = await fetch(
        `${API}/hosted-zones/${zoneId}/records/${recordId}`,
        { method: "DELETE" }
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

  function exportCSV() {
    const headers = ["name", "record_type", "ttl", "value"];

    const csvRows = [
      headers.join(","),
      ...records.map((record) =>
        [
          record.name,
          record.record_type,
          record.ttl,
          record.value,
        ]
          .map(escapeCSV)
          .join(",")
      ),
    ];

    const csvContent = csvRows.join("\r\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `hosted-zone-${zoneId}-records.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  }

  async function importCSV(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];

    if (!file) return;

    setImportMessage("");
    setError("");

    try {
      setImporting(true);

      const text = await file.text();
      const rows = parseCSV(text);

      if (rows.length < 2) {
        throw new Error("CSV file has no DNS records.");
      }

      const headers = rows[0].map((header) =>
        header.trim().toLowerCase()
      );

      const requiredHeaders = [
        "name",
        "record_type",
        "ttl",
        "value",
      ];

      const indexes = requiredHeaders.map((header) =>
        headers.indexOf(header)
      );

      if (indexes.some((index) => index === -1)) {
        throw new Error(
          "Invalid CSV headers. Required: name, record_type, ttl, value."
        );
      }

      let successCount = 0;
      const failures: string[] = [];

      for (let i = 1; i < rows.length; i++) {
        const row = rows[i];

        const recordName = row[indexes[0]]?.trim();
        const type = row[indexes[1]]?.trim().toUpperCase();
        const recordTTL = Number(row[indexes[2]]?.trim());
        const recordValue = row[indexes[3]]?.trim();

        if (
          !recordName ||
          !type ||
          !RECORD_TYPES.includes(type) ||
          !Number.isInteger(recordTTL) ||
          recordTTL <= 0 ||
          !recordValue
        ) {
          failures.push(`Row ${i + 1}: Invalid record data`);
          continue;
        }

        try {
          const response = await fetch(
            `${API}/hosted-zones/${zoneId}/records/`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                name: recordName,
                record_type: type,
                ttl: recordTTL,
                value: recordValue,
              }),
            }
          );

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(
              errorData.detail || "Import failed"
            );
          }

          successCount++;
        } catch (err) {
          failures.push(
            `Row ${i + 1}: ${
              err instanceof Error
                ? err.message
                : "Import failed"
            }`
          );
        }
      }

      await fetchRecords();
      setCurrentPage(1);

      setImportMessage(
        `Import completed: ${successCount} record(s) imported.`
      );

      if (failures.length > 0) {
        setError(
          `${failures.length} row(s) could not be imported:\n${failures.join("\n")}`
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not import CSV file"
      );
    } finally {
      setImporting(false);
      e.target.value = "";
    }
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
              <button
                type="button"
                className="dns-cancel-button"
                onClick={exportCSV}
                disabled={records.length === 0 || loading}
              >
                Export CSV
              </button>

              <label
                className="dns-create-button"
                style={{
                  opacity: importing ? 0.6 : 1,
                  cursor: importing ? "not-allowed" : "pointer",
                }}
              >
                {importing ? "Importing..." : "Import CSV"}
                <input
                  type="file"
                  accept=".csv,text/csv"
                  onChange={importCSV}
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
            <h2>Records ({filteredRecords.length})</h2>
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
          </div>

          {loading ? (
            <p>Loading DNS records...</p>
          ) : filteredRecords.length === 0 ? (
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
                      <th>Name</th>
                      <th>Type</th>
                      <th>TTL</th>
                      <th>Value</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {paginatedRecords.map((record) => (
                      <tr key={record.id}>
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
                              onClick={() => deleteRecord(record.id)}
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
                  Showing {startIndex + 1} -{" "}
                  {Math.min(
                    startIndex + recordsPerPage,
                    filteredRecords.length
                  )}{" "}
                  of {filteredRecords.length} records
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
                    Previous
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
                    Next
                  </button>
                </div>
              </div>
            </>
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
