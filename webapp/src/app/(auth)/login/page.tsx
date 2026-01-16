import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 via-white to-blue-100 p-6">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-semibold text-slate-800">
            Agentlik moliya platformasi
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Foydalanish uchun tizimga kiring.
          </p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}

