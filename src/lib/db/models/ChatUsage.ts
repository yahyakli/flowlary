import mongoose, { Schema, models } from "mongoose";

const schema = new Schema({
  _id: { type: String, required: true },
  count: { type: Number, required: true, default: 0 },
}, { versionKey: false });

export const ChatUsage = models.ChatUsage || mongoose.model("ChatUsage", schema);
