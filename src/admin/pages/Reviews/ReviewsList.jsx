import { MessageSquareOff } from "lucide-react";
import ReviewCard from "./ReviewCard";

export default function ReviewsList({
  reviews,
  updatingReviews = {},
  onView,
  onApprove,
  onReject,
  onDelete,
}) {
  return (
    <div className="space-y-3">
      {reviews.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-gray-100 bg-white py-16 text-center">
          <MessageSquareOff size={35} className="mb-3 text-gray-300" />

          <h3 className="font-semibold text-gray-700">لا توجد تقييمات</h3>

          <p className="mt-1 text-sm text-gray-400">
            لم يتم العثور على تقييمات مطابقة لبحثك.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {reviews.map((review) => {
            const updateAction = updatingReviews[String(review.id)] || null;

            return (
              <ReviewCard
                key={review.id}
                review={review}
                onView={onView}
                onApprove={onApprove}
                onReject={onReject}
                onDelete={onDelete}
                isStatusUpdating={Boolean(updateAction)}
                statusUpdatingAction={updateAction}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
