import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

function isAuthenticated(cookieStore: Awaited<ReturnType<typeof cookies>>) {
  return cookieStore.get("ssp_admin_session")?.value === "authenticated";
}

export async function GET(request: NextRequest) {
  const cookieStore = await cookies();
  if (!isAuthenticated(cookieStore)) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search") || "";
  const status = searchParams.get("status") || "";
  const service = searchParams.get("service") || "";
  const date = searchParams.get("date") || "";
  const page = parseInt(searchParams.get("page") || "1", 10);
  const limit = parseInt(searchParams.get("limit") || "20", 10);
  const skip = (page - 1) * limit;

  // Build filters
  const where: Record<string, unknown> = {};
  if (search) {
    where.OR = [
      { patientName: { contains: search } },
      { mobile: { contains: search } },
      { appointmentRef: { contains: search } },
      { area: { contains: search } },
    ];
  }
  if (status) where.status = status;
  if (service) where.service = service;
  if (date) where.preferredDate = date;

  const [appointments, total] = await Promise.all([
    prisma.appointment.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.appointment.count({ where }),
  ]);

  // Stats
  const stats = await prisma.appointment.groupBy({
    by: ["status"],
    _count: { status: true },
  });

  const statsMap: Record<string, number> = {};
  stats.forEach((s) => {
    statsMap[s.status] = s._count.status;
  });

  return NextResponse.json({
    success: true,
    appointments,
    total,
    page,
    totalPages: Math.ceil(total / limit),
    stats: statsMap,
  });
}
