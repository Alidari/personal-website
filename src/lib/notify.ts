import { headers } from "next/headers";

/**
 * Sends admin activity alerts so panel changes never go unnoticed.
 *
 * Channels (configure any or both via environment variables):
 *  - Telegram: TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID
 *  - Generic webhook (e.g. n8n): NOTIFY_WEBHOOK_URL, receives a JSON POST
 *
 * Never throws: a failing notification must not break the admin action.
 */

async function getRequestContext() {
  try {
    const h = await headers();
    return {
      ip:
        h.get("cf-connecting-ip") ||
        h.get("x-forwarded-for")?.split(",")[0].trim() ||
        h.get("x-real-ip") ||
        "unknown",
      country: h.get("cf-ipcountry") || "-",
      userAgent: h.get("user-agent") || "-",
    };
  } catch {
    return { ip: "unknown", country: "-", userAgent: "-" };
  }
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export async function notifyAdminEvent(event: string, details?: string): Promise<void> {
  const ctx = await getRequestContext();
  const time = new Date().toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" });

  console.log(`[ADMIN-EVENT] ${event}${details ? ` | ${details}` : ""} | ip=${ctx.ip} country=${ctx.country}`);

  const tasks: Promise<unknown>[] = [];

  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (botToken && chatId) {
    const text = [
      `🔔 <b>${escapeHtml(event)}</b>`,
      details ? escapeHtml(details) : null,
      ``,
      `🌐 IP: <code>${escapeHtml(ctx.ip)}</code> (${escapeHtml(ctx.country)})`,
      `🖥 ${escapeHtml(ctx.userAgent.slice(0, 200))}`,
      `🕒 ${time}`,
    ]
      .filter((line) => line !== null)
      .join("\n");

    tasks.push(
      fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML", disable_web_page_preview: true }),
        signal: AbortSignal.timeout(5000),
      })
    );
  }

  const webhookUrl = process.env.NOTIFY_WEBHOOK_URL;
  if (webhookUrl) {
    tasks.push(
      fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event, details, ...ctx, time: new Date().toISOString() }),
        signal: AbortSignal.timeout(5000),
      })
    );
  }

  const results = await Promise.allSettled(tasks);
  for (const r of results) {
    if (r.status === "rejected") console.error("[ADMIN-EVENT] Notification failed:", r.reason);
  }
}
