export const getDefaultVariant = (variants = []) => {
  const activeVariants = (Array.isArray(variants) ? variants : []).filter(
    (variant) => variant?.isActive !== false,
  );

  const availableVariants = activeVariants.filter(
    (variant) => variant?.trackQuantity === false || Number(variant?.stock || 0) > 0,
  );

  const trackedVariants = availableVariants.filter(
    (variant) => variant?.trackQuantity !== false,
  );

  if (trackedVariants.length) {
    return trackedVariants.reduce((best, variant) =>
      !best || Number(variant.stock || 0) > Number(best.stock || 0)
        ? variant
        : best,
    null);
  }

  return availableVariants[0] || activeVariants[0] || null;
};

export const getVariantLabel = (variant) =>
  variant?.label ||
  [variant?.size, variant?.flavor].filter(Boolean).join(" - ");
