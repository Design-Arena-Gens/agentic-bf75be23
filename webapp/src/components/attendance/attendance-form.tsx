"use client";

import { useMemo } from "react";
import { useFormState } from "react-dom";
import { createAttendanceAction } from "@/app/(dashboard)/attendance/actions";
import type { ActionState } from "@/lib/action-state";
import { defaultActionState } from "@/lib/action-state";

type ProjectOption = {
  id: string;
  name: string;
  totalSessions: number;
  completedSessions: number;
};

type Props = {
  projects: ProjectOption[];
};

export function AttendanceForm({ projects }: Props) {
  const availableProjects = useMemo(
    () => projects.filter((project) => project.completedSessions < project.totalSessions),
    [projects],
  );
  const [state, formAction] = useFormState<ActionState, FormData>(
    createAttendanceAction,
    defaultActionState,
  );

  return (
    <form
      action={formAction}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div>
        <h2 className="text-lg font-semibold text-slate-800">
          Dars davomatini qo&apos;shish
        </h2>
        <p className="text-sm text-slate-500">
          Loyiha va dars sanasini tanlang. Har bir dars faqat belgilangan limit ichida saqlanadi.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2 md:col-span-2">
          <label className="block text-sm font-medium text-slate-600">
            Loyiha
          </label>
          <select
            name="projectId"
            required
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            defaultValue={availableProjects[0]?.id}
          >
            {availableProjects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name} (qolgan darslar:{" "}
                {project.totalSessions - project.completedSessions})
              </option>
            ))}
          </select>
          {availableProjects.length === 0 ? (
            <p className="text-sm text-red-500">
              Barcha loyihalarda darslar soni to&apos;ldirilgan.
            </p>
          ) : null}
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-600">
            Dars sanasi
          </label>
          <input
            type="date"
            name="sessionDate"
            required
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-600">
            Izoh (ixtiyoriy)
          </label>
          <input
            type="text"
            name="notes"
            placeholder="Masalan, uy vazifasi tekshirildi"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
        </div>
      </div>

      {state.message ? (
        <p
          className={`rounded-lg px-3 py-2 text-sm ${state.success ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}
        >
          {state.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={availableProjects.length === 0}
        className="rounded-lg bg-blue-600 px-6 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-70"
      >
        Davomatni saqlash
      </button>
    </form>
  );
}

