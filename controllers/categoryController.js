import mongoose from "mongoose";
import Category from "@/models/Category";

//======= Create Category ===========//
export const createCategory = async (req, res) => {
    try {
        const { name, image } = req.body;
        if (!name || !image) throw new Error("All fields are required!");

        const count = await Category.countDocuments();
        const category = await Category.create({ name, image, order: count });
        res.status(201).json(category);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

//======== Get All Categories =========//
export const getAllCategories = async (req, res) => {
    try {
        const categories = await Category.find().sort({
            order: 1,
            createdAt: 1,
        });
        res.status(200).json(categories);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

//======== Reorder Categories =========//
export const reorderCategories = async (req, res) => {
    try {
        const { orderedIds } = req.body;
        if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
            return res
                .status(400)
                .json({ error: "orderedIds array is required" });
        }

        const operations = orderedIds
            .filter((id) => mongoose.Types.ObjectId.isValid(id))
            .map((id, index) => ({
                updateOne: {
                    filter: { _id: new mongoose.Types.ObjectId(id) },
                    update: { $set: { order: index } },
                },
            }));

        if (operations.length > 0) {
            await Category.collection.bulkWrite(operations);
        }

        const categories = await Category.find().sort({
            order: 1,
            createdAt: 1,
        });
        return res.status(200).json({
            message: "Categories reordered successfully",
            categories,
        });
    } catch (error) {
        console.error("Category Reorder Error:", error.message);
        return res.status(500).json({ error: "Failed to reorder categories" });
    }
};

//========== Get Single Category ===========//
export const getACategory = async (req, res, id) => {
    try {
        const category = await Category.findById(id);
        if (!category) {
            return res.status(404).json({ error: "Category not found" });
        }
        res.status(200).json(category);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

//======== Update Category ========//
export const updateCategory = async (req, res, id) => {
    try {
        const { name, image } = req.body;
        const updates = {};
        if (name) updates.name = name;
        if (image) updates.image = image;

        const updatedCategory = await Category.findByIdAndUpdate(
            id,
            updates,
            { new: true, runValidators: true }
        );
        if (!updatedCategory) {
            return res.status(404).json({ error: "Category not found" });
        }
        res.status(200).json(updatedCategory);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

//========= Delete Category ============//
export const deleteCategory = async (req, res, id) => {
    try {
        const category = await Category.findByIdAndDelete(id);
        if (!category) {
            return res.status(404).json({ error: "Category not found" });
        }
        res.status(200).json({ message: "Category deleted successfully" });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};
