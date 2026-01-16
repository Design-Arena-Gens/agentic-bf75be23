"use client";

import { useFormState } from "react-dom";
import { useEffect } from "react";
import { createClientAction } from "@/app/(dashboard)/clients/actions";
import type { ActionState } from "@/lib/action-state";
import { defaultActionState } from "@/lib/action-state";

type Option = {
  id: string;
  name: string;
};

type Props = {
  projects: Option[];
  tariffs: Option[];
};

export function CreateClientForm({ projects, tariffs }: Props) {
  const [state, formAction] = useFormState<ActionState, FormData>(
    createClientAction,
    defaultActionState,
  );

  useEffect(() => {
    if (state.success) {
      const form = document.getElementById("create-client-form") as
        | HTMLFormElement
        | null;
      form?.reset();
    }
  }, [state.success]);

  return (
    <form
      id="create-client-form"
      action={formAction}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div>
        <h2 className="text-lg font-semibold text-slate-800">
          Yangi mijoz qo&apos;shish
        </h2>
        <p className="text-sm text-slate-500">
          Mijozni loyiha va tarifga biriktiring.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-600">
            F.I.Sh
          </label>
          <input
            name="fullName"
            required
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-600">
            Telefon
          </label>
          <input
            name="phone"
            placeholder="+998..."
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
        </div>
        <div className="space-y-2">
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
            Tarif
          </label>
          <select
            name="tariffId"
            required
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          >
            {tariffs.map((tariff) => (
              <option key={tariff.id} value={tariff.id}>
                {tariff.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2 md:col-span-2">
          <label className="block text-sm font-medium text-slate-600">
            Izoh (ixtiyoriy)
          </label>
          <textarea
            name="notes"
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

