import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import ffmpegPath from "ffmpeg-static";
import youtubeDL from "youtube-dl-exec";
import { cleanDir, downloads, sharedOptions } from "./helpers.js";

export const processVideo = async (id, quality) => {
  const cleanURL = `https://www.youtube.com/watch?v=${id}`;
  console.log(`Downloading ${cleanURL}`);
  const info = await youtubeDL(cleanURL, {
    dumpJson: true,
    ...sharedOptions
  });

  // Know if horizontal or vertical video using resolution
  const width = info.width;
  const height = info.height;
  const type = width > height ? "horizontal" : "shorts";
  const qualityExists = info.formats.some(f => f.format_note === `${quality}p`);
  const bestVideoFormatter = !qualityExists ? "ext=mp4" : type === "horizontal" ? `height<=${quality}` : `width<=${quality}`;
  const format = `bestvideo[${bestVideoFormatter}][vcodec^=avc1]+bestaudio[ext=m4a]`;
  const fileName = `${id}${qualityExists ? `-${quality}p` : ""}`;
  const tmp = resolve(`tmp/${fileName}`);
  const infoPath = resolve(`tmp/${fileName}.info.json`);

  if (!ffmpegPath) throw new Error("FFmpeg is unavailable on this platform");

  await Promise.all([
    mkdir(resolve("tmp"), { recursive: true }),
    writeFile(infoPath, JSON.stringify(info))
  ]);

  try {
    // Reuse the extracted metadata instead of resolving the URL again.
    await youtubeDL("", {
      loadInfoJson: infoPath,
      format,
      output: tmp,
      mergeOutputFormat: "mp4",
      ffmpegLocation: ffmpegPath,
      concurrentFragments: 8,
      ...sharedOptions
    });

    return readFile(`${tmp}.mp4`);
  } finally {
    // Keep for 6 hours before cleaning up
    setTimeout(async () => {
      downloads.delete(`${id}-${quality}`);
      await cleanDir("tmp", fileName);
    }, 6 * 60 * 60 * 1000);
  }
};
