import { dbConnect } from "@/lib/db";
import { buildBilingualText } from "@/lib/translate";
import isAuthenticated from "@/middlewares/auth";
import isAdmin from "@/middlewares/isAdmin";
import Product from "@/models/Product";
import Review from "@/models/Review";
import mongoose from "mongoose";

export default async function handler(req, res) {
  await dbConnect();

  if (req.method === "GET") {
    const { all, product_id } = req.query || {};

    if (all === "true") {
      return isAuthenticated(req, res, async () => {
        return isAdmin(req, res, async () => {
          try {
            const reviews = await Review.find({}).sort({ createdAt: -1 }).lean();
            return res.status(200).json(reviews);
          } catch (error) {
            console.error("Error fetching all reviews:", error);
            return res.status(500).json({ error: "Failed to load reviews." });
          }
        });
      });
    }

    try {
      const filter = { status: "approved" };
      if (product_id && mongoose.Types.ObjectId.isValid(product_id)) {
        filter.product_id = new mongoose.Types.ObjectId(product_id);
      }
      const reviews = await Review.find(filter)
        .sort({ createdAt: -1 })
        .limit(50)
        .lean();
      return res.status(200).json(reviews);
    } catch (error) {
      console.error("Error fetching public reviews:", error);
      return res.status(500).json({ error: "Failed to load reviews." });
    }
  }

  if (req.method === "POST") {
    try {
      const {
        name,
        location = "",
        productName = "",
        productNameEn = "",
        productNameBn = "",
        product_id = null,
        rating = 5,
        title = "",
        comment,
      } = req.body || {};

      const cleanName = String(name || "").trim();
      const cleanComment = String(comment || "").trim();
      const cleanTitle = String(title || "").trim();
      const cleanLocation = String(location || "").trim() || "Bangladesh";
      const cleanProductName = String(productName || "").trim();
      const parsedRating = Math.min(5, Math.max(1, Math.round(Number(rating) || 5)));

      if (!cleanName || cleanName.length < 2) {
        return res.status(400).json({ error: "Please enter your name." });
      }
      if (!cleanComment || cleanComment.length < 5) {
        return res
          .status(400)
          .json({ error: "Please write a short review (at least 5 characters)." });
      }

      const validProductId =
        product_id && mongoose.Types.ObjectId.isValid(product_id)
          ? new mongoose.Types.ObjectId(product_id)
          : null;

      let resolvedProductEn = String(productNameEn || "").trim();
      let resolvedProductBn = String(productNameBn || "").trim();

      if (validProductId && (!resolvedProductEn || !resolvedProductBn)) {
        try {
          const prod = await Product.findById(validProductId).select("name").lean();
          if (prod?.name) {
            resolvedProductEn = resolvedProductEn || prod.name.en || "";
            resolvedProductBn = resolvedProductBn || prod.name.bn || "";
          }
        } catch {
          /* ignore lookup error */
        }
      }

      const [bilingualComment, bilingualTitle, bilingualLocation, bilingualProduct] =
        await Promise.all([
          buildBilingualText(cleanComment),
          cleanTitle ? buildBilingualText(cleanTitle) : Promise.resolve({ en: "", bn: "" }),
          buildBilingualText(cleanLocation),
          resolvedProductEn && resolvedProductBn
            ? Promise.resolve({ en: resolvedProductEn, bn: resolvedProductBn })
            : buildBilingualText(cleanProductName || resolvedProductEn || resolvedProductBn),
        ]);

      const created = await Review.create({
        name: cleanName,
        location: cleanLocation,
        productName: resolvedProductEn || cleanProductName,
        product_id: validProductId,
        rating: parsedRating,
        title: cleanTitle,
        comment: cleanComment,
        translations: {
          en: {
            location: bilingualLocation.en || cleanLocation,
            productName: bilingualProduct.en || resolvedProductEn || cleanProductName,
            title: bilingualTitle.en || cleanTitle,
            comment: bilingualComment.en || cleanComment,
          },
          bn: {
            location: bilingualLocation.bn || cleanLocation,
            productName: bilingualProduct.bn || resolvedProductBn || cleanProductName,
            title: bilingualTitle.bn || cleanTitle,
            comment: bilingualComment.bn || cleanComment,
          },
        },
        status: "approved",
        verified: true,
      });

      return res.status(201).json({
        message: "Review submitted successfully!",
        data: created,
      });
    } catch (error) {
      console.error("Error creating review:", error);
      return res.status(500).json({ error: "Failed to submit review." });
    }
  }

  return res.status(405).json({ error: "Method Not Allowed" });
}
