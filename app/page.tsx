"use client";

import { useState, FormEvent, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { SERVICES, GENDERS, HEALTHCARE_PROS, TIME_SLOTS } from "@/lib/validations";
import ThemeToggle from "@/components/ThemeToggle";
import ScrollToTop from "@/components/ScrollToTop";

const SERVICES_WITH_ICONS: { name: string; icon: string; desc: string }[] = [
  { name: "Home Nursing Care", icon: "🏠", desc: "Dedicated full-time or part-time home nurses" },
  { name: "IV Drip Administration", icon: "💉", desc: "Intravenous fluids and medications safely administered" },
  { name: "Wound Care & Dressing", icon: "🩹", desc: "Post-surgical and chronic wound sterile dressings" },
  { name: "Elderly Care", icon: "👴", desc: "Compassionate assistance and daily vital monitoring" },
  { name: "Post-Operative Care", icon: "🏥", desc: "Specialized rehabilitation after hospital discharge" },
  { name: "Physiotherapy", icon: "🦵", desc: "Home physical therapy for mobility and recovery" },
  { name: "Palliative Care", icon: "❤️", desc: "Comfort, pain management, and dignity for chronic patients" },
  { name: "New Born Baby Care", icon: "👶", desc: "Expert mother and newborn care support" },
  { name: "Injection Administration", icon: "💊", desc: "IM, IV, and subcutaneous injections at home" },
  { name: "Catheter Care", icon: "🩺", desc: "Insertion, removal, and maintenance by trained staff" },
  { name: "Nasogastric Tube Care", icon: "🔬", desc: "Tube feeding and NG tube management" },
  { name: "Patient Monitoring", icon: "📊", desc: "Continuous monitoring of vital signs and glucose" },
  { name: "Medical Escort", icon: "🚑", desc: "Nurse escort for hospital visits and transfers" },
  { name: "Other", icon: "➕", desc: "Custom medical support per physician instructions" },
];

const HOW_IT_WORKS = [
  {
    step: "1",
    icon: "📋",
    title: "1. Book Appointment",
    desc: "Fill in patient details, choose your preferred date, time slot, and healthcare service.",
  },
  {
    step: "2",
    icon: "📞",
    title: "2. Fast Confirmation",
    desc: "Our medical desk reviews your request and calls you within 15–30 mins to confirm.",
  },
  {
    step: "3",
    icon: "👩‍⚕️",
    title: "3. Doorstep Care",
    desc: "A verified, certified healthcare professional arrives with all required medical supplies.",
  },
];

const FEATURES = [
  {
    icon: "⚡",
    color: "rgba(251,146,60,0.15)",
    title: "24/7 Availability",
    desc: "Our healthcare professionals and care coordinators are available round the clock for emergencies.",
  },
  {
    icon: "🏅",
    color: "rgba(14,165,233,0.15)",
    title: "Certified Professionals",
    desc: "All our nurses and medical practitioners are fully licensed, verified, and clinically experienced.",
  },
  {
    icon: "🔒",
    color: "rgba(34,197,94,0.15)",
    title: "Safe & Hygienic",
    desc: "We follow strict hospital-grade sterilization and hygiene protocols for every home visit.",
  },
  {
    icon: "💬",
    color: "rgba(168,85,247,0.15)",
    title: "SMS & Phone Updates",
    desc: "Receive instant appointment confirmations, tracking, and visit updates directly on your phone.",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "The home nurse provided by SSP for my elderly mother was exceptional. Courteous, knowledgeable, and very punctual. It gave our whole family immense peace of mind.",
    name: "Rajesh Kumar",
    area: "Velachery, Chennai",
    service: "Elderly Care & Monitoring",
    initial: "R",
  },
  {
    quote:
      "I needed regular IV drip administration after surgery. The nurse arrived exactly on schedule and handled the procedure with great precision and cleanliness. Highly recommended!",
    name: "Dr. Priya Sundaram",
    area: "Adyar, Chennai",
    service: "IV Drip Administration",
    initial: "P",
  },
  {
    quote:
      "Booking online was seamless. Within 20 minutes I received an SMS confirmation and the physiotherapist was at our home the very next morning. Excellent service!",
    name: "Anand Natarajan",
    area: "T. Nagar, Chennai",
    service: "Home Physiotherapy",
    initial: "A",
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

  function selectServiceAndScroll(serviceName: string) {
    setForm((prev) => ({ ...prev, service: serviceName }));
    if (errors.service) setErrors((prev) => ({ ...prev, service: "" }));
    const formEl = document.getElementById("book-appointment");
    if (formEl) {
      formEl.scrollIntoView({ behavior: "smooth" });
    }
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
      <nav className="navbar" id="top">
        <div className="container navbar-inner">
          <Link href="/" className="navbar-brand">
            <img
              src="/logo.png"
              alt="SSP Nursing Care Services Logo"
              className="navbar-logo-img"
              width={44}
              height={44}
            />
            <div>
              <div className="navbar-title">SSP Nursing Care Services</div>
              <div className="navbar-subtitle">Professional Home Healthcare</div>
            </div>
          </Link>
          <div className="navbar-nav">
            <a href="#services" className="nav-link">Services</a>
            <a href="#how-it-works" className="nav-link">How It Works</a>
            <a href="#why-us" className="nav-link">Why Choose Us</a>
            <a href="#reviews" className="nav-link">Reviews</a>
            <a href="#contact" className="nav-link">Emergency Helpline</a>
          </div>
          <div className="navbar-actions">
            <ThemeToggle showLabel={false} />
            <a href="#book-appointment" className="navbar-cta">
              📅 Book Now
            </a>
          </div>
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
            Expert nursing care delivered directly to your doorstep. Book an appointment in
            minutes and our certified healthcare professionals will be with you shortly.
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
          <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
            <a href="#book-appointment" className="btn-primary" id="hero-book-btn">
              📅 Book an Appointment &nbsp;→
            </a>
            <a
              href="https://wa.me/916384248520?text=Hello%20SSP%20Nursing%20Care,%20I%20would%20like%20to%20inquire%20about%20home%20nursing%20services."
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp"
            >
              💬 WhatsApp Us
            </a>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="how-it-works" id="how-it-works">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">
              How It <span className="gradient-text">Works</span>
            </h2>
            <p className="section-subtitle">
              Professional home healthcare in three effortless steps
            </p>
          </div>
          <div className="how-it-works-grid">
            {HOW_IT_WORKS.map((h) => (
              <div key={h.step} className="step-card">
                <div className="step-number-badge">{h.step}</div>
                <div className="step-icon">{h.icon}</div>
                <h3 className="step-title">{h.title}</h3>
                <p className="step-desc">{h.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="services" id="services">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">
              Our <span className="gradient-text">Services</span>
            </h2>
            <p className="section-subtitle">
              Comprehensive clinical & home healthcare solutions — Click any service to book
            </p>
          </div>
          <div className="services-grid">
            {SERVICES_WITH_ICONS.map((s) => (
              <div
                key={s.name}
                className="service-card"
                onClick={() => selectServiceAndScroll(s.name)}
                style={{ cursor: "pointer" }}
                title={`Click to book ${s.name}`}
              >
                <span className="service-icon">{s.icon}</span>
                <div className="service-name">{s.name}</div>
                <div style={{ fontSize: "0.775rem", color: "var(--text-muted)", marginTop: "0.3rem" }}>
                  {s.desc}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features" id="why-us">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">
              Why Choose <span className="gradient-text">SSP?</span>
            </h2>
            <p className="section-subtitle">
              We combine deep compassion with rigorous clinical excellence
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

      {/* Testimonials */}
      <section className="testimonials" id="reviews">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">
              Patient <span className="gradient-text">Reviews</span>
            </h2>
            <p className="section-subtitle">
              See what families say about our home care services
            </p>
          </div>
          <div className="testimonials-grid">
            {TESTIMONIALS.map((t, idx) => (
              <div key={idx} className="testimonial-card">
                <div>
                  <div className="testimonial-stars">★★★★★</div>
                  <p className="testimonial-quote">"{t.quote}"</p>
                </div>
                <div className="reviewer-info">
                  <div className="reviewer-avatar">{t.initial}</div>
                  <div>
                    <div className="reviewer-name">{t.name}</div>
                    <div className="reviewer-service">{t.service} · {t.area}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Emergency & Support Banner */}
      <section className="emergency-section" id="contact">
        <div className="container">
          <div className="emergency-banner">
            <div>
              <h2 className="emergency-title">
                <span>🚨</span> Need Urgent Healthcare at Home?
              </h2>
              <p className="emergency-subtitle">
                Our 24/7 Care Coordination desk is available round the clock. Call us directly or message us on WhatsApp for emergency home nurse dispatch.
              </p>
            </div>
            <div className="emergency-actions">
              <a href="tel:+916384248520" className="btn-phone">
                📞 Call +91 63842 48520
              </a>
              <a
                href="https://wa.me/916384248520?text=URGENT:%20I%20need%20immediate%20home%20nursing%20care%20service."
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp"
              >
                💬 WhatsApp Helpline
              </a>
            </div>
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
                🔒 Your medical information is strictly confidential and used solely for healthcare coordination.
              </p>
            </div>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <div className="footer-brand-title">
                <img
                  src="/logo.png"
                  alt="SSP Nursing Care Services Logo"
                  className="footer-logo-img"
                  width={38}
                  height={38}
                />
                SSP Nursing Care Services
              </div>
              <p className="footer-desc">
                Providing certified, compassionate, and reliable home nursing & clinical healthcare services directly to your doorstep across the region.
              </p>
              <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: "0.5rem" }}>
                📞 Helpline: <a href="tel:+916384248520" style={{ color: "var(--teal-400)", fontWeight: 600 }}>+91 63842 48520</a>
              </div>
            </div>

            <div>
              <div className="footer-col-title">Quick Links</div>
              <ul className="footer-links">
                <li><a href="#services">Our Services</a></li>
                <li><a href="#how-it-works">How It Works</a></li>
                <li><a href="#why-us">Why Choose Us</a></li>
                <li><a href="#reviews">Patient Reviews</a></li>
                <li><a href="#book-appointment">Book Appointment</a></li>
              </ul>
            </div>

            <div>
              <div className="footer-col-title">Care Coverage</div>
              <ul className="footer-links">
                <li><span style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>🕒 Available 24 Hours / 7 Days</span></li>
                <li><span style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>🚑 Rapid Home Visit Dispatch</span></li>
                <li><span style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>🩺 Verified & Background Checked</span></li>
                <li><span style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>💬 Instant SMS & Call Updates</span></li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <p className="footer-text">
              © {new Date().getFullYear()} <span>SSP Nursing Care Services</span>. All rights reserved. · Professional Home Healthcare
            </p>
          </div>
        </div>
      </footer>

      {/* Floating Quick WhatsApp Chat */}
      <a
        href="https://wa.me/916384248520?text=Hello%20SSP%20Nursing%20Care,%20I%20need%20home%20healthcare%20service."
        target="_blank"
        rel="noopener noreferrer"
        className="floating-whatsapp-btn"
        aria-label="Chat with SSP Nursing on WhatsApp"
        id="floating-whatsapp-btn"
      >
        <span style={{ fontSize: "1.2rem" }}>💬</span>
        <span className="label-text">WhatsApp Helpline</span>
      </a>

      {/* Floating Scroll To Top */}
      <ScrollToTop />
    </>
  );
}
