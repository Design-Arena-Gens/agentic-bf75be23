"use server";

import { getCurrentSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { hasAccess } from "@/lib/permissions";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionState } from "@/lib/action-state";

const clientSchema = z.object({
  fullName: z.string().min(3),
  phone: z.string().optional(),
  projectId: z.string().cuid(),
  tariffId: z.string().cuid(),
  notes: z.string().optional(),
});

export async function createClientAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await getCurrentSession();
  if (
    !session ||
    !hasAccess(session.user.role, ["ADMIN", "SALES", "ROB"])
  ) {
    return { success: false, message: "Sizda mijoz qo'shish huquqi yo'q." };
  }

  const parsed = clientSchema.safeParse({
    fullName: formData.get("fullName"),
    phone: formData.get("phone") || undefined,
    projectId: formData.get("projectId"),
    tariffId: formData.get("tariffId"),
    notes: formData.get("notes") || undefined,
  });

  if (!parsed.success) {
    return { success: false, message: "Ma'lumotlarni tekshiring." };
  }

  await prisma.client.create({
    data: {
      fullName: parsed.data.fullName,
      phone: parsed.data.phone,
      projectId: parsed.data.projectId,
      tariffId: parsed.data.tariffId,
      notes: parsed.data.notes,
      salespersonId: session.user.id,
    },
  });

  revalidatePath("/clients");
  revalidatePath(`/tariffs/${parsed.data.tariffId}`);

  return {
    success: true,
    message: "Mijoz tizimga qo'shildi.",
  };
}
