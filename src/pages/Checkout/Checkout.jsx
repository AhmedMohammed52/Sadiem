import { useState } from "react";
import { ArrowRight, ShoppingBag, CheckCircle2 } from "lucide-react";
import DeliveryForm from "./DeliveryForm";
import OrderSummary from "./OrderSummary";
import { useCart } from "../../context/CartContext";
import { Link } from "react-router-dom";
import { createOrder } from "../../services/ordersService";

export default function CheckoutPage() {
  const {
    cart,
    cartTotal,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [completedOrder, setCompletedOrder] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    governorate: "",
    city: "",
    address: "",
    notes: "",
  });

  const [deliveryMethod, setDeliveryMethod] = useState("delivery");
  const [paymentMethod, setPaymentMethod] = useState("cod");

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => {
      const updated = { ...prev };

      if (name === "phone") {
        const cleanPhone = value.replace(/[\s-]/g, "");
        const phonePattern = /^(?:(?:\+20|0020)|0)?1[0125]\d{8}$/;

        if (!value.trim()) {
          updated.phone = "رقم الموبايل مطلوب";
        } else if (!phonePattern.test(cleanPhone)) {
          updated.phone = "رقم الموبايل غير صحيح";
        } else {
          delete updated.phone;
        }
      } else if (!value.trim() && name !== "notes") {
        updated[name] = "هذا الحقل مطلوب";
      } else {
        delete updated[name];
      }

      return updated;
    });

    setSubmitError("");
  };

  const handleDeliveryMethodChange = (method) => {
    setDeliveryMethod(method);

    setErrors((prev) => {
      const updated = { ...prev };

      if (method === "pickup") {
        delete updated.governorate;
        delete updated.city;
        delete updated.address;
      }

      return updated;
    });

    setSubmitError("");
  };

  const handleUpdateQuantity = (id, delta) => {
    if (delta > 0) {
      increaseQuantity(id);
    } else {
      decreaseQuantity(id);
    }
  };

  const unavailableItems = cart.filter((item) => item.isOutOfStock);

  const validateForm = () => {
    const newErrors = {};

    const requiredFields = [
      ["name", "الاسم مطلوب"],
      ["phone", "رقم الموبايل مطلوب"],
    ];

    if (deliveryMethod === "delivery") {
      requiredFields.push(
        ["governorate", "اختاري المحافظة"],
        ["city", "المدينة أو المنطقة مطلوبة"],
        ["address", "العنوان بالتفصيل مطلوب"],
      );
    }

    requiredFields.forEach(([field, message]) => {
      if (!String(formData[field] || "").trim()) {
        newErrors[field] = message;
      }
    });

    const cleanPhone = formData.phone.replace(/[\s-]/g, "");
    const phonePattern = /^(?:(?:\+20|0020)|0)?1[0125]\d{8}$/;

    if (formData.phone.trim() && !phonePattern.test(cleanPhone)) {
      newErrors.phone = "رقم الموبايل غير صحيح، أدخلي رقمًا مصريًا صحيحًا";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    setSubmitError("");

    if (!validateForm()) {
      return;
    }

    if (!cart.length) {
      setSubmitError("الشنطة فارغة، أضيفي منتجات أولًا.");
      return;
    }

    if (unavailableItems.length) {
      setSubmitError(
        "بعض المنتجات غير متاحة حاليًا. احذفيها من الشنطة للمتابعة.",
      );
      return;
    }

    const cleanPhone = formData.phone.replace(/[\s-]/g, "");

    setIsSubmitting(true);

    try {
      const order = await createOrder(
        {
          customer_name: formData.name.trim(),
          phone: cleanPhone,

          governorate:
            deliveryMethod === "delivery" ? formData.governorate : "",
          city: deliveryMethod === "delivery" ? formData.city.trim() : "",
          address: deliveryMethod === "delivery" ? formData.address.trim() : "",

          notes: formData.notes.trim(),
          subtotal: cartTotal,
          discount: 0,

          payment_method: paymentMethod,
          delivery_method: deliveryMethod,
        },
        cart,
      );

      clearCart();
      setCompletedOrder(order);
    } catch (error) {
      console.error("Create order error:", error);

      setSubmitError(
        error.message || "حدث خطأ أثناء تسجيل الطلب. من فضلك حاولي مرة أخرى.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // شاشة نجاح تسجيل الطلب
  if (completedOrder) {
    return (
      <main
        dir="rtl"
        className="mx-auto flex min-h-[65vh] max-w-6xl items-center justify-center px-4 py-16"
      >
        <div className="w-full max-w-xl rounded-3xl border border-border bg-background p-7 text-center shadow-sm sm:p-10">
          <div className="mx-auto mb-6 grid size-20 place-items-center rounded-full bg-blush/30">
            <CheckCircle2 className="size-10 text-blush-deep" />
          </div>

          <h1 className="font-display text-2xl font-bold sm:text-3xl">
            تم استلام طلبك بنجاح!
          </h1>

          <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted-foreground">
            شكرًا لثقتك في سديم ❤️
            <br />
            سيتم التواصل معك في أقرب وقت لتأكيد الأوردر وتفاصيل الاستلام والدفع.
          </p>

          <div className="mt-8 rounded-2xl bg-muted/50 p-5">
            <p className="text-sm text-muted-foreground">رقم الطلب</p>

            <p className="mt-2 text-2xl font-bold" dir="ltr">
              #{completedOrder.order_number}
            </p>
          </div>

          <Link
            to="/shop"
            className="mt-8 inline-flex h-12 w-full items-center justify-center rounded-full bg-ink px-8 text-sm font-semibold text-ink-foreground transition hover:opacity-90 sm:w-auto"
          >
            مواصلة التسوق
          </Link>
        </div>
      </main>
    );
  }

  // حالة الشنطة الفارغة
  if (!cart.length) {
    return (
      <main dir="rtl" className="mx-auto max-w-6xl px-4 py-20 text-center">
        <ShoppingBag className="mx-auto mb-5 size-12 text-muted-foreground" />

        <h1 className="font-display text-2xl font-bold">شنطتك فارغة</h1>

        <p className="mt-3 text-muted-foreground">
          أضيفي بعض المنتجات إلى شنطتك قبل إتمام الطلب.
        </p>

        <Link
          to="/shop"
          className="mt-7 inline-flex h-11 items-center justify-center rounded-full bg-ink px-8 text-sm font-semibold text-ink-foreground transition hover:opacity-90"
        >
          تصفحي المنتجات
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-7 md:px-8 md:py-10" dir="rtl">
      <button
        type="button"
        onClick={() => window.history.back()}
        className="mb-4 inline-flex h-9 items-center gap-2 text-sm font-medium transition-colors hover:text-blush-deep"
      >
        <ArrowRight className="size-4" />
        العودة للشنطة
      </button>

      <h1 className="font-display text-3xl font-bold md:text-4xl">
        إتمام الطلب
      </h1>

      <p className="mt-2 text-muted-foreground">
        كمّلي بياناتك لتأكيد طلبك من سديم
      </p>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-7 grid min-w-0 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]"
      >
        <div className="min-w-0 space-y-4">
          <DeliveryForm
            formData={formData}
            onChange={handleInputChange}
            errors={errors}
            deliveryMethod={deliveryMethod}
            onDeliveryMethodChange={handleDeliveryMethodChange}
          />

          {submitError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
            >
              <span className="text-base">⚠</span>
              <p>{submitError}</p>
            </div>
          )}
        </div>

        <OrderSummary
          cartItems={cart}
          subtotal={cartTotal}
          deliveryMethod={deliveryMethod}
          paymentMethod={paymentMethod}
          onPaymentMethodChange={setPaymentMethod}
          onUpdateQuantity={handleUpdateQuantity}
          onRemove={(item) => removeFromCart(item.cartItemKey || item.id)}
          hasUnavailableItems={unavailableItems.length > 0}
          isSubmitting={isSubmitting}
        />
      </form>
    </main>
  );
}
