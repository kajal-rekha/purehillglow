import mongoose from "mongoose";
import Hero from "@/models/Hero";

//========= Create Hero Section =========//
export const createHero = async (req, res) => {
  try {
    const { title, description, imageURL } = req.body;

    if (
      !title?.en ||
      !title?.bn ||
      !description?.en ||
      !description?.bn ||
      !imageURL
    ) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Shift existing heroes down so the newly added banner appears first (#1)
    await Hero.updateMany({}, { $inc: { order: 1 } });

    const hero = await Hero.create({
      title,
      description,
      imageURL,
      order: 0,
    });

    res.status(201).json({
      message: "Hero Section created successfully",
      hero,
    });
  } catch (error) {
    console.error("Hero Create Error:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

//========= Get All Heros =========//
export const getAllHeros = async (req, res) => {
  try {
    const heroes = await Hero.find({}).sort({ order: 1, updatedAt: -1 });
    return res.status(200).json(heroes || []);
  } catch (error) {
    console.error("Hero Fetch  Error:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

//========= Reorder Heros =========//
export const reorderHeros = async (req, res) => {
  try {
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
      return res.status(400).json({ error: "orderedIds array is required" });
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
      await Hero.collection.bulkWrite(operations);
    }

    const heroes = await Hero.find({}).sort({ order: 1, updatedAt: -1 });

    return res.status(200).json({
      message: "Hero banner order updated successfully",
      heroes,
    });
  } catch (error) {
    console.error("Hero Reorder Error:", error.message);
    return res.status(500).json({ error: "Failed to reorder hero banners" });
  }
};

// ======== Get A Hero ========//
export const getHero = async (req, res) => {
  try {
    const { id } = req.query;

    const hero = await Hero.findById(id);
    if (!hero) {
      return res.status(404).json({ error: "Hero not found" });
    }
    res.status(200).json(hero);
  } catch (error) {
    console.error("Hero Create Error:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// ======== Delete A Hero ========//
export const deleteHero = async (req, res) => {
  try {
    const { id } = req.query;

    const deletedHero = await Hero.findByIdAndDelete(id);
    if (!deletedHero) {
      return res.status(404).json({ error: "Hero not found" });
    }
    res.status(200).json({
      message: "Hero deleted successfully",
      deletedHero,
    });
  } catch (error) {
    console.error("Hero Delete  Error:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// ======== Update Hero ========//
export const updateHero = async (req, res) => {
  try {
    const { id } = req.query;
    const updates = req.body;

    const updatedHero = await Hero.findByIdAndUpdate(id, updates, {
      new: true,
    });

    if (!updatedHero) {
      return res.status(404).json({ error: "Hero not found" });
    }

    res.status(200).json({
      message: "Hero section updated successfully",
      updatedHero,
    });
  } catch (error) {
    console.error("Hero Update Error:", error.message);
    res.status(500).json({ message: "Failed to update hero section" });
  }
};
