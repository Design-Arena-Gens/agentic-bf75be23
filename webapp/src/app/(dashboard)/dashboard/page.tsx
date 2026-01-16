import { getCurrentSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import { hasAccess } from "@/lib/permissions";
import type { RoleValue } from "@/lib/enums";

function formatCurrency(value: bigint | number) {
  const number =
    typeof value === "bigint" ? Number(value) : value;
  return new Intl.NumberFormat("uz-UZ", {
    style: "currency",
    currency: "UZS",
    maximumFractionDigits: 0,
  }).format(number);
}

export default async function DashboardPage() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/login");
  }

  const [projectCount, clients, finances, tariffs, goals] = await Promise.all([
    prisma.project.count(),
    prisma.client.findMany({
      select: { id: true, tariffId: true },
    }),
    prisma.financialRecord.findMany({
      select: { amount: true, type: true },
    }),
    prisma.tariff.count(),
    prisma.salesGoal.count(),
  ]);

  const totalIncome = finances
    .filter((item) => item.type === "INCOME")
    .reduce((sum, item) => sum + Number(item.amount), 0);
  const totalExpense = finances
    .filter((item) => item.type === "EXPENSE")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const margin = totalIncome - totalExpense;

  const cards: {
    label: string;
    value: string | number;
    description: string;
    roles: RoleValue[];
  }[] = [
    {
      label: "Loyihalar",
      value: projectCount,
      description: "Faol loyihalar soni",
      roles: ["ADMIN", "PROJECT_MANAGER", "ROB", "ADMINISTRATOR"],
    },
    {
      label: "Mijozlar",
      value: clients.length,
      description: "Sotuvchilar tomonidan ro'yxatdan o'tgan",
      roles: ["ADMIN", "ROB", "SALES", "PROJECT_MANAGER"],
    },
    {
      label: "Tariflar",
      value: tariffs,
      description: "Faol tariflar umumiy soni",
      roles: ["ADMIN", "ROB", "PROJECT_MANAGER"],
    },
    {
      label: "Moliyaviy daromad",
      value: formatCurrency(totalIncome),
      description: "Tizimdagi jami tushumlar",
      roles: ["ADMIN", "FINANCIER", "PROJECT_MANAGER"],
    },
    {
      label: "Moliyaviy xarajat",
      value: formatCurrency(totalExpense),
      description: "Tizimdagi jami chiqimlar",
      roles: ["ADMIN", "FINANCIER"],
    },
    {
      label: "Sotuv rejalar",
      value: goals,
      description: "ROB tomonidan berilgan rejalar",
      roles: ["ADMIN", "ROB"],
    },
    {
      label: "Tarifga biriktirilgan mijozlar",
      value: clients.length,
      description: "Tariflar bo'yicha umumiy mijozlar soni",
      roles: ["ADMIN", "ROB"],
    },
    {
      label: "Foyda",
      value: formatCurrency(margin),
      description: "Daromad va xarajatlar tafovuti",
      roles: ["ADMIN", "FINANCIER"],
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800">
          Salom, {session.user.firstName}!
        </h1>
        <p className="text-sm text-slate-500">
          Siz uchun muhim bo&apos;lgan ko&apos;rsatkichlar shu yerda jamlangan.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {cards
          .filter((card) => hasAccess(session.user.role, card.roles))
          .map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <p className="text-sm font-medium text-slate-500">{card.label}</p>
              <p className="mt-2 text-3xl font-semibold text-slate-900">
                {card.value}
              </p>
              <p className="mt-1 text-sm text-slate-400">{card.description}</p>
            </div>
          ))}
      </div>
    </div>
  );
}
