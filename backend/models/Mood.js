const mongoose = require('mongoose');

const MoodSchema = new mongoose.Schema({
    text: { type: String, required: true },
    score: { type: Number, required: true },
    sentiment: { type: String, required: true },
    date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Mood', MoodSchema);