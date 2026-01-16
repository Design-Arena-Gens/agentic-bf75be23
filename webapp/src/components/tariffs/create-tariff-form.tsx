"use client";

import { useEffect } from "react";
import { useFormState } from "react-dom";
import { createTariffAction } from "@/app/(dashboard)/tariffs/actions";
import type { ActionState } from "@/lib/action-state";
import { defaultActionState } from "@/lib/action-state";

export function CreateTariffForm() {
  const [state, formAction] = useFormState<ActionState, FormData>(
    createTariffAction,
    defaultActionState,
  );

  useEffect(() => {
    if (state.success) {
      const form = document.getElementById("create-tariff-form") as
        | HTMLFormElement
        | null;
      form?.reset();
    }
  }, [state.success]);

  return (
    <form
      id="create-tariff-form"
      action={formAction}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div>
        <h2 className="text-lg font-semibold text-slate-800">Tarif yaratish</h2>
        <p className="text-sm text-slate-500">
          Tarif nomi, narxi va amal qilish muddatini belgilang.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-600">
            Tarif nomi
          </label>
          <input
            name="name"
            required
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-600">
            Narxi (UZS)
          </label>
          <input
            type="number"
            min={0}
            name="price"
            required
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-600">
            Faollashgan sana
          </label>
          <input
            type="date"
            name="activeFrom"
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
            name="activeTo"
            required
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
        </div>
        <div className="space-y-2 md:col-span-2">
          <label className="block text-sm font-medium text-slate-600">
            Tarif tavsifi
          </label>
          <textarea
            name="description"
            rows={2}
            required
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
        </div>
        <div className="space-y-2 md:col-span-2">
          <label className="block text-sm font-medium text-slate-600">
            Tarif tarkibi (har bir qator yangi funksiya)
          </label>
          <textarea
            name="features"
            rows={3}
            required
            placeholder={"• Konsalting\n• Telegram guruh"}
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

