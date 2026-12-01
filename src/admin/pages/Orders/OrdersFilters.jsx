import {
  FilterBar,
  FilterSearch,
  FilterSelect,
} from "../../components/common/FilterBar";

import { ORDER_STATUSES, PAYMENT_METHODS } from "../../data/order";

export default function OrdersFilters({
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  paymentFilter,
  setPaymentFilter,
}) {
  const hasFilters =
    search.trim() !== "" || statusFilter !== "all" || paymentFilter !== "all";

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setPaymentFilter("all");
  };

  return (
    <FilterBar hasFilters={hasFilters} onReset={resetFilters}>
      {/* SEARCH */}
      <div className="w-full">
        <FilterSearch
          value={search}
          onChange={setSearch}
          placeholder="ابحث برقم الطلب أو اسم العميل أو الهاتف..."
        />
      </div>

      {/* FILTERS */}
      <div className="grid w-full grid-cols-2 gap-2 sm:contents">
        <FilterSelect
          value={statusFilter}
          onChange={setStatusFilter}
          options={ORDER_STATUSES}
          className="w-full sm:w-40"
        />

        <FilterSelect
          value={paymentFilter}
          onChange={setPaymentFilter}
          options={PAYMENT_METHODS}
          className="w-full sm:w-44"
        />
      </div>
    </FilterBar>
  );
}
