import { supabase } from "../lib/supabase";

const REVIEW_BUCKET = "review-images";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export const REVIEW_SOURCES = [
  "whatsapp",
  "messenger",
  "facebook",
  "instagram",
  "tiktok",
];

export const REVIEW_SOURCE_LABELS = {
  whatsapp: "واتساب",
  messenger: "ماسينجر",
  facebook: "فيسبوك",
  instagram: "إنستاجرام",
  tiktok: "تيك توك",
  website: "الموقع",
  manual: "إضافة يدوية",
};

// تحويل بيانات التقييم من قاعدة البيانات إلى شكل React
const mapReview = (review, privateDetails = {}) => ({
  id: review.id,
  customerName: review.customer_name || "",
  customerPhone: privateDetails.customer_phone || "",
  productName: review.product_name || "",
  productId: review.product_id || "",
  orderId: privateDetails.order_id || "",
  rating: review.rating ?? null,
  comment: review.content || "",
  title: review.title || "",
  source: review.source || "whatsapp",
  date: review.review_date,
  status: review.status,
  screenshotUrl: review.screenshot_url || "",
  createdAt: review.created_at,
  updatedAt: review.updated_at,
});

// تحويل بيانات React إلى أعمدة قاعدة البيانات
const mapReviewToDatabase = (data) => ({
  customer_name: data.customerName?.trim() || null,
  rating:
    data.rating === null || data.rating === undefined
      ? null
      : Number(data.rating),
  title: data.title?.trim() || "",
  content: data.comment?.trim() || null,
  source: data.source || "whatsapp",
  product_id: data.productId || null,
  product_name: data.productName?.trim() || "",
  review_date: data.date || new Date().toISOString().slice(0, 10),
  screenshot_url: data.screenshotUrl || "",
  status: data.status || "pending",
});

// التحقق من منصة التقييم
const validateReviewSource = (source) => {
  if (!REVIEW_SOURCES.includes(source)) {
    throw new Error("منصة التقييم غير صحيحة.");
  }
};

// التحقق من صورة التقييم
const validateReviewImage = (file) => {
  if (!file) {
    throw new Error("اختر صورة التقييم أولًا.");
  }

  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error("نوع الصورة غير مدعوم. استخدم JPG أو PNG أو WebP.");
  }

  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error("حجم الصورة يجب ألا يتجاوز 5 ميجابايت.");
  }
};

// إنشاء اسم فريد للصورة
const createImagePath = (file) => {
  const extensions = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };

  const extension = extensions[file.type];

  const uniqueId =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

  return `reviews/${uniqueId}.${extension}`;
};

// استخراج مسار الصورة داخل Storage من رابطها العام
const getReviewImagePath = (imageUrl) => {
  if (!imageUrl) return null;

  const marker = `/storage/v1/object/public/${REVIEW_BUCKET}/`;

  const markerIndex = imageUrl.indexOf(marker);

  if (markerIndex === -1) return null;

  const path = imageUrl.slice(markerIndex + marker.length).split("?")[0];

  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
};

// جلب جميع التقييمات للإدارة
export const getReviews = async () => {
  const { data: reviews, error } = await supabase
    .from("reviews")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;

  if (!reviews?.length) return [];

  const reviewIds = reviews.map((review) => review.id);

  const { data: privateDetails, error: privateError } = await supabase
    .from("review_private_details")
    .select("review_id, customer_phone, order_id")
    .in("review_id", reviewIds);

  if (privateError) throw privateError;

  const privateMap = new Map(
    (privateDetails || []).map((item) => [item.review_id, item]),
  );

  return reviews.map((review) => mapReview(review, privateMap.get(review.id)));
};

// جلب التقييمات المنشورة للمتجر
// يدعم Screenshot Reviews والتقييمات النصية القديمة
export const getStorefrontReviews = async () => {
  const { data, error } = await supabase
    .from("reviews")
    .select(
      `
      id,
      customer_name,
      rating,
      content,
      source,
      review_date,
      status,
      screenshot_url
    `,
    )
    .eq("status", "approved")
    .order("review_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data || []).map((review) => {
    const source = review.source || "whatsapp";

    return {
      id: review.id,
      name: review.customer_name || "عميلة سديم",
      initial: (review.customer_name || "س").trim().charAt(0),
      comment: review.content || "",
      rating: review.rating ?? null,
      date: review.review_date,
      source,
      badge: REVIEW_SOURCE_LABELS[source]
        ? `من ${REVIEW_SOURCE_LABELS[source]}`
        : "",
      screenshotUrl: review.screenshot_url || "",
      isScreenshot: Boolean(review.screenshot_url),
    };
  });
};

