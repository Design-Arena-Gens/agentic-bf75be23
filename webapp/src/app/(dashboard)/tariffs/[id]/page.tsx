import { getCurrentSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { hasAccess, getRoleLabel } from "@/lib/permissions";
import type { RoleValue } from "@/lib/enums";
import { notFound, redirect } from "next/navigation";

const ALLOWED_ROLES: RoleValue[] = ["ADMIN", "ROB", "PROJECT_MANAGER"];

type Params = {
  params: {
    id: string;
  };
};

export default async function TariffDetailsPage({ params }: Params) {
  const session = await getCurrentSession();
  if (!session || !hasAccess(session.user.role, ALLOWED_ROLES)) {
    redirect("/dashboard");
  }

  const tariff = await prisma.tariff.findUnique({
    where: { id: params.id },
    include: {
      createdBy: {
        select: {
          firstName: true,
          lastName: true,
          role: true,
        },
      },
      clients: {
        include: {
          project: {
            select: { name: true },
          },
          salesperson: {
            select: {
              firstName: true,
              lastName: true,
            },
          },
        },
      },
    },
  });

  if (!tariff) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-800">
              {tariff.name}
            </h1>
            <p className="text-sm text-slate-500">{tariff.description}</p>
          </div>
          <div className="text-right text-sm text-slate-500">
            <p>ID: {tariff.id}</p>
            <p>
              {new Date(tariff.activeFrom).toLocaleDateString("uz-UZ")} –{" "}
              {new Date(tariff.activeTo).toLocaleDateString("uz-UZ")}
            </p>
            <p className="text-lg font-semibold text-blue-700">
              {Number(tariff.price).toLocaleString("uz-UZ")} UZS
            </p>
          </div>
        </div>
        <div className="mt-4">
          <h2 className="text-lg font-semibold text-slate-800">
            Tarif tarkibi
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-6 text-sm text-slate-600">
            {tariff.features
              .split("\n")
              .filter(Boolean)
              .map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
          </ul>
        </div>
        <div className="mt-4 text-sm text-slate-500">
          <p>
            Taqdim etgan: {tariff.createdBy.firstName}{" "}
            {tariff.createdBy.lastName}
          </p>
          <p>{getRoleLabel(tariff.createdBy.role)}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-800">
            Mijozlar ({tariff.clients.length} ta)
          </h2>
        </div>
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left">
            <tr>
              <th className="px-4 py-3 font-medium text-slate-600">Mijoz</th>
              <th className="px-4 py-3 font-medium text-slate-600">Telefon</th>
              <th className="px-4 py-3 font-medium text-slate-600">
                Loyiha
              </th>
              <th className="px-4 py-3 font-medium text-slate-600">
                Sotuvchi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {tariff.clients.map((client) => (
              <tr key={client.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-700">
                  {client.fullName}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {client.phone ?? "-"}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {client.project.name}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {client.salesperson.firstName}{" "}
                  {client.salesperson.lastName}
                </td>
              </tr>
            ))}
            {tariff.clients.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-4 text-center text-sm text-slate-500"
                >
                  Hozircha mijozlar biriktirilmagan.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
