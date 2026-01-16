import { getCurrentSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { ROLE_LABELS, hasAccess, getRoleLabel } from "@/lib/permissions";
import { AttendanceForm } from "@/components/attendance/attendance-form";
import type { RoleValue } from "@/lib/enums";
import { redirect } from "next/navigation";

const ALLOWED_ROLES: RoleValue[] = ["ADMIN", "ADMINISTRATOR"];

export default async function AttendancePage() {
  const session = await getCurrentSession();
  if (!session || !hasAccess(session.user.role, ALLOWED_ROLES)) {
    redirect("/dashboard");
  }

  const projects = await prisma.project.findMany({
    orderBy: { startDate: "desc" },
    include: {
      _count: {
        select: {
          attendanceLog: true,
        },
      },
    },
  });

  const records = await prisma.attendanceRecord.findMany({
    orderBy: { sessionDate: "desc" },
    take: 20,
    include: {
      project: {
        select: {
          name: true,
        },
      },
      recordedBy: {
        select: {
          firstName: true,
          lastName: true,
          role: true,
        },
      },
    },
  });

  return (
    <div className="space-y-8">
      <AttendanceForm
        projects={projects.map((project) => ({
          id: project.id,
          name: project.name,
          totalSessions: project.totalSessions,
          completedSessions: project._count.attendanceLog,
        }))}
      />

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-800">
            So&apos;nggi davomat yozuvlari
          </h2>
          <p className="text-sm text-slate-500">
            Oxirgi 20 ta dars bo&apos;yicha ma&apos;lumot
          </p>
        </div>
        <div className="divide-y divide-slate-200">
          {records.map((record) => (
            <div
              key={record.id}
              className="flex flex-col gap-2 px-6 py-4 md:flex-row md:items-center md:justify-between"
            >
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  {record.project.name} — dars #{record.sessionNumber}
                </p>
                <p className="text-xs text-slate-500">
                  {new Date(record.sessionDate).toLocaleDateString("uz-UZ")}
                </p>
                {record.notes ? (
                  <p className="text-sm text-slate-600">Izoh: {record.notes}</p>
                ) : null}
              </div>
              <div className="text-sm text-slate-500">
                <p>
                  Yozgan: {record.recordedBy.firstName}{" "}
                  {record.recordedBy.lastName}
                </p>
                <p>{getRoleLabel(record.recordedBy.role)}</p>
              </div>
            </div>
          ))}
          {records.length === 0 ? (
            <p className="px-6 py-4 text-sm text-slate-500">
              Hozircha davomat yozuvi mavjud emas.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
