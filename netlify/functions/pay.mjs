// DECON ART · Bank of Georgia payment links.
// The amount always comes from a link signed by the owner, never from the customer's browser.
// Settings (Netlify → Environment variables): BOG_CLIENT_ID, BOG_SECRET_KEY, PAY_LINK_SECRET, PAY_ADMIN_KEY
import { createHash, createHmac, createVerify, randomBytes, timingSafeEqual } from "node:crypto";

const AUTH = "https://oauth2.bog.ge/auth/realms/bog/protocol/openid-connect/token";
const API = "https://api.bog.ge/payments/v1";
const SITE = "https://deconart.ge";
const DAY = 86400;
// Published by the bank: api.bog.ge/docs/payments/standard-process/callback
const BOG_KEY = `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAu4RUyAw3+CdkS3ZNILQh
zHI9Hemo+vKB9U2BSabppkKjzjjkf+0Sm76hSMiu/HFtYhqWOESryoCDJoqffY0Q
1VNt25aTxbj068QNUtnxQ7KQVLA+pG0smf+EBWlS1vBEAFbIas9d8c9b9sSEkTrr
TYQ90WIM8bGB6S/KLVoT1a7SnzabjoLc5Qf/SLDG5fu8dH8zckyeYKdRKSBJKvhx
tcBuHV4f7qsynQT+f2UYbESX/TLHwT5qFWZDHZ0YUOUIvb8n7JujVSGZO9/+ll/g
4ZIWhC1MlJgPObDwRkRd8NFOopgxMcMsDIZIoLbWKhHVq67hdbwpAq9K9WMmEhPn
PwIDAQAB
-----END PUBLIC KEY-----`;

const json = (data, status = 200) => Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
const env = (name) => process.env[name] || "";
const same = (a, b) => {
  const [x, y] = [a, b].map((v) => createHash("sha256").update(String(v)).digest());
  return timingSafeEqual(x, y);
};
const mac = (text) => createHmac("sha256", env("PAY_LINK_SECRET")).update(text).digest("base64url");

export function signLink({ title, amount }, now = Date.now()) {
  const body = Buffer.from(JSON.stringify({
    id: "DA" + randomBytes(6).toString("hex"), title, amount, exp: Math.floor(now / 1000) + DAY,
  })).toString("base64url");
  return body + "." + mac(body);
}

export function readLink(token, now = Date.now()) {
  const [body, sig] = String(token || "").split(".");
  if (!body || !sig || !same(sig, mac(body))) return null;
  try {
    const data = JSON.parse(Buffer.from(body, "base64url").toString());
    return data.exp * 1000 > now ? data : { expired: true };
  } catch { return null; }
}

// One link gives one bank order: the same key returns the same order, so it cannot be paid twice.
const orderKey = (id) => {
  const h = createHash("sha256").update("deconart:" + id).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`;
};

async function bankToken() {
  const response = await fetch(AUTH, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: "Basic " + Buffer.from(env("BOG_CLIENT_ID") + ":" + env("BOG_SECRET_KEY")).toString("base64"),
    },
    body: "grant_type=client_credentials",
    signal: AbortSignal.timeout(8000),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.access_token) throw new Error("bank sign-in failed: " + response.status);
  return data.access_token;
}

export default async (request) => {
  const url = new URL(request.url);
  const action = url.pathname.split("/").pop();
  const bankReady = env("BOG_CLIENT_ID") && env("BOG_SECRET_KEY") && env("PAY_LINK_SECRET");

  if (action === "callback" && request.method === "POST") {
    const raw = await request.text();
    const ok = createVerify("RSA-SHA256").update(raw)
      .verify(BOG_KEY, request.headers.get("callback-signature") || "", "base64");
    if (!ok) return json({ error: "signature" }, 401);
    const { body = {} } = JSON.parse(raw);
    console.log("BoG payment", body.external_order_id, body.order_id, body.order_status?.key);
    return json({ ok: true });
  }

  if (!bankReady) return json({ error: "off" }, 503);

  if (action === "link" || action === "status") {
    if (!env("PAY_ADMIN_KEY") || !same(request.headers.get("x-admin-key") || "", env("PAY_ADMIN_KEY"))) {
      return json({ error: "key" }, 401);
    }
    const input = await request.json().catch(() => ({}));
    if (action === "link") {
      const amount = Math.round(Number(input.amount) * 100) / 100;
      const title = String(input.title || "").trim().slice(0, 80);
      if (!title || !(amount >= 1 && amount <= 100000)) return json({ error: "input" }, 400);
      const token = signLink({ title, amount });
      return json({ url: SITE + "/pay.html#" + token, id: readLink(token).id });
    }
    if (!/^[\w-]{8,64}$/.test(input.order || "")) return json({ error: "input" }, 400);
    try {
      const response = await fetch(API + "/receipt/" + input.order, {
        headers: { Authorization: "Bearer " + await bankToken() }, signal: AbortSignal.timeout(8000),
      });
      const data = await response.json();
      return json({ status: data.order_status?.key || "unknown", amount: data.purchase_units?.transfer_amount });
    } catch { return json({ error: "bank" }, 502); }
  }

  const input = request.method === "POST" ? await request.json().catch(() => ({})) : {};
  const link = readLink(input.token);
  if (!link) return json({ error: "link" }, 400);
  if (link.expired) return json({ error: "expired" }, 410);
  if (action === "info") return json({ title: link.title, amount: link.amount });

  if (action === "start") {
    try {
      const response = await fetch(API + "/ecommerce/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json", "Accept-Language": "ka",
          Authorization: "Bearer " + await bankToken(), "Idempotency-Key": orderKey(link.id),
        },
        // No payment_method: the bank page shows every method enabled for DECON ART
        // (card, part-by-part, installment) and the bank itself shows the monthly terms.
        body: JSON.stringify({
          callback_url: SITE + "/api/pay/callback",
          external_order_id: link.id,
          ttl: 1440,
          purchase_units: {
            currency: "GEL", total_amount: link.amount,
            basket: [{ product_id: link.id, description: link.title, quantity: 1, unit_price: link.amount }],
          },
          redirect_urls: { success: SITE + "/pay.html?r=ok", fail: SITE + "/pay.html?r=fail" },
        }),
        signal: AbortSignal.timeout(10000),
      });
      const data = await response.json();
      const redirect = data._links?.redirect?.href;
      if (!redirect || !new URL(redirect).hostname.endsWith(".bog.ge")) throw new Error("no redirect: " + response.status);
      return json({ redirect });
    } catch (error) {
      console.error("BoG order", error.message);
      return json({ error: "bank" }, 502);
    }
  }
  return json({ error: "not found" }, 404);
};

export const config = { path: "/api/pay/:action" };
