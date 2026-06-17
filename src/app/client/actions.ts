"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

async function currentClient() {
  const session = await auth();
  if (!session?.user || session.user.role !== "CLIENT") {
    throw new Error("Unauthorized");
  }
  const client = await prisma.client.findUnique({ where: { userId: session.user.id } });
  if (!client) throw new Error("Client profile missing");
  return { user: session.user, client };
}

export async function createQuery(formData: FormData) {
  const { user, client } = await currentClient();
  const subject = String(formData.get("subject") || "").trim();
  const body = String(formData.get("body") || "").trim();
  const projectId = String(formData.get("projectId") || "") || null;
  if (!subject || !body) throw new Error("Subject and message required");

  await prisma.query.create({
    data: {
      clientId: client.id,
      projectId,
      subject,
      messages: { create: { authorId: user.id, body } },
    },
  });
  revalidatePath("/client/queries");
}

export async function replyToQuery(formData: FormData) {
  const { user, client } = await currentClient();
  const queryId = String(formData.get("queryId"));
  const body = String(formData.get("body") || "").trim();
  if (!body) return;

  const query = await prisma.query.findFirst({ where: { id: queryId, clientId: client.id } });
  if (!query) throw new Error("Not found");

  await prisma.queryMessage.create({ data: { queryId, authorId: user.id, body } });
  await prisma.query.update({ where: { id: queryId }, data: { status: "OPEN" } });
  revalidatePath("/client/queries");
}

export async function createChangeRequest(formData: FormData) {
  const { client } = await currentClient();
  const projectId = String(formData.get("projectId") || "");
  const title = String(formData.get("title") || "").trim();
  const details = String(formData.get("details") || "").trim();
  if (!projectId || !title || !details) throw new Error("All fields required");

  // Ensure the project belongs to this client.
  const project = await prisma.project.findFirst({
    where: { id: projectId, clientId: client.id },
  });
  if (!project) throw new Error("Project not found");

  await prisma.changeRequest.create({ data: { projectId, title, details } });
  revalidatePath("/client/projects");
}
