// Saves the website's product list (and new pictures) to the GitHub repository.
// Secrets needed in Supabase > Edge Functions > Secrets: GITHUB_TOKEN
import { createClient } from "jsr:@supabase/supabase-js@2";

const REPO = "Eywe82503/becreativeny";
const ORIGINS = ["https://becreativeny.com", "https://www.becreativeny.com"];
const cors = (o: string | null) => ({
  "Access-Control-Allow-Origin": o && ORIGINS.includes(o) ? o : ORIGINS[0],
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
});

async function gh(path: string, init: RequestInit = {}) {
  const r = await fetch(`https://api.github.com/repos/${REPO}/contents/${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${Deno.env.get("GITHUB_TOKEN")}`, Accept: "application/vnd.github+json", "User-Agent": "becreative-admin", ...(init.headers || {}) },
  });
  return r;
}
async function sha(path: string) {
  const r = await gh(path + "?ref=main");
  if (r.status === 404) return undefined;
  const j = await r.json(); return j.sha as string;
}
async function put(path: string, b64: string, message: string) {
  const s = await sha(path);
  const r = await gh(path, { method: "PUT", body: JSON.stringify({ message, content: b64, branch: "main", ...(s ? { sha: s } : {}) }) });
  if (!r.ok) throw new Error(`GitHub ${r.status}: ${await r.text()}`);
}
function b64chunked(t: string) { const bytes = new TextEncoder().encode(t); let s = ""; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(s); }

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  const h = { ...cors(origin), "Content-Type": "application/json" };
  if (req.method === "OPTIONS") return new Response("ok", { headers: h });
  try {
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
    });
    const { data: { user } } = await sb.auth.getUser();
    if (!user) return new Response(JSON.stringify({ error: "Please sign in again." }), { status: 401, headers: h });
    const { data: ok } = await sb.rpc("is_admin");
    if (!ok) return new Response(JSON.stringify({ error: "This account is not an admin." }), { status: 403, headers: h });
    if (!Deno.env.get("GITHUB_TOKEN")) throw new Error("The GitHub key isn't added yet, so product changes can't be saved.");

    const body = await req.json();
    const products = body.products;
    if (!products || !Array.isArray(products.categories) || !Array.isArray(products.items)) throw new Error("Bad product list");
    for (const im of body.images ?? []) {
      if (!/^images\/up-[a-z0-9-]+\.jpg$/.test(im.path) || typeof im.data !== "string" || im.data.length > 6_000_000) throw new Error("Bad picture");
      await put(im.path, im.data, `Admin: add picture ${im.path}`);
    }
    await put("data/products.json", b64chunked(JSON.stringify(products, null, 1)), "Admin: update products");
    return new Response(JSON.stringify({ ok: true }), { headers: h });
  } catch (e) {
    return new Response(JSON.stringify({ error: String((e as Error).message || e) }), { status: 400, headers: h });
  }
});
