import twilio from "twilio";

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
 * Formats a phone number to standard E.164 international format.
 * Defaults to Indian (+91) country code if not provided.
 */
export function formatE164(phone: string): string {
  let cleaned = phone.replace(/[\s\-().]/g, "");
  if (cleaned.startsWith("+")) {
    return cleaned;
  }
  if (cleaned.startsWith("0")) {
    cleaned = cleaned.slice(1);
  }
  if (cleaned.length === 10) {
    return `+91${cleaned}`;
  }
  if (cleaned.startsWith("91") && cleaned.length === 12) {
    return `+${cleaned}`;
  }
  return `+${cleaned}`;
}

/**
 * Formats standard SMS message body for Admin notification with full appointment details.
 */
export function formatNewAppointmentSms(data: AppointmentData): string {
  return `SSP NURSING ALERT
Ref: ${data.appointmentRef}
Patient: ${data.patientName} (${data.gender}, Age ${data.age})
Phone: ${data.mobile}${data.altMobile ? `, Alt: ${data.altMobile}` : ""}
Service: ${data.service}
Schedule: ${data.preferredDate} (${data.preferredTime})
Location: ${data.address}, ${data.area}
Professional: ${data.healthcarePro}
Condition: ${data.condition}${data.notes ? `\nNotes: ${data.notes}` : ""}
Please contact patient to confirm.`;
}

/**
 * Formats standard SMS confirmation for the Patient with full appointment details.
 */
export function formatPatientConfirmationSms(data: AppointmentData): string {
  return `SSP Nursing Care: Booking Received!
Ref: ${data.appointmentRef}
Patient: ${data.patientName}
Service: ${data.service}
Schedule: ${data.preferredDate} (${data.preferredTime})
Location: ${data.address}, ${data.area}
Our team will call you shortly to confirm. Helpline: +916384248520`;
}

/**
 * Formats standard SMS status update for the Patient.
 */
export function formatStatusUpdateSms(
  appointmentRef: string,
  patientName: string,
  newStatus: string
): string {
  return `SSP Nursing Care Update
Ref: ${appointmentRef}
Patient: ${patientName}
Status: ${newStatus}
Thank you for choosing SSP Nursing Care. Helpline: +916384248520`;
}

/**
 * Sanitizes SMS text to pure GSM-7/ASCII to prevent Indian carrier DLT scrubbing (Error 30044).
 */
export function sanitizeSmsText(str: string): string {
  return str
    .replace(/[–—]/g, "-") // Convert en-dash / em-dash to regular hyphen
    .replace(/’/g, "'")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[^\x00-\x7F]/g, ""); // Strip other non-ASCII symbols
}

/**
 * Sends an SMS message via Twilio REST API / SDK.
 * Falls back to console logging in demo mode when credentials are not configured.
 */
export async function sendTwilioSms(to: string, body: string): Promise<boolean> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  let fromNumber = process.env.TWILIO_PHONE_NUMBER;
  if (!fromNumber || fromNumber === "+916384248520" || fromNumber === "916384248520") {
    fromNumber = "+18146373231";
  }

  const formattedTo = formatE164(to);
  const cleanBody = sanitizeSmsText(body);

  // Demo mode: credentials not configured
  if (!accountSid || !authToken || !fromNumber) {
    console.log("\n📱 [TWILIO SMS DEMO MODE] Message would be sent to:", formattedTo);
    console.log("─".repeat(60));
    console.log(cleanBody);
    console.log("─".repeat(60));
    console.log(
      "➡️  Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_PHONE_NUMBER in .env.local to send live SMS.\n"
    );
    return true; // Return success in demo mode
  }

  try {
    const client = twilio(accountSid, authToken);
    const message = await client.messages.create({
      body: cleanBody,
      from: fromNumber,
      to: formattedTo,
    });

    console.log(`✅ Twilio SMS sent successfully to ${formattedTo}. SID: ${message.sid}`);
    return true;
  } catch (error: unknown) {
    const err = error as { code?: number; message?: string };
    if (err.code === 21608) {
      console.warn(
        `⚠️  [Twilio Trial Account Notice] Could not send SMS to ${formattedTo}. On a Twilio Trial account, SMS can only be sent to verified phone numbers. To send to any patient number, upgrade your Twilio account or verify the number in Twilio Console.`
      );
    } else {
      console.error("❌ Twilio SMS delivery error:", err.message || error);
    }
    return false;
  }
}

/**
 * Sends new appointment SMS alert to the Admin / Business phone number.
 */
export async function notifyNewAppointmentSms(data: AppointmentData): Promise<boolean> {
  const adminPhone = process.env.TWILIO_ADMIN_PHONE_NUMBER || "916384248520";
  const message = formatNewAppointmentSms(data);
  return sendTwilioSms(adminPhone, message);
}

/**
 * Sends new appointment confirmation SMS to the Patient.
 */
export async function notifyPatientAppointmentSms(data: AppointmentData): Promise<boolean> {
  if (process.env.TWILIO_PATIENT_NOTIFY === "false") {
    return false;
  }
  const message = formatPatientConfirmationSms(data);
  return sendTwilioSms(data.mobile, message);
}

/**
 * Sends status update SMS to the Patient.
 */
export async function notifyPatientStatusUpdateSms(
  patientMobile: string,
  appointmentRef: string,
  patientName: string,
  newStatus: string
): Promise<boolean> {
  if (process.env.TWILIO_PATIENT_NOTIFY === "false") {
    return false;
  }
  const message = formatStatusUpdateSms(appointmentRef, patientName, newStatus);
  return sendTwilioSms(patientMobile, message);
}
