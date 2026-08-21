"use client";

import { useState, FormEvent, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { SERVICES, GENDERS, HEALTHCARE_PROS, TIME_SLOTS } from "@/lib/validations";

const SERVICES_WITH_ICONS: { name: string; icon: string }[] = [
  { name: "Home Nursing Care", icon: "🏠" },
  { name: "IV Drip Administration", icon: "💉" },
  { name: "Wound Care & Dressing", icon: "🩹" },
  { name: "Elderly Care", icon: "👴" },
  { name: "Post-Operative Care", icon: "🏥" },
  { name: "Physiotherapy", icon: "🦵" },
  { name: "Palliative Care", icon: "❤️" },
  { name: "New Born Baby Care", icon: "👶" },
  { name: "Injection Administration", icon: "💊" },
  { name: "Catheter Care", icon: "🩺" },
  { name: "Nasogastric Tube Care", icon: "🔬" },
  { name: "Patient Monitoring", icon: "📊" },
  { name: "Medical Escort", icon: "🚑" },
  { name: "Other", icon: "➕" },
];

const FEATURES = [
  {
    icon: "⚡",
    color: "rgba(251,146,60,0.15)",
    title: "24/7 Availability",
    desc: "Our healthcare professionals are available round the clock for your needs.",
  },
  {
    icon: "🏅",
    color: "rgba(14,165,233,0.15)",
    title: "Certified Professionals",
    desc: "All our nurses and doctors are fully certified with years of experience.",
  },
  {
    icon: "🔒",
    color: "rgba(34,197,94,0.15)",
    title: "Safe & Hygienic",
    desc: "We follow strict hygiene protocols for every patient visit.",
  },
  {
    icon: "💬",
    color: "rgba(168,85,247,0.15)",
    title: "WhatsApp Updates",
    desc: "Receive instant appointment confirmations and status updates via WhatsApp.",
  },
];

type FormData = {
  patientName: string;
  age: string;
  gender: string;
  mobile: string;
  altMobile: string;
  address: string;
  area: string;
  service: string;
  preferredDate: string;
  preferredTime: string;
  healthcarePro: string;
  condition: string;
  notes: string;
};

type FieldErrors = Partial<Record<keyof FormData, string>>;

const INITIAL_FORM: FormData = {
  patientName: "",
  age: "",
  gender: "",
  mobile: "",
  altMobile: "",
  address: "",
  area: "",
  service: "",
  preferredDate: "",
  preferredTime: "",
  healthcarePro: "",
  condition: "",
  notes: "",
};

function getTodayDate() {
  return new Date().toISOString().split("T")[0];
}

export default function HomePage() {
  const router = useRouter();
  const [form, setForm] = useState<FormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");

  function handleChange(
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormData]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  }

  function handleRadio(name: keyof FormData, value: string) {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  }

  function validate(): boolean {
    const newErrors: FieldErrors = {};
    if (!form.patientName.trim() || form.patientName.trim().length < 2)
      newErrors.patientName = "Patient name must be at least 2 characters";
    const age = Number(form.age);
    if (!form.age || isNaN(age) || age < 0 || age > 150)
      newErrors.age = "Please enter a valid age (0–150)";
    if (!form.gender) newErrors.gender = "Please select a gender";
    if (!/^[6-9]\d{9}$/.test(form.mobile))
      newErrors.mobile = "Please enter a valid 10-digit Indian mobile number";
    if (form.altMobile && !/^[6-9]\d{9}$/.test(form.altMobile))
      newErrors.altMobile = "Please enter a valid 10-digit mobile number";
    if (!form.address.trim() || form.address.trim().length < 10)
      newErrors.address = "Please enter a complete address (at least 10 characters)";
    if (!form.area.trim()) newErrors.area = "Please enter an area / location";
    if (!form.service) newErrors.service = "Please select a required service";
    if (!form.preferredDate) newErrors.preferredDate = "Please select a preferred date";
    if (!form.preferredTime) newErrors.preferredTime = "Please select a preferred time slot";
    if (!form.healthcarePro) newErrors.healthcarePro = "Please select a healthcare professional type";
    if (!form.condition.trim() || form.condition.trim().length < 5)
      newErrors.condition = "Please describe the patient condition (at least 5 characters)";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setApiError("");
    if (!validate()) {
      // Scroll to first error
      const firstErrorEl = document.querySelector(".field-error");
      firstErrorEl?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, age: Number(form.age) }),
      });
      const data = await res.json();
      if (data.success) {
        router.push(`/booking/success?ref=${data.appointmentRef}`);
      } else {
        if (data.errors) {
          // Map server errors to form
          const serverErrors: FieldErrors = {};
          Object.entries(data.errors).forEach(([key, msgs]) => {
            serverErrors[key as keyof FormData] = (msgs as string[])[0];
          });
          setErrors(serverErrors);
        } else {
          setApiError(data.message || "Submission failed. Please try again.");
        }
      }
    } catch {
      setApiError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {/* Navbar */}
      <nav className="navbar">
        <div className="container navbar-inner">
          <div className="navbar-brand">
            <div className="navbar-logo">🏥</div>
            <div>
              <div className="navbar-title">SSP Nursing Care Services</div>
              <div className="navbar-subtitle">Professional Home Healthcare</div>
            </div>
          </div>
          <a href="#book-appointment" className="navbar-cta">
            📅 Book Now
          </a>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-badge">
            <span>✅</span> Trusted by 5000+ Families Across the Region
          </div>
          <h1 className="hero-title">
            <span className="gradient-text">Professional Home</span>
            <br />
            Healthcare Services
          </h1>
          <p className="hero-subtitle">
            Expert nursing care delivered to your doorstep. Book an appointment in
            minutes and our certified healthcare professionals will be with you
            shortly.
          </p>
          <div className="hero-stats">
            <div className="hero-stat">
              <div className="hero-stat-number">5000+</div>
              <div className="hero-stat-label">Happy Patients</div>
            </div>
            <div className="hero-stat">
              <div className="hero-stat-number">24/7</div>
              <div className="hero-stat-label">Availability</div>
            </div>
            <div className="hero-stat">
              <div className="hero-stat-number">50+</div>
              <div className="hero-stat-label">Certified Nurses</div>
            </div>
            <div className="hero-stat">
              <div className="hero-stat-number">10+</div>
              <div className="hero-stat-label">Years Experience</div>
            </div>
          </div>
          <a href="#book-appointment" className="btn-primary" id="hero-book-btn">
            📅 Book an Appointment &nbsp;→
          </a>
        </div>
      </section>

      {/* Services */}
      <section className="services">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">
              Our <span className="gradient-text">Services</span>
            </h2>
            <p className="section-subtitle">
              Comprehensive home healthcare solutions tailored to your needs
            </p>
          </div>
          <div className="services-grid">
            {SERVICES_WITH_ICONS.map((s) => (
              <div key={s.name} className="service-card">
                <span className="service-icon">{s.icon}</span>
                <div className="service-name">{s.name}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">
              Why Choose <span className="gradient-text">SSP?</span>
            </h2>
            <p className="section-subtitle">
              We combine compassion with clinical excellence
            </p>
          </div>
          <div className="features-grid">
            {FEATURES.map((f) => (
              <div key={f.title} className="feature-card">
                <div
                  className="feature-icon"
                  style={{ background: f.color }}
                >
                  {f.icon}
                </div>
                <div className="feature-title">{f.title}</div>
                <div className="feature-desc">{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Booking Form */}
      <section className="booking-section" id="book-appointment">
        <div className="container">
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-card animate-fade-up">
              <div className="form-header">
                <span className="form-header-icon">📋</span>
                <h2 className="form-title">
                  Book an <span className="gradient-text">Appointment</span>
                </h2>
                <p className="form-subtitle">
                  Fill in the details below and our team will contact you shortly
                  to confirm
                </p>
              </div>

              {apiError && (
                <div className="login-error" style={{ marginBottom: "1.5rem" }}>
                  ⚠️ {apiError}
                </div>
              )}

              {/* Patient Information */}
              <div className="form-section-title">👤 Patient Information</div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="patientName">
                    Patient Name <span className="required">*</span>
                  </label>
                  <input
                    id="patientName"
                    name="patientName"
                    type="text"
                    className={`form-input${errors.patientName ? " error" : ""}`}
                    placeholder="Enter full name"
                    value={form.patientName}
                    onChange={handleChange}
                    autoComplete="name"
                  />
                  {errors.patientName && (
                    <span className="field-error">⚠ {errors.patientName}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="age">
                    Patient Age <span className="required">*</span>
                  </label>
                  <input
                    id="age"
                    name="age"
                    type="number"
                    min={0}
                    max={150}
                    className={`form-input${errors.age ? " error" : ""}`}
                    placeholder="e.g. 45"
                    value={form.age}
                    onChange={handleChange}
                  />
                  {errors.age && (
                    <span className="field-error">⚠ {errors.age}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="gender">
                    Gender <span className="required">*</span>
                  </label>
                  <select
                    id="gender"
                    name="gender"
                    className={`form-select${errors.gender ? " error" : ""}`}
                    value={form.gender}
                    onChange={handleChange}
                  >
                    <option value="">Select gender</option>
                    {GENDERS.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                  {errors.gender && (
                    <span className="field-error">⚠ {errors.gender}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="mobile">
                    Mobile Number <span className="required">*</span>
                  </label>
                  <input
                    id="mobile"
                    name="mobile"
                    type="tel"
                    className={`form-input${errors.mobile ? " error" : ""}`}
                    placeholder="10-digit mobile number"
                    value={form.mobile}
                    onChange={handleChange}
                    maxLength={10}
                    autoComplete="tel"
                  />
                  {errors.mobile && (
                    <span className="field-error">⚠ {errors.mobile}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="altMobile">
                    Alternative Mobile Number
                  </label>
                  <input
                    id="altMobile"
                    name="altMobile"
                    type="tel"
                    className={`form-input${errors.altMobile ? " error" : ""}`}
                    placeholder="Optional alternate number"
                    value={form.altMobile}
                    onChange={handleChange}
                    maxLength={10}
                  />
                  {errors.altMobile && (
                    <span className="field-error">⚠ {errors.altMobile}</span>
                  )}
                </div>
              </div>

              {/* Address */}
              <div className="form-section-title">🏠 Address Details</div>
              <div className="form-grid">
                <div className="form-group col-span-2">
                  <label className="form-label" htmlFor="address">
                    Full Address <span className="required">*</span>
                  </label>
                  <textarea
                    id="address"
                    name="address"
                    className={`form-textarea${errors.address ? " error" : ""}`}
                    placeholder="Door No., Street, City, State, PIN"
                    value={form.address}
                    onChange={handleChange}
                    rows={3}
                    autoComplete="street-address"
                  />
                  {errors.address && (
                    <span className="field-error">⚠ {errors.address}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="area">
                    Area / Location <span className="required">*</span>
                  </label>
                  <input
                    id="area"
                    name="area"
                    type="text"
                    className={`form-input${errors.area ? " error" : ""}`}
                    placeholder="e.g. Velachery, Adyar, T. Nagar"
                    value={form.area}
                    onChange={handleChange}
                  />
                  {errors.area && (
                    <span className="field-error">⚠ {errors.area}</span>
                  )}
                </div>
              </div>

              {/* Appointment Details */}
              <div className="form-section-title">📅 Appointment Details</div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="service">
                    Required Service <span className="required">*</span>
                  </label>
                  <select
                    id="service"
                    name="service"
                    className={`form-select${errors.service ? " error" : ""}`}
                    value={form.service}
                    onChange={handleChange}
                  >
                    <option value="">Select a service</option>
                    {SERVICES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  {errors.service && (
                    <span className="field-error">⚠ {errors.service}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="preferredDate">
                    Preferred Date <span className="required">*</span>
                  </label>
                  <input
                    id="preferredDate"
                    name="preferredDate"
                    type="date"
                    className={`form-input${errors.preferredDate ? " error" : ""}`}
                    value={form.preferredDate}
                    onChange={handleChange}
                    min={getTodayDate()}
                    style={{ colorScheme: "dark" }}
                  />
                  {errors.preferredDate && (
                    <span className="field-error">⚠ {errors.preferredDate}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="preferredTime">
                    Preferred Time Slot <span className="required">*</span>
                  </label>
                  <select
                    id="preferredTime"
                    name="preferredTime"
                    className={`form-select${errors.preferredTime ? " error" : ""}`}
                    value={form.preferredTime}
                    onChange={handleChange}
                  >
                    <option value="">Select time slot</option>
                    {TIME_SLOTS.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                  {errors.preferredTime && (
                    <span className="field-error">⚠ {errors.preferredTime}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Healthcare Professional Required{" "}
                    <span className="required">*</span>
                  </label>
                  <div className="radio-group">
                    {HEALTHCARE_PROS.map((p) => (
                      <label
                        key={p}
                        className={`radio-label${form.healthcarePro === p ? " selected" : ""}`}
                      >
                        <input
                          type="radio"
                          name="healthcarePro"
                          value={p}
                          checked={form.healthcarePro === p}
                          onChange={() => handleRadio("healthcarePro", p)}
                        />
                        {p === "Nurse" ? "👩‍⚕️" : p === "Doctor" ? "👨‍⚕️" : "🔄"}{" "}
                        {p}
                      </label>
                    ))}
                  </div>
                  {errors.healthcarePro && (
                    <span className="field-error">⚠ {errors.healthcarePro}</span>
                  )}
                </div>
              </div>

              {/* Medical Details */}
              <div className="form-section-title">🩺 Medical Details</div>
              <div className="form-grid">
                <div className="form-group col-span-2">
                  <label className="form-label" htmlFor="condition">
                    Patient Condition <span className="required">*</span>
                  </label>
                  <textarea
                    id="condition"
                    name="condition"
                    className={`form-textarea${errors.condition ? " error" : ""}`}
                    placeholder="Briefly describe the patient's current medical condition, diagnosis, or reason for home care..."
                    value={form.condition}
                    onChange={handleChange}
                    rows={4}
                  />
                  {errors.condition && (
                    <span className="field-error">⚠ {errors.condition}</span>
                  )}
                </div>

                <div className="form-group col-span-2">
                  <label className="form-label" htmlFor="notes">
                    Additional Notes{" "}
                    <span
                      style={{ color: "var(--text-muted)", fontWeight: 400 }}
                    >
                      (Optional)
                    </span>
                  </label>
                  <textarea
                    id="notes"
                    name="notes"
                    className="form-textarea"
                    placeholder="Any special instructions, equipment available at home, accessibility needs, etc."
                    value={form.notes}
                    onChange={handleChange}
                    rows={3}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn-submit"
                id="submit-appointment-btn"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <span className="spinner" />
                    Submitting Appointment...
                  </>
                ) : (
                  <>📅 Book Appointment</>
                )}
              </button>

              <p
                style={{
                  textAlign: "center",
                  marginTop: "1rem",
                  fontSize: "0.8rem",
                  color: "var(--text-muted)",
                }}
              >
                🔒 Your information is secure and will only be used for
                appointment purposes.
              </p>
            </div>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <p className="footer-text">
            © {new Date().getFullYear()}{" "}
            <span>SSP Nursing Care Services</span>. All rights reserved.
            <br />
            Professional Home Healthcare · Available 24/7
          </p>
        </div>
      </footer>
    </>
  );
}
