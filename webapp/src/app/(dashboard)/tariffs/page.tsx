import { getCurrentSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { hasAccess, getRoleLabel } from "@/lib/permissions";
import type { RoleValue } from "@/lib/enums";
import { redirect } from "next/navigation";
import { CreateTariffForm } from "@/components/tariffs/create-tariff-form";

const ALLOWED_ROLES: RoleValue[] = ["ADMIN", "ROB", "PROJECT_MANAGER"];

export default async function TariffsPage() {
  const session = await getCurrentSession();
  if (!session || !hasAccess(session.user.role, ALLOWED_ROLES)) {
    redirect("/dashboard");
  }

  const tariffs = await prisma.tariff.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      createdBy: {
        select: {
          firstName: true,
          lastName: true,
          role: true,
        },
      },
      _count: {
        select: {
          clients: true,
        },
      },
    },
  });

  const canCreate = hasAccess(session.user.role, [
    "ADMIN",
    "ROB",
    "PROJECT_MANAGER",
  ]);

  return (
    <div className="space-y-8">
      {canCreate ? <CreateTariffForm /> : null}

      <div className="grid gap-6 lg:grid-cols-2">
        {tariffs.map((tariff) => (
          <div
            key={tariff.id}
            className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-800">
                  {tariff.name}
                </h2>
                <p className="text-sm text-slate-500">
                  {tariff.description}
                </p>
              </div>
              <div className="text-right text-sm text-slate-500">
                <p>
                  {new Date(tariff.activeFrom).toLocaleDateString("uz-UZ")} –{" "}
                  {new Date(tariff.activeTo).toLocaleDateString("uz-UZ")}
                </p>
                <p className="text-lg font-semibold text-blue-700">
                  {Number(tariff.price).toLocaleString("uz-UZ")} UZS
                </p>
              </div>
            </div>

            <ul className="mt-4 space-y-2 text-sm text-slate-600">
              {tariff.features
                .split("\n")
                .filter(Boolean)
                .map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2"
                  >
                    <span className="mt-1 h-1.5 w-1.5 rounded-full bg-blue-500"></span>
                    <span>{feature}</span>
                  </li>
                ))}
            </ul>

            <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4 text-sm text-slate-500">
              <div>
                <p>
                  Yaratgan: {tariff.createdBy.firstName}{" "}
                  {tariff.createdBy.lastName}
                </p>
                <p>{getRoleLabel(tariff.createdBy.role)}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-slate-700">
                  Mijozlar: {tariff._count.clients} ta
                </p>
                <a
                  href={`/tariffs/${tariff.id}`}
                  className="text-blue-600 hover:underline"
                >
                  Tafsilot
                </a>
              </div>
            </div>
          </div>
        ))}
        {tariffs.length === 0 ? (
          <p className="text-sm text-slate-500">
            Tariflar hali yaratilmagan.
          </p>
        ) : null}
      </div>
    </div>
  );
}
