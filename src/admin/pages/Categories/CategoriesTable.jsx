import { useEffect, useState } from "react";
import { Folder, Package, FolderOpen, Pencil, Trash2 } from "lucide-react";

import CategoryStatus from "./CategoryStatus";

import TableHead from "../../components/tables/TableHead";
import TableFooter from "../../components/tables/TableFooter";
import TableEmptyState from "../../components/tables/TableEmptyState";

const PAGE_SIZE = 10;

function CategoryImage({ category }) {
  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#ECEEF2] bg-[#F6F7FA]">
      {category.image ? (
        <img
          src={category.image}
          alt={category.name}
          className="h-full w-full object-cover"
        />
      ) : (
        <Folder size={20} className="text-pink-500" />
      )}
    </div>
  );
}

function MobileCategoryCard({
  category,
  productsCount,
  isUpdating,
  onEdit,
  onDelete,
  onToggleStatus,
}) {
  return (
    <article className="rounded-xl border border-[#E9EBF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      {/* 1. Header: الصورة + الاسم + الوصف + الحالة */}
      <div className="flex items-start gap-3">
        <CategoryImage category={category} />

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="truncate text-sm font-bold text-[#22252D]">
              {category.name}
            </h3>

            <div className="shrink-0">
              <CategoryStatus
                isActive={category.isActive}
                isLoading={isUpdating}
                onToggle={onToggleStatus}
              />
            </div>
          </div>

          <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#8A909E]">
            {category.description || "لا يوجد وصف"}
          </p>
        </div>
      </div>

      {/* 2. Footer: أيقونة المنتجات والعدد + أزرار التعديل والحذف */}
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#F2F4F7] pt-2.5">
        <div className="flex items-center gap-1.5 text-xs text-[#6B7280]">
          <Package size={15} className="text-[#8A909E]" />
          <span className="font-bold text-[#22252D]">{productsCount}</span>
          <span>منتج</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#374151] transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 active:scale-[0.99]"
          >
            <Pencil size={14} />
            <span>تعديل</span>
          </button>

          <button
            type="button"
            onClick={onDelete}
            aria-label={`حذف ${category.name}`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#6B7280] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 active:scale-[0.99]"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </article>
  );
}

// =========================
// MAIN TABLE
// =========================

export default function CategoriesTable({
  categories = [],
  getProductCount = () => 0,
  updatingCategories = {},
  onEdit = () => {},
  onDelete = () => {},
  onToggleStatus = () => {},
}) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(categories.length / PAGE_SIZE);

  useEffect(() => {
    setCurrentPage(1);
  }, [categories]);

  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedCategories = categories.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  return (
    <div className="w-full overflow-hidden rounded-xl border border-[#E9EBF0] bg-white">
      {categories.length === 0 ? (
        <TableEmptyState
          icon={FolderOpen}
          title="لا توجد تصنيفات"
          description="لم يتم العثور على تصنيفات مطابقة لبحثك أو الفلاتر المحددة."
        />
      ) : (
        <>
          {/* MOBILE VIEW */}
          <div className="w-full space-y-3 bg-[#F8F9FB] p-0 lg:hidden">
            {paginatedCategories.map((category) => {
              const productsCount = getProductCount(category.id);

              const isUpdating = Boolean(
                updatingCategories[String(category.id)],
              );

              return (
                <MobileCategoryCard
                  key={category.id}
                  category={category}
                  productsCount={productsCount}
                  isUpdating={isUpdating}
                  onEdit={() => onEdit(category)}
                  onDelete={() => onDelete(category)}
                  onToggleStatus={() => onToggleStatus(category.id)}
                />
              );
            })}
          </div>

          {/* DESKTOP VIEW */}
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-212.5 text-right">
              <TableHead
                columns={[
                  { label: "التصنيف" },
                  { label: "الرابط" },
                  { label: "المنتجات" },
                  { label: "الحالة" },
                  { label: "تاريخ الإضافة" },
                  { label: "الإجراءات", align: "center" },
                ]}
              />

              <tbody className="divide-y divide-[#F0F1F5]">
                {paginatedCategories.map((category) => {
                  const productsCount = getProductCount(category.id);

                  const isUpdating = Boolean(
                    updatingCategories[String(category.id)],
                  );

                  return (
                    <tr
                      key={category.id}
                      className="transition-colors hover:bg-[#FAFAFC]"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <CategoryImage category={category} />

                          <div className="min-w-0">
                            <p className="font-semibold text-[#22252D]">
                              {category.name}
                            </p>

                            <p className="mt-1 max-w-62.5 truncate text-xs text-[#A0A5B1]">
                              {category.description || "لا يوجد وصف"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-md bg-[#F5F6FA] px-2.5 py-1.5 text-xs text-[#777D8A]">
                          {category.slug}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <Package size={16} className="text-[#A0A5B1]" />

                          <span className="text-sm font-semibold text-[#22252D]">
                            {productsCount}
                          </span>

                          <span className="text-xs text-[#A0A5B1]">منتج</span>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <CategoryStatus
                          isActive={category.isActive}
                          isLoading={isUpdating}
                          onToggle={() => onToggleStatus(category.id)}
                        />
                      </td>

                      <td className="px-5 py-4">
                        <span className="text-xs text-[#777D8A]">
                          {category.createdAt
                            ? new Date(category.createdAt).toLocaleDateString(
                                "ar-EG",
                                {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                },
                              )
                            : "—"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center">
                          <button
                            type="button"
                            onClick={() => onEdit(category)}
                            title="تعديل التصنيف"
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#777D8A] transition hover:bg-blue-50 hover:text-blue-600"
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            type="button"
                            onClick={() => onDelete(category)}
                            title="حذف التصنيف"
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#777D8A] transition hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <TableFooter
            totalItems={categories.length}
            currentPage={currentPage}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </>
      )}
    </div>
  );
}
