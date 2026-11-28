import { json } from "itty-router";
import { downloads, mp4 } from "./helpers.js";

export const getTmp = async (req) => {
  const { key } = req.params;
  const buffer = await downloads.get(key);
  if (!buffer) {
    return json({ success: false, error: "File not found" }, { status: 404 });
  }
  return mp4(buffer);
};