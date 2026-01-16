"use client";

import { useEffect } from "react";
import { useFormState } from "react-dom";
import { createUserAction } from "@/app/(dashboard)/users/actions";
import type { ActionState } from "@/lib/action-state";
import { defaultActionState } from "@/lib/action-state";
import { ROLE_OPTIONS } from "@/lib/enums";

export function CreateUserForm() {
  const [state, formAction] = useFormState<ActionState, FormData>(
    createUserAction,
    defaultActionState,
  );

  useEffect(() => {
    if (state.success) {
      const form = document.getElementById("create-user-form") as
        | HTMLFormElement
        | null;
      form?.reset();
    }
  }, [state.success]);

  return (
    <form
      id="create-user-form"
      action={formAction}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div>
        <h2 className="text-lg font-semibold text-slate-800">
          Yangi foydalanuvchini qo&apos;shish
        </h2>
        <p className="text-sm text-slate-500">
          Login, parol va rolni tanlang.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-600">
            Login
          </label>
          <input
            name="login"
            required
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            placeholder="foydalanuvchi123"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-600">
            Parol
          </label>
          <input
            name="password"
            type="password"
            required
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            placeholder="••••••"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-600">
            Ism
          </label>
          <input
            name="firstName"
            required
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            placeholder="Ali"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-600">
            Familiya
          </label>
          <input
            name="lastName"
            required
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            placeholder="Valiyev"
          />
        </div>
        <div className="space-y-2 md:col-span-2">
          <label className="block text-sm font-medium text-slate-600">
            Rol
          </label>
          <select
            name="role"
            required
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          >
            {ROLE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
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
        className="w-full rounded-lg bg-blue-600 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-200 md:w-auto md:px-6"
      >
        Saqlash
      </button>
    </form>
  );
}
