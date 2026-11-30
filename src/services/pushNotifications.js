import { supabase } from "../lib/supabase";

// Convert VAPID public key to Uint8Array
function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);

  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");

  const rawData = window.atob(base64);

  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)));
}

// Check browser support
export function isPushSupported() {
  return (
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

// Get current device subscription
export async function getPushSubscription() {
  if (!isPushSupported()) {
    return null;
  }

  const registration = await navigator.serviceWorker.ready;

  return registration.pushManager.getSubscription();
}

// Subscribe device to notifications
export async function subscribeToPushNotifications(user, isAdmin) {
  if (!user || !isAdmin) {
    throw new Error("يجب تسجيل الدخول بحساب مدير المتجر.");
  }

  if (!isPushSupported()) {
    throw new Error("المتصفح لا يدعم الإشعارات.");
  }

  const vapidPublicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY;

  if (!vapidPublicKey) {
    throw new Error("مفتاح VAPID Public Key غير موجود.");
  }

  // Request notification permission
  let permission = Notification.permission;

  if (permission !== "granted") {
    permission = await Notification.requestPermission();
  }

  if (permission !== "granted") {
    throw new Error("لم يتم السماح بإرسال الإشعارات.");
  }

  // Get active Service Worker
  const registration = await navigator.serviceWorker.ready;

  // Create or reuse subscription
  let subscription = await registration.pushManager.getSubscription();

  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
    });
  }

  const subscriptionData = subscription.toJSON();

  const p256dh = subscriptionData.keys?.p256dh;
  const auth = subscriptionData.keys?.auth;

  if (!p256dh || !auth) {
    throw new Error("تعذر قراءة بيانات اشتراك الإشعارات.");
  }

  // Save subscription in Supabase
  const { error } = await supabase.from("push_subscriptions").upsert(
    {
      user_id: user.id,
      endpoint: subscription.endpoint,
      p256dh,
      auth,
      updated_at: new Date().toISOString(),
    },
    {
      onConflict: "endpoint",
    },
  );

  if (error) {
    throw error;
  }

  return subscription;
}

// Unsubscribe device from notifications
export async function unsubscribeFromPushNotifications(user, isAdmin) {
  if (!user || !isAdmin) {
    throw new Error("يجب تسجيل الدخول بحساب مدير المتجر.");
  }

  if (!isPushSupported()) {
    throw new Error("المتصفح لا يدعم الإشعارات.");
  }

  const registration = await navigator.serviceWorker.ready;

  const subscription = await registration.pushManager.getSubscription();

  if (!subscription) {
    return true;
  }

  // Remove subscription from Supabase
  const { error } = await supabase
    .from("push_subscriptions")
    .delete()
    .eq("user_id", user.id)
    .eq("endpoint", subscription.endpoint);

  if (error) {
    throw error;
  }

  // Unsubscribe from browser Push API
  return subscription.unsubscribe();
}
