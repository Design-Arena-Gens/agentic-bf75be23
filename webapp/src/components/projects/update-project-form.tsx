"use client";

import { useFormState } from "react-dom";
import { useEffect } from "react";
import { updateProjectAction } from "@/app/(dashboard)/projects/actions";
import type { ActionState } from "@/lib/action-state";
import { defaultActionState } from "@/lib/action-state";

type Props = {
  project: {
    id: string;
    name: string;
    description: string;
    startDate: string;
    endDate: string;
    totalSessions: number;
  };
};

export function UpdateProjectForm({ project }: Props) {
  const [state, formAction] = useFormState<ActionState, FormData>(
    updateProjectAction,
    defaultActionState,
  );

  useEffect(() => {
    if (state.success) {
      const form = document.getElementById("update-project-form") as
        | HTMLFormElement
        | null;
      form?.reset();
    }
  }, [state.success]);

  return (
    <form
      id="update-project-form"
      action={formAction}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <input type="hidden" name="id" value={project.id} />
      <div>
        <h2 className="text-lg font-semibold text-slate-800">
          Loyiha ma&apos;lumotlarini yangilash
        </h2>
        <p className="text-sm text-slate-500">
          Qayta belgilamoqchi bo&apos;lgan maydonlarni o&apos;zgartiring.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-600">
            Loyiha nomi
          </label>
          <input
            name="name"
            defaultValue={project.name}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-600">
            Boshlanish sanasi
          </label>
          <input
            type="date"
            name="startDate"
            defaultValue={project.startDate.split("T")[0]}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-600">
            Tugash sanasi
          </label>
          <input
            type="date"
            name="endDate"
            defaultValue={project.endDate.split("T")[0]}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-600">
            Darslar soni
          </label>
          <input
            type="number"
            name="totalSessions"
            min={1}
            defaultValue={project.totalSessions}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
        </div>
        <div className="space-y-2 md:col-span-2">
          <label className="block text-sm font-medium text-slate-600">
            Tavsif
          </label>
          <textarea
            name="description"
            defaultValue={project.description}
            rows={3}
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
        className="rounded-lg bg-blue-600 px-6 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-200"
      >
        Saqlash
      </button>
    </form>
  );
}
