import { PrismaClient } from "./src/generated/prisma";
import { PrismaNeon } from "@prisma/adapter-neon";
const p=new PrismaClient({adapter:new PrismaNeon({connectionString:process.env.DATABASE_URL})});
p.quotation.findMany({orderBy:{createdAt:"desc"},select:{id:true,number:true}}).then(qs=>{console.log("count:",qs.length);qs.forEach(q=>console.log(" ",q.id,q.number));}).finally(()=>p.$disconnect());
