import mongoose from "mongoose";

const Schema = mongoose.Schema;
const CategorySchema = new Schema(
    {
        name: {
            en: {
                type: String,
                required: true,
            },
            bn: {
                type: String,
                required: true,
            },
        },

        image: {
            type: String,
            required: true,
        },

        order: {
            type: Number,
            default: 0,
        },
    },
    { timestamps: true }
);

if (
    mongoose.models.Category &&
    !mongoose.models.Category.schema.path("order")
) {
    delete mongoose.models.Category;
}

export default mongoose.models.Category ||
    mongoose.model("Category", CategorySchema);
