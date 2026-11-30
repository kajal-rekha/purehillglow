import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    location: {
      type: String,
      trim: true,
      default: "Bangladesh",
      maxlength: 80,
    },
    productName: {
      type: String,
      trim: true,
      default: "",
      maxlength: 160,
    },
    product_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      default: null,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      default: 5,
    },
    title: {
      type: String,
      trim: true,
      default: "",
      maxlength: 140,
    },
    comment: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1500,
    },
    translations: {
      en: {
        location: { type: String, trim: true, default: "" },
        productName: { type: String, trim: true, default: "" },
        title: { type: String, trim: true, default: "" },
        comment: { type: String, trim: true, default: "" },
      },
      bn: {
        location: { type: String, trim: true, default: "" },
        productName: { type: String, trim: true, default: "" },
        title: { type: String, trim: true, default: "" },
        comment: { type: String, trim: true, default: "" },
      },
    },
    status: {
      type: String,
      enum: ["approved", "hidden"],
      default: "approved",
    },
    verified: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const Review = mongoose.models.Review || mongoose.model("Review", reviewSchema);

export default Review;
