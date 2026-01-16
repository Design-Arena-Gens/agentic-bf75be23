import { getCurrentSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { hasAccess } from "@/lib/permissions";
import type { RoleValue } from "@/lib/enums";
import { redirect } from "next/navigation";
import { CreateClientForm } from "@/components/clients/create-client-form";

const ALLOWED_ROLES: RoleValue[] = [
  "ADMIN",
  "SALES",
  "ROB",
  "PROJECT_MANAGER",
];

export default async function ClientsPage() {
  const session = await getCurrentSession();
  if (!session || !hasAccess(session.user.role, ALLOWED_ROLES)) {
    redirect("/dashboard");
  }

  const [clients, projects, tariffs] = await Promise.all([
    prisma.client.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        project: {
          select: { name: true },
        },
        tariff: {
          select: { name: true, id: true },
        },
        salesperson: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
    }),
    prisma.project.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.tariff.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  const summary = clients.reduce<
    Record<
      string,
      {
        count: number;
        name: string;
      }
    >
  >((acc, client) => {
    if (!acc[client.tariffId]) {
      acc[client.tariffId] = {
        count: 0,
        name: client.tariff.name,
      };
    }
    acc[client.tariffId].count += 1;
    return acc;
  }, {});

  const canCreate = hasAccess(session.user.role, [
    "ADMIN",
    "SALES",
    "ROB",
  ]);

  return (
    <div className="space-y-8">
      {canCreate ? (
        <CreateClientForm
          projects={projects}
          tariffs={tariffs}
        />
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        {Object.entries(summary).map(([tariffId, data]) => (
          <a
            key={tariffId}
            href={`/tariffs/${tariffId}`}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-300 hover:shadow-md"
          >
            <p className="text-sm text-slate-500">Tarif</p>
            <h3 className="text-lg font-semibold text-slate-800">
              {data.name}
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Mijozlar: {data.count} ta
            </p>
          </a>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-800">
            Mijozlar ro&apos;yxati
          </h2>
        </div>
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left">
            <tr>
              <th className="px-4 py-3 font-medium text-slate-600">Mijoz</th>
              <th className="px-4 py-3 font-medium text-slate-600">
                Loyiha
              </th>
              <th className="px-4 py-3 font-medium text-slate-600">
                Tarif
              </th>
              <th className="px-4 py-3 font-medium text-slate-600">
                Sotuvchi
              </th>
              <th className="px-4 py-3 font-medium text-slate-600">
                Telefon
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {clients.map((client) => (
              <tr key={client.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-700">
                  {client.fullName}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {client.project.name}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {client.tariff.name}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {client.salesperson.firstName}{" "}
                  {client.salesperson.lastName}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {client.phone ?? "-"}
                </td>
              </tr>
            ))}
            {clients.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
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
