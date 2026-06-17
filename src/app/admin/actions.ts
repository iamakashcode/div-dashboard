"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

async function assertAdmin() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized");
  }
  return session.user;
}

// Create a client account + company profile, optionally seeding a project
// and a billable service (with renewal date) in one go.
export async function createClient(formData: FormData) {
  await assertAdmin();

  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const companyName = String(formData.get("companyName") || "").trim();
  const phone = String(formData.get("phone") || "").trim() || null;
  const projectName = String(formData.get("projectName") || "").trim();
  const serviceName = String(formData.get("serviceName") || "").trim();
  const serviceAmount = Number(formData.get("serviceAmount") || 0); // rupees
  const renewalDate = String(formData.get("renewalDate") || "");
  const billingCycle = String(formData.get("billingCycle") || "YEARLY");

  if (!name || !email || password.length < 6 || !companyName) {
    throw new Error("Missing required fields");
  }

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) throw new Error("Email already registered");

  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: "CLIENT",
      phone,
      client: {
        create: {
          companyName,
          contactName: name,
          phone,
          projects: projectName
            ? { create: { name: projectName, status: "PLANNING" } }
            : undefined,
          services:
            serviceName && serviceAmount > 0 && renewalDate
              ? {
                  create: {
                    name: serviceName,
                    type: "WEBSITE",
                    amount: Math.round(serviceAmount * 100),
                    billingCycle,
                    renewalDate: new Date(renewalDate),
                  },
                }
              : undefined,
        },
      },
    },
  });

  revalidatePath("/admin/clients");
  redirect("/admin/clients");
}

export async function createTask(formData: FormData) {
  const admin = await assertAdmin();

  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim() || null;
  const assigneeId = String(formData.get("assigneeId") || "") || null;
  const projectId = String(formData.get("projectId") || "") || null;
  const priority = String(formData.get("priority") || "MEDIUM");
  const dueDate = String(formData.get("dueDate") || "");

  if (!title) throw new Error("Title required");

  await prisma.task.create({
    data: {
      title,
      description,
      assigneeId,
      projectId,
      priority: priority as never,
      dueDate: dueDate ? new Date(dueDate) : null,
      creatorId: admin.id,
    },
  });

  revalidatePath("/admin/tasks");
}

export async function setQueryStatus(formData: FormData) {
  await assertAdmin();
  const id = String(formData.get("id"));
  const status = String(formData.get("status"));
  await prisma.query.update({ where: { id }, data: { status: status as never } });
  revalidatePath("/admin/queries");
}

export async function replyToQuery(formData: FormData) {
  const admin = await assertAdmin();
  const queryId = String(formData.get("queryId"));
  const body = String(formData.get("body") || "").trim();
  if (!body) return;
  await prisma.queryMessage.create({ data: { queryId, authorId: admin.id, body } });
  await prisma.query.update({ where: { id: queryId }, data: { status: "IN_PROGRESS" } });
  revalidatePath("/admin/queries");
}

// Update a change request's status, assigned employee, and admin note in one go.
export async function updateChangeRequest(formData: FormData) {
  await assertAdmin();
  const id = String(formData.get("id"));
  const status = String(formData.get("status"));
  const assigneeId = String(formData.get("assigneeId") || "") || null;
  const adminNote = String(formData.get("adminNote") || "").trim() || null;

  await prisma.changeRequest.update({
    where: { id },
    data: { status: status as never, assigneeId, adminNote },
  });

  revalidatePath("/admin/change-requests");
  revalidatePath("/employee");
  revalidatePath("/client/projects");
}
