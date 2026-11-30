import { dbConnect } from "@/lib/db";
import isAuthenticated from "@/middlewares/auth";
import isAdmin from "@/middlewares/isAdmin";
import Review from "@/models/Review";
import mongoose from "mongoose";

export default async function handler(req, res) {
  await dbConnect();

  const { id } = req.query;
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: "Invalid review ID." });
  }

  return isAuthenticated(req, res, async () => {
    return isAdmin(req, res, async () => {
      if (req.method === "PATCH") {
        try {
          const updates = {};
          if (req.body?.status && ["approved", "hidden"].includes(req.body.status)) {
            updates.status = req.body.status;
          }
          if (typeof req.body?.verified === "boolean") {
            updates.verified = req.body.verified;
          }

          if (Object.keys(updates).length === 0) {
            return res.status(400).json({ error: "No valid fields to update." });
          }

          const updated = await Review.findByIdAndUpdate(id, updates, {
            new: true,
          }).lean();

          if (!updated) {
            return res.status(404).json({ error: "Review not found." });
          }

          return res.status(200).json(updated);
        } catch (error) {
          console.error("Error updating review:", error);
          return res.status(500).json({ error: "Failed to update review." });
        }
      }

      if (req.method === "DELETE") {
        try {
          const deleted = await Review.findByIdAndDelete(id).lean();
          if (!deleted) {
            return res.status(404).json({ error: "Review not found." });
          }
          return res.status(200).json({ message: "Review deleted successfully." });
        } catch (error) {
          console.error("Error deleting review:", error);
          return res.status(500).json({ error: "Failed to delete review." });
        }
      }

      return res.status(405).json({ error: "Method Not Allowed" });
    });
  });
}
