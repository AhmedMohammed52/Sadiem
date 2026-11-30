
import webpush from "npm:web-push@3.6.7";

import { createClient } from "npm:@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const supabase = createClient(supabaseUrl, serviceRoleKey);

function jsonResponse(
  body: Record<string, unknown>,
  status = 200,
) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
    },
  });
}

function safeCompare(a: string, b: string) {
  if (a.length !== b.length) return false;

  let result = 0;

  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }

  return result === 0;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  try {
    // Verify webhook secret
    const webhookSecret = Deno.env.get("ORDERS_WEBHOOK_SECRET");
    const providedSecret = req.headers.get("x-webhook-secret");

    if (
      !webhookSecret ||
      !providedSecret ||
      !safeCompare(webhookSecret, providedSecret)
    ) {
      return jsonResponse({ error: "Unauthorized" }, 401);
    }

    // Read webhook payload
    const payload = await req.json();

    if (
      payload.type !== "INSERT" ||
      payload.schema !== "public" ||
      payload.table !== "orders" ||
      !payload.record
    ) {
      return jsonResponse({
        message: "Ignored event",
      });
    }

    const order = payload.record;

    // Read VAPID secrets
    const vapidPublicKey = Deno.env.get("VAPID_PUBLIC_KEY");
    const vapidPrivateKey = Deno.env.get("VAPID_PRIVATE_KEY");
    const vapidSubject = Deno.env.get("VAPID_SUBJECT");

    if (!vapidPublicKey || !vapidPrivateKey || !vapidSubject) {
      throw new Error("VAPID configuration is incomplete.");
    }

    webpush.setVapidDetails(
      vapidSubject,
      vapidPublicKey,
      vapidPrivateKey,
    );

    // Get authorized admin accounts only
    const { data: admins, error: adminsError } = await supabase
      .from("admin_users")
      .select("id");

    if (adminsError) throw adminsError;

    const adminIds = (admins || []).map((admin) => admin.id);

    if (adminIds.length === 0) {
      return jsonResponse({
        message: "No admin accounts found.",
      });
    }

    // Get subscriptions belonging to admins
    const { data: subscriptions, error: subscriptionsError } =
      await supabase
        .from("push_subscriptions")
        .select("id, user_id, endpoint, p256dh, auth")
        .in("user_id", adminIds);

    if (subscriptionsError) throw subscriptionsError;

    if (!subscriptions || subscriptions.length === 0) {
      return jsonResponse({
        message: "No active subscriptions.",
      });
    }

    const orderNumber = order.order_number;
    const total = Number(order.total || 0);

    const formattedTotal = new Intl.NumberFormat("ar-EG", {
      style: "currency",
      currency: "EGP",
      maximumFractionDigits: 2,
    }).format(total);

    const notificationPayload = JSON.stringify({
      title: `طلب جديد #${orderNumber}`,
      body: `تم تسجيل طلب جديد بقيمة ${formattedTotal}`,
      url: "/admin/orders",
      tag: `sadiem-order-${order.id}`,
    });

    const expiredSubscriptionIds: string[] = [];

    // Send notification to every admin device
    const results = await Promise.allSettled(
      subscriptions.map(async (item) => {
        try {
          await webpush.sendNotification(
            {
              endpoint: item.endpoint,
              keys: {
                p256dh: item.p256dh,
                auth: item.auth,
              },
            },
            notificationPayload,
            {
              TTL: 60 * 60,
            },
          );

          return "sent";
        } catch (error) {
          const statusCode = (
            error as { statusCode?: number }
          ).statusCode;

          // Remove expired subscriptions
          if (statusCode === 404 || statusCode === 410) {
            expiredSubscriptionIds.push(item.id);
          }

          console.error(
            "Push delivery failed:",
            item.id,
            statusCode,
          );

          throw error;
        }
      }),
    );

    // Clean up expired subscriptions
    if (expiredSubscriptionIds.length > 0) {
      const { error: deleteError } = await supabase
        .from("push_subscriptions")
        .delete()
        .in("id", expiredSubscriptionIds);

      if (deleteError) {
        console.error("Subscription cleanup error:", deleteError);
      }
    }

    const sent = results.filter(
      (result) => result.status === "fulfilled",
    ).length;

    const failed = results.length - sent;

    return jsonResponse({
      success: true,
      sent,
      failed,
      expired: expiredSubscriptionIds.length,
    });
  } catch (error) {
    console.error("Order push function error:", error);

    return jsonResponse({
      error: "Internal server error",
    }, 500);
  }
});
