import { getCurrentSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { ROLE_FEATURES, ROLE_LABELS, getRoleLabel } from "@/lib/permissions";
import type { RoleValue } from "@/lib/enums";
import { notFound, redirect } from "next/navigation";
import { UpdateUserForm } from "@/components/users/update-user-form";

type Params = {
  params: {
    id: string;
  };
};

async function resolveRoleStats(role: RoleValue, userId: string) {
  switch (role) {
    case "PROJECT_MANAGER": {
      const projectCount = await prisma.project.count({
        where: { createdById: userId },
      });
      return [
        { label: "Yaratilgan loyihalar", value: projectCount },
      ];
    }
    case "FINANCIER": {
      const financeCount = await prisma.financialRecord.count({
        where: { recordedById: userId },
      });
      return [
        { label: "Kiritilgan moliyaviy yozuvlar", value: financeCount },
      ];
    }
    case "ROB": {
      const [tariffCount, goalCount] = await Promise.all([
        prisma.tariff.count({ where: { createdById: userId } }),
        prisma.salesGoal.count({ where: { assignedById: userId } }),
      ]);
      return [
        { label: "Yaratilgan tariflar", value: tariffCount },
        { label: "Berilgan rejalar", value: goalCount },
      ];
    }
    case "SALES": {
      const clientCount = await prisma.client.count({
        where: { salespersonId: userId },
      });
      return [{ label: "Ro'yxatga olingan mijozlar", value: clientCount }];
    }
    case "ADMINISTRATOR": {
      const attendanceCount = await prisma.attendanceRecord.count({
        where: { recordedById: userId },
      });
      return [
        { label: "Olib borilgan dars davomatlari", value: attendanceCount },
      ];
    }
    case "ADMIN":
    default:
      return [
        { label: "Tizimdagi barcha imkoniyatlar", value: "Mavjud" },
      ];
  }
}

export default async function UserDetailsPage({ params }: Params) {
  const session = await getCurrentSession();
  if (!session || session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const user = await prisma.user.findUnique({
    where: { id: params.id },
  });

  if (!user) {
    notFound();
  }

  const stats = await resolveRoleStats(user.role as RoleValue, user.id);
  const features = ROLE_FEATURES[user.role as RoleValue];

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-800">
          {user.firstName} {user.lastName}
        </h1>
        <p className="text-sm text-slate-500">Login: {user.login}</p>
        <p className="mt-1 inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          {getRoleLabel(user.role)}
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-100 bg-slate-50 p-4"
            >
              <p className="text-sm font-medium text-slate-500">
                {stat.label}
              </p>
              <p className="text-xl font-semibold text-slate-800">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6">
          <h2 className="text-lg font-semibold text-slate-800">
            Rolga tegishli huquqlar
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-6 text-sm text-slate-600">
            {features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </div>
      </div>

      <UpdateUserForm user={user} />
    </div>
  );
}
