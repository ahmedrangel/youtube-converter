import { createServer } from "node:http";
import { createServerAdapter } from "@whatwg-node/server";
import { AutoRouter, cors, error, json } from "itty-router";
import { download } from "./utils/download.js";
import { getTmp } from "./utils/get-tmp.js";

const { preflight, corsify } = cors();
const router = AutoRouter({
  before: [preflight],
  catch: error,
  finally: [corsify]
});

router.post("/download?", download);
router.get("/tmp/:key", getTmp);
router.all("*", () =>
  json({ success: false, error: "Route not found" }, { status: 404 })
);

const ittyServer = createServerAdapter((req, env, ctx) => router.fetch(req, env, ctx));
const httpServer = createServer(ittyServer);
httpServer.listen(3033);
console.info("Server running on http://localhost:3033");