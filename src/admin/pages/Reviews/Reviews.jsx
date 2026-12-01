import { Plus } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  getReviews,
  createScreenshotReview,
  updateReviewSource,
  updateReviewStatus as saveReviewStatus,
  deleteReview as removeReview,
} from "../../../services/reviewsService";

import { useAdminToast } from "../../../context/AdminToastContext";
import { getAdminErrorMessage } from "../../utils/errorHandler";

import ReviewsStats from "./ReviewsStats";
import ReviewsFilters from "./ReviewsFilters";
import ReviewsList from "./ReviewsList";
import ReviewDetailsDrawer from "../../components/ui/drawer/ReviewDetailsDrawer";
import PageHeader from "../../components/common/PageHeader";
import StatsSkeleton from "../../components/common/Skelton/StatsSkeleton";
import ReviewsSkeleton from "./ReviewsSkeleton";

import ConfirmationDialog from "../../components/ui/ConfirmationDialog";

export default function Reviews() {
  const { showToast } = useAdminToast();

  const [reviews, setReviews] = useState([]);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [rating, setRating] = useState("all");

  const [selectedReview, setSelectedReview] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState("view");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingSource, setSavingSource] = useState(false);
  const [error, setError] = useState("");

  const [deletingReview, setDeletingReview] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [updatingReviews, setUpdatingReviews] = useState({});
  const updatingReviewsRef = useRef(new Set());

  const fetchReviews = useCallback(async ({ showLoading = true } = {}) => {
    try {
      if (showLoading) setLoading(true);

      setError("");

      const data = await getReviews();
      setReviews(data);
    } catch (err) {
      setError(getAdminErrorMessage(err, "حدث خطأ أثناء تحميل التقييمات."));
    } finally {
      if (showLoading) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  // الإحصائيات مع تجاهل تقييمات Screenshot التي لا تحتوي على نجوم
  const stats = useMemo(() => {
    const approved = reviews.filter((review) => review.status === "approved");

    const pending = reviews.filter((review) => review.status === "pending");

    const ratedReviews = approved.filter(
      (review) =>
        Number.isFinite(Number(review.rating)) &&
        review.rating !== null &&
        review.rating !== "",
    );

    const average =
      ratedReviews.length > 0
        ? ratedReviews.reduce((sum, review) => sum + Number(review.rating), 0) /
          ratedReviews.length
        : 0;

    return {
      total: reviews.length,
      approved: approved.length,
      pending: pending.length,
      average: average.toFixed(1),
    };
  }, [reviews]);

  // البحث والفلاتر
  const filteredReviews = useMemo(() => {
    const searchValue = search.toLowerCase().trim();

    return reviews.filter((review) => {
      const matchesSearch =
        !searchValue ||
        (review.customerName || "").toLowerCase().includes(searchValue) ||
        (review.productName || "").toLowerCase().includes(searchValue) ||
        (review.comment || "").toLowerCase().includes(searchValue);

      const matchesStatus = status === "all" || review.status === status;

      const matchesRating =
        rating === "all" || Number(review.rating) === Number(rating);

      return matchesSearch && matchesStatus && matchesRating;
    });
  }, [reviews, search, status, rating]);

  const openDrawer = (review = null, mode = "view") => {
    setSelectedReview(review);
    setDrawerMode(mode);
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    if (saving || savingSource) return;

    setDrawerOpen(false);
    setSelectedReview(null);
  };

  // إضافة Screenshot ونشرها مباشرة
  const saveReview = async (imageFile, source) => {
    if (saving) return;

    try {
      setSaving(true);
      setError("");

      const savedReview = await createScreenshotReview(imageFile, source);

      setReviews((prev) => [savedReview, ...prev]);

      setDrawerOpen(false);
      setSelectedReview(null);

      showToast({
        type: "success",
        title: "تم رفع التقييم ونشره",
        message: "ظهرت صورة التقييم ضمن آراء العملاء.",
      });
    } catch (err) {
      showToast({
        type: "error",
        title: "تعذر رفع التقييم",
        message: getAdminErrorMessage(
          err,
          "حدث خطأ أثناء رفع الصورة. حاول مرة أخرى.",
        ),
      });
    } finally {
      setSaving(false);
    }
  };

  // تعديل منصة تقييم قديم أو جديد
  const handleSaveReviewSource = async (id, source) => {
    if (savingSource) return;

    try {
      setSavingSource(true);

      await updateReviewSource(id, source);

      setReviews((prev) =>
        prev.map((review) =>
          review.id === id ? { ...review, source } : review,
        ),
      );

      setSelectedReview((prev) =>
        prev && prev.id === id ? { ...prev, source } : prev,
      );

      showToast({
        type: "success",
        title: "تم تحديث منصة التقييم",
        message: "تم حفظ المنصة الجديدة بنجاح.",
      });
    } catch (err) {
      showToast({
        type: "error",
        title: "تعذر تحديث منصة التقييم",
        message: getAdminErrorMessage(
          err,
          "حدث خطأ أثناء حفظ المنصة. حاول مرة أخرى.",
        ),
      });
    } finally {
      setSavingSource(false);
    }
  };

  // نشر أو رفض تقييم
  const updateReviewStatus = async (id, newStatus) => {
    const reviewId = String(id);

    if (updatingReviewsRef.current.has(reviewId)) return;

    const currentReview = reviews.find(
      (review) => String(review.id) === reviewId,
    );

    if (!currentReview || currentReview.status === newStatus) return;

    const previousStatus = currentReview.status;

    updatingReviewsRef.current.add(reviewId);

    setUpdatingReviews((prev) => ({
      ...prev,
      [reviewId]: newStatus,
    }));

    setReviews((prev) =>
      prev.map((review) =>
        String(review.id) === reviewId
          ? { ...review, status: newStatus }
          : review,
      ),
    );

    setSelectedReview((prev) =>
      prev && String(prev.id) === reviewId
        ? { ...prev, status: newStatus }
        : prev,
    );

    try {
      await saveReviewStatus(id, newStatus);

      showToast({
        type: "success",
        title:
          newStatus === "approved"
            ? "تم نشر التقييم"
            : newStatus === "rejected"
              ? "تم رفض التقييم"
              : "تم تحديث التقييم",
        message:
          newStatus === "approved"
            ? "التقييم أصبح منشورًا في المتجر."
            : newStatus === "rejected"
              ? "تم رفض التقييم بنجاح."
              : "تم تحديث حالة التقييم بنجاح.",
      });
    } catch (err) {
      setReviews((prev) =>
        prev.map((review) =>
          String(review.id) === reviewId
            ? { ...review, status: previousStatus }
            : review,
        ),
      );

      setSelectedReview((prev) =>
        prev && String(prev.id) === reviewId
          ? { ...prev, status: previousStatus }
          : prev,
      );

      showToast({
        type: "error",
        title: "تعذر تحديث حالة التقييم",
        message: getAdminErrorMessage(
          err,
          "حدث خطأ أثناء تحديث حالة التقييم. حاول مرة أخرى.",
        ),
      });
    } finally {
      updatingReviewsRef.current.delete(reviewId);

      setUpdatingReviews((prev) => {
        const updated = { ...prev };
        delete updated[reviewId];
        return updated;
      });
    }
  };

  const handleDeleteReview = (reviewOrId) => {
    const review =
      typeof reviewOrId === "object"
        ? reviewOrId
        : reviews.find((item) => item.id === reviewOrId);

    if (!review) return;

    setDeletingReview(review);
  };

  const handleConfirmDelete = async () => {
    if (!deletingReview || isDeleting) return;

    try {
      setIsDeleting(true);

      const result = await removeReview(deletingReview.id);

      setReviews((prev) =>
        prev.filter((review) => review.id !== deletingReview.id),
      );

      if (selectedReview?.id === deletingReview.id) {
        setDrawerOpen(false);
        setSelectedReview(null);
      }

      setDeletingReview(null);

      showToast({
        type: result.storageCleanupFailed ? "warning" : "success",
        title: "تم حذف التقييم",
        message: result.storageCleanupFailed
          ? "تم حذف التقييم، لكن تعذر حذف الصورة من التخزين. راجع Storage لاحقًا."
          : "تم حذف التقييم وصورته بنجاح.",
      });
    } catch (err) {
      showToast({
        type: "error",
        title: "تعذر حذف التقييم",
        message: getAdminErrorMessage(
          err,
          "حدث خطأ أثناء حذف التقييم. حاول مرة أخرى.",
        ),
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCancelDelete = () => {
    if (isDeleting) return;
    setDeletingReview(null);
  };

  return (
    <div className="space-y-6" dir="rtl">
      <PageHeader
        title="تقييمات العملاء"
        description="إدارة ومراجعة آراء العملاء حول منتجات سديم."
        action={
          <button
            type="button"
            onClick={() => openDrawer(null, "add")}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-(--admin-primary) px-4 text-xs font-semibold text-white transition-colors hover:bg-(--admin-primary-hover) sm:w-auto"
          >
            <Plus size={17} />
            إضافة تقييم
          </button>
        }
      />

      {loading ? <StatsSkeleton columns={4} /> : <ReviewsStats stats={stats} />}

      <ReviewsFilters
        search={search}
        setSearch={setSearch}
        status={status}
        setStatus={setStatus}
        rating={rating}
        setRating={setRating}
      />

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>

          <button
            type="button"
            onClick={() => fetchReviews()}
            className="shrink-0 font-semibold underline"
          >
            إعادة المحاولة
          </button>
        </div>
      )}

      {loading ? (
        <ReviewsSkeleton count={4} />
      ) : (
        <ReviewsList
          reviews={filteredReviews}
          updatingReviews={updatingReviews}
          onView={(review) => openDrawer(review, "view")}
          onApprove={(id) => updateReviewStatus(id, "approved")}
          onReject={(id) => updateReviewStatus(id, "rejected")}
          onDelete={handleDeleteReview}
        />
      )}

      <ReviewDetailsDrawer
        open={drawerOpen}
        review={selectedReview}
        mode={drawerMode}
        onClose={closeDrawer}
        onSave={saveReview}
        onSaveSource={handleSaveReviewSource}
        onApprove={(id) => updateReviewStatus(id, "approved")}
        onReject={(id) => updateReviewStatus(id, "rejected")}
        onDelete={handleDeleteReview}
        saving={saving}
        savingSource={savingSource}
      />

      <ConfirmationDialog
        isOpen={!!deletingReview}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title="حذف التقييم"
        description={
          deletingReview
            ? `هل أنت متأكد من حذف تقييم "${deletingReview.customerName || "عميلة سديم"}"؟ لا يمكن التراجع عن هذا الإجراء.`
            : ""
        }
        confirmText="نعم، احذف التقييم"
        cancelText="إلغاء"
        isLoading={isDeleting}
      />
    </div>
  );
}
