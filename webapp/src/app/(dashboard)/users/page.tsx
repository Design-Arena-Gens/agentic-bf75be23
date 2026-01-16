import { getCurrentSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { getRoleLabel } from "@/lib/permissions";
import { redirect } from "next/navigation";
import Link from "next/link";
import { CreateUserForm } from "@/components/users/create-user-form";
import { deleteUserAction } from "./actions";

export default async function UsersPage() {
  const session = await getCurrentSession();

  if (!session || session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-8">
      <CreateUserForm />

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 font-medium text-slate-600">F.I.Sh</th>
              <th className="px-4 py-3 font-medium text-slate-600">Login</th>
              <th className="px-4 py-3 font-medium text-slate-600">Rol</th>
              <th className="px-4 py-3 font-medium text-slate-600">Harakatlar</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {users.map((user) => (
              <tr key={user.id} className="transition hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-700">
                  <Link
                    href={`/users/${user.id}`}
                    className="text-blue-600 hover:underline"
                  >
                    {user.firstName} {user.lastName}
                  </Link>
                </td>
                <td className="px-4 py-3 text-slate-600">{user.login}</td>
                <td className="px-4 py-3 text-slate-600">
                  {getRoleLabel(user.role)}
                </td>
                <td className="px-4 py-3">
                  <form action={deleteUserAction} className="inline-flex items-center gap-2">
                    <input type="hidden" name="id" value={user.id} />
                    <button
                      type="submit"
                      className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      O&apos;chirish
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
