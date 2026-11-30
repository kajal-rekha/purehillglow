import mongoose from "mongoose";
import Category from "@/models/Category";
import Order from "@/models/Order";
import Product from "@/models/Product";
import SubCategory from "@/models/SubCategory";

//==================== Create Product ======================//
export const createProduct = async (req, res) => {
    try {
        const {
            name,
            images,
            description,
            benefits,
            ingredients,
            usage,
            price,
            origin,
            unit,
            stock,
            discount,
            featured,
            category,
            subCategory,
            tags,
        } = req.body;

        // ======== Validate category ======== //
        const categoryExists = await Category.findById(category);
        if (!categoryExists) {
            return res.status(400).json({ error: "Category not found" });
        }

        //====== Validate subcategory =======//
        if (subCategory) {
            const subExists = await SubCategory.findById(subCategory);
            if (!subExists) {
                return res.status(400).json({ error: "Subcategory not found" });
            }
        }

        const product = new Product({
            name,
            images,
            description,
            benefits,
            ingredients,
            usage,
            price,
            origin,
            unit,
            stock,
            discount,
            featured,
            category_id: category,
            subcategory_id: subCategory,
            tags,
        });

        await product.save();
        const populatedProduct = await Product.findById(product._id)
            .populate("category_id", "name")
            .populate("subcategory_id", "name");
        res.status(201).json(populatedProduct || product);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

//==================== Get All Products ===================//
export const getAllProducts = async (req, res) => {
    try {
        const { subCategory, sort, featured } = req.query;

        const query = {};

        if (subCategory) {
            query.subcategory_id = subCategory;
        }

        if (featured === "true") {
            query.featured = true;
        }

        if (sort === "bestseller" || sort === "best-selling") {
            const salesPipeline = [
                { $match: { orderStatus: { $ne: "cancelled" } } },
                { $unwind: "$orderItems" },
                {
                    $match: {
                        "orderItems.product_id": { $ne: null },
                        "orderItems.cartQuantity": { $gt: 0 },
                    },
                },
                {
                    $group: {
                        _id: "$orderItems.product_id",
                        unitsSold: { $sum: "$orderItems.cartQuantity" },
                    },
                },
                { $sort: { unitsSold: -1, _id: 1 } },
            ];
            if (sort === "bestseller") salesPipeline.push({ $limit: 8 });

            const sales = await Order.aggregate(salesPipeline);

            const productIds = sales.map(({ _id }) => _id);
            const products = await Product.find({
                ...query,
                _id: { $in: productIds },
            })
                .populate("category_id", "name")
                .populate("subcategory_id", "name");
            const productsById = new Map(
                products.map((product) => [product._id.toString(), product])
            );

            return res.status(200).json(
                productIds
                    .map((productId) => productsById.get(productId.toString()))
                    .filter(Boolean)
            );
        }

        let productsQuery = Product.find(query)
            .populate("category_id", "name")
            .populate("subcategory_id", "name");

        if (sort === "newest") {
            productsQuery = productsQuery.sort({ createdAt: -1 }).limit(6);
        } else {
            productsQuery = productsQuery.sort({ order: 1, createdAt: -1 });
        }

        const products = await productsQuery;
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

//==================== Reorder Products ===================//
export const reorderProducts = async (req, res) => {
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
            await Product.collection.bulkWrite(operations);
        }

        const products = await Product.find({})
            .populate("category_id", "name")
            .populate("subcategory_id", "name")
            .sort({ order: 1, createdAt: -1 });

        return res.status(200).json({
            message: "Products reordered successfully",
            products,
        });
    } catch (error) {
        console.error("Product Reorder Error:", error.message);
        return res.status(500).json({ error: "Failed to reorder products" });
    }
};

//==================== Get Single Product =================//
export const getProduct = async (req, res, id) => {
    try {
        const product = await Product.findById(id)
            .populate("category_id", "name")
            .populate("subcategory_id", "name");
        if (!product) {
            return res.status(404).json({ error: "Product not found" });
        }

        res.status(200).json(product);
    } catch (error) {
        console.error("Error fetching product:", error.message);
        res.status(500).json({ error: error.message });
    }
};

//==================== Search Products ===================//
export const searchProducts = async (req, res) => {
    try {
        const { query } = req.query;

        if (!query) {
            return res.status(400).json({ error: "Search query is required" });
        }

        const products = await Product.find({
            "name.en": { $regex: query, $options: "i" },
        })
            .populate("category", "name")
            .populate("subCategory", "name");

        if (products.length === 0) {
            return res.status(404).json({ message: "No products found!" });
        }

        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

//==================== Update Product ===================//
export const updateProduct = async (req, res) => {
    try {
        const { id } = req.query;
        const updates = req.body;

        if (updates.category) {
            const categoryExists = await Category.findById(updates.category);
            if (!categoryExists) {
                return res.status(400).json({ error: "Category not found" });
            }
            updates.category_id = updates.category;
            delete updates.category;
        }

        if (updates.subCategory) {
            const subExists = await SubCategory.findById(updates.subCategory);
            if (!subExists) {
                return res.status(400).json({ error: "Subcategory not found" });
            }
            updates.subcategory_id = updates.subCategory;
            delete updates.subCategory;
        }

        const updatedProduct = await Product.findByIdAndUpdate(id, updates, {
            new: true,
            runValidators: true,
        })
            .populate("category_id", "name")
            .populate("subcategory_id", "name");

        if (!updatedProduct) {
            return res.status(404).json({ error: "Product not found" });
        }

        res.status(200).json(updatedProduct);
    } catch (error) {
        console.error("Error updating product:", error);
        res.status(500).json({ error: error.message });
    }
};

//==================== Delete Product =====================//
export const deleteProduct = async (req, res) => {
    try {
        const { id } = req.query;

        const deletedProduct = await Product.findByIdAndDelete(id);

        if (!deletedProduct) {
            return res.status(404).json({ error: "Product not found" });
        }

        res.status(200).json({ message: "Product deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
