import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

const stripeSecretKey = process.env.STRIPE_SECRET_KEY ?? "";
const stripe = stripeSecretKey
  ? new Stripe(stripeSecretKey, { apiVersion: "2025-03-31.basil" })
  : null;

interface CheckoutBody {
  price_id: string;
  email?: string;
  success_url?: string;
  cancel_url?: string;
}

export async function POST(req: NextRequest) {
  let body: CheckoutBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { price_id, email, success_url, cancel_url } = body;

  if (!price_id) {
    return NextResponse.json(
      { error: "price_id is required." },
      { status: 400 }
    );
  }

  if (!stripe) {
    return NextResponse.json(
      { error: "Stripe is not configured." },
      { status: 503 }
    );
  }

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [
        {
          price: price_id,
          quantity: 1,
        },
      ],
      customer_email: email || undefined,
      success_url:
        success_url ?? `${req.nextUrl.origin}/generate?checkout=success`,
      cancel_url:
        cancel_url ?? `${req.nextUrl.origin}/pricing?checkout=cancelled`,
      subscription_data: {
        metadata: {
          source: "gitpulse_web",
        },
      },
    });

    return NextResponse.json({ sessionId: session.id, url: session.url });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: `Stripe checkout failed: ${message}` },
      { status: 500 }
    );
  }
}
