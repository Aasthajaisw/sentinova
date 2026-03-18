const express = require('express');
const sentiment = require('sentiment');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

// HIGHLIGHT - REASON: 'Mood' model ko import karna zaroori hai taaki DB table use ho sake
const Mood = require('./models/Mood'); 

const app = express(); // <--- Is line ke bina 'app' error aayega
const analyzer = new sentiment(); // <--- Is line ke bina 'analyzer' error aayega

app.use(cors());
app.use(express.json());

// Database Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("🚀 Local MongoDB Connected!"))
  .catch(err => console.error("❌ Connection Error: ", err));

// --- ROUTES ---

// 1. Mood Analyze aur Save karne ka Route
app.post('/api/analyze', async (req, res) => {
    try {
        const { text } = req.body;
        const result = analyzer.analyze(text);
        
        const sentimentTag = result.score > 0 ? 'Positive' : result.score < 0 ? 'Negative' : 'Neutral';

        const newMood = new Mood({
            text: text,
            score: result.score,
            sentiment: sentimentTag
        });

        await newMood.save(); 
        res.json(newMood);
    } catch (error) {
        res.status(500).json({ error: "Data save nahi ho paya" });
    }
});

// 2. History fetch karne ka Route (Purana data dikhane ke liye)
app.get('/api/history', async (req, res) => {
    try {
        const history = await Mood.find().sort({ date: -1 });
        res.json(history);
    } catch (error) {
        res.status(500).json({ error: "History nahi mil payi" });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));