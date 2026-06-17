import { PrismaClient } from "../src/generated/prisma";
import { PrismaNeon } from "@prisma/adapter-neon";
import bcrypt from "bcryptjs";

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

function daysFromNow(n: number) {
  return new Date(Date.now() + n * 86400000);
}

async function main() {
  const password = await bcrypt.hash("password123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@agency.com" },
    update: {},
    create: { name: "Agency Admin", email: "admin@agency.com", passwordHash: password, role: "ADMIN" },
  });

  const employee = await prisma.user.upsert({
    where: { email: "employee@agency.com" },
    update: {},
    create: {
      name: "Riya Designer",
      email: "employee@agency.com",
      passwordHash: password,
      role: "EMPLOYEE",
    },
  });

  // Client + profile + project + services
  const clientUser = await prisma.user.upsert({
    where: { email: "client@acme.com" },
    update: {},
    create: {
      name: "Akash (Acme)",
      email: "client@acme.com",
      passwordHash: password,
      role: "CLIENT",
      client: {
        create: {
          companyName: "Acme Pvt Ltd",
          contactName: "Akash",
          phone: "+91 90000 00000",
          projects: {
            create: {
              name: "Corporate Website Redesign",
              description: "Modern marketing site with CMS and blog.",
              status: "IN_PROGRESS",
              liveUrl: "https://acme.example.com",
              startDate: daysFromNow(-40),
              dueDate: daysFromNow(20),
              milestones: {
                create: [
                  { title: "Wireframes approved", done: true },
                  { title: "Design mockups", done: true },
                  { title: "Development", done: false },
                  { title: "Launch", done: false },
                ],
              },
            },
          },
          services: {
            create: [
              {
                name: "Hosting + Domain (Annual)",
                type: "HOSTING",
                amount: 1200000, // ₹12,000
                billingCycle: "YEARLY",
                renewalDate: daysFromNow(12),
              },
              {
                name: "Website Maintenance (Monthly AMC)",
                type: "MAINTENANCE",
                amount: 500000, // ₹5,000
                billingCycle: "MONTHLY",
                renewalDate: daysFromNow(-3), // overdue, to show the red state
              },
            ],
          },
        },
      },
    },
    include: { client: { include: { projects: true } } },
  });

  const project = await prisma.project.findFirst({
    where: { client: { userId: clientUser.id } },
  });

  await prisma.task.createMany({
    data: [
      {
        title: "Build homepage hero section",
        description: "Implement the approved hero design with animation.",
        status: "IN_PROGRESS",
        priority: "HIGH",
        dueDate: daysFromNow(3),
        projectId: project?.id ?? null,
        assigneeId: employee.id,
        creatorId: admin.id,
      },
      {
        title: "Set up contact form + email",
        priority: "MEDIUM",
        dueDate: daysFromNow(6),
        projectId: project?.id ?? null,
        assigneeId: employee.id,
        creatorId: admin.id,
      },
    ],
  });

  console.log("Seeded:");
  console.log("  Admin    -> admin@agency.com / password123");
  console.log("  Employee -> employee@agency.com / password123");
  console.log("  Client   -> client@acme.com / password123");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
