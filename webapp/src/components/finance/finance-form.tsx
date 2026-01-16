"use client";

import { useFormState } from "react-dom";
import { createFinanceRecordAction } from "@/app/(dashboard)/finance/actions";
import type { ActionState } from "@/lib/action-state";
import { defaultActionState } from "@/lib/action-state";
import { FINANCE_TYPE_OPTIONS } from "@/lib/enums";

type ProjectOption = {
  id: string;
  name: string;
};

type Props = {
  projects: ProjectOption[];
};

export function FinanceForm({ projects }: Props) {
  const [state, formAction] = useFormState<ActionState, FormData>(
    createFinanceRecordAction,
    defaultActionState,
  );

  return (
    <form
      action={formAction}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div>
        <h2 className="text-lg font-semibold text-slate-800">
          Moliyaviy yozuv qo&apos;shish
        </h2>
        <p className="text-sm text-slate-500">
          Loyiha, tur, summa va tavsifni kiriting.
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
          >
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-600">
            Moliyaviy tur
          </label>
          <select
            name="type"
            required
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            defaultValue={FINANCE_TYPE_OPTIONS[0]?.value}
          >
            {FINANCE_TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-600">
            Summa
          </label>
          <input
            type="number"
            name="amount"
            min={0}
            step="0.01"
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
            placeholder="Masalan, marketing kampaniyasidan tushgan daromad"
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
