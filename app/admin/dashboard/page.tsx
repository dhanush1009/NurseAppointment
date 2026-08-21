"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { APPOINTMENT_STATUSES, SERVICES } from "@/lib/validations";

type Appointment = {
  id: string;
  appointmentRef: string;
  patientName: string;
  age: number;
  gender: string;
  mobile: string;
  altMobile: string | null;
  address: string;
  area: string;
  service: string;
  preferredDate: string;
  preferredTime: string;
  healthcarePro: string;
  condition: string;
  notes: string | null;
  status: string;
  createdAt: string;
};

type StatsMap = Record<string, number>;

const STATUS_COLORS: Record<string, string> = {
  Pending: "status-Pending",
  Contacted: "status-Contacted",
  Confirmed: "status-Confirmed",
  "Nurse Assigned": "status-Nurse_Assigned",
  Completed: "status-Completed",
  Cancelled: "status-Cancelled",
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`status-badge ${STATUS_COLORS[status] || "status-Pending"}`}>
      {status}
    </span>
  );
}

function Toast({
  message,
  type,
}: {
  message: string;
  type: "success" | "error";
}) {
  return (
    <div className={`toast toast-${type}`}>
      {type === "success" ? "✅" : "❌"} {message}
    </div>
  );
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function AdminDashboard() {
  const router = useRouter();

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [stats, setStats] = useState<StatsMap>({});
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterService, setFilterService] = useState("");
  const [filterDate, setFilterDate] = useState("");

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchAppointments = useCallback(async (p = page) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(p),
        limit: "15",
        ...(search && { search }),
        ...(filterStatus && { status: filterStatus }),
        ...(filterService && { service: filterService }),
        ...(filterDate && { date: filterDate }),
      });
      const res = await fetch(`/api/admin/appointments?${params}`);
      if (res.status === 401) {
        router.push("/admin");
        return;
      }
      const data = await res.json();
      if (data.success) {
        setAppointments(data.appointments);
        setTotal(data.total);
        setTotalPages(data.totalPages);
        setStats(data.stats);
      }
    } catch {
      showToast("Failed to load appointments.", "error");
    } finally {
      setLoading(false);
    }
  }, [page, search, filterStatus, filterService, filterDate, router]);

  useEffect(() => {
    fetchAppointments(1);
    setPage(1);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, filterStatus, filterService, filterDate]);

  useEffect(() => {
    fetchAppointments(page);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  async function handleStatusChange(id: string, newStatus: string) {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/admin/appointments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setAppointments((prev) =>
          prev.map((a) => (a.id === id ? { ...a, status: newStatus } : a))
        );
        showToast(`Status updated to "${newStatus}" successfully.`, "success");
        // Refresh stats
        fetchAppointments(page);
      } else {
        showToast("Failed to update status.", "error");
      }
    } catch {
      showToast("Network error. Please try again.", "error");
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    router.push("/admin");
  }

  function resetFilters() {
    setSearch("");
    setFilterStatus("");
    setFilterService("");
    setFilterDate("");
  }

  const totalAll = Object.values(stats).reduce((sum, v) => sum + v, 0);

  const STAT_CARDS = [
    { label: "Total", value: totalAll, color: "var(--teal-400)" },
    { label: "Pending", value: stats["Pending"] || 0, color: "var(--amber-400)" },
    { label: "Confirmed", value: stats["Confirmed"] || 0, color: "var(--teal-400)" },
    { label: "Nurse Assigned", value: stats["Nurse Assigned"] || 0, color: "var(--purple-400)" },
    { label: "Completed", value: stats["Completed"] || 0, color: "var(--green-400)" },
    { label: "Cancelled", value: stats["Cancelled"] || 0, color: "var(--red-400)" },
  ];

  return (
    <>
      <div className="bg-mesh" aria-hidden="true" />
      {toast && <Toast message={toast.message} type={toast.type} />}

      <div className="admin-layout">
        {/* Sidebar */}
        <aside className="admin-sidebar">
          <div className="sidebar-logo">
            <div className="sidebar-logo-icon">🏥</div>
            <div className="sidebar-logo-text">
              <div className="name">SSP Nursing</div>
              <div className="role">Admin Dashboard</div>
            </div>
          </div>
          <nav className="sidebar-nav">
            <div className="sidebar-nav-item active">
              <span className="nav-icon">📋</span> Appointments
            </div>
            <a href="/" className="sidebar-nav-item" target="_blank" rel="noopener noreferrer">
              <span className="nav-icon">🌐</span> View Website
            </a>
          </nav>
          <div className="sidebar-logout">
            <button
              className="sidebar-nav-item"
              onClick={handleLogout}
              id="admin-logout-btn"
              style={{ color: "var(--red-400)" }}
            >
              <span className="nav-icon">🚪</span> Logout
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="admin-main">
          <div className="admin-topbar">
            <div>
              <div className="admin-page-title">Appointment Management</div>
              <div className="admin-page-sub">
                {total} appointment{total !== 1 ? "s" : ""} found
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="stats-grid">
            {STAT_CARDS.map((s) => (
              <div key={s.label} className="stat-card">
                <div className="stat-card-label">{s.label}</div>
                <div className="stat-card-value" style={{ color: s.color }}>
                  {s.value}
                </div>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div className="filters-bar">
            <div className="search-input-wrap">
              <span className="search-icon">🔍</span>
              <input
                id="admin-search"
                type="text"
                className="form-input search-input"
                placeholder="Search by name, mobile, appointment ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              id="filter-status"
              className="form-select filter-select"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="">All Statuses</option>
              {APPOINTMENT_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <select
              id="filter-service"
              className="form-select filter-select"
              value={filterService}
              onChange={(e) => setFilterService(e.target.value)}
            >
              <option value="">All Services</option>
              {SERVICES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <input
              id="filter-date"
              type="date"
              className="form-input"
              style={{ maxWidth: 160, colorScheme: "dark" }}
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
            />
            {(search || filterStatus || filterService || filterDate) && (
              <button className="btn-reset" onClick={resetFilters} id="reset-filters-btn">
                ✕ Reset
              </button>
            )}
          </div>

          {/* Table */}
          {loading ? (
            <div className="empty-state">
              <span className="empty-state-icon">⏳</span>
              <p className="empty-state-text">Loading appointments...</p>
            </div>
          ) : appointments.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state-icon">📭</span>
              <p className="empty-state-text">No appointments found</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="appointments-table">
                <thead>
                  <tr>
                    <th>Appt. ID</th>
                    <th>Patient</th>
                    <th>Mobile</th>
                    <th>Service</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Prof.</th>
                    <th>Status</th>
                    <th>Update Status</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((appt) => (
                    <>
                      <tr key={appt.id}>
                        <td className="appt-ref-cell">{appt.appointmentRef}</td>
                        <td>
                          <div className="patient-name-cell">{appt.patientName}</div>
                          <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                            {appt.age}y · {appt.gender}
                          </div>
                        </td>
                        <td className="mobile-cell">{appt.mobile}</td>
                        <td style={{ maxWidth: 140, wordBreak: "break-word" }}>
                          {appt.service}
                        </td>
                        <td style={{ whiteSpace: "nowrap" }}>{appt.preferredDate}</td>
                        <td style={{ fontSize: "0.8rem", whiteSpace: "nowrap" }}>
                          {appt.preferredTime}
                        </td>
                        <td>{appt.healthcarePro}</td>
                        <td>
                          <StatusBadge status={appt.status} />
                        </td>
                        <td>
                          <select
                            className="status-select"
                            value={appt.status}
                            disabled={updatingId === appt.id}
                            onChange={(e) =>
                              handleStatusChange(appt.id, e.target.value)
                            }
                            id={`status-select-${appt.id}`}
                          >
                            {APPOINTMENT_STATUSES.map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <button
                            className={`expand-btn${expandedId === appt.id ? " expanded" : ""}`}
                            onClick={() =>
                              setExpandedId(
                                expandedId === appt.id ? null : appt.id
                              )
                            }
                            aria-label="Toggle patient details"
                            id={`expand-btn-${appt.id}`}
                          >
                            ▼
                          </button>
                        </td>
                      </tr>
                      {expandedId === appt.id && (
                        <tr className="detail-row" key={`${appt.id}-detail`}>
                          <td colSpan={10}>
                            <div className="detail-content">
                              <div>
                                <div className="detail-field-label">Full Address</div>
                                <div className="detail-field-value">{appt.address}</div>
                              </div>
                              <div>
                                <div className="detail-field-label">Area</div>
                                <div className="detail-field-value">{appt.area}</div>
                              </div>
                              <div>
                                <div className="detail-field-label">Alt. Mobile</div>
                                <div className="detail-field-value">{appt.altMobile || "—"}</div>
                              </div>
                              <div>
                                <div className="detail-field-label">Submitted On</div>
                                <div className="detail-field-value">{formatDate(appt.createdAt)}</div>
                              </div>
                              <div className="detail-full-width">
                                <div className="detail-field-label">Patient Condition</div>
                                <div className="detail-field-value">{appt.condition}</div>
                              </div>
                              {appt.notes && (
                                <div className="detail-full-width">
                                  <div className="detail-field-label">Additional Notes</div>
                                  <div className="detail-field-value">{appt.notes}</div>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination">
              <div className="pagination-info">
                Page {page} of {totalPages} · {total} total
              </div>
              <div className="pagination-btns">
                <button
                  className="page-btn"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  id="prev-page-btn"
                >
                  ← Prev
                </button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const p = Math.max(1, Math.min(page - 2, totalPages - 4)) + i;
                  return (
                    <button
                      key={p}
                      className={`page-btn${page === p ? " active" : ""}`}
                      onClick={() => setPage(p)}
                    >
                      {p}
                    </button>
                  );
                })}
                <button
                  className="page-btn"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  id="next-page-btn"
                >
                  Next →
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </>
  );
}
