"use server";

import { getCurrentSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { hasAccess } from "@/lib/permissions";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionState } from "@/lib/action-state";

const projectSchema = z.object({
  name: z.string().min(3),
  description: z.string().min(3),
  startDate: z.string().min(1),
  endDate: z.string().min(1),
  totalSessions: z.coerce.number().int().positive(),
});

const updateSchema = projectSchema
  .partial({
    name: true,
    description: true,
    startDate: true,
    endDate: true,
    totalSessions: true,
  })
  .extend({
    id: z.string().cuid(),
  });

export async function createProjectAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await getCurrentSession();
  if (
    !session ||
    !hasAccess(session.user.role, ["ADMIN", "PROJECT_MANAGER"])
  ) {
    return {
      success: false,
      message: "Faqat admin yoki loyiha rahbari loyiha ochishi mumkin.",
    };
  }

  const parsed = projectSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    startDate: formData.get("startDate"),
    endDate: formData.get("endDate"),
    totalSessions: formData.get("totalSessions"),
  });

  if (!parsed.success) {
    return { success: false, message: "Ma'lumotlarni tekshiring." };
  }

  const { name, description, startDate, endDate, totalSessions } = parsed.data;

  await prisma.project.create({
    data: {
      name,
      description,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      totalSessions,
      createdById: session.user.id,
    },
  });

  revalidatePath("/projects");

  return {
    success: true,
    message: "Loyiha muvaffaqiyatli yaratildi.",
  };
}

export async function updateProjectAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await getCurrentSession();
  if (
    !session ||
    !hasAccess(session.user.role, ["ADMIN", "PROJECT_MANAGER"])
  ) {
    return {
      success: false,
      message: "Faqat admin yoki loyiha rahbari tahrirlay oladi.",
    };
  }

  const parsed = updateSchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name") || undefined,
    description: formData.get("description") || undefined,
    startDate: formData.get("startDate") || undefined,
    endDate: formData.get("endDate") || undefined,
    totalSessions: formData.get("totalSessions") || undefined,
  });

  if (!parsed.success) {
    return { success: false, message: "Ma'lumotlar to'liq emas." };
  }

  const dataToUpdate: {
    name?: string;
    description?: string;
    startDate?: Date;
    endDate?: Date;
    totalSessions?: number;
  } = {};

  if (parsed.data.name) dataToUpdate.name = parsed.data.name;
  if (parsed.data.description)
    dataToUpdate.description = parsed.data.description;
  if (parsed.data.startDate)
    dataToUpdate.startDate = new Date(parsed.data.startDate);
  if (parsed.data.endDate) dataToUpdate.endDate = new Date(parsed.data.endDate);
  if (parsed.data.totalSessions)
    dataToUpdate.totalSessions = parsed.data.totalSessions;

  await prisma.project.update({
    where: { id: parsed.data.id },
    data: dataToUpdate,
  });

  revalidatePath("/projects");
  revalidatePath(`/projects/${parsed.data.id}`);

  return {
    success: true,
    message: "Loyiha yangilandi.",
  };
}
