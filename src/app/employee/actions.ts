"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

// An employee may only change the status of a task assigned to them.
export async function updateTaskStatus(formData: FormData) {
  const session = await auth();
  if (!session?.user || session.user.role !== "EMPLOYEE") {
    throw new Error("Unauthorized");
  }

  const id = String(formData.get("id"));
  const status = String(formData.get("status"));

  const task = await prisma.task.findUnique({ where: { id } });
  if (!task || task.assigneeId !== session.user.id) {
    throw new Error("Not your task");
  }

  await prisma.task.update({ where: { id }, data: { status: status as never } });
  revalidatePath("/employee");
}
