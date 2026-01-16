"use server";

import { getCurrentSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { hasAccess } from "@/lib/permissions";
import { FINANCE_TYPE_VALUES } from "@/lib/enums";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionState } from "@/lib/action-state";

const financeSchema = z.object({
  projectId: z.string().cuid(),
  type: z.enum(FINANCE_TYPE_VALUES),
  amount: z.coerce.number().positive(),
  description: z.string().min(3),
});

export async function createFinanceRecordAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await getCurrentSession();
  if (
    !session ||
    !hasAccess(session.user.role, ["ADMIN", "FINANCIER"])
  ) {
    return {
      success: false,
      message: "Faqat moliyachi yoki admin yozuv qo'sha oladi.",
    };
  }

  const parsed = financeSchema.safeParse({
    projectId: formData.get("projectId"),
    type: formData.get("type"),
    amount: formData.get("amount"),
    description: formData.get("description"),
  });

  if (!parsed.success) {
    return { success: false, message: "Ma'lumotlar to'g'ri emas." };
  }

  await prisma.financialRecord.create({
    data: {
      projectId: parsed.data.projectId,
      type: parsed.data.type,
      amount: parsed.data.amount,
      description: parsed.data.description,
      recordedById: session.user.id,
    },
  });

  revalidatePath("/finance");
  revalidatePath(`/projects/${parsed.data.projectId}`);

  return { success: true, message: "Moliyaviy yozuv qo'shildi." };
}
