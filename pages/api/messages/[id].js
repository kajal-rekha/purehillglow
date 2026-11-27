import { dbConnect } from "@/lib/db";
import isAuthenticated from "@/middlewares/auth";
import isAdmin from "@/middlewares/isAdmin";
import ContactMessage from "@/models/ContactMessage";
import mongoose from "mongoose";

export default async function handler(req, res) {
  await dbConnect();

  const { id } = req.query;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: "Invalid message ID." });
  }

  return isAuthenticated(req, res, async () => {
    return isAdmin(req, res, async () => {
      if (req.method === "PATCH") {
        try {
          const { status } = req.body || {};
          if (!["unread", "read", "replied"].includes(status)) {
            return res.status(400).json({ error: "Invalid status value." });
          }

          const updated = await ContactMessage.findByIdAndUpdate(
            id,
            { status },
            { new: true }
          );

          if (!updated) {
            return res.status(404).json({ error: "Message not found." });
          }

          return res.status(200).json(updated);
        } catch (error) {
          console.error("Error updating contact message:", error);
          return res.status(500).json({ error: "Failed to update message." });
        }
      }

      if (req.method === "DELETE") {
        try {
          const deleted = await ContactMessage.findByIdAndDelete(id);
          if (!deleted) {
            return res.status(404).json({ error: "Message not found." });
          }
          return res.status(200).json({ message: "Message deleted." });
        } catch (error) {
          console.error("Error deleting contact message:", error);
          return res.status(500).json({ error: "Failed to delete message." });
        }
      }

      return res.status(405).json({ error: "Method Not Allowed" });
    });
  });
}
