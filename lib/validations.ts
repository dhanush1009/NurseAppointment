import { z } from "zod";

export const SERVICES = [
  "Home Nursing Care",
  "IV Drip Administration",
  "Wound Care & Dressing",
  "Elderly Care",
  "Post-Operative Care",
  "Physiotherapy",
  "Palliative Care",
  "New Born Baby Care",
  "Injection Administration",
  "Catheter Care",
  "Nasogastric Tube Care",
  "Patient Monitoring",
  "Medical Escort",
  "Other",
] as const;

export const GENDERS = ["Male", "Female", "Other"] as const;

export const HEALTHCARE_PROS = ["Nurse", "Doctor", "Either"] as const;

export const APPOINTMENT_STATUSES = [
  "Pending",
  "Contacted",
  "Confirmed",
  "Nurse Assigned",
  "Completed",
  "Cancelled",
] as const;

export const TIME_SLOTS = [
  "06:00 AM – 07:00 AM",
  "07:00 AM – 08:00 AM",
  "08:00 AM – 09:00 AM",
  "09:00 AM – 10:00 AM",
  "10:00 AM – 11:00 AM",
  "11:00 AM – 12:00 PM",
  "12:00 PM – 01:00 PM",
  "01:00 PM – 02:00 PM",
  "02:00 PM – 03:00 PM",
  "03:00 PM – 04:00 PM",
  "04:00 PM – 05:00 PM",
  "05:00 PM – 06:00 PM",
  "06:00 PM – 07:00 PM",
  "07:00 PM – 08:00 PM",
  "Flexible / Any Time",
] as const;

export const appointmentSchema = z.object({
  patientName: z
    .string()
    .min(2, "Patient name must be at least 2 characters")
    .max(100),
  age: z
    .number({ message: "Age must be a number" })
    .int()
    .min(0, "Age must be a positive number")
    .max(150, "Please enter a valid age"),
  gender: z.enum(GENDERS, { error: "Please select a gender" }),
  mobile: z
    .string()
    .regex(/^[6-9]\d{9}$/, "Please enter a valid 10-digit Indian mobile number"),
  altMobile: z
    .string()
    .regex(/^[6-9]\d{9}$/, "Please enter a valid 10-digit mobile number")
    .optional()
    .or(z.literal("")),
  address: z.string().min(10, "Please enter a complete address").max(500),
  area: z.string().min(2, "Please enter an area or location").max(100),
  service: z.enum(SERVICES, { error: "Please select a required service" }),
  preferredDate: z.string().min(1, "Please select a preferred date"),
  preferredTime: z.enum(TIME_SLOTS, { error: "Please select a preferred time slot" }),
  healthcarePro: z.enum(HEALTHCARE_PROS, { error: "Please select a healthcare professional type" }),
  condition: z
    .string()
    .min(5, "Please describe the patient condition briefly")
    .max(1000),
  notes: z.string().max(1000).optional().or(z.literal("")),
});

export type AppointmentInput = z.infer<typeof appointmentSchema>;

export const statusUpdateSchema = z.object({
  status: z.enum(APPOINTMENT_STATUSES),
});
