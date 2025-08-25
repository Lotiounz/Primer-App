import { getSession } from "next-auth/react";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default async function handler(req, res) {
  const session = await getSession({ req });
  if (!session) return res.status(401).json({ error: "Not authenticated" });

  if (req.method === "POST") {
    await prisma.user.update({ where: { id: session.user.id }, data: { isPremium: true } });
    res.json({ message: "User upgraded to premium 20k!" });
  } else {
    res.status(400).json({ error: "Invalid method" });
  }
}