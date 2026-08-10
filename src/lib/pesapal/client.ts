import "server-only";

const BASE_URLS = {
  sandbox: "https://cybqa.pesapal.com/pesapalv3",
  live: "https://pay.pesapal.com/v3",
} as const;

function config() {
  const env = process.env.PESAPAL_ENV === "live" ? "live" : "sandbox";
  // Sandbox and live use distinct key/secret pairs — keyed by env so flipping
  // PESAPAL_ENV can never accidentally reuse the wrong pair.
  const consumerKey =
    env === "live" ? process.env.PESAPAL_LIVE_CONSUMER_KEY : process.env.PESAPAL_SANDBOX_CONSUMER_KEY;
  const consumerSecret =
    env === "live"
      ? process.env.PESAPAL_LIVE_CONSUMER_SECRET
      : process.env.PESAPAL_SANDBOX_CONSUMER_SECRET;
  if (!consumerKey || !consumerSecret) {
    throw new Error(`Missing PesaPal ${env} consumer key/secret`);
  }
  return { baseUrl: BASE_URLS[env], consumerKey, consumerSecret };
}

// Bearer token expires in ~5 minutes — fetch a fresh one per operation rather than caching.
export async function getToken(): Promise<string> {
  const { baseUrl, consumerKey, consumerSecret } = config();
  const res = await fetch(`${baseUrl}/api/Auth/RequestToken`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ consumer_key: consumerKey, consumer_secret: consumerSecret }),
  });
  const data = await res.json();
  if (!data.token) throw new Error(`PesaPal auth failed: ${JSON.stringify(data)}`);
  return data.token as string;
}

// Run once per environment (see the deploy step); store the returned ipn_id as PESAPAL_IPN_ID.
export async function registerIpn(url: string): Promise<{ ipn_id: string }> {
  const { baseUrl } = config();
  const token = await getToken();
  const res = await fetch(`${baseUrl}/api/URLSetup/RegisterIPN`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ url, ipn_notification_type: "POST" }),
  });
  const data = await res.json();
  if (!data.ipn_id) throw new Error(`RegisterIPN failed: ${JSON.stringify(data)}`);
  return data;
}

export async function submitOrder(params: {
  merchantReference: string;
  amount: number;
  currency?: string;
  callbackUrl: string;
  notificationId: string;
  description: string;
  billingAddress: {
    email_address?: string;
    phone_number?: string;
    first_name?: string;
    last_name?: string;
    country_code?: string;
  };
}): Promise<{ order_tracking_id: string; merchant_reference: string; redirect_url: string }> {
  const { baseUrl } = config();
  const token = await getToken();
  const res = await fetch(`${baseUrl}/api/Transactions/SubmitOrderRequest`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      id: params.merchantReference,
      currency: params.currency ?? "UGX",
      amount: params.amount,
      description: params.description,
      callback_url: params.callbackUrl,
      notification_id: params.notificationId,
      billing_address: params.billingAddress,
    }),
  });
  const data = await res.json();
  if (data.error) throw new Error(`SubmitOrderRequest failed: ${JSON.stringify(data.error)}`);
  return data;
}

// PesaPal's tracking id and merchant reference are supplied independently by
// the caller in the IPN/callback requests — never assume they're actually
// paired. Always confirm PesaPal's own record of the transaction (not the
// request) says it belongs to this order and for this amount before
// crediting anything.
export function transactionMatchesOrder(
  status: { merchant_reference: string; amount: number },
  order: { id: string; total: number },
): boolean {
  return status.merchant_reference === order.id && Math.abs(status.amount - order.total) < 0.01;
}

export function mapPesapalStatus(
  description: string,
): "pending" | "completed" | "failed" | "cancelled" {
  switch (description.toUpperCase()) {
    case "COMPLETED":
      return "completed";
    case "FAILED":
    case "INVALID":
      return "failed";
    case "REVERSED":
      return "cancelled";
    default:
      return "pending";
  }
}

export async function getTransactionStatus(orderTrackingId: string): Promise<{
  payment_status_description: string;
  merchant_reference: string;
  amount: number;
  [key: string]: unknown;
}> {
  const { baseUrl } = config();
  const token = await getToken();
  const res = await fetch(
    `${baseUrl}/api/Transactions/GetTransactionStatus?orderTrackingId=${encodeURIComponent(orderTrackingId)}`,
    { headers: { Accept: "application/json", Authorization: `Bearer ${token}` } },
  );
  return res.json();
}
