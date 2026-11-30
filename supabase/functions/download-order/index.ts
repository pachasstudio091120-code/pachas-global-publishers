import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const { token } = await req.json();
    if (!token || !/^[a-f0-9]{64}$/.test(token)) throw new Error("Kiungo si sahihi.");
    const hashBuf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
    const hash = Array.from(new Uint8Array(hashBuf)).map(b => b.toString(16).padStart(2,"0")).join("");
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: order, error } = await db.from("orders").select("id,exam_id,status,token_expires_at").eq("download_token_hash", hash).single();
    if (error || !order || order.status !== "approved" || !order.token_expires_at || new Date(order.token_expires_at) < new Date()) throw new Error("Kiungo kimeisha muda wake au si halali. Wasiliana na PACHAS GLOBAL PUBLISHERS.");
    const { data: exam, error: xe } = await db.from("exams").select("storage_path,title").eq("id", order.exam_id).single();
    if (xe || !exam?.storage_path) throw new Error("PDF haipatikani.");
    const { data: signed, error: se } = await db.storage.from("exam-pdfs").createSignedUrl(exam.storage_path, 60, { download: `${exam.title}.pdf` });
    if (se || !signed?.signedUrl) throw new Error("Imeshindikana kuandaa upakuaji.");
    return new Response(JSON.stringify({ ok: true, url: signed.signedUrl }), { headers: { ...cors, "Content-Type": "application/json" } });
  } catch (e) { return new Response(JSON.stringify({ ok: false, error: e.message }), { status: 400, headers: { ...cors, "Content-Type": "application/json" } }); }
});
