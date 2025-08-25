import { getSession } from "next-auth/react";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default async function handler(req, res) {
  const session = await getSession({ req });
  if (!session) return res.status(401).json({ error: "Not authenticated" });

  if (req.method === "POST") {
    const { content, isVerified, emojis } = req.body;

    let verifiedFlag = false;
    let emojiList = "";
    if (session.user.isPremium) {
      verifiedFlag = !!isVerified;
      emojiList = emojis || "";
    } else {
      if (isVerified || emojis) return res.status(403).json({ error: "Upgrade premium 20k untuk emoji premium ✅" });
    }

    const story = await prisma.story.create({
      data: { content, isVerified: verifiedFlag, emojis: emojiList, userId: session.user.id },
    });

    res.json(story);
  } else {
    const stories = await prisma.story.findMany({ include: { User: true }, orderBy: { createdAt: "desc" } });
    res.json(stories);
  }
}