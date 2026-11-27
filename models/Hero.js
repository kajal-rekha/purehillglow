import mongoose from "mongoose";
const Schema = mongoose.Schema;

const heroSchema = new Schema(
  {
    title: {
      en: {
        type: String,
        required: true,
      },
      bn: {
        type: String,
        required: true,
      },
    },

    description: {
      en: {
        type: String,
        required: true,
      },
      bn: {
        type: String,
        required: true,
      },
    },

    imageURL: {
      type: String,
      required: true,
    },

    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

if (mongoose.models.Hero && !mongoose.models.Hero.schema.path("order")) {
  delete mongoose.models.Hero;
}

const Hero = mongoose.models.Hero || mongoose.model("Hero", heroSchema);

export default Hero;
