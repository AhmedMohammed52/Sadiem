import {
  FilterBar,
  FilterSearch,
  FilterSelect,
} from "../../components/common/FilterBar";

export default function CategoryFilters({
  search,
  setSearch,
  status,
  setStatus,
  sort,
  setSort,
}) {
  const hasFilters =
    search.trim() !== "" || status !== "all" || sort !== "default";

  const resetFilters = () => {
    setSearch("");
    setStatus("all");
    setSort("default");
  };

  return (
    <FilterBar hasFilters={hasFilters} onReset={resetFilters}>
      <div className="w-full">
        <FilterSearch
          value={search}
          onChange={setSearch}
          placeholder="ابحث باسم التصنيف أو الرابط..."
        />
      </div>

      <div className="grid w-full grid-cols-2 gap-2 sm:contents">
        <FilterSelect
          value={status}
          onChange={setStatus}
          className="w-full sm:w-40"
          options={[
            { value: "all", label: "كل الحالات" },
            { value: "active", label: "نشط" },
            { value: "inactive", label: "غير نشط" },
          ]}
        />

        <FilterSelect
          value={sort}
          onChange={setSort}
          className="w-full sm:w-48"
          options={[
            { value: "default", label: "الترتيب الافتراضي" },
            { value: "name", label: "حسب الاسم" },
            { value: "products", label: "الأكثر منتجات" },
            { value: "products-asc", label: "الأقل منتجات" },
            { value: "newest", label: "الأحدث إضافة" },
          ]}
        />
      </div>
    </FilterBar>
  );
}
