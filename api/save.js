import crypto from "node:crypto";

const ID_ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const MAX_PAYLOAD_BYTES = 32 * 1024; // 32 KB limit per saved site

function generateId(length = 7) {
  const bytes = crypto.randomBytes(length);
  let id = "";
  for (let i = 0; i < length; i++) {
    id += ID_ALPHABET[bytes[i] % ID_ALPHABET.length];
  }
  return id;
}

function getRedisCredentials() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ""), token } : null;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const creds = getRedisCredentials();
  if (!creds) {
    return res.status(500).json({ error: "Redis/KV environment variables are not configured" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    const config = body?.config;

    if (!config || typeof config !== "object" || Array.isArray(config)) {
      return res.status(400).json({ error: "Invalid config payload" });
    }

    const serialized = JSON.stringify(config);
    if (Buffer.byteLength(serialized, "utf8") > MAX_PAYLOAD_BYTES) {
      return res.status(413).json({ error: "Message content is too large" });
    }

    const id = generateId(7);
    const key = `site:${id}`;

    // Store via Upstash / Vercel KV REST API (SET key value)
    const response = await fetch(`${creds.url}/set/${encodeURIComponent(key)}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${creds.token}`,
        "Content-Type": "application/json"
      },
      body: serialized
    });

    if (!response.ok) {
      const text = await response.text();
      return res.status(502).json({ error: "Failed to save to store", detail: text });
    }

    return res.status(201).json({ id });
  } catch (err) {
    return res.status(400).json({ error: "Invalid JSON body" });
  }
}
