import { NextRequest, NextResponse } from "next/server";

type DeliveryChannel = "telegram" | "email";

interface DeliverRequestBody {
  standup: string;
  channel: DeliveryChannel;
  telegram_chat_id?: string;
  email?: string;
}

interface TelegramApiResponse {
  ok: boolean;
  description?: string;
}

export async function POST(req: NextRequest) {
  let body: DeliverRequestBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { standup, channel, telegram_chat_id, email } = body;

  if (!standup) {
    return NextResponse.json({ error: "standup is required." }, { status: 400 });
  }
  if (!channel || !["telegram", "email"].includes(channel)) {
    return NextResponse.json(
      { error: "channel must be 'telegram' or 'email'." },
      { status: 400 }
    );
  }

  if (channel === "telegram") {
    if (!telegram_chat_id) {
      return NextResponse.json(
        { error: "telegram_chat_id is required for Telegram delivery." },
        { status: 400 }
      );
    }

    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    if (!botToken) {
      return NextResponse.json(
        { error: "Telegram bot is not configured on this server." },
        { status: 503 }
      );
    }

    try {
      const telegramRes = await fetch(
        `https://api.telegram.org/bot${botToken}/sendMessage`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: telegram_chat_id,
            text: standup,
            parse_mode: "HTML",
          }),
        }
      );

      const telegramData: TelegramApiResponse = await telegramRes.json();
      if (!telegramData.ok) {
        return NextResponse.json(
          {
            error: `Telegram delivery failed: ${telegramData.description ?? "Unknown error"}`,
          },
          { status: 502 }
        );
      }

      return NextResponse.json({ success: true, method: "telegram" });
    } catch {
      return NextResponse.json(
        { error: "Could not reach Telegram API." },
        { status: 502 }
      );
    }
  }

  if (channel === "email") {
    if (!email) {
      return NextResponse.json(
        { error: "email is required for email delivery." },
        { status: 400 }
      );
    }

    // Email delivery coming soon — log for now
    console.log(`[GitPulse] Email standup for ${email}:\n${standup}`);

    return NextResponse.json({
      success: true,
      method: "email",
      note: "Email delivery coming soon",
    });
  }

  return NextResponse.json({ error: "Unhandled channel." }, { status: 400 });
}
