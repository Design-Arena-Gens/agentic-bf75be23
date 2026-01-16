import { getCurrentSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { hasAccess } from "@/lib/permissions";
import type { RoleValue } from "@/lib/enums";
import { redirect } from "next/navigation";
import { FinanceForm } from "@/components/finance/finance-form";

const ALLOWED_ROLES: RoleValue[] = [
  "ADMIN",
  "FINANCIER",
  "PROJECT_MANAGER",
  "ROB",
];

function formatCurrency(value: number) {
  return new Intl.NumberFormat("uz-UZ", {
    style: "currency",
    currency: "UZS",
    maximumFractionDigits: 0,
  }).format(value);
}

export default async function FinancePage() {
  const session = await getCurrentSession();
  if (!session || !hasAccess(session.user.role, ALLOWED_ROLES)) {
    redirect("/dashboard");
  }

  const [projects, allRecords] = await Promise.all([
    prisma.project.findMany({
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
      },
    }),
    prisma.financialRecord.findMany({
      orderBy: { recordedAt: "desc" },
      include: {
        project: {
          select: {
            name: true,
          },
        },
      },
    }),
  ]);

  const summary = allRecords.reduce<Record<string, { income: number; expense: number; name: string }>>((acc, record) => {
    if (!acc[record.projectId]) {
      acc[record.projectId] = {
        income: 0,
        expense: 0,
        name: record.project.name,
      };
    }
    if (record.type === "INCOME") {
      acc[record.projectId].income += Number(record.amount);
    } else {
      acc[record.projectId].expense += Number(record.amount);
    }
    return acc;
  }, {});

  const records = allRecords.slice(0, 30);

  const canCreate = hasAccess(session.user.role, [
    "ADMIN",
    "FINANCIER",
  ]);

  return (
    <div className="space-y-8">
      {canCreate ? <FinanceForm projects={projects} /> : null}

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {Object.entries(summary).map(([projectId, data]) => {
          const net = data.income - data.expense;
          return (
            <div
              key={projectId}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h3 className="text-lg font-semibold text-slate-800">
                {data.name}
              </h3>
              <dl className="mt-4 space-y-2 text-sm text-slate-600">
                <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2 text-emerald-700">
                  <dt className="font-medium">Daromad</dt>
                  <dd>{formatCurrency(data.income)}</dd>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-rose-50 px-3 py-2 text-rose-700">
                  <dt className="font-medium">Xarajat</dt>
                  <dd>{formatCurrency(data.expense)}</dd>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-blue-50 px-3 py-2 text-blue-700">
                  <dt className="font-medium">Foyda</dt>
                  <dd>{formatCurrency(net)}</dd>
                </div>
              </dl>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-800">
            Oxirgi moliyaviy yozuvlar
          </h2>
          <p className="text-sm text-slate-500">
            So&apos;nggi 30 ta tushum va xarajat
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
                  {record.project.name}
                </p>
                <p className="text-xs text-slate-500">
                  {new Date(record.recordedAt).toLocaleString("uz-UZ")}
                </p>
                <p className="text-sm text-slate-600">
                  {record.description}
                </p>
              </div>
          <div
            className={`text-sm font-semibold ${record.type === "INCOME" ? "text-emerald-600" : "text-rose-600"}`}
          >
            {record.type === "INCOME" ? "+" : "-"}{" "}
                {formatCurrency(Number(record.amount))}
              </div>
            </div>
          ))}
          {records.length === 0 ? (
            <p className="px-6 py-4 text-sm text-slate-500">
              Yozuvlar mavjud emas.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
