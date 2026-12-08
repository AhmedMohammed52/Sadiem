import { Banknote, MessageCircle, Trash2, AlertCircle } from "lucide-react";
import QuantitySelector from "./QuantitySelector";

const PAYMENT_OPTIONS = [
  {
    id: "cod",
    label: "الدفع عند الاستلام",
    description: "ادفعي عند استلام طلبك",
  },
  {
    id: "vodafone",
    label: "فودافون كاش",
    description: "تحويل المبلغ عبر محفظة فودافون كاش بعد تأكيد الطلب",
  },
  {
    id: "instapay",
    label: "إنستا باي",
    description: "تحويل المبلغ عبر InstaPay بعد تأكيد الطلب",
  },
];

export default function OrderSummary({
  cartItems,
  subtotal,
  deliveryMethod = "delivery",
  onUpdateQuantity,
  onRemove,
  hasUnavailableItems,
  isSubmitting = false,
  paymentMethod = "cod",
  onPaymentMethodChange,
}) {
  return (
    <section
      aria-labelledby="summary-heading"
      className="min-w-0 border-t border-border pt-6 lg:border-t-0 lg:pt-0"
    >
      <h2 id="summary-heading" className="font-display text-xl font-bold">
        ملخص الطلب
      </h2>

      {/* قائمة المنتجات */}
      <ul className="mt-3 divide-y divide-border">
        {cartItems.map((item) => (
          <li
            key={item.cartItemKey || item.id}
            className="grid grid-cols-[64px_minmax(0,1fr)] gap-3 py-4"
          >
            <img
              src={item.image}
              alt={item.name}
              className="aspect-4/5 w-16 rounded-md bg-muted object-cover"
            />

            <div className="min-w-0">
              <div className="flex items-start justify-between gap-2">
                <a
                  href={`/product/${item.slug}`}
                  className="block text-sm font-semibold leading-6 hover:underline"
                >
                  {item.name}
                </a>

                <button
                  type="button"
                  onClick={() => onRemove(item)}
                  aria-label={`حذف ${item.name} من الشنطة`}
                  className="shrink-0 rounded-md p-1 text-muted-foreground transition hover:bg-muted hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>

              {item.variantLabel && <p className="mt-1 text-xs text-muted-foreground">{item.variantLabel}</p>}

              <p className="mt-1 text-sm text-muted-foreground">
                سعر القطعة: {item.price.toLocaleString("ar-EG")} ج.م
              </p>

              {item.isOutOfStock && (
                <p className="mt-1 text-xs font-medium text-destructive">
                  المنتج غير متوفر حاليًا
                </p>
              )}

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <QuantitySelector
                  quantity={item.quantity}
                  maxQuantity={item.trackQuantity === false ? null : Number(item.stock || 0)}
                  onIncrease={() => onUpdateQuantity(item.cartItemKey || item.id, 1)}
                  onDecrease={() => onUpdateQuantity(item.cartItemKey || item.id, -1)}
                />

                <span className="text-sm font-bold text-ink">
                  {(item.price * item.quantity).toLocaleString("ar-EG")} ج.م
                </span>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {/* الإجمالي والشحن */}
      <div className="mt-3 border-y border-border py-4">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3 font-semibold">
          <span className="min-w-0 text-sm">
            {deliveryMethod === "pickup" ? "إجمالي الطلب" : "إجمالي المنتجات"}
          </span>

          <span className="whitespace-nowrap">
            {subtotal.toLocaleString("ar-EG")} ج.م
          </span>
        </div>

        <div className="mt-3 text-sm leading-6 text-muted-foreground">
          {deliveryMethod === "pickup" ? (
            <p>تكلفة الاستلام: مجاني</p>
          ) : (
            <p>
              تكلفة التوصيل: يتم تحديدها بعد مراجعة المنطقة، وسيتم إبلاغك
              بالإجمالي النهائي عبر واتساب.
            </p>
          )}
        </div>
      </div>

      {/* طريقة الدفع */}
      <div className="py-5">
        <div className="mb-4 flex items-center gap-3">
          <Banknote className="size-6 shrink-0 text-blush-deep" />

          <div>
            <h3 className="text-sm font-semibold">طريقة الدفع</h3>

            <p className="mt-1 text-xs text-muted-foreground">
              اختاري الطريقة المناسبة لإتمام طلبك
            </p>
          </div>
        </div>

        <div className="space-y-2">
          {PAYMENT_OPTIONS.map((method) => {
            const isSelected = paymentMethod === method.id;

            return (
              <label
                key={method.id}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition-colors ${
                  isSelected
                    ? "border-blush-deep bg-[#FFF8FC]"
                    : "border-border bg-white hover:border-blush-deep/50"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={method.id}
                  checked={isSelected}
                  onChange={() => onPaymentMethodChange?.(method.id)}
                  className="size-4 shrink-0 accent-[#D77EAE]"
                />

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink">
                    {method.label}
                  </p>

                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    {method.description}
                  </p>
                </div>
              </label>
            );
          })}
        </div>
      </div>

      {/* حالة المنتجات */}
      {hasUnavailableItems && (
        <div className="mb-4 flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3">
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />

          <p className="text-sm leading-6 text-destructive">
            يوجد منتج غير متوفر في الشنطة. احذفيه أولًا للمتابعة.
          </p>
        </div>
      )}

      {/* زر التأكيد */}
      <button
        type="submit"
        disabled={hasUnavailableItems || isSubmitting}
        className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-ink px-2 py-2 text-sm font-semibold text-ink-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 sm:text-base"
      >
        <MessageCircle className="size-5" />
        {isSubmitting ? "جاري تسجيل الطلب..." : "تأكيد الطلب"}
      </button>
    </section>
  );
}
