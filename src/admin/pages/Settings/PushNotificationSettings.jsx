import { useCallback, useEffect, useState } from "react";
import {
  Bell,
  BellOff,
  BellRing,
  Smartphone,
  ShieldCheck,
  AlertCircle,
  LoaderCircle,
  CheckCircle2,
} from "lucide-react";

import { useAuth } from "../../../context/AuthContext";
import { useAdminToast } from "../../../context/AdminToastContext";
import { supabase } from "../../../lib/supabase";

import {
  isPushSupported,
  getPushSubscription,
  subscribeToPushNotifications,
  unsubscribeFromPushNotifications,
} from "../../../services/pushNotifications";

export default function PushNotificationSettings() {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { showToast } = useAdminToast();

  const [supported, setSupported] = useState(false);
  const [permission, setPermission] = useState("default");
  const [hasSubscription, setHasSubscription] = useState(false);
  const [saved, setSaved] = useState(false);

  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);

  const refreshStatus = useCallback(async () => {
    if (authLoading) return;

    try {
      setChecking(true);

      const browserSupported = isPushSupported();
      setSupported(browserSupported);

      if (!browserSupported) {
        setHasSubscription(false);
        setSaved(false);
        return;
      }

      setPermission(Notification.permission);

      if (!user || !isAdmin) {
        setHasSubscription(false);
        setSaved(false);
        return;
      }

      const subscription = await getPushSubscription();

      setHasSubscription(Boolean(subscription));

      if (!subscription) {
        setSaved(false);
        return;
      }

      const { data, error } = await supabase
        .from("push_subscriptions")
        .select("id")
        .eq("user_id", user.id)
        .eq("endpoint", subscription.endpoint)
        .maybeSingle();

      if (error) throw error;

      setSaved(Boolean(data));
    } catch (error) {
      console.error("Push status error:", error);

      showToast({
        type: "error",
        title: "تعذر التحقق من الإشعارات",
        message: "حدث خطأ أثناء قراءة حالة اشتراك الجهاز.",
      });
    } finally {
      setChecking(false);
    }
  }, [authLoading, user, isAdmin, showToast]);

  useEffect(() => {
    refreshStatus();
  }, [refreshStatus]);

  const handleEnable = async () => {
    if (!user || !isAdmin || busy) return;

    try {
      setBusy(true);

      await subscribeToPushNotifications(user, isAdmin);

      await refreshStatus();

      showToast({
        type: "success",
        title: "تم تفعيل الإشعارات",
        message: "هذا الجهاز أصبح مشتركًا في إشعارات الطلبات.",
      });
    } catch (error) {
      console.error("Push subscription error:", error);

      showToast({
        type: "error",
        title: "تعذر تفعيل الإشعارات",
        message: error.message || "حدث خطأ أثناء تفعيل الإشعارات.",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleDisable = async () => {
    if (!user || !isAdmin || busy) return;

    try {
      setBusy(true);

      await unsubscribeFromPushNotifications(user, isAdmin);

      await refreshStatus();

      showToast({
        type: "success",
        title: "تم إلغاء الاشتراك",
        message: "لن يستقبل هذا الجهاز إشعارات الطلبات بعد الآن.",
      });
    } catch (error) {
      console.error("Push unsubscribe error:", error);

      showToast({
        type: "error",
        title: "تعذر إلغاء الاشتراك",
        message: error.message || "حدث خطأ أثناء إلغاء الاشتراك.",
      });
    } finally {
      setBusy(false);
    }
  };

  const statusText = !supported
    ? "غير مدعوم على هذا المتصفح"
    : saved
      ? "الإشعارات مفعّلة على هذا الجهاز"
      : hasSubscription
        ? "الاشتراك موجود ويحتاج إلى استكمال الحفظ"
        : permission === "denied"
          ? "الإشعارات محظورة من إعدادات المتصفح"
          : "الإشعارات غير مفعّلة";

  const statusColor = saved ? "text-emerald-600" : "text-amber-600";

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#E9EBF0] bg-white p-5 sm:p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EEF0FF] text-[#4059E8]">
            <BellRing size={23} />
          </div>

          <div className="min-w-0">
            <h3 className="text-base font-bold text-[#252833]">
              إشعارات الطلبات
            </h3>

            <p className="mt-1 text-sm leading-7 text-[#777D8A]">
              استقبلي إشعارًا فوريًا على جهازك عند تسجيل طلب جديد في متجر سديم،
              حتى عندما يكون المتجر مغلقًا.
            </p>
          </div>
        </div>

        <div className="my-5 border-t border-[#F0F1F4]" />

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              {saved ? (
                <CheckCircle2 size={17} className="text-emerald-600" />
              ) : (
                <AlertCircle size={17} className="text-amber-500" />
              )}

              <span className={`text-sm font-semibold ${statusColor}`}>
                {checking ? "جارٍ التحقق..." : statusText}
              </span>
            </div>

            <p className="mt-2 text-xs text-[#9298A4]">
              حالة الاشتراك على هذا الجهاز فقط.
            </p>
          </div>

          {checking || authLoading ? (
            <button
              type="button"
              disabled
              className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#EEF0FF] px-5 text-sm font-semibold text-[#4059E8]"
            >
              <LoaderCircle size={17} className="animate-spin" />
              جارٍ التحقق
            </button>
          ) : saved ? (
            <button
              type="button"
              onClick={handleDisable}
              disabled={busy || !isAdmin}
              className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
            >
              {busy ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <BellOff size={17} />
              )}
              إلغاء التفعيل
            </button>
          ) : (
            <button
              type="button"
              onClick={handleEnable}
              disabled={
                busy || !supported || !isAdmin || permission === "denied"
              }
              className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#4059E8] px-5 text-sm font-semibold text-white transition hover:bg-[#344BD0] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <Bell size={17} />
              )}

              {hasSubscription ? "استكمال التفعيل" : "تفعيل الإشعارات"}
            </button>
          )}
        </div>

        {permission === "denied" && (
          <div className="mt-5 rounded-xl bg-amber-50 p-4 text-sm leading-7 text-amber-800">
            لقد تم حظر الإشعارات من المتصفح. يجب السماح بها من إعدادات الموقع في
            المتصفح قبل محاولة التفعيل مرة أخرى.
          </div>
        )}

        {!supported && !checking && (
          <div className="mt-5 rounded-xl bg-red-50 p-4 text-sm leading-7 text-red-700">
            هذا المتصفح لا يدعم Web Push Notifications أو لا تتوفر لديه متطلبات
            تشغيلها.
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-[#E9EBF0] bg-white p-4">
          <div className="flex items-center gap-3">
            <Smartphone size={20} className="text-[#4059E8]" />

            <div>
              <h4 className="text-sm font-bold text-[#252833]">
                خاصية لكل جهاز
              </h4>

              <p className="mt-1 text-xs leading-6 text-[#777D8A]">
                يمكنك تفعيل الإشعارات على أكثر من جهاز لصاحبة المتجر.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#E9EBF0] bg-white p-4">
          <div className="flex items-center gap-3">
            <ShieldCheck size={20} className="text-emerald-600" />

            <div>
              <h4 className="text-sm font-bold text-[#252833]">
                محمية بصلاحيات المدير
              </h4>

              <p className="mt-1 text-xs leading-6 text-[#777D8A]">
                الاشتراك مرتبط بحساب المدير وليس بحسابات العملاء.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
