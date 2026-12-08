import { supabase } from "../lib/supabase";

// Database status -> Dashboard status
const mapStatus = (status) => {
  const statuses = {
    pending_confirmation: "new",
    confirmed: "processing",
    preparing: "processing",
    shipped: "shipped",
    delivered: "completed",
    cancelled: "cancelled",
    rejected: "cancelled",
  };

  return statuses[status] || status;
};

// Dashboard status -> Database status
const toDatabaseStatus = (status) => {
  const statuses = {
    new: "pending_confirmation",
    processing: "preparing",
    shipped: "shipped",
    completed: "delivered",
    cancelled: "cancelled",
  };

  return statuses[status] || null;
};

// Map database order to dashboard order
const mapOrder = (row) => ({
  id: row.id,
  orderNumber: row.order_number,

  customer: {
    name: row.customer_name || "",
    phone: row.phone || "",
  },

  address: {
    governorate: row.governorate || "",
    city: row.city || "",
    street: row.address || "",
    details: "",
  },

  notes: row.notes || "",

  subtotal: Number(row.subtotal || 0),
  discount: Number(row.discount || 0),

  // null تعني أن تكلفة الشحن لم يتم تحديدها بعد
  shipping: row.shipping == null ? null : Number(row.shipping),

  // null تعني أن الإجمالي النهائي لم يتم تحديده بعد
  total: row.total == null ? null : Number(row.total),

  paymentMethod: row.payment_method || "cod",
  deliveryMethod: row.delivery_method || "delivery",

  status: mapStatus(row.status),

  date: row.created_at,
  updatedAt: row.updated_at,

  items: (row.order_items || []).map((item) => ({
    id: item.id,
    productId: item.product_id,
    name: item.product_name,
    image: item.product_image_url || "",
    variantId: item.variant_id || null,
    variantLabel: item.variant_label || "",
    variantSize: item.variant_size || "",
    variantFlavor: item.variant_flavor || "",
    price: Number(item.unit_price || 0),
    quantity: Number(item.quantity || 0),
    lineTotal: Number(item.line_total || 0),
  })),
});

// GET ORDERS
export const getOrders = async () => {
  const { data, error } = await supabase
    .from("orders")
    .select(
      `
      *,
      order_items (
        id,
        order_id,
        product_id,
        product_name,
        product_image_url,
        variant_id,
        variant_label,
        variant_size,
        variant_flavor,
        unit_price,
        quantity,
        line_total
      )
    `,
    )
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data || []).map(mapOrder);
};

// CREATE ORDER
export const createOrder = async (orderData, cartItems) => {
  if (!cartItems?.length) {
    throw new Error("لا يمكن إنشاء طلب بدون منتجات.");
  }

  const deliveryMethod = orderData.delivery_method || "delivery";
  const paymentMethod = orderData.payment_method || "cod";

  if (!["pickup", "delivery"].includes(deliveryMethod)) {
    throw new Error("طريقة الاستلام غير صحيحة.");
  }

  if (!["cod", "vodafone", "instapay"].includes(paymentMethod)) {
    throw new Error("طريقة الدفع غير صحيحة.");
  }

  if (
    deliveryMethod === "delivery" &&
    (!orderData.governorate?.trim() ||
      !orderData.city?.trim() ||
      !orderData.address?.trim())
  ) {
    throw new Error("بيانات عنوان التوصيل غير مكتملة.");
  }

  const itemsPayload = cartItems.map((item) => ({
    product_id: item.productId || item.product_id || item.id,
    variant_id: item.variantId || null,
    quantity: Number(item.quantity),
  }));

  const { data, error } = await supabase.rpc("create_public_order", {
    p_customer_name: orderData.customer_name,
    p_phone: orderData.phone,
    p_governorate: deliveryMethod === "delivery" ? orderData.governorate : "",
    p_city: deliveryMethod === "delivery" ? orderData.city : "",
    p_address: deliveryMethod === "delivery" ? orderData.address : "",
    p_notes: orderData.notes || "",
    p_items: itemsPayload,
    p_payment_method: paymentMethod,
    p_delivery_method: deliveryMethod,
  });

  if (error) throw error;

  const order = Array.isArray(data) ? data[0] : data;

  if (!order?.id || !order?.order_number) {
    throw new Error("لم يتم استلام بيانات الطلب من قاعدة البيانات.");
  }

  return order;
};

// UPDATE ORDER STATUS
export const updateOrderStatus = async (orderId, newStatus) => {
  if (!orderId) {
    throw new Error("رقم الطلب غير صالح.");
  }

  const databaseStatus = toDatabaseStatus(newStatus);

  if (!databaseStatus) {
    throw new Error("حالة الطلب المحددة غير صحيحة.");
  }

  const { data, error } = await supabase
    .from("orders")
    .update({
      status: databaseStatus,
      updated_at: new Date().toISOString(),
    })
    .eq("id", orderId)
    .select("id, status")
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data) {
    throw new Error(
      "لم يتم تحديث الطلب. قد يكون الطلب غير موجود أو لا تملك صلاحية تعديله.",
    );
  }

  return {
    id: data.id,
    status: mapStatus(data.status),
  };
};

// UPDATE ORDER SHIPPING
export const updateOrderShipping = async (
  orderId,
  shippingCost,
  subtotal,
  discount,
) => {
  if (!orderId) {
    throw new Error("رقم الطلب غير صالح.");
  }

  const shipping = Number(shippingCost);

  if (!Number.isFinite(shipping) || shipping < 0) {
    throw new Error("تكلفة الشحن يجب أن تكون رقمًا صحيحًا.");
  }

  const total = Number(subtotal || 0) - Number(discount || 0) + shipping;

  const { data, error } = await supabase
    .from("orders")
    .update({
      shipping,
      total,
      updated_at: new Date().toISOString(),
    })
    .eq("id", orderId)
    .select("id, shipping, total")
    .maybeSingle();

  if (error) throw error;

  if (!data) {
    throw new Error("تعذر حفظ تكلفة الشحن.");
  }

  return {
    id: data.id,
    shipping: Number(data.shipping),
    total: Number(data.total),
  };
};
