// Vercel Edge Function: Telegram bot webhook.
// When someone sends /start (or any message), the bot replies with a button that opens the shop.
// BOT_TOKEN (and optionally WEBHOOK_SECRET) are set in Vercel's Environment Variables, never in GitHub.
export const config = { runtime: "edge" };

const APP_URL = "https://kbhacker-app.vercel.app/";

export default async function handler(req) {
  if (req.method !== "POST") return new Response("ok");

  // Only accept requests that really come from Telegram (when WEBHOOK_SECRET is set)
  const secret = process.env.WEBHOOK_SECRET;
  if (secret && req.headers.get("x-telegram-bot-api-secret-token") !== secret) {
    return new Response("forbidden", { status: 403 });
  }

  let update;
  try { update = await req.json(); } catch (e) { return new Response("ok"); }

  const msg = update && update.message;
  if (!msg || !msg.chat || msg.chat.type !== "private") return new Response("ok");

  const name = msg.from && msg.from.first_name ? msg.from.first_name : "there";
  const text = "Hello, " + name + "! Welcome to KB Hacker 04.\n\n" +
    "Tap the button below to open the shop, choose your products and place your order.";

  await fetch("https://api.telegram.org/bot" + process.env.BOT_TOKEN + "/sendMessage", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: msg.chat.id,
      text: text,
      reply_markup: {
        inline_keyboard: [[{ text: "🛒 Open Shop", web_app: { url: APP_URL } }]]
      }
    })
  });

  return new Response("ok");
}
