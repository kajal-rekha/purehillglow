import { dbConnect } from "@/lib/db";
import isAuthenticated from "@/middlewares/auth";
import isAdmin from "@/middlewares/isAdmin";
import ContactMessage from "@/models/ContactMessage";

export default async function handler(req, res) {
  await dbConnect();

  if (req.method === "POST") {
    try {
      const { name, email = "", phone = "", subject = "", message } = req.body || {};

      if (!name || !String(name).trim() || !message || !String(message).trim()) {
        return res.status(400).json({
          error: "Name and message are required.",
        });
      }

      const created = await ContactMessage.create({
        name: String(name).trim(),
        email: String(email).trim(),
        phone: String(phone).trim(),
        subject: String(subject).trim(),
        message: String(message).trim(),
      });

      return res.status(201).json({
        message: "Message sent successfully.",
        data: created,
      });
    } catch (error) {
      console.error("Error creating contact message:", error);
      return res.status(500).json({ error: "Failed to send message." });
    }
  }

  if (req.method === "GET") {
    return isAuthenticated(req, res, async () => {
      return isAdmin(req, res, async () => {
        try {
          const messages = await ContactMessage.find({})
            .sort({ createdAt: -1 })
            .lean();
          return res.status(200).json(messages);
        } catch (error) {
          console.error("Error fetching contact messages:", error);
          return res.status(500).json({ error: "Failed to load messages." });
        }
      });
    });
  }

  return res.status(405).json({ error: "Method Not Allowed" });
}
