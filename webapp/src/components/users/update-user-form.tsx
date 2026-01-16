"use client";

import { useFormState } from "react-dom";
import { useEffect } from "react";
import { updateUserAction } from "@/app/(dashboard)/users/actions";
import type { ActionState } from "@/lib/action-state";
import { defaultActionState } from "@/lib/action-state";
import { ROLE_OPTIONS } from "@/lib/enums";

type Props = {
  user: {
    id: string;
    login: string;
    firstName: string;
    lastName: string;
    role: string;
  };
};

export function UpdateUserForm({ user }: Props) {
  const [state, formAction] = useFormState<ActionState, FormData>(
    updateUserAction,
    defaultActionState,
  );

  useEffect(() => {
    if (state.success) {
      const passwordInput = document.querySelector<HTMLInputElement>(
        "#update-password",
      );
      if (passwordInput) {
        passwordInput.value = "";
      }
    }
  }, [state.success]);

  return (
    <form
      action={formAction}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <input type="hidden" name="id" value={user.id} />
      <div>
        <h3 className="text-lg font-semibold text-slate-800">
          Foydalanuvchi ma&apos;lumotlarini yangilash
        </h3>
        <p className="text-sm text-slate-500">
          Faqat kerakli maydonlarni o&apos;zgartiring.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-600">
            Login
          </label>
          <input
            name="login"
            defaultValue={user.login}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-600">
            Yangi parol (ixtiyoriy)
          </label>
          <input
            id="update-password"
            name="password"
            type="password"
            placeholder="Yangi parol"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-600">
            Ism
          </label>
          <input
            name="firstName"
            defaultValue={user.firstName}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-600">
            Familiya
          </label>
          <input
            name="lastName"
            defaultValue={user.lastName}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
        </div>
        <div className="space-y-2 md:col-span-2">
          <label className="block text-sm font-medium text-slate-600">
            Rol
          </label>
          <select
            name="role"
            defaultValue={user.role}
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
        className="rounded-lg bg-blue-600 px-6 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-200"
      >
        Yangilash
      </button>
    </form>
  );
}
