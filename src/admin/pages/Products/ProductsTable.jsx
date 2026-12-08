import { useEffect, useState } from "react";

import {
  Star,
  Pencil,
  Trash2,
  Package,
  Copy,
  CheckCircle2,
  Circle,
} from "lucide-react";

import { ProductStatus, StockStatus } from "./ProductStatus";

import TableHead from "../../components/tables/TableHead";
import TableFooter from "../../components/tables/TableFooter";
import TableEmptyState from "../../components/tables/TableEmptyState";

const PAGE_SIZE = 10;

// =========================
// PRODUCT IMAGE
// =========================

function ProductImage({ src, name, size = "h-14 w-14" }) {
  return (
    <div
      className={`flex ${size} shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#F5F6FA]`}
    >
      {src ? (
        <img src={src} alt={name} className="h-full w-full object-cover" />
      ) : (
        <Package size={22} className="text-[#A0A5B1]" />
      )}
    </div>
  );
}

// =========================
// MOBILE STATUS BUTTON
// =========================

function MobileStatusButton({
  active,
  activeLabel,
  inactiveLabel,
  onClick,
  loading,
  disabled = false,
  ariaLabel,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading || disabled}
      aria-label={ariaLabel}
      aria-busy={loading}
      className={`
        flex h-10 w-full items-center justify-center gap-1.5
        rounded-lg px-2 text-[11px] font-semibold
        transition-all duration-200
        disabled:cursor-wait disabled:opacity-50
        ${
          active
            ? "bg-[#EAF5ED] text-[#25834A] hover:bg-[#DDF0E3]"
            : "bg-[#F1F2F5] text-[#777D8A] hover:bg-[#E8E9ED]"
        }
      `}
    >
      {active ? <CheckCircle2 size={14} /> : <Circle size={14} />}

      {loading ? "جاري التحديث..." : active ? activeLabel : inactiveLabel}
    </button>
  );
}

// =========================
// MOBILE PRODUCT CARD
// =========================

