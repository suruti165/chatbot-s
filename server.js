require('dotenv').config();

const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-1.5-flash-latest';


// Middleware
app.use(cors());
app.use(express.json());

// Serve static frontend
const frontendPath = path.join(__dirname, '..', 'frontend');
app.use(express.static(frontendPath));

// Gemini API route
app.post('/api/gemini', async (req, res) => {
  const userMessage = req.body.message;

  if (!userMessage) {
    return res.status(400).json({ reply: 'Please send a message.' });
  }

  try {
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
      {
        contents: [{ parts: [{ text: userMessage }] }],
      }
    );

    const botReply =
      response.data.candidates?.[0]?.content?.parts?.[0]?.text ||
      'No response from Gemini.';

    res.json({ reply: botReply });
  } catch (error) {
    console.error('❌ Gemini API error:', error.response?.data || error.message);
    res.status(500).json({ reply: '⚠ Server error connecting to Gemini API.' });
  }
});

// ✅ FIXED fallback for Express 5
app.use((req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
  console.log('📁 Serving frontend from:', frontendPath);
});
