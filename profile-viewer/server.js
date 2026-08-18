const express = require("express");
const path = require("path");
const { MongoClient } = require("mongodb");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Since you are running 'node server.js' directly on your local machine (not inside Docker yet),
// we connect to localhost. (If this was running inside Docker, it would be 'mongodb:27017')
const mongoUrl = "mongodb://admin:password@localhost:27017";
const client = new MongoClient(mongoUrl);
const dbName = "my-db";

const defaultData = {
    name: "Alex Container",
    title: "Docker Enthusiast",
    description:
        "Learning how to containerize apps to make development smooth, fast, and reliable! 🚀",
    userid: 1,
};

// Connect to MongoDB once when the server starts
async function connectDB() {
    try {
        await client.connect();
        console.log("🐘 Connected successfully to MongoDB!");
    } catch (err) {
        console.error("❌ Failed to connect to MongoDB", err);
    }
}
connectDB();

// GET endpoint to fetch the profile from MongoDB
app.get("/api/profile", async (req, res) => {
    try {
        const db = client.db(dbName);
        const collection = db.collection("users");

        const profile = await collection.findOne({ userid: 1 });

        if (profile) {
            res.json(profile);
        } else {
            // Return default data if DB is empty
            res.json(defaultData);
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch profile from DB" });
    }
});

// POST endpoint to save the profile to MongoDB
app.post("/api/profile", async (req, res) => {
    try {
        const newData = req.body;
        newData.userid = 1; // force userid to 1 so we always update the same profile

        const db = client.db(dbName);
        const collection = db.collection("users");

        // Update or insert (upsert) the profile
        await collection.updateOne(
            { userid: 1 },
            { $set: newData },
            { upsert: true },
        );

        res.json({
            message: "Profile saved to MongoDB successfully!",
            data: newData,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to save profile to DB" });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Profile Viewer app is running on http://localhost:${PORT}`);
});