function MobileProductCard({
  product,
  updatingProducts,
  onToggleFeatured,
  onToggleStock,
  onTogglePublished,
  onEdit,
  onDuplicate,
  onDelete,
}) {
  const isStockUpdating = Boolean(updatingProducts[`${product.id}:stock`]);

  const isPublishedUpdating = Boolean(
    updatingProducts[`${product.id}:published`],
  );

  const isFeaturedUpdating = Boolean(
    updatingProducts[`${product.id}:featured`],
  );

  const isAvailable = product.stock > 0;
  const isPublished = Boolean(product.isPublished);

  return (
    <div className="overflow-hidden rounded-xl border border-[#E9EBF0] bg-white p-3">
      {/* PRODUCT HEADER */}

      <div className="flex items-start justify-between gap-3">
        {/* IMAGE + DETAILS */}

        <div className="flex min-w-0 flex-1 items-start gap-3">
          <ProductImage
            src={product.image}
            name={product.name}
            size="h-14 w-14"
          />

          <div className="min-w-0 flex-1 pt-0.5">
            <h3 className="line-clamp-2 text-xs font-semibold leading-5 text-[#22252D]">
              {product.name}
            </h3>

            <p className="mt-1 truncate text-[10px] text-[#777D8A]">
              {product.categoryName || "غير محدد"}
            </p>

            {product.sku && (
              <p className="mt-1 truncate text-[10px] text-[#A0A5B1]">
                {product.sku}
              </p>
            )}
          </div>
        </div>

        {/* FEATURED */}

        <button
          type="button"
          disabled={isFeaturedUpdating}
          onClick={() => onToggleFeatured(product)}
          title="تغيير حالة المنتج المميز"
          aria-label={`تغيير تمييز ${product.name}`}
          aria-busy={isFeaturedUpdating}
          className={`
            flex h-9 w-9 shrink-0 items-center justify-center
            rounded-lg transition-all duration-200
            disabled:cursor-wait disabled:opacity-50
            ${
              product.isFeatured
                ? "bg-amber-50 text-amber-500"
                : "bg-[#F5F6F8] text-[#A0A5B1] hover:bg-amber-50 hover:text-amber-500"
            }
          `}
        >
          <Star size={18} fill={product.isFeatured ? "currentColor" : "none"} />
        </button>
      </div>

      {/* PRICE + STOCK */}

      <div className="mt-2 grid grid-cols-2 overflow-hidden rounded-lg border border-[#E9EBF0] bg-[#FAFAFC]">
        {/* PRICE */}
        <div className="min-w-0 border-l border-[#E9EBF0] px-3 py-1.5">
          <p className="text-[10px] text-[#A0A5B1]">السعر</p>

          <div className="mt-1 flex min-w-0 items-center gap-2">
            <span className="truncate text-xs font-bold text-[#22252D]">
              {Number(product.price || 0).toLocaleString("en-US")} ج.م
            </span>

            {product.oldPrice > 0 && (
              <span className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium text-[#C45B65] line-through">
                {Number(product.oldPrice).toLocaleString("en-US")} ج.م
              </span>
            )}
          </div>
        </div>
        {/* STOCK */}
        <div className="min-w-0 px-3 py-1.5">
          <p className="text-[10px] text-[#A0A5B1]">المخزون</p>

          <p className="mt-1 text-xs font-bold text-[#22252D]">
            {Number(product.stock || 0).toLocaleString("en-US")}
            <span className="mr-1 text-[10px] font-normal text-[#777D8A]">
              قطعة
            </span>
          </p>
        </div>
      </div>

      {/* AVAILABILITY + PUBLISH */}

      <div className="mt-2 grid grid-cols-2 gap-2">
        <MobileStatusButton
          active={isAvailable}
          activeLabel="متوفر"
          inactiveLabel="غير متوفر"
          onClick={() => onToggleStock(product)}
          loading={isStockUpdating}
          disabled={product.hasVariants}
          ariaLabel={`تغيير توفر ${product.name}`}
        />

        <MobileStatusButton
          active={isPublished}
          activeLabel="منشور"
          inactiveLabel="مسودة"
          onClick={() => onTogglePublished(product)}
          loading={isPublishedUpdating}
          ariaLabel={`تغيير حالة نشر ${product.name}`}
        />
      </div>

      {/* ACTIONS */}

      <div className="mt-3 flex items-center gap-2">
        {/* EDIT */}

        <button
          type="button"
          onClick={() => onEdit(product)}
          className="
            flex h-10 flex-1 items-center justify-center gap-2
            rounded-lg bg-[#4059E8] px-3
            text-xs font-semibold text-white
            transition hover:bg-[#3048D5]
          "
        >
          <Pencil size={14} />
          تعديل المنتج
        </button>

        {/* DUPLICATE */}

        <button
          type="button"
          onClick={() => onDuplicate(product)}
          title="نسخ المنتج"
          aria-label={`نسخ ${product.name}`}
          className="
            flex h-10 w-10 shrink-0 items-center justify-center
            rounded-lg bg-violet-50 text-violet-500
            transition hover:bg-violet-100
          "
        >
          <Copy size={16} />
        </button>

        {/* DELETE */}

        <button
          type="button"
          onClick={() => onDelete(product)}
          title="حذف المنتج"
          aria-label={`حذف ${product.name}`}
          className="
            flex h-10 w-10 shrink-0 items-center justify-center
            rounded-lg bg-red-50 text-red-500
            transition hover:bg-red-100
          "
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}

// =========================
// PRODUCTS TABLE
// =========================

export default function ProductsTable({
  products = [],
  updatingProducts = {},
  onToggleFeatured,
  onToggleStock,
  onTogglePublished,
  onEdit,
  onDuplicate,
  onDelete,
}) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(products.length / PAGE_SIZE);

  // CORRECT CURRENT PAGE

  useEffect(() => {
    if (currentPage > Math.max(totalPages, 1)) {
      setCurrentPage(Math.max(totalPages, 1));
    }
  }, [currentPage, totalPages]);

  // PAGINATION

  const paginatedProducts = products.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  return (
    <div className="overflow-hidden rounded-xl border border-[#E9EBF0] bg-white">
      {products.length === 0 ? (
        <TableEmptyState
          icon={Package}
          title="مفيش منتجات مطابقة"
          description="جرب تغير كلمة البحث أو الفلاتر."
        />
      ) : (
        <>
          {/* =========================
              MOBILE PRODUCT CARDS
          ========================= */}

          <div className="w-full space-y-3 bg-[#F8F9FB] p-0 lg:hidden">
            {paginatedProducts.map((product) => (
              <MobileProductCard
                key={product.id}
                product={product}
                updatingProducts={updatingProducts}
                onToggleFeatured={onToggleFeatured}
                onToggleStock={onToggleStock}
                onTogglePublished={onTogglePublished}
                onEdit={onEdit}
                onDuplicate={onDuplicate}
                onDelete={onDelete}
              />
            ))}
          </div>

          {/* =========================
              DESKTOP TABLE
          ========================= */}

          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-237.5 text-right">
              <TableHead
                columns={[
                  { label: "المنتج" },
                  { label: "التصنيف" },
                  { label: "السعر" },
                  { label: "المخزون" },
                  { label: "التوفر" },
                  { label: "النشر" },
                  { label: "منتج مميز" },
                  { label: "إجراءات", align: "center" },
                ]}
              />

              <tbody className="divide-y divide-[#F0F1F5]">
                {paginatedProducts.map((product) => {
                  const isStockUpdating = Boolean(
                    updatingProducts[`${product.id}:stock`],
                  );

                  const isPublishedUpdating = Boolean(
                    updatingProducts[`${product.id}:published`],
                  );

                  const isFeaturedUpdating = Boolean(
                    updatingProducts[`${product.id}:featured`],
                  );

                  return (
                    <tr
                      key={product.id}
                      className="transition-colors hover:bg-[#FAFAFC]"
                    >
                      {/* PRODUCT */}

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <ProductImage
                            src={product.image}
                            name={product.name}
                            size="h-12 w-12"
                          />

                          <div className="min-w-0">
                            <p className="max-w-52 truncate text-xs font-semibold text-[#22252D]">
                              {product.name}
                            </p>

                            <p className="mt-1 text-[10px] text-[#A0A5B1]">
                              {product.sku}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* CATEGORY */}

                      <td className="px-4 py-4 text-xs text-[#777D8A]">
                        {product.categoryName || "غير محدد"}
                      </td>

                      {/* PRICE */}

                      <td className="px-4 py-4">
                        <p className="text-xs font-semibold text-[#22252D]">
                          {product.price.toLocaleString("en-US")} ج.م
                        </p>

                        {product.oldPrice && (
                          <p className="mt-1 text-[10px] text-[#A0A5B1] line-through">
                            {product.oldPrice.toLocaleString("en-US")} ج.م
                          </p>
                        )}
                      </td>

                      {/* STOCK */}

                      <td className="px-4 py-4 text-xs font-semibold text-[#22252D]">
                        {product.stock}
                      </td>

                      {/* AVAILABILITY */}

                      <td className="px-4 py-4">
                        <button
                          type="button"
                          disabled={isStockUpdating || product.hasVariants}
                          onClick={() => onToggleStock(product)}
                          className={`
                            inline-flex items-center rounded-md
                            transition-all duration-200
                            ${
                              isStockUpdating
                                ? "cursor-wait opacity-50"
                                : "hover:opacity-80"
                            }
                          `}
                          title={product.hasVariants ? "إدارة توفر كل اختيار من تعديل المنتج" : "تغيير حالة التوفر"}
                          aria-label={`تغيير توفر ${product.name}`}
                          aria-busy={isStockUpdating}
                        >
                          <StockStatus stock={product.stock} />
                        </button>
                      </td>

                      {/* PUBLISH STATUS */}

                      <td className="px-4 py-4">
                        <button
                          type="button"
                          disabled={isPublishedUpdating}
                          onClick={() => onTogglePublished(product)}
                          className={`
                            inline-flex items-center rounded-md
                            transition-all duration-200
                            ${
                              isPublishedUpdating
                                ? "cursor-wait opacity-50"
                                : "hover:opacity-80"
                            }
                          `}
                          title="تغيير حالة النشر"
                          aria-label={`تغيير حالة نشر ${product.name}`}
                          aria-busy={isPublishedUpdating}
                        >
                          <ProductStatus isPublished={product.isPublished} />
                        </button>
                      </td>

                      {/* FEATURED */}

                      <td className="px-4 py-4">
                        <button
                          type="button"
                          disabled={isFeaturedUpdating}
                          onClick={() => onToggleFeatured(product)}
                          className={`
                            flex h-9 w-9 items-center justify-center
                            rounded-lg transition-all duration-200
                            disabled:cursor-wait
                            ${
                              product.isFeatured
                                ? "bg-amber-50 text-amber-500"
                                : "bg-gray-50 text-gray-300 hover:bg-amber-50 hover:text-amber-500"
                            }
                            ${isFeaturedUpdating ? "scale-95 opacity-50" : ""}
                          `}
                          title="تغيير حالة المنتج المميز"
                          aria-label={`تغيير تمييز ${product.name}`}
                          aria-busy={isFeaturedUpdating}
                        >
                          <Star
                            size={17}
                            fill={product.isFeatured ? "currentColor" : "none"}
                          />
                        </button>
                      </td>

                      {/* ACTIONS */}

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-2">
                          {/* EDIT */}

                          <button
                            type="button"
                            onClick={() => onEdit(product)}
                            title="تعديل المنتج"
                            aria-label={`تعديل ${product.name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-500 transition hover:bg-blue-100"
                          >
                            <Pencil size={15} />
                          </button>

                          {/* DUPLICATE */}

                          <button
                            type="button"
                            onClick={() => onDuplicate(product)}
                            title="نسخ المنتج"
                            aria-label={`نسخ ${product.name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-violet-500 transition hover:bg-violet-100"
                          >
                            <Copy size={15} />
                          </button>

                          {/* DELETE */}

                          <button
                            type="button"
                            onClick={() => onDelete(product)}
                            title="حذف المنتج"
                            aria-label={`حذف ${product.name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-500 transition hover:bg-red-100"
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

          {/* PAGINATION */}

          <TableFooter
            totalItems={products.length}
            currentPage={currentPage}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </>
      )}
    </div>
  );
}
