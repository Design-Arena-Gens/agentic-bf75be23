"use server";

import { getCurrentSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { hasAccess } from "@/lib/permissions";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionState } from "@/lib/action-state";

const goalSchema = z.object({
  title: z.string().min(3),
  salespersonId: z.string().cuid(),
  projectId: z.string().cuid().optional(),
  targetCount: z.coerce.number().int().positive().optional(),
  targetRevenue: z.coerce.number().positive().optional(),
  periodStart: z.string().min(1),
  periodEnd: z.string().min(1),
});

export async function createGoalAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await getCurrentSession();
  if (!session || !hasAccess(session.user.role, ["ADMIN", "ROB"])) {
    return {
      success: false,
      message: "Faqat ROB rejalar qo'yishi mumkin.",
    };
  }

  const parsed = goalSchema.safeParse({
    title: formData.get("title"),
    salespersonId: formData.get("salespersonId"),
    projectId: formData.get("projectId") || undefined,
    targetCount: formData.get("targetCount") || undefined,
    targetRevenue: formData.get("targetRevenue") || undefined,
    periodStart: formData.get("periodStart"),
    periodEnd: formData.get("periodEnd"),
  });

  if (!parsed.success) {
    return { success: false, message: "Ma'lumotlar to'liq emas." };
  }

  await prisma.salesGoal.create({
    data: {
      title: parsed.data.title,
      salespersonId: parsed.data.salespersonId,
      projectId: parsed.data.projectId,
      targetCount: parsed.data.targetCount,
      targetRevenue: parsed.data.targetRevenue,
      periodStart: new Date(parsed.data.periodStart),
      periodEnd: new Date(parsed.data.periodEnd),
      assignedById: session.user.id,
    },
  });

  revalidatePath("/goals");

  return {
    success: true,
    message: "Reja biriktirildi.",
  };
}
