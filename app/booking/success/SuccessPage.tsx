"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";

export default function SuccessPage() {
  const params = useSearchParams();
  const ref = params.get("ref") || "SSP-2026-00001";
  const [copied, setCopied] = useState(false);
  const [businessNumber, setBusinessNumber] = useState<string>("916384248520");

  useEffect(() => {
    // Scroll to top
    window.scrollTo({ top: 0, behavior: "smooth" });

    // Fetch appointment details
    fetch(`/api/appointments?ref=${encodeURIComponent(ref)}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.businessNumber) {
          setBusinessNumber(data.businessNumber);
        }
      })
      .catch((err) => {
        console.error("Could not fetch appointment details:", err);
      });
  }, [ref]);

  function copyRef() {
    navigator.clipboard.writeText(ref).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  const formattedPhone = businessNumber.startsWith("91")
    ? "+91 " + businessNumber.slice(2)
    : "+" + businessNumber;

  return (
    <>
      <div className="bg-mesh" aria-hidden="true" />
      <div className="success-top-nav">
        <Link href="/" className="nav-link" style={{ fontWeight: 600, display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <img src="/logo.png" alt="SSP Nursing Care Logo" style={{ width: 28, height: 28, objectFit: "contain", borderRadius: 4, background: "#fff", padding: 1 }} />
          ← Back to Home
        </Link>
        <ThemeToggle showLabel={false} />
      </div>
      <main className="success-page">
        <div className="success-card">
          <div className="success-icon-wrap" aria-label="Success">
            ✅
          </div>

          <h1 className="success-title">Appointment Submitted!</h1>

          <p className="success-message">
            Your appointment request has been submitted successfully. The details
            have been sent to our healthcare management team.
          </p>

          <div className="appointment-id-box">
            <div className="appointment-id-label">Your Appointment ID</div>
            <div className="appointment-id-value">{ref}</div>
            <button
              onClick={copyRef}
              style={{
                marginTop: "0.625rem",
                background: "none",
                border: "1px solid rgba(14,165,233,0.4)",
                borderRadius: "6px",
                color: "var(--teal-400)",
                fontSize: "0.75rem",
                padding: "0.3rem 0.75rem",
                cursor: "pointer",
                fontFamily: "inherit",
                transition: "all 0.2s",
              }}
              id="copy-ref-btn"
            >
              {copied ? "✓ Copied!" : "📋 Copy ID"}
            </button>
          </div>

          <div
            style={{
              background: "rgba(14,165,233,0.06)",
              border: "1px solid rgba(14,165,233,0.15)",
              borderRadius: "12px",
              padding: "1.25rem",
              textAlign: "left",
              marginBottom: "1.5rem",
            }}
          >
            <p
              style={{
                fontWeight: 600,
                fontSize: "0.875rem",
                marginBottom: "0.75rem",
                color: "var(--teal-400)",
              }}
            >
              📱 What happens next?
            </p>
            <ul
              style={{
                listStyle: "none",
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem",
              }}
            >
              {[
                "Your appointment request has been recorded in the system",
                `Notification automatically routed to SSP Care Desk (${formattedPhone})`,
                "A healthcare professional will call you within 1–2 hours",
                "You will receive confirmation via phone call or SMS message",
              ].map((step, i) => (
                <li
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "0.625rem",
                    fontSize: "0.875rem",
                    color: "var(--text-secondary)",
                  }}
                >
                  <span style={{ color: "var(--green-400)", flexShrink: 0 }}>
                    ✓
                  </span>
                  {step}
                </li>
              ))}
            </ul>
          </div>

          <div className="success-actions">
            <Link href="/#book-appointment" className="btn-primary" id="book-another-btn">
              📅 Book Another
            </Link>
            <button
              onClick={() => window.print()}
              className="btn-outline"
              id="print-btn"
            >
              🖨️ Print Confirmation
            </button>
          </div>

          <p
            style={{
              marginTop: "1.5rem",
              fontSize: "0.8rem",
              color: "var(--text-muted)",
            }}
          >
            Please save your Appointment ID for future reference.
          </p>
        </div>
      </main>
    </>
  );
}
