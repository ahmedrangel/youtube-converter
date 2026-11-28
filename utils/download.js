import { error, json } from "itty-router";
import { processVideo } from "./processing.js";
import { APP, downloads, mp4 } from "./helpers.js";


export const download = async (req) => {
  try {
    const { url, quality } = await req.json();
    //const { url, quality } = req.query;
    if (!url) return error(400, { error: "URL is required" });
    if (!quality) return error(400, { error: "Quality is required" });

    const regex = /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?|live)\/|\S*?[?&]v=|shorts\/)?|youtu\.be\/)([a-zA-Z0-9_-]+)/;
    const id = url.match(regex)?.[1];
    if (!id) return error(400, { error: "Invalid URL" });

    const key = `${id}-${quality}`;

    if (downloads.has(key)) {
      console.log(`Downloading from cache promise for ${key}`);
      await downloads.get(key);
      return json({ url: `${APP.url}/tmp/${key}` });
    }

    const promise = processVideo(id, quality);
    downloads.set(key, promise);
    await promise;
    return json({ url: `${APP.url}/tmp/${key}` });
  } catch (err) {
    console.error(err);
    return error(500, { error: "An internal error occurred" });
  }
};