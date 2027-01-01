// Mylio social media time. An iPhone Shortcuts automation opens
//   /functions/v1/smlog?d=<id>&a=<app>&e=o   (app opened)   or   e=c   (app closed)
// and this saves one row in sm_ev with the server time. Deploy with Verify JWT off (Shortcuts sends no key).
const URL0 = Deno.env.get("SUPABASE_URL") || "";
const KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || Deno.env.get("SUPABASE_SECRET_KEY") || "";

function db(path: string, o: RequestInit & { headers?: Record<string, string> } = {}) {
  const h: Record<string, string> = { apikey: KEY, "Content-Type": "application/json", ...(o.headers || {}) };
  if (KEY.startsWith("eyJ")) h.Authorization = "Bearer " + KEY;
  return fetch(URL0 + "/rest/v1/" + path, { ...o, headers: h });
}

Deno.serve(async (req) => {
  const q = new URL(req.url).searchParams;
  const d = q.get("d") || "", a = (q.get("a") || "").trim().slice(0, 30), e = q.get("e") || "";
  if (!/^[A-Za-z0-9]{16,40}$/.test(d) || !a || (e !== "o" && e !== "c")) return new Response("bad request", { status: 400 });
  const r = await db("sm_ev", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ d, a, e }) });
  if (Math.random() < 0.02) await db("sm_ev?at=lt." + new Date(Date.now() - 60 * 864e5).toISOString(), { method: "DELETE" });
  return new Response(r.ok ? "ok" : "error", { status: r.ok ? 200 : 500 });
});
