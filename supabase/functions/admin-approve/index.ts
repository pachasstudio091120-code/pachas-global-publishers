import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("Admin lazima aingie kwanza.");
    const url = Deno.env.get("SUPABASE_URL")!, anon = Deno.env.get("SUPABASE_ANON_KEY")!, service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const userClient = createClient(url, anon, { global: { headers: { Authorization: authHeader } } });
    const { data: { user } } = await userClient.auth.getUser();
    if (!user) throw new Error("Login imeisha au si sahihi.");
    const db = createClient(url, service);
    const { data: admin } = await db.from("admin_users").select("user_id").eq("user_id", user.id).maybeSingle();
    if (!admin) throw new Error("Huna ruhusa ya admin.");
    const { order_id, decision } = await req.json();
    if (!order_id || !["approve", "reject"].includes(decision)) throw new Error("Ombi si sahihi.");
    const { data: order, error: oe } = await db.from("orders").select("id,status,exam_id").eq("id", order_id).single();
    if (oe || !order) throw new Error("Oda haijapatikana.");
    if (decision === "reject") {
      const { error } = await db.from("orders").update({ status: "rejected", download_token_hash: null, token_expires_at: null }).eq("id", order_id);
      if (error) throw error;
      return new Response(JSON.stringify({ ok: true, status: "rejected" }), { headers: { ...cors, "Content-Type": "application/json" } });
    }
    const { data: exam, error: xe } = await db.from("exams").select("storage_path,active").eq("id", order.exam_id).single();
    if (xe || !exam?.active || !exam.storage_path) throw new Error("Weka PDF ya mtihani kwenye hifadhi kwanza.");
    const bytes = new Uint8Array(32); crypto.getRandomValues(bytes);
    const token = Array.from(bytes).map(b => b.toString(16).padStart(2,"0")).join("");
    const hashBuf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
    const hash = Array.from(new Uint8Array(hashBuf)).map(b => b.toString(16).padStart(2,"0")).join("");
    const expires = new Date(Date.now() + 7*24*60*60*1000).toISOString();
    const { error } = await db.from("orders").update({ status: "approved", download_token_hash: hash, token_expires_at: expires, approved_at: new Date().toISOString() }).eq("id", order_id);
    if (error) throw error;
    const origin = req.headers.get("origin") || "";
    const link = `${origin}/?download=${token}`;
    return new Response(JSON.stringify({ ok: true, status: "approved", download_link: link, expires_at: expires }), { headers: { ...cors, "Content-Type": "application/json" } });
  } catch (e) { return new Response(JSON.stringify({ ok: false, error: e.message }), { status: 400, headers: { ...cors, "Content-Type": "application/json" } }); }
});
