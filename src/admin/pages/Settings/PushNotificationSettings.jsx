import { useCallback, useEffect, useState } from "react";
import {
  Bell,
  BellOff,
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

import { SettingsCard } from "./SettingsFields";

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
    <div className="space-y-4">
      <SettingsCard
        title="إشعارات الطلبات"
        description="استقبلي إشعارًا فوريًا على جهازك عند تسجيل طلب جديد في متجر سديم، حتى عندما يكون المتجر مغلقًا."
      >
        <div className="space-y-4">
          {/* حالة الاشتراك */}
          <div className="flex flex-col gap-4 rounded-lg border border-[#E9EBF0] bg-[#FAFAFC] p-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {saved ? (
                  <CheckCircle2
                    size={17}
                    className="shrink-0 text-emerald-600"
                  />
                ) : (
                  <AlertCircle size={17} className="shrink-0 text-amber-500" />
                )}

                <span className={`text-sm font-semibold ${statusColor}`}>
                  {checking ? "جارٍ التحقق..." : statusText}
                </span>
              </div>

              <p className="mt-2 text-[11px] text-[#A0A5B1]">
                حالة الاشتراك على هذا الجهاز فقط.
              </p>
            </div>

            {checking || authLoading ? (
              <button
                type="button"
                disabled
                className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#EEF0FF] px-4 text-xs font-semibold text-[#4059E8]"
              >
                <LoaderCircle size={15} className="animate-spin" />
                جارٍ التحقق
              </button>
            ) : saved ? (
              <button
                type="button"
                onClick={handleDisable}
                disabled={busy || !isAdmin}
                className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busy ? (
                  <LoaderCircle size={15} className="animate-spin" />
                ) : (
                  <BellOff size={15} />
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
                className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#4059E8] px-4 text-xs font-semibold text-white transition hover:bg-[#334BD0] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busy ? (
                  <LoaderCircle size={15} className="animate-spin" />
                ) : (
                  <Bell size={15} />
                )}

                {hasSubscription ? "استكمال التفعيل" : "تفعيل الإشعارات"}
              </button>
            )}
          </div>

          {/* تنبيهات الحالة */}
          {permission === "denied" && (
            <div className="rounded-lg border border-amber-100 bg-amber-50 p-3 text-xs leading-6 text-amber-800">
              لقد تم حظر الإشعارات من المتصفح. يجب السماح بها من إعدادات الموقع
              في المتصفح قبل محاولة التفعيل مرة أخرى.
            </div>
          )}

          {!supported && !checking && (
            <div className="rounded-lg border border-red-100 bg-red-50 p-3 text-xs leading-6 text-red-700">
              هذا المتصفح لا يدعم Web Push Notifications أو لا تتوفر لديه
              متطلبات تشغيلها.
            </div>
          )}
        </div>
      </SettingsCard>

      {/* معلومات الإشعارات */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SettingsCard
          title="خاصية لكل جهاز"
          description="يمكنك تفعيل الإشعارات على أكثر من جهاز لصاحبة المتجر."
        >
          <div className="flex items-center gap-3 rounded-lg border border-[#E9EBF0] bg-[#FAFAFC] p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EEF0FF] text-[#4059E8]">
              <Smartphone size={18} />
            </div>

            <p className="text-xs leading-6 text-[#777D8A]">
              الاشتراك مستقل لكل جهاز، ويمكن استخدام أكثر من جهاز لاستقبال
              إشعارات الطلبات.
            </p>
          </div>
        </SettingsCard>

        <SettingsCard
          title="حماية وصلاحيات"
          description="إشعارات الطلبات مخصصة لحساب المدير."
        >
          <div className="flex items-center gap-3 rounded-lg border border-[#E9EBF0] bg-[#FAFAFC] p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <ShieldCheck size={18} />
            </div>

            <p className="text-xs leading-6 text-[#777D8A]">
              الاشتراك مرتبط بحساب المدير وليس بحسابات العملاء.
            </p>
          </div>
        </SettingsCard>
      </div>
    </div>
  );
}
