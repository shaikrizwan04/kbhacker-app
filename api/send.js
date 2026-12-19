// Vercel Edge Function: forwards the order text + payment screenshot to your Telegram.
// BOT_TOKEN and CHAT_ID are set in Vercel's Environment Variables, never in GitHub files.
export const config = { runtime: "edge" };

const ALLOWED_ORIGIN = "https://kbhacker-app.vercel.app";

export default async function handler(req) {
  const cors = {
    "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "*",
  };
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "POST") return new Response("ok", { headers: cors });

  const form = await req.formData();
  const photo = form.get("photo");
  const text = String(form.get("text") || "").slice(0, 1000);
  if (!photo) return new Response("no photo", { status: 400, headers: cors });

  const out = new FormData();
  out.append("chat_id", process.env.CHAT_ID);
  out.append("caption", text);
  out.append("photo", photo, "payment.jpg");

  const r = await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendPhoto`, {
    method: "POST",
    body: out,
  });
  return new Response(await r.text(), { status: r.status, headers: cors });
}
