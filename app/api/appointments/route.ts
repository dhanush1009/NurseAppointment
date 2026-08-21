import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { appointmentSchema } from "@/lib/validations";
import { generateAppointmentRef } from "@/lib/appointment-id";
import {
  notifyNewAppointment,
  getWhatsAppDirectUrl,
  formatNewAppointmentMessage,
  getBusinessWhatsAppNumber,
} from "@/lib/whatsapp";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const parseResult = appointmentSchema.safeParse({
      ...body,
      age: Number(body.age),
    });

    if (!parseResult.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: parseResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parseResult.data;

    // Generate unique appointment reference
    const appointmentRef = await generateAppointmentRef();

    // Save to database
    const appointment = await prisma.appointment.create({
      data: {
        appointmentRef,
        patientName: data.patientName,
        age: data.age,
        gender: data.gender,
        mobile: data.mobile,
        altMobile: data.altMobile || null,
        address: data.address,
        area: data.area,
        service: data.service,
        preferredDate: data.preferredDate,
        preferredTime: data.preferredTime,
        healthcarePro: data.healthcarePro,
        condition: data.condition,
        notes: data.notes || null,
        status: "Pending",
      },
    });

    const appointmentDetails = {
      appointmentRef,
      patientName: data.patientName,
      age: data.age,
      gender: data.gender,
      mobile: data.mobile,
      altMobile: data.altMobile,
      address: data.address,
      area: data.area,
      service: data.service,
      preferredDate: data.preferredDate,
      preferredTime: data.preferredTime,
      healthcarePro: data.healthcarePro,
      condition: data.condition,
      notes: data.notes,
    };

    // Send WhatsApp notification to SSP business number (non-blocking)
    notifyNewAppointment(appointmentDetails).catch((err) => {
      console.error("WhatsApp notification failed:", err);
    });

    const whatsappUrl = getWhatsAppDirectUrl(appointmentDetails);
    const whatsappMessage = formatNewAppointmentMessage(appointmentDetails);
    const businessNumber = getBusinessWhatsAppNumber();

    return NextResponse.json(
      {
        success: true,
        message:
          "Your appointment request has been submitted successfully. Our healthcare team will contact you shortly to confirm your appointment.",
        appointmentRef: appointment.appointmentRef,
        appointmentId: appointment.id,
        whatsappUrl,
        whatsappMessage,
        businessNumber,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating appointment:", error);
    return NextResponse.json(
      {
        success: false,
        message: "An internal server error occurred. Please try again.",
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const ref = searchParams.get("ref");

    if (!ref) {
      return NextResponse.json(
        { success: false, message: "Appointment reference is required" },
        { status: 400 }
      );
    }

    const appointment = await prisma.appointment.findUnique({
      where: { appointmentRef: ref },
    });

    if (!appointment) {
      return NextResponse.json(
        { success: false, message: "Appointment not found" },
        { status: 404 }
      );
    }

    const whatsappUrl = getWhatsAppDirectUrl(appointment);
    const whatsappMessage = formatNewAppointmentMessage(appointment);
    const businessNumber = getBusinessWhatsAppNumber();

    return NextResponse.json({
      success: true,
      appointment,
      whatsappUrl,
      whatsappMessage,
      businessNumber,
    });
  } catch (error) {
    console.error("Error retrieving appointment:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch appointment" },
      { status: 500 }
    );
  }
}
