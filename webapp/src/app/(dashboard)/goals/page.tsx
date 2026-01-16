import { getCurrentSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { hasAccess, getRoleLabel } from "@/lib/permissions";
import type { RoleValue } from "@/lib/enums";
import { redirect } from "next/navigation";
import { CreateGoalForm } from "@/components/goals/create-goal-form";
import { ROLE_LABELS } from "@/lib/permissions";

const ALLOWED_ROLES: RoleValue[] = ["ADMIN", "ROB"];

function formatDate(date: Date) {
  return date.toLocaleDateString("uz-UZ");
}

export default async function GoalsPage() {
  const session = await getCurrentSession();
  if (!session || !hasAccess(session.user.role, ALLOWED_ROLES)) {
    redirect("/dashboard");
  }

  const [salespeople, projects, goals] = await Promise.all([
    prisma.user.findMany({
      where: { role: "SALES" },
      select: { id: true, firstName: true, lastName: true },
      orderBy: { firstName: "asc" },
    }),
    prisma.project.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.salesGoal.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        salesperson: {
          select: { firstName: true, lastName: true },
        },
        assignedBy: {
          select: { firstName: true, lastName: true, role: true },
        },
        project: {
          select: { name: true },
        },
      },
    }),
  ]);

  return (
    <div className="space-y-8">
      <CreateGoalForm
        salespeople={salespeople.map((person) => ({
          id: person.id,
          name: `${person.firstName} ${person.lastName}`,
        }))}
        projects={projects}
      />

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-800">
            Belgilangan rejalar
          </h2>
        </div>
        <div className="divide-y divide-slate-200">
          {goals.map((goal) => (
            <div
              key={goal.id}
              className="flex flex-col gap-3 px-6 py-4 md:flex-row md:items-center md:justify-between"
            >
              <div>
                <h3 className="text-lg font-semibold text-slate-800">
                  {goal.title}
                </h3>
                <p className="text-sm text-slate-500">
                  {" "}
                  {goal.project ? goal.project.name : "Barcha loyihalar"} |{" "}
                  {formatDate(goal.periodStart)} –{" "}
                  {formatDate(goal.periodEnd)}
                </p>
                <div className="mt-2 flex flex-wrap gap-4 text-sm text-slate-600">
                  {goal.targetCount ? (
                    <span>Sotuvlar soni: {goal.targetCount}</span>
                  ) : null}
                  {goal.targetRevenue ? (
                    <span>
                      Maqsadli tushum:{" "}
                      {Number(goal.targetRevenue).toLocaleString("uz-UZ")} UZS
                    </span>
                  ) : null}
                </div>
              </div>
              <div className="space-y-2 text-sm text-slate-500">
                <p>
                  Sotuvchi: {goal.salesperson.firstName}{" "}
                  {goal.salesperson.lastName}
                </p>
                <p>
                  Belgilagan: {goal.assignedBy.firstName}{" "}
                  {goal.assignedBy.lastName} (
                  {getRoleLabel(goal.assignedBy.role)})
                </p>
              </div>
            </div>
          ))}
          {goals.length === 0 ? (
            <p className="px-6 py-4 text-sm text-slate-500">
              Hozircha rejalar belgilanmagan.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
