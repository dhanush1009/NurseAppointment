import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { statusUpdateSchema } from "@/lib/validations";
import { notifyPatientStatusUpdate } from "@/lib/whatsapp";

function isAuthenticated(cookieStore: Awaited<ReturnType<typeof cookies>>) {
  return cookieStore.get("ssp_admin_session")?.value === "authenticated";
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const cookieStore = await cookies();
  if (!isAuthenticated(cookieStore)) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();

  const parseResult = statusUpdateSchema.safeParse(body);
  if (!parseResult.success) {
    return NextResponse.json(
      { success: false, message: "Invalid status value" },
      { status: 400 }
    );
  }

  const { status } = parseResult.data;

  const appointment = await prisma.appointment.update({
    where: { id },
    data: { status },
  });

  // Optionally notify patient via WhatsApp
  notifyPatientStatusUpdate(
    appointment.mobile,
    appointment.appointmentRef,
    appointment.patientName,
    status
  ).catch((err) => console.error("Patient WhatsApp notification failed:", err));

  return NextResponse.json({ success: true, appointment });
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const cookieStore = await cookies();
  if (!isAuthenticated(cookieStore)) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const appointment = await prisma.appointment.findUnique({ where: { id } });
  if (!appointment) {
    return NextResponse.json({ success: false, message: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ success: true, appointment });
}
