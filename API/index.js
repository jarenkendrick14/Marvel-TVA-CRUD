const express = require("express");
const MongoClient = require("mongodb").MongoClient;
const cors = require("cors");
const multer = require("multer");

// We need ObjectId to find specific records in MongoDB for Updating and Deleting
const ObjectId = require("mongodb").ObjectId; 

const app = express();
app.use(cors());

// Multer is required to parse the 'FormData' coming from our Angular frontend
const upload = multer();

// Your MongoDB connection details from the assignment
const CONNECTION_STRING = "mongodb://localhost:27017/";
const DATABASE_NAME = "MyDb";
let database;

// Start Server and Connect to DB
app.listen(5038, () => {
    MongoClient.connect(CONNECTION_STRING, { useNewUrlParser: true, useUnifiedTopology: true }, (error, client) => {
        if (error) {
            console.error("Database connection failed:", error);
            return;
        }
        database = client.db(DATABASE_NAME);
        console.log("STARK MAINFRAME ONLINE: Connected to MongoDB Database.");
    });
});

// ==========================================
// STARK MULTIVERSE CRUD ENDPOINTS
// ==========================================

// 1. READ (GET) - Fetch all variants
app.get('/api/variants/GetVariants', (req, res) => {
    database.collection("Variants").find({}).toArray((error, result) => {
        if (error) {
            res.status(500).send("Error fetching data");
            return;
        }
        res.send(result);
    });
});

// 2. CREATE (POST) - Add a new variant
// We use upload.none() because we are sending text fields via FormData, not actual files.
app.post('/api/variants/AddVariant', upload.none(), (req, res) => {
    const newVariant = {
        name: req.body.name,
        universe: req.body.universe,
        nexusEvent: req.body.nexusEvent,
        threatLevel: req.body.threatLevel,
        status: req.body.status
    };
    
    database.collection("Variants").insertOne(newVariant, (error, result) => {
        if (error) {
            res.status(500).send("Error adding data");
            return;
        }
        res.json("Variant successfully uploaded to the mainframe.");
    });
});

// 3. UPDATE (PUT) - Edit an existing variant
app.put('/api/variants/UpdateVariant', upload.none(), (req, res) => {
    // Find the record by its unique MongoDB _id
    const query = { _id: ObjectId(req.body.id) }; 
    
    const updateData = {
        $set: {
            name: req.body.name,
            universe: req.body.universe,
            nexusEvent: req.body.nexusEvent,
            threatLevel: req.body.threatLevel,
            status: req.body.status
        }
    };

    database.collection("Variants").updateOne(query, updateData, (error, result) => {
        if (error) {
            res.status(500).send("Error updating data");
            return;
        }
        res.json("Target parameters successfully overwritten.");
    });
});

// 4. DELETE (DELETE) - Prune a variant
app.delete('/api/variants/DeleteVariant', (req, res) => {
    // Angular sends the ID in the URL query string (e.g., ?id=123)
    const query = { _id: ObjectId(req.query.id) };
    
    database.collection("Variants").deleteOne(query, (error, result) => {
        if (error) {
            res.status(500).send("Error deleting data");
            return;
        }
        res.json("Target successfully pruned from the timeline.");
    });
});