import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const { exam_id, customer_name, customer_phone, payment_reference } = await req.json();
    if (!exam_id || !customer_name?.trim() || !customer_phone?.trim() || !payment_reference?.trim()) throw new Error("Jaza taarifa zote za oda.");
    if (String(customer_name).length > 100 || String(customer_phone).length > 25 || String(payment_reference).length > 100) throw new Error("Taarifa zimezidi urefu unaoruhusiwa.");
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: exam, error: ee } = await db.from("exams").select("id,active").eq("id", exam_id).single();
    if (ee || !exam?.active) throw new Error("Mtihani haupatikani.");
    const { data, error } = await db.from("orders").insert({
      exam_id, customer_name: customer_name.trim(), customer_phone: customer_phone.trim(),
      payment_reference: payment_reference.trim(), status: "pending"
    }).select("id").single();
    if (error) throw error;
    return new Response(JSON.stringify({ ok: true, order_id: data.id, message: "Oda imepokelewa. Subiri uthibitisho wa malipo." }), { headers: { ...cors, "Content-Type": "application/json" } });
  } catch (e) { return new Response(JSON.stringify({ ok: false, error: e.message }), { status: 400, headers: { ...cors, "Content-Type": "application/json" } }); }
});
