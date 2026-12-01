import { Wallet, Smartphone, Info, UserRound } from "lucide-react";

import { SettingField, SettingsCard } from "./SettingsFields";

export default function PaymentSettings({ settings, update }) {
  const payments = settings.payments || {};

  return (
    <SettingsCard
      title="وسائل الدفع"
      description="أضيفي بيانات استقبال المدفوعات واسم صاحب الحساب حتى تظهر بوضوح في رسائل تأكيد الطلبات."
    >
      <div className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2">
        {/* Vodafone Cash */}
        <div className="min-w-0 space-y-3">
          <div className="flex items-center gap-2">
            <Smartphone size={16} className="text-[#4059E8]" />

            <span className="text-sm font-semibold text-[#22252D]">
              فودافون كاش
            </span>
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-[#777D8A]">
              رقم المحفظة
            </label>

            <SettingField
              value={payments.vodafoneNumber || ""}
              onChange={(value) => update("payments", "vodafoneNumber", value)}
              placeholder="01xxxxxxxxx"
              dir="ltr"
            />

            <p className="mt-1.5 text-[11px] text-[#A0A5B1]">
              الرقم الذي ستحوّل إليه العميلة المبلغ.
            </p>
          </div>

          <div>
            <label className="mb-2 flex items-center gap-1.5 text-xs font-medium text-[#777D8A]">
              <UserRound size={14} />
              اسم صاحب المحفظة
            </label>

            <SettingField
              value={payments.vodafoneAccountName || ""}
              onChange={(value) =>
                update("payments", "vodafoneAccountName", value)
              }
              placeholder="الاسم الظاهر عند التحويل"
            />

            <p className="mt-1.5 text-[11px] text-[#A0A5B1]">
              الاسم الذي سيظهر للعميلة عند التحويل عبر فودافون كاش.
            </p>
          </div>
        </div>

        {/* InstaPay */}
        <div className="min-w-0 space-y-3">
          <div className="flex items-center gap-2">
            <Wallet size={16} className="text-[#4059E8]" />

            <span className="text-sm font-semibold text-[#22252D]">
              إنستا باي
            </span>
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-[#777D8A]">
              عنوان الدفع أو رقم الحساب
            </label>

            <SettingField
              value={payments.instapayAddress || ""}
              onChange={(value) => update("payments", "instapayAddress", value)}
              placeholder="username@instapay"
              dir="ltr"
            />

            <p className="mt-1.5 text-[11px] text-[#A0A5B1]">
              عنوان الدفع IPA أو رقم الهاتف المرتبط بحساب InstaPay.
            </p>
          </div>

          <div>
            <label className="mb-2 flex items-center gap-1.5 text-xs font-medium text-[#777D8A]">
              <UserRound size={14} />
              اسم صاحب الحساب
            </label>

            <SettingField
              value={payments.instapayAccountName || ""}
              onChange={(value) =>
                update("payments", "instapayAccountName", value)
              }
              placeholder="الاسم الظاهر عند التحويل"
            />

            <p className="mt-1.5 text-[11px] text-[#A0A5B1]">
              الاسم الذي سيظهر للعميلة عند التحويل عبر InstaPay.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-start gap-3 rounded-lg border border-[#E9EBF0] bg-[#FAFAFC] p-3">
        <Info size={17} className="mt-0.5 shrink-0 text-[#4059E8]" />

        <p className="text-xs leading-6 text-[#777D8A]">
          تأكدي من كتابة الاسم كما يظهر بالضبط عند التحويل. ستظهر بيانات الحساب
          المناسبة تلقائيًا في رسالة تأكيد الطلب حسب وسيلة الدفع التي اختارتها
          العميلة. تأكيد التحويلات يتم يدويًا بعد مراجعة إيصال الدفع.
        </p>
      </div>
    </SettingsCard>
  );
}