// رفع Screenshot وإنشاء تقييم منشور مباشرة
export const createScreenshotReview = async (file, source = "whatsapp") => {
  validateReviewImage(file);
  validateReviewSource(source);

  const imagePath = createImagePath(file);

  const { error: uploadError } = await supabase.storage
    .from(REVIEW_BUCKET)
    .upload(imagePath, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) throw uploadError;

  const {
    data: { publicUrl },
  } = supabase.storage.from(REVIEW_BUCKET).getPublicUrl(imagePath);

  const reviewData = {
    customer_name: null,
    rating: null,
    title: "",
    content: null,
    source,
    product_id: null,
    product_name: "",
    review_date: new Date().toISOString().slice(0, 10),
    screenshot_url: publicUrl,
    status: "approved",
  };

  const { data: review, error: insertError } = await supabase
    .from("reviews")
    .insert(reviewData)
    .select()
    .single();

  if (insertError) {
    // محاولة حذف الصورة إذا فشل إنشاء سجل التقييم
    const { error: cleanupError } = await supabase.storage
      .from(REVIEW_BUCKET)
      .remove([imagePath]);

    if (cleanupError) {
      console.error("Review image cleanup failed:", cleanupError);
    }

    throw insertError;
  }

  return mapReview(review);
};

// إضافة تقييم يدوي قديم - للحفاظ على التوافق
export const createReview = async (data) => {
  const reviewData = mapReviewToDatabase({
    ...data,
    status: data.status || "pending",
  });

  const { data: review, error } = await supabase
    .from("reviews")
    .insert(reviewData)
    .select()
    .single();

  if (error) throw error;

  const privateData = {
    review_id: review.id,
    customer_phone: data.customerPhone?.trim() || null,
    order_id: data.orderId || null,
  };

  const { error: privateError } = await supabase
    .from("review_private_details")
    .insert(privateData);

  if (privateError) {
    await supabase.from("reviews").delete().eq("id", review.id);
    throw privateError;
  }

  return mapReview(review, privateData);
};

// تعديل تقييم قديم - للحفاظ على التوافق
export const updateReview = async (id, data) => {
  const reviewData = mapReviewToDatabase(data);

  const { data: review, error } = await supabase
    .from("reviews")
    .update(reviewData)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  const privateData = {
    review_id: id,
    customer_phone: data.customerPhone?.trim() || null,
    order_id: data.orderId || null,
    updated_at: new Date().toISOString(),
  };

  const { error: privateError } = await supabase
    .from("review_private_details")
    .upsert(privateData, {
      onConflict: "review_id",
    });

  if (privateError) throw privateError;

  return mapReview(review, privateData);
};

// تحديث منصة التقييم فقط دون التأثير على باقي بياناته
export const updateReviewSource = async (id, source) => {
  validateReviewSource(source);

  const { data, error } = await supabase
    .from("reviews")
    .update({ source })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  return mapReview(data);
};

// تغيير حالة التقييم
export const updateReviewStatus = async (id, status) => {
  const allowedStatuses = ["pending", "approved", "rejected"];

  if (!allowedStatuses.includes(status)) {
    throw new Error("حالة التقييم غير صحيحة.");
  }

  const { data, error } = await supabase
    .from("reviews")
    .update({ status })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  return data;
};

// حذف تقييم وصورته من Storage
export const deleteReview = async (id) => {
  const { data: review, error: fetchError } = await supabase
    .from("reviews")
    .select("id, screenshot_url")
    .eq("id", id)
    .single();

  if (fetchError) throw fetchError;

  // حذف سجل التقييم أولًا
  const { error: deleteError } = await supabase
    .from("reviews")
    .delete()
    .eq("id", id);

  if (deleteError) throw deleteError;

  // لا توجد صورة مرتبطة بالتقييم
  const imagePath = getReviewImagePath(review.screenshot_url);

  if (!imagePath) {
    return {
      deleted: true,
      storageCleanupFailed: false,
    };
  }

  // حذف الصورة بعد نجاح حذف السجل
  const { error: storageError } = await supabase.storage
    .from(REVIEW_BUCKET)
    .remove([imagePath]);

  if (storageError) {
    console.error("Review image deletion failed:", storageError);

    return {
      deleted: true,
      storageCleanupFailed: true,
    };
  }

  return {
    deleted: true,
    storageCleanupFailed: false,
  };
};
