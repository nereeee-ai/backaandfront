"use client";

import { useEffect } from "react";

export default function Error({ error, reset }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
      <h1 className="text-xl font-bold text-slate-900">Не удалось загрузить данные</h1>
      <p className="mt-2 text-sm text-slate-600">
        Проверьте, что API запущен и переменная NEXT_PUBLIC_API_URL указана верно.
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-6 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
      >
        Повторить
      </button>
    </main>
  );
}
