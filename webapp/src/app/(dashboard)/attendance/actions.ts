"use server";

import { getCurrentSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { hasAccess } from "@/lib/permissions";
import type { RoleValue } from "@/lib/enums";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionState } from "@/lib/action-state";

const attendanceSchema = z.object({
  projectId: z.string().cuid(),
  sessionDate: z.string().min(1),
  notes: z.string().optional(),
});

const allowedRoles: RoleValue[] = ["ADMIN", "ADMINISTRATOR"];

export async function createAttendanceAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await getCurrentSession();
  if (
    !session ||
    !hasAccess(session.user.role, allowedRoles)
  ) {
    return {
      success: false,
      message: "Faqat administrator davomat qo'sha oladi.",
    };
  }

  const parsed = attendanceSchema.safeParse({
    projectId: formData.get("projectId"),
    sessionDate: formData.get("sessionDate"),
    notes: formData.get("notes") || undefined,
  });

  if (!parsed.success) {
    return { success: false, message: "Ma'lumotlar to'liq emas." };
  }

  const project = await prisma.project.findUnique({
    where: { id: parsed.data.projectId },
    select: {
      totalSessions: true,
      _count: { select: { attendanceLog: true } },
    },
  });

  if (!project) {
    return { success: false, message: "Loyiha topilmadi." };
  }

  if (project._count.attendanceLog >= project.totalSessions) {
    return {
      success: false,
      message: "Bu loyiha uchun darslar limiti to'ldi.",
    };
  }

  const nextSessionNumber = project._count.attendanceLog + 1;

  await prisma.attendanceRecord.create({
    data: {
      projectId: parsed.data.projectId,
      sessionNumber: nextSessionNumber,
      sessionDate: new Date(parsed.data.sessionDate),
      notes: parsed.data.notes,
      recordedById: session.user.id,
    },
  });

  revalidatePath("/attendance");
  revalidatePath(`/projects/${parsed.data.projectId}`);

  return {
    success: true,
    message: "Davomat yozuvi qo'shildi.",
  };
}
