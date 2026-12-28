import express from "express";
import UserContent from "../models/UserContent.js";

const router = express.Router();

/** GET: Fetch content for a user */
router.get("/:userId", async (req, res) => {
  try {
    const content = await UserContent.findOne({ userId: req.params.userId });

    if (!content) {
      // If no content found, return dummy defaults
      return res.json({
        userId: req.params.userId,
        categories: {
          messages: [{ text: "11:11- you get what you need the most" }],
          music: [{ url: "https://www.youtube.com/watch?v=0lh5BwXX3qo&t=49s", platform: "youtube" }],
          movies: [{ mediaUrl: "https://example.com/sample-movie.mp4" }],
          photoAlbum: [{ mediaUrl: "https://example.com/sample-photo.jpg" }],
          books: [{ mediaUrl: "https://example.com/sample-quote.png" }],
          surprise: {
            hobby: "bollywood",
            questions: [
              {
                question: "Divya that was epic! No, it was?",
                options: ["Epkuke", "A pic", "Huh?"],
                answerIndex: 1
              }
            ]
          }
        }
      });
    }

    res.json(content);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/** POST: Add new content to a specific category */
router.post("/:userId/:category", async (req, res) => {
  try {
    const { userId, category } = req.params;
    const newItem = req.body;

    let userContent = await UserContent.findOne({ userId });

    if (!userContent) {
      userContent = new UserContent({ userId, categories: {} });
    }

    if (!userContent.categories[category]) {
      userContent.categories[category] = [];
    }

    // For 'surprise' category we expect an object, not array
    if (category === "surprise") {
      userContent.categories.surprise = newItem;
    } else {
      userContent.categories[category].push(newItem);
    }

    await userContent.save();
    res.json(userContent);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
