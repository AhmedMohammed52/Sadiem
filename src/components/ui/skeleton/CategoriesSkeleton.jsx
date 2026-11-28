export default function CategoriesSkeleton() {
  return (
    <section className="category-ambient ambient-section ambient-section-reverse mx-auto max-w-7xl px-4 py-14 md:px-8 md:py-20">
      <div className="mb-8 text-center">
        <h2 className="font-display text-3xl font-bold md:text-4xl">
          تسوقي حسب احتياجك
        </h2>

        <p className="mt-2 text-muted-foreground">
          اختاري القسم اللي يناسبك واكتشفي منتجات سديم
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="aspect-4/5 animate-pulse rounded-xl bg-muted"
          />
        ))}
      </div>
    </section>
  );
}
