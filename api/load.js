function getRedisCredentials() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ""), token } : null;
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const id = typeof req.query?.id === "string" ? req.query.id.trim() : "";
  if (!/^[A-Za-z0-9_-]{4,16}$/.test(id)) {
    return res.status(400).json({ error: "Invalid site id" });
  }

  const creds = getRedisCredentials();
  if (!creds) {
    return res.status(500).json({ error: "Redis/KV environment variables are not configured" });
  }

  try {
    const key = `site:${id}`;
    const response = await fetch(`${creds.url}/get/${encodeURIComponent(key)}`, {
      headers: {
        Authorization: `Bearer ${creds.token}`
      }
    });

    if (!response.ok) {
      return res.status(502).json({ error: "Failed to read from store" });
    }

    const data = await response.json();
    if (!data || data.result === null || data.result === undefined) {
      return res.status(404).json({ error: "Site not found" });
    }

    const config = typeof data.result === "string" ? JSON.parse(data.result) : data.result;
    res.setHeader("Cache-Control", "public, max-age=60, s-maxage=300");
    return res.status(200).json({ config });
  } catch (err) {
    return res.status(500).json({ error: "Failed to parse stored config" });
  }
}
