/** @format */

"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import type { ActionState } from "@/lib/action-state";
import { ROLE_VALUES, type RoleValue } from "@/lib/enums";

const createSchema = z.object({
  login: z.string().min(3),
  password: z.string().min(6),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  role: z.enum(ROLE_VALUES),
});

const updateSchema = z.object({
  id: z.string().cuid(),
  login: z.string().min(3).optional(),
  password: z.string().min(6).optional(),
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  role: z.enum(ROLE_VALUES).optional(),
});

async function ensureAdmin() {
  const session = await getCurrentSession();
  if (!session || session.user.role !== "ADMIN") {
    return false;
  }
  return true;
}

export async function createUserAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const isAdmin = await ensureAdmin();
  if (!isAdmin) {
    return {
      success: false,
      message: "Faqat admin foydalanuvchi qo'sha oladi.",
    };
  }

  const parsed = createSchema.safeParse({
    login: formData.get("login"),
    password: formData.get("password"),
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    role: formData.get("role"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Kiritilgan ma'lumotlarni tekshiring.",
    };
  }

  const exists = await prisma.user.findUnique({
    where: { login: parsed.data.login },
  });

  if (exists) {
    return {
      success: false,
      message: "Ushbu login allaqachon mavjud.",
    };
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);

  await prisma.user.create({
    data: {
      login: parsed.data.login,
      passwordHash,
      firstName: parsed.data.firstName,
      lastName: parsed.data.lastName,
      role: parsed.data.role,
    },
  });

  revalidatePath("/users");

  return {
    success: true,
    message: "Foydalanuvchi muvaffaqiyatli qo'shildi.",
  };
}

export async function updateUserAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const isAdmin = await ensureAdmin();
  if (!isAdmin) {
    return {
      success: false,
      message: "Faqat admin tahrirlay oladi.",
    };
  }

  const parsed = updateSchema.safeParse({
    id: formData.get("id"),
    login: formData.get("login") || undefined,
    password: formData.get("password") || undefined,
    firstName: formData.get("firstName") || undefined,
    lastName: formData.get("lastName") || undefined,
    role: formData.get("role") || undefined,
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Ma'lumotlar to'liq emas.",
    };
  }

  const { id, login, password, firstName, lastName, role } = parsed.data;

  const dataToUpdate: {
    login?: string;
    passwordHash?: string;
    firstName?: string;
    lastName?: string;
    role?: RoleValue;
  } = {};

  if (login) {
    dataToUpdate.login = login;
  }

  if (password) {
    dataToUpdate.passwordHash = await bcrypt.hash(password, 10);
  }

  if (firstName) {
    dataToUpdate.firstName = firstName;
  }

  if (lastName) {
    dataToUpdate.lastName = lastName;
  }

  if (role) {
    dataToUpdate.role = role;
  }

  await prisma.user.update({
    where: { id },
    data: dataToUpdate,
  });

  revalidatePath("/users");
  revalidatePath(`/users/${id}`);

  return {
    success: true,
    message: "Foydalanuvchi yangilandi.",
  };
}

export async function deleteUserAction(formData: FormData): Promise<void> {
  const isAdmin = await ensureAdmin();
  if (!isAdmin) {
    return;
  }

  const id = formData.get("id");
  if (!id || typeof id !== "string") {
    return;
  }

  const session = await getCurrentSession();

  if (session && session.user.id === id) {
    return;
  }

  await prisma.user.delete({
    where: { id },
  });

  revalidatePath("/users");
}
