import mongoose from "mongoose";

const optionSchema = new mongoose.Schema({
  text: String
});

const mediaSchema = new mongoose.Schema({
  mediaUrl: String
});

const questionSchema = new mongoose.Schema({
  question: String,
  options: [String],
  answerIndex: Number
});

const userContentSchema = new mongoose.Schema({
  userId: String,
  categories: {
    messages: [optionSchema],
    music: [{ url: String, platform: String }],
    movies: [mediaSchema],
    photoAlbum: [mediaSchema],
    books: [mediaSchema],
    surprise: {
      hobby: String,
      questions: [questionSchema]
    }
  }
});

export default mongoose.model("UserContent", userContentSchema);
