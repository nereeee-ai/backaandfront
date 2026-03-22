import { Suspense } from "react";
import { FilterPanel } from "@/components/FilterPanel";
import { Pagination } from "@/components/Pagination";
import { ProductList } from "@/components/ProductList";
import { SearchBar } from "@/components/SearchBar";

/** Главный экран каталога (в ТЗ — pages/HomePage.jsx; в Next.js папка `pages/` зарезервирована под маршруты). */
export function HomePage({ initialData, catalogParams }) {
  const { count, results } = initialData;
  const { limit } = catalogParams;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Каталог товаров
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Фильтры и сортировка синхронизируются с адресом страницы.
          </p>
        </div>
        <Suspense
          fallback={
            <div className="h-11 max-w-xl animate-pulse rounded-xl bg-slate-100" />
          }
        >
          <SearchBar />
        </Suspense>
      </div>
      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-slate-100" />}>
          <FilterPanel />
        </Suspense>
        <div>
          <ProductList products={results} />
          <Suspense fallback={null}>
            <Pagination count={count} limit={limit} />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
