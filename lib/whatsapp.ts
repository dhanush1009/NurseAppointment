import axios from "axios";

export interface AppointmentData {
  appointmentRef: string;
  patientName: string;
  age: number;
  gender: string;
  mobile: string;
  altMobile?: string | null;
  address: string;
  area: string;
  service: string;
  preferredDate: string;
  preferredTime: string;
  healthcarePro: string;
  condition: string;
  notes?: string | null;
}

/**
 * Formats the WhatsApp message body as specified in the requirements.
 */
export function formatNewAppointmentMessage(data: AppointmentData): string {
  return `🏥 *NEW APPOINTMENT REQUEST – SSP NURSING CARE SERVICES*

👤 *Patient Name:* ${data.patientName}
🎂 *Age:* ${data.age}
⚧ *Gender:* ${data.gender}
📱 *Mobile:* ${data.mobile}
📱 *Alternative Number:* ${data.altMobile || "N/A"}

🏠 *Address:* ${data.address}
📍 *Area:* ${data.area}

🩺 *Required Service:* ${data.service}

📅 *Preferred Date:* ${data.preferredDate}
⏰ *Preferred Time:* ${data.preferredTime}

👨‍⚕️ *Healthcare Professional Required:* ${data.healthcarePro}

📝 *Patient Condition:* ${data.condition}

💬 *Additional Notes:* ${data.notes || "None"}

🆔 *Appointment ID:* ${data.appointmentRef}

Please contact the patient to confirm the appointment.`;
}

/**
 * Formats a status update WhatsApp message for the patient.
 */
function formatStatusUpdateMessage(
  appointmentRef: string,
  patientName: string,
  newStatus: string
): string {
  const statusEmojis: Record<string, string> = {
    Pending: "⏳",
    Contacted: "📞",
    Confirmed: "✅",
    "Nurse Assigned": "👩‍⚕️",
    Completed: "🎉",
    Cancelled: "❌",
  };
  const emoji = statusEmojis[newStatus] || "ℹ️";

  return `🏥 *SSP NURSING CARE SERVICES*

Hello ${patientName},

${emoji} Your appointment status has been updated.

🆔 *Appointment ID:* ${appointmentRef}
📋 *New Status:* ${newStatus}

${
  newStatus === "Confirmed"
    ? "Your appointment has been confirmed. Our healthcare professional will visit you at the scheduled time."
    : newStatus === "Nurse Assigned"
    ? "A healthcare professional has been assigned to your appointment. They will contact you shortly."
    : newStatus === "Completed"
    ? "Thank you for choosing SSP Nursing Care Services. We hope you had a great experience!"
    : newStatus === "Cancelled"
    ? "Your appointment has been cancelled. Please contact us to reschedule."
    : "Our team will be in touch with you soon."
}

Thank you for choosing SSP Nursing Care Services.`;
}

/**
 * Sends a WhatsApp message via Meta WhatsApp Cloud API.
 * Falls back to console logging in demo mode (no credentials configured).
 */
async function sendWhatsAppMessage(to: string, body: string): Promise<boolean> {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;

  // Demo mode: credentials not configured
  if (!phoneNumberId || !accessToken) {
    console.log("\n📱 [WHATSAPP DEMO MODE] Message would be sent to:", to);
    console.log("─".repeat(60));
    console.log(body);
    console.log("─".repeat(60));
    console.log(
      "➡️  Set WHATSAPP_PHONE_NUMBER_ID and WHATSAPP_ACCESS_TOKEN in .env.local to send real messages.\n"
    );
    return true; // Return success in demo mode
  }

  try {
    const url = `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`;
    await axios.post(
      url,
      {
        messaging_product: "whatsapp",
        to: to,
        type: "text",
        text: { body },
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );
    console.log(`✅ WhatsApp message sent successfully to ${to}`);
    return true;
  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      console.error(
        "❌ WhatsApp API error:",
        error.response?.data || error.message
      );
    } else {
      console.error("❌ Unexpected error sending WhatsApp message:", error);
    }
    return false;
  }
}

/**
 * Sends the new appointment notification to the SSP business number.
 */
export async function notifyNewAppointment(
  data: AppointmentData
): Promise<boolean> {
  const businessNumber = process.env.WHATSAPP_BUSINESS_NUMBER;
  if (!businessNumber) {
    console.warn(
      "⚠️  WHATSAPP_BUSINESS_NUMBER is not set. Skipping business notification."
    );
    return false;
  }
  const message = formatNewAppointmentMessage(data);
  return sendWhatsAppMessage(businessNumber, message);
}

export function getBusinessWhatsAppNumber(): string {
  const raw = process.env.WHATSAPP_BUSINESS_NUMBER || "916384248520";
  let num = raw.replace(/[^0-9]/g, "");
  if (num.length === 10) num = `91${num}`;
  return num;
}

/**
 * Generates a direct WhatsApp link (wa.me) containing the pre-filled appointment details.
 */
export function getWhatsAppDirectUrl(data: AppointmentData): string {
  const number = getBusinessWhatsAppNumber();
  const message = formatNewAppointmentMessage(data);
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/**
 * Sends an optional status update WhatsApp message to the patient.
 */
export async function notifyPatientStatusUpdate(
  patientMobile: string,
  appointmentRef: string,
  patientName: string,
  newStatus: string
): Promise<boolean> {
  if (process.env.WHATSAPP_PATIENT_NOTIFY !== "true") {
    return false;
  }
  // Ensure number is in international format (remove leading 0, add country code if not present)
  let to = patientMobile.replace(/[\s\-().]/g, "");
  if (to.startsWith("0")) to = "91" + to.slice(1);
  if (!to.startsWith("+") && !to.startsWith("91")) to = "91" + to;
  to = to.replace("+", "");

  const message = formatStatusUpdateMessage(appointmentRef, patientName, newStatus);
  return sendWhatsAppMessage(to, message);
}
