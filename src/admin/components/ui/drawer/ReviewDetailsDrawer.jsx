import { useEffect, useState } from "react";
import {
  MessageSquare,
  ImagePlus,
  Upload,
  Check,
  Ban,
  Trash2,
  CalendarDays,
  Image as ImageIcon,
  X,
  ShieldCheck,
  Save,
} from "lucide-react";

import BaseDrawer from "../../common/Drawer";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const statusLabels = {
  approved: "منشور",
  pending: "بانتظار المراجعة",
  rejected: "مرفوض",
};

const sourceOptions = [
  { value: "whatsapp", label: "واتساب" },
  { value: "messenger", label: "ماسينجر" },
  { value: "facebook", label: "فيسبوك" },
  { value: "instagram", label: "إنستاجرام" },
  { value: "tiktok", label: "تيك توك" },
];

const sourceLabels = {
  whatsapp: "واتساب",
  messenger: "ماسينجر",
  facebook: "فيسبوك",
  instagram: "إنستاجرام",
  tiktok: "تيك توك",
  website: "الموقع",
  manual: "إضافة يدوية",
};

export default function ReviewDetailsDrawer({
  open,
  review,
  mode,
  onClose,
  onSave,
  onSaveSource,
  onApprove,
  onReject,
  onDelete,
  saving = false,
  savingSource = false,
}) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [fileError, setFileError] = useState("");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedSource, setSelectedSource] = useState("whatsapp");

  const isAdding = mode === "add";

  const currentSource = review?.source || "whatsapp";

  const sourceChanged = selectedSource !== currentSource;

  useEffect(() => {
    if (!open) return;

    setSelectedFile(null);
    setFileError("");
    setLightboxOpen(false);
    setSelectedSource(review?.source || "whatsapp");
  }, [open, mode, review?.id, review?.source]);

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl("");
      return;
    }

    const objectUrl = URL.createObjectURL(selectedFile);

    setPreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [selectedFile]);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    setFileError("");

    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setSelectedFile(null);
      setFileError("نوع الصورة غير مدعوم. استخدم JPG أو PNG أو WebP.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setSelectedFile(null);
      setFileError("حجم الصورة يجب ألا يتجاوز 5 ميجابايت.");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setFileError("");
    setLightboxOpen(false);

    const input = document.getElementById("review-screenshot");

    if (input) input.value = "";
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!selectedFile || saving) return;

    onSave(selectedFile, selectedSource);
  };

  const handleSaveSource = () => {
    if (!review || !sourceChanged || savingSource) return;

    onSaveSource(review.id, selectedSource);
  };

  const title = isAdding ? "إضافة تقييم جديد" : "تفاصيل التقييم";

  const description = isAdding
    ? "ارفع صورة محادثة العميلة لنشرها في المتجر."
    : "عرض وإدارة تقييم العميل.";

  return (
    <>
      <BaseDrawer
        isOpen={open}
        onClose={onClose}
        icon={MessageSquare}
        width="max-w-xl"
        title={title}
        description={description}
        footer={
          isAdding ? (
            <div className="flex gap-3">
              <button
                type="submit"
                form="review-image-form"
                disabled={!selectedFile || saving}
                tabIndex={open ? 0 : -1}
                className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#4059E8] text-xs font-semibold text-white transition-colors hover:bg-[#3048D5] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    جاري الرفع والنشر...
                  </>
                ) : (
                  <>
                    <Upload size={16} />
                    رفع ونشر التقييم
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                tabIndex={open ? 0 : -1}
                className="h-11 rounded-lg border border-[#E9EBF0] px-5 text-xs font-semibold text-[#555B68] transition-colors hover:bg-[#F5F6FA] disabled:opacity-60"
              >
                إلغاء
              </button>
            </div>
          ) : review ? (
            <div className="flex flex-wrap gap-2">
              {review.status !== "approved" && (
                <button
                  type="button"
                  disabled={saving || savingSource}
                  onClick={() => onApprove(review.id)}
                  className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-50 px-3 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 disabled:opacity-60"
                >
                  <Check size={15} />
                  نشر التقييم
                </button>
              )}

              {review.status !== "rejected" && (
                <button
                  type="button"
                  disabled={saving || savingSource}
                  onClick={() => onReject(review.id)}
                  className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-orange-50 px-3 text-xs font-semibold text-orange-600 transition-colors hover:bg-orange-100 disabled:opacity-60"
                >
                  <Ban size={15} />
                  رفض
                </button>
              )}

              <button
                type="button"
                disabled={saving || savingSource}
                onClick={() => onDelete(review)}
                className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-500 transition-colors hover:bg-red-100 disabled:opacity-60"
                title="حذف"
                aria-label="حذف التقييم"
              >
                <Trash2 size={17} />
              </button>
            </div>
          ) : null
        }
      >
        {isAdding ? (
          <form
            id="review-image-form"
            onSubmit={handleSubmit}
            className="space-y-5 p-4 sm:p-6"
          >
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
              <div className="flex items-start gap-3">
                <ShieldCheck
                  size={19}
                  className="mt-0.5 shrink-0 text-amber-700"
                />

                <div>
                  <p className="text-sm font-bold text-amber-900">
                    راجعي خصوصية الصورة قبل النشر
                  </p>

                  <p className="mt-1 text-xs leading-6 text-amber-800">
                    أخفي أرقام الهواتف وأسماء الحسابات وصور الأشخاص وأي بيانات
                    شخصية قبل رفع Screenshot. الصورة ستصبح متاحة لزوار المتجر.
                  </p>
                </div>
              </div>
            </div>

            {/* منصة التقييم */}
            <div>
              <label
                htmlFor="review-source"
                className="mb-2 block text-xs font-semibold text-[#555B68]"
              >
                منصة التقييم
              </label>

              <select
                id="review-source"
                value={selectedSource}
                onChange={(event) => setSelectedSource(event.target.value)}
                className="h-11 w-full rounded-lg border border-[#E9EBF0] bg-white px-3 text-sm text-[#333844] outline-none transition focus:border-[#4059E8] focus:ring-2 focus:ring-[#4059E8]/10"
              >
                {sourceOptions.map((source) => (
                  <option key={source.value} value={source.value}>
                    {source.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-[#555B68]">
                صورة المحادثة
              </label>

              <label
                htmlFor="review-screenshot"
                className="flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#D9DDE8] bg-[#F8F9FC] p-5 text-center transition hover:border-[#4059E8] hover:bg-[#F5F6FF]"
              >
                <div className="mb-3 flex size-11 items-center justify-center rounded-xl bg-[#4059E8]/10 text-[#4059E8]">
                  <ImagePlus size={22} />
                </div>

                <span className="text-sm font-semibold text-[#333844]">
                  {selectedFile
                    ? "اختيار صورة أخرى"
                    : "اضغط لاختيار Screenshot"}
                </span>

                <span className="mt-2 text-xs text-[#9298A4]">
                  JPG أو PNG أو WebP — حتى 5MB
                </span>

                <input
                  id="review-screenshot"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>

              {fileError && (
                <p className="mt-2 text-xs font-medium text-red-600">
                  {fileError}
                </p>
              )}
            </div>

            {selectedFile && previewUrl && (
              <div className="overflow-hidden rounded-xl border border-[#E9EBF0] bg-[#F8F9FC]">
                <div className="flex items-center justify-between border-b border-[#E9EBF0] bg-white px-3 py-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#555B68]">
                    <ImageIcon size={15} />
                    معاينة الصورة
                  </div>

                  <button
                    type="button"
                    onClick={handleRemoveFile}
                    className="flex items-center gap-1 text-xs font-medium text-red-500 hover:text-red-700"
                  >
                    <X size={14} />
                    إزالة
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="block w-full cursor-zoom-in p-2 sm:p-3"
                  aria-label="تكبير معاينة الصورة"
                >
                  <img
                    src={previewUrl}
                    alt="معاينة Screenshot التقييم"
                    className="mx-auto max-h-64 w-full object-contain sm:max-h-72"
                  />
                </button>

                <div className="border-t border-[#E9EBF0] px-3 py-2 text-center text-[11px] text-[#9298A4]">
                  {selectedFile.name}
                </div>
              </div>
            )}

            <div className="rounded-lg bg-[#F5F6FA] p-3 text-xs leading-6 text-[#777D8A]">
              كل صورة تُحفظ كتقييم مستقل، وسيتم نشرها مباشرة بعد نجاح الرفع.
            </div>
          </form>
        ) : review ? (
          <div className="space-y-5 p-4 sm:p-6">
            <section className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-[#22252D]">
                  {review.customerName || "تقييم بصورة محادثة"}
                </p>

                <p className="mt-1 text-xs text-[#9298A4]">
                  {statusLabels[review.status] || "غير محدد"}
                </p>
              </div>

              <span
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  review.status === "approved"
                    ? "bg-emerald-50 text-emerald-700"
                    : review.status === "rejected"
                      ? "bg-red-50 text-red-600"
                      : "bg-orange-50 text-orange-700"
                }`}
              >
                {statusLabels[review.status] || "غير محدد"}
              </span>
            </section>

            {review.screenshotUrl ? (
              <section>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#22252D]">
                    صورة التقييم
                  </h3>

                  <span className="text-[11px] text-[#9298A4]">
                    اضغط للتكبير
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="block w-full cursor-zoom-in overflow-hidden rounded-xl border border-[#E9EBF0] bg-[#F8F9FC] p-2 sm:p-3"
                >
                  <img
                    src={review.screenshotUrl}
                    alt="صورة تقييم العميلة"
                    className="mx-auto max-h-[45vh] w-full object-contain sm:max-h-80"
                  />
                </button>
              </section>
            ) : (
              <>
                <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#E9EBF0] p-3">
                    <p className="mb-2 text-xs text-[#9298A4]">تاريخ التقييم</p>

                    <p className="text-sm font-medium text-[#444A55]">
                      {review.date || "غير متوفر"}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#E9EBF0] p-3">
                    <p className="mb-2 text-xs text-[#9298A4]">الحالة</p>

                    <p className="text-sm font-medium text-[#444A55]">
                      {statusLabels[review.status] || "غير محدد"}
                    </p>
                  </div>
                </section>

                <section className="rounded-xl border border-[#E9EBF0] p-4">
                  <p className="mb-2 text-xs text-[#9298A4]">العميلة</p>

                  <p className="text-sm font-semibold text-[#333844]">
                    {review.customerName || "غير متوفر"}
                  </p>
                </section>

                <section className="rounded-xl border border-[#E9EBF0] p-4">
                  <p className="mb-2 text-xs text-[#9298A4]">رقم الهاتف</p>

                  <p dir="ltr" className="text-right text-sm text-[#444A55]">
                    {review.customerPhone || "غير متوفر"}
                  </p>
                </section>

                <section className="rounded-xl border border-[#E9EBF0] p-4">
                  <p className="mb-2 text-xs text-[#9298A4]">المنتج</p>

                  <p className="text-sm font-semibold text-[#333844]">
                    {review.productName || "غير متوفر"}
                  </p>
                </section>

                <section>
                  <p className="mb-3 text-sm font-bold text-[#22252D]">
                    تقييم العميل
                  </p>

                  <div className="rounded-xl border border-[#E9EBF0] bg-[#F8F9FC] p-4 text-sm leading-8 text-[#555B68]">
                    {review.comment || "لا يوجد تعليق."}
                  </div>
                </section>

                <section className="flex items-center gap-2 text-xs text-[#9298A4]">
                  <CalendarDays size={15} />
                  {review.date || "غير متوفر"}
                </section>
              </>
            )}

            {/* تعديل منصة التقييم */}
            <section className="rounded-xl border border-[#E9EBF0] p-4">
              <label
                htmlFor="edit-review-source"
                className="mb-2 block text-sm font-bold text-[#22252D]"
              >
                منصة التقييم
              </label>

              <select
                id="edit-review-source"
                value={selectedSource}
                onChange={(event) => setSelectedSource(event.target.value)}
                disabled={savingSource}
                className="h-11 w-full rounded-lg border border-[#E9EBF0] bg-white px-3 text-sm text-[#444A55] outline-none transition focus:border-[#4059E8] focus:ring-2 focus:ring-[#4059E8]/10 disabled:opacity-60"
              >
                {sourceOptions.map((source) => (
                  <option key={source.value} value={source.value}>
                    {source.label}
                  </option>
                ))}

                {/* الحفاظ على المصادر القديمة غير الموجودة في القائمة */}
                {!sourceOptions.some(
                  (source) => source.value === currentSource,
                ) && (
                  <option value={currentSource}>
                    {sourceLabels[currentSource] || "مصدر غير محدد"}
                  </option>
                )}
              </select>

              <button
                type="button"
                onClick={handleSaveSource}
                disabled={!sourceChanged || savingSource}
                className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#4059E8] text-xs font-semibold text-white transition-colors hover:bg-[#3048D5] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {savingSource ? (
                  <>
                    <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    جاري حفظ المنصة...
                  </>
                ) : (
                  <>
                    <Save size={15} />
                    حفظ منصة التقييم
                  </>
                )}
              </button>
            </section>
          </div>
        ) : (
          <div className="flex min-h-48 items-center justify-center p-6 text-sm text-[#9298A4]">
            لا توجد بيانات للتقييم.
          </div>
        )}
      </BaseDrawer>

      {lightboxOpen && (
        <div
          className="fixed inset-0 z-10000 flex items-center justify-center bg-black/90 p-3 sm:p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute right-4 top-4 flex size-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            aria-label="إغلاق الصورة"
          >
            <X size={22} />
          </button>

          <img
            src={isAdding ? previewUrl : review?.screenshotUrl}
            alt="معاينة مكبرة للتقييم"
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90vh] max-w-full object-contain"
          />
        </div>
      )}
    </>
  );
}
