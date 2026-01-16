import { getCurrentSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { hasAccess, getRoleLabel } from "@/lib/permissions";
import type { RoleValue } from "@/lib/enums";
import { notFound, redirect } from "next/navigation";
import { UpdateProjectForm } from "@/components/projects/update-project-form";

const VIEW_ROLES: RoleValue[] = [
  "ADMIN",
  "PROJECT_MANAGER",
  "FINANCIER",
  "ROB",
  "ADMINISTRATOR",
];

type Params = {
  params: { id: string };
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("uz-UZ", {
    style: "currency",
    currency: "UZS",
    maximumFractionDigits: 0,
  }).format(value);
}

export default async function ProjectDetailsPage({ params }: Params) {
  const session = await getCurrentSession();
  if (!session || !hasAccess(session.user.role, VIEW_ROLES)) {
    redirect("/dashboard");
  }

  const project = await prisma.project.findUnique({
    where: { id: params.id },
    include: {
      creator: {
        select: { firstName: true, lastName: true, role: true },
      },
      clients: {
        include: {
          tariff: { select: { name: true } },
          salesperson: { select: { firstName: true, lastName: true } },
        },
      },
      finances: {
        orderBy: { recordedAt: "desc" },
      },
      attendanceLog: {
        orderBy: { sessionNumber: "asc" },
        include: {
          recordedBy: {
            select: { firstName: true, lastName: true },
          },
        },
      },
    },
  });

  if (!project) {
    notFound();
  }

  const totalIncome = project.finances
    .filter((item) => item.type === "INCOME")
    .reduce((sum, item) => sum + Number(item.amount), 0);
  const totalExpense = project.finances
    .filter((item) => item.type === "EXPENSE")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const canEdit = hasAccess(session.user.role, [
    "ADMIN",
    "PROJECT_MANAGER",
  ]);

  const projectForForm = {
    id: project.id,
    name: project.name,
    description: project.description,
    startDate: project.startDate.toISOString(),
    endDate: project.endDate.toISOString(),
    totalSessions: project.totalSessions,
  };

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-800">
              {project.name}
            </h1>
            <p className="text-sm text-slate-500">{project.description}</p>
            <p className="mt-3 text-xs text-slate-500">
              Loyiha rahbari: {project.creator.firstName}{" "}
              {project.creator.lastName} ({getRoleLabel(project.creator.role)})
            </p>
          </div>
          <div className="text-right text-sm text-slate-500">
            <p>
              Boshlanish:{" "}
              {project.startDate.toLocaleDateString("uz-UZ")}
            </p>
            <p>
              Tugash: {project.endDate.toLocaleDateString("uz-UZ")}
            </p>
            <p className="mt-2 font-semibold text-slate-700">
              Darslar limiti: {project.attendanceLog.length} /{" "}
              {project.totalSessions}
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl bg-blue-50 p-4 text-blue-700">
            <p className="text-sm font-medium">Mijozlar</p>
            <p className="text-2xl font-semibold">
              {project.clients.length}
            </p>
          </div>
          <div className="rounded-xl bg-emerald-50 p-4 text-emerald-700">
            <p className="text-sm font-medium">Daromad</p>
            <p className="text-2xl font-semibold">
              {formatCurrency(totalIncome)}
            </p>
          </div>
          <div className="rounded-xl bg-rose-50 p-4 text-rose-700">
            <p className="text-sm font-medium">Xarajat</p>
            <p className="text-2xl font-semibold">
              {formatCurrency(totalExpense)}
            </p>
          </div>
        </div>
      </div>

      {canEdit ? <UpdateProjectForm project={projectForForm} /> : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="text-lg font-semibold text-slate-800">
              Davomat
            </h2>
          </div>
          <ul className="divide-y divide-slate-200">
            {project.attendanceLog.map((item) => (
              <li key={item.id} className="px-6 py-4">
                <p className="text-sm font-semibold text-slate-800">
                  {item.sessionNumber}-dars —{" "}
                  {new Date(item.sessionDate).toLocaleDateString("uz-UZ")}
                </p>
                <p className="text-xs text-slate-500">
                  Yozgan: {item.recordedBy.firstName}{" "}
                  {item.recordedBy.lastName}
                </p>
                {item.notes ? (
                  <p className="mt-1 text-sm text-slate-600">
                    {item.notes}
                  </p>
                ) : null}
              </li>
            ))}
            {project.attendanceLog.length === 0 ? (
              <li className="px-6 py-4 text-sm text-slate-500">
                Davomat yozuvlari mavjud emas.
              </li>
            ) : null}
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="text-lg font-semibold text-slate-800">
              Moliyaviy yozuvlar
            </h2>
          </div>
          <ul className="divide-y divide-slate-200">
            {project.finances.map((record) => (
              <li key={record.id} className="px-6 py-4">
                <p className="text-sm font-semibold text-slate-800">
                  {record.description}
                </p>
                <p className="text-xs text-slate-500">
                  {new Date(record.recordedAt).toLocaleString("uz-UZ")}
                </p>
                <p
                className={`mt-1 text-sm font-semibold ${record.type === "INCOME" ? "text-emerald-600" : "text-rose-600"}`}
                >
                  {record.type === "INCOME" ? "+" : "-"}{" "}
                  {formatCurrency(Number(record.amount))}
                </p>
              </li>
            ))}
            {project.finances.length === 0 ? (
              <li className="px-6 py-4 text-sm text-slate-500">
                Moliyaviy yozuvlar mavjud emas.
              </li>
            ) : null}
          </ul>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-800">
            Mijozlar ({project.clients.length} ta)
          </h2>
        </div>
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left">
            <tr>
              <th className="px-4 py-3 font-medium text-slate-600">Mijoz</th>
              <th className="px-4 py-3 font-medium text-slate-600">
                Tarif
              </th>
              <th className="px-4 py-3 font-medium text-slate-600">
                Sotuvchi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {project.clients.map((client) => (
              <tr key={client.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-700">
                  {client.fullName}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {client.tariff.name}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {client.salesperson.firstName}{" "}
                  {client.salesperson.lastName}
                </td>
              </tr>
            ))}
            {project.clients.length === 0 ? (
              <tr>
                <td
                  colSpan={3}
                  className="px-4 py-4 text-center text-sm text-slate-500"
                >
                  Hozircha mijozlar yo&apos;q.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
