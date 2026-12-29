require("dotenv").config();

const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json());

app.use(express.static(path.join(__dirname, "..")));

app.post("/api/explain", async (req, res) => {
  try {
    const { error } = req.body;

    if (!error || !error.trim()) {
      return res.status(400).json({ explanation: "Please enter a GitHub error." });
    }

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
       model: "nvidia/nemotron-3.5-lightning:free",
        messages: [
          {
            role: "system",
             content: "You are a Git and GitHub troubleshooting assistant for beginners. For every error, explain what went wrong, why it happened, and give safe, accurate steps to fix it. For 'not a git repository', first tell the user to navigate to the correct project folder and run 'git status'. If it is a new project, use 'git init'. If it is an existing cloned project, navigate to its cloned folder. Never suggest adding a remote or running git init without checking the situation first. Keep answers under 150 words. Never recommend destructive commands."
          },
          {
            role: "user",
            content: error
          }
        ]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        explanation: data.error?.message || "The AI service could not process your request."
      });
    }

    res.json({
      explanation: data.choices?.[0]?.message?.content || "No explanation was returned."
    });

  } catch (err) {
    res.status(500).json({
      explanation: "Something went wrong. Please try again."
    });
  }
});

app.listen(PORT, () => {
  console.log(`Git Navigator running at http://localhost:${PORT}`);
});