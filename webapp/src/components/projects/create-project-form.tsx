"use client";

import { useFormState } from "react-dom";
import { createProjectAction } from "@/app/(dashboard)/projects/actions";
import type { ActionState } from "@/lib/action-state";
import { defaultActionState } from "@/lib/action-state";
import { useEffect } from "react";

export function CreateProjectForm() {
  const [state, formAction] = useFormState<ActionState, FormData>(
    createProjectAction,
    defaultActionState,
  );

  useEffect(() => {
    if (state.success) {
      const form = document.getElementById("create-project-form") as
        | HTMLFormElement
        | null;
      form?.reset();
    }
  }, [state.success]);

  return (
    <form
      id="create-project-form"
      action={formAction}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div>
        <h2 className="text-lg font-semibold text-slate-800">
          Yangi loyihani yaratish
        </h2>
        <p className="text-sm text-slate-500">
          Loyiha ma&apos;lumotlarini to&apos;ldiring va darslar sonini belgilang.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-600">
            Loyiha nomi
          </label>
          <input
            name="name"
            required
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            placeholder="Marketing loyihasi"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-600">
            Boshlanish sanasi
          </label>
          <input
            type="date"
            name="startDate"
            required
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
            required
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
            required
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
        </div>
        <div className="space-y-2 md:col-span-2">
          <label className="block text-sm font-medium text-slate-600">
            Tavsif
          </label>
          <textarea
            name="description"
            rows={3}
            required
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            placeholder="Loyiha haqida qisqacha ma'lumot"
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

