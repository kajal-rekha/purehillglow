import { createHero, getAllHeros, reorderHeros } from "@/controllers/heroController";
import dbConnect from "@/lib/db";

import isAuthenticated from "@/middlewares/auth";
import isAdmin from "@/middlewares/isAdmin";


export const config = {
    api: {
        bodyParser: {
            sizeLimit: "6mb",
        },
    },
};

export default async function handler(req, res) {
    await dbConnect();

    if (req.method === "GET") {
        return getAllHeros(req, res);
    } else if (req.method === "POST") {
        await isAuthenticated(req, res, async () => {
            await isAdmin(req, res, async () => {
                return createHero(req, res);
            });
        });
    } else if (req.method === "PUT") {
        await isAuthenticated(req, res, async () => {
            await isAdmin(req, res, async () => {
                return reorderHeros(req, res);
            });
        });
    } else {
        res.status(405).json({ error: "Method Not Allowed" });
    }
}
