"use server";

import { getCurrentSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { hasAccess } from "@/lib/permissions";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionState } from "@/lib/action-state";

const tariffSchema = z.object({
  name: z.string().min(3),
  price: z.coerce.number().positive(),
  description: z.string().min(3),
  features: z.string().min(3),
  activeFrom: z.string().min(1),
  activeTo: z.string().min(1),
});

export async function createTariffAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await getCurrentSession();
  if (
    !session ||
    !hasAccess(session.user.role, ["ADMIN", "ROB", "PROJECT_MANAGER"])
  ) {
    return {
      success: false,
      message: "Faqat ROB yoki loyiha rahbari tarif yaratishi mumkin.",
    };
  }

  const parsed = tariffSchema.safeParse({
    name: formData.get("name"),
    price: formData.get("price"),
    description: formData.get("description"),
    features: formData.get("features"),
    activeFrom: formData.get("activeFrom"),
    activeTo: formData.get("activeTo"),
  });

  if (!parsed.success) {
    return { success: false, message: "Ma'lumotlarni tekshiring." };
  }

  await prisma.tariff.create({
    data: {
      name: parsed.data.name,
      price: parsed.data.price,
      description: parsed.data.description,
      features: parsed.data.features,
      activeFrom: new Date(parsed.data.activeFrom),
      activeTo: new Date(parsed.data.activeTo),
      createdById: session.user.id,
    },
  });

  revalidatePath("/tariffs");

  return { success: true, message: "Tarif qo'shildi." };
}
