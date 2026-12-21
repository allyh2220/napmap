import { createServer } from "node:http";
const { OPENAI_API_KEY: key, OPENAI_MODEL: model } = process.env;
createServer(async (req, res) => {
  res.setHeader("Content-Type", "application/json");
  if (req.method !== "POST" || req.url !== "/api/recommend" || !key || !model)
    return res.writeHead(503).end("{}");
  try {
    let body = "";
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 16000) throw Error();
    }
    const { candidates, p } = JSON.parse(body);
    const r = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        model,
        store: false,
        instructions: p.groups
          ? "Return only a JSON object mapping each key in p.groups to one id from its own list for a 15 minute break. For nap favor high privacy, study low noise, cool near 24 C, rest many free seats. Break ties by score."
          : "Return only one candidate id for a student break. Floor 0 outdoors. Prefer current floor for brief rests. Privacy 2 high, noise 0 quiet, cool around 24 C.",
        input: JSON.stringify({ candidates, p }),
      }),
    });
    const id = (await r.json()).output
      .flatMap((o) => o.content || [])
      .find((c) => c.type === "output_text")
      .text.trim();
    if (p.groups) {
      const ids = JSON.parse(id);
      for (const [need, options] of Object.entries(p.groups))
        if (!options.includes(ids[need])) throw Error();
      return res.end(JSON.stringify({ ids }));
    }
    if (!candidates.some((c) => c.id === id)) throw Error();
    res.end(JSON.stringify({ id }));
  } catch {
    res.writeHead(502).end("{}");
  }
}).listen(8787, "127.0.0.1");
