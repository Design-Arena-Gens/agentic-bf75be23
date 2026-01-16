import { getCurrentSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { hasAccess } from "@/lib/permissions";
import type { RoleValue } from "@/lib/enums";
import { redirect } from "next/navigation";
import { CreateProjectForm } from "@/components/projects/create-project-form";

const ALLOWED_ROLES: RoleValue[] = [
  "ADMIN",
  "PROJECT_MANAGER",
  "FINANCIER",
  "ROB",
  "ADMINISTRATOR",
];

export default async function ProjectsPage() {
  const session = await getCurrentSession();
  if (!session || !hasAccess(session.user.role, ALLOWED_ROLES)) {
    redirect("/dashboard");
  }

  const projects = await prisma.project.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      creator: {
        select: {
          firstName: true,
          lastName: true,
        },
      },
      _count: {
        select: {
          clients: true,
          finances: true,
          attendanceLog: true,
        },
      },
    },
  });

  const canCreate = hasAccess(session.user.role, [
    "ADMIN",
    "PROJECT_MANAGER",
  ]);

  return (
    <div className="space-y-8">
      {canCreate ? <CreateProjectForm /> : null}

      <div className="grid gap-6">
        {projects.map((project) => (
          <div
            key={project.id}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-800">
                  {project.name}
                </h2>
                <p className="text-sm text-slate-500">
                  {project.description}
                </p>
              </div>
              <div className="text-sm text-slate-500">
                <p>
                  Boshlanish:{" "}
                  {project.startDate.toLocaleDateString("uz-UZ")}
                </p>
                <p>
                  Tugash: {project.endDate.toLocaleDateString("uz-UZ")}
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-4">
              <div className="rounded-xl bg-blue-50 p-4 text-sm text-blue-700">
                <p className="font-semibold">Darslar limiti</p>
                <p>
                  {project._count.attendanceLog} / {project.totalSessions} ta
                </p>
              </div>
              <div className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">
                <p className="font-semibold">Mijozlar</p>
                <p>{project._count.clients} ta</p>
              </div>
              <div className="rounded-xl bg-indigo-50 p-4 text-sm text-indigo-700">
                <p className="font-semibold">Moliyaviy yozuvlar</p>
                <p>{project._count.finances} ta</p>
              </div>
              <div className="rounded-xl bg-slate-100 p-4 text-sm text-slate-700">
                <p className="font-semibold">Loyiha rahbari</p>
                <p>
                  {project.creator.firstName} {project.creator.lastName}
                </p>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <a
                href={`/projects/${project.id}`}
                className="text-sm font-semibold text-blue-600 hover:underline"
              >
                Batafsil
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
