"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/require-user";
import { submitOrder } from "@/lib/pesapal/client";
import { createAdminClient } from "@/lib/supabase/admin";

type CartFormat = "ebook" | "hardcopy";
type CartItemInput = { ebookId: string; format?: CartFormat };
type OrderItem = { ebookId: string; format: CartFormat; title: string; price: number };

const CHECKOUT_COOLDOWN_MS = 10_000;

export async function checkout(_prevState: unknown, formData: FormData) {
  const { supabase, user } = await requireUser();

  // Cheap spam guard — no infra needed, just checks the user's own most
  // recent order. Blocks rapid repeat submissions (double-click, retried
  // script) without touching legitimate one-off checkouts.
  const { data: recentOrder } = await supabase
    .from("orders")
    .select("created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (recentOrder && Date.now() - new Date(recentOrder.created_at).getTime() < CHECKOUT_COOLDOWN_MS) {
    return { error: "Please wait a few seconds before placing another order." };
  }

  let cartItems: CartItemInput[];
  try {
    cartItems = JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {
    return { error: "Your cart data is invalid. Please go back to the cart and try again." };
  }
  if (!Array.isArray(cartItems)) cartItems = [];
  // Drop malformed entries and repeats of the same book and format, so a
  // tampered cart can neither crash checkout nor charge one line twice.
  const seen = new Set<string>();
  cartItems = cartItems.filter((i) => {
    if (!i || typeof i !== "object" || typeof i.ebookId !== "string") return false;
    const key = `${i.ebookId}:${i.format === "hardcopy" ? "hardcopy" : "ebook"}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  if (cartItems.length === 0) {
    return { error: "Your cart is empty." };
  }

  const customerName = String(formData.get("customerName") ?? "").trim();
  const customerEmail = String(formData.get("customerEmail") ?? "").trim();
  if (!customerName || !customerEmail) {
    return { error: "Name and email are required." };
  }

  // Never trust client-sent prices — re-fetch each ebook's real price server-side.
  const ebookIds = [...new Set(cartItems.map((i) => i.ebookId))];
  const { data: ebooks } = await supabase
    .from("ebooks")
    .select("id, title, price, hardcopy_available, hardcopy_price, full_file_path")
    .in("id", ebookIds)
    .eq("active", true);

  if (!ebooks || ebooks.length === 0) {
    return { error: "None of the items in your cart are available anymore." };
  }
  const ebooksById = new Map(ebooks.map((e) => [e.id, e]));

  // Never let a customer pay twice for an ebook they already own. Hardcopy
  // purchases are a separate physical good, so ownership never blocks them.
  const { data: owned } = await supabase
    .from("entitlements")
    .select("ebook_id")
    .eq("user_id", user.id)
    .in("ebook_id", ebookIds);
  const ownedIds = new Set((owned ?? []).map((e) => e.ebook_id));

  const items: OrderItem[] = [];
  for (const cartItem of cartItems) {
    const ebook = ebooksById.get(cartItem.ebookId);
    if (!ebook) continue;
    const format: CartFormat = cartItem.format === "hardcopy" ? "hardcopy" : "ebook";

    if (format === "ebook") {
      if (ownedIds.has(ebook.id)) continue;
      // Never take payment for a download that does not exist yet.
      if (!ebook.full_file_path) continue;
      items.push({ ebookId: ebook.id, format, title: ebook.title, price: ebook.price });
    } else {
      if (!ebook.hardcopy_available || ebook.hardcopy_price == null) continue;
      items.push({ ebookId: ebook.id, format, title: ebook.title, price: ebook.hardcopy_price });
    }
  }

  if (items.length === 0) {
    return {
      error:
        "Nothing in your cart can be bought right now: you already own it, or the book is not available for download yet.",
    };
  }

  const hasHardcopy = items.some((i) => i.format === "hardcopy");
  const rawPhone = String(formData.get("customerPhone") ?? "").trim();
  const shippingAddress = String(formData.get("shippingAddress") ?? "").trim();
  const shippingCity = String(formData.get("shippingCity") ?? "").trim();

  if (hasHardcopy && (!rawPhone || !shippingAddress || !shippingCity)) {
    return { error: "A phone number and delivery address are required for hardcopy orders." };
  }

  // Uganda mobile numbers: 07XXXXXXXX (local) or +2567XXXXXXXX (international).
  // PesaPal uses this number to push the mobile-money payment prompt, so a
  // malformed value here silently breaks checkout at the payment step.
  const UG_PHONE = /^(?:\+?256|0)7\d{8}$/;
  let customerPhone = rawPhone;
  if (hasHardcopy) {
    const normalized = rawPhone.replace(/[\s-]/g, "");
    if (!UG_PHONE.test(normalized)) {
      return {
        error: "Enter a valid Uganda phone number, e.g. 0771234567 or +256771234567.",
      };
    }
    customerPhone = normalized.startsWith("0") ? `+256${normalized.slice(1)}` : normalized.startsWith("+") ? normalized : `+${normalized}`;
  }

  const total = items.reduce((sum, i) => sum + i.price, 0);

  const { data: order, error: insertError } = await supabase
    .from("orders")
    .insert({
      user_id: user.id,
      customer_name: customerName,
      customer_email: customerEmail,
      customer_phone: hasHardcopy ? customerPhone : null,
      shipping_address: hasHardcopy ? shippingAddress : null,
      shipping_city: hasHardcopy ? shippingCity : null,
      shipping_status: hasHardcopy ? "pending" : "not_applicable",
      items,
      total,
      payment_status: "pending",
      status: "placed",
    })
    .select("id")
    .single();

  if (insertError || !order) {
    return { error: "Could not create your order. Please try again." };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL!;
  const ipnId = process.env.PESAPAL_IPN_ID;

  let redirectUrl: string;
  try {
    if (!ipnId || ipnId === "REPLACE_ME_AFTER_DEPLOY") {
      throw new Error("Payments are not configured yet (missing PESAPAL_IPN_ID).");
    }
    const result = await submitOrder({
      merchantReference: order.id,
      amount: total,
      callbackUrl: `${siteUrl}/api/pesapal/callback`,
      notificationId: ipnId,
      description: `GeoTerra Press order ${order.id.slice(0, 8)}`,
      billingAddress: {
        email_address: customerEmail,
        // Mobile money payment prompts on PesaPal's side use this number —
        // only collected (and required) when the cart has a hardcopy line.
        phone_number: hasHardcopy ? customerPhone : undefined,
        first_name: customerName.split(" ")[0],
        last_name: customerName.split(" ").slice(1).join(" ") || customerName,
        country_code: "UG",
      },
    });

    // Written with the service role: customers have no UPDATE on orders, so
    // nobody can point an order at a tracking id from the browser.
    await createAdminClient()
      .from("orders")
      .update({ pesapal_tracking_id: result.order_tracking_id })
      .eq("id", order.id)
      .eq("user_id", user.id);

    redirectUrl = result.redirect_url;
  } catch {
    // Order already exists at this point — don't lose it, send the customer to
    // the order page with an error flag instead of throwing past a real order.
    redirect(`/order/${order.id}?payment_error=1`);
  }

  redirect(redirectUrl);
}
