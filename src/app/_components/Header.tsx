"use client";

import { useReload } from "@/app/_contexts/ReloadContext";

export default function Header() {
  const { triggerReload } = useReload();

  const handleReload = async () => {
    try {
      triggerReload();
    } catch (error) {
      if (error instanceof Error) {
        console.error(error.message);
      } else {
        console.error("イシューの取得に失敗しました。");
      }
    }
  };
  return (
    <header className="p-4 border-b border-gray-200 bg-gray-100">
      <div className="flex items-center justify-between max-w-[960px] mx-auto">
        <span className="text-lg font-semibold">Issue Finder</span>
        <button
          type="button"
          onClick={handleReload}
          className="border border-gray-200 rounded-sm px-4 py-1 cursor-pointer hover:bg-gray-100"
        >
          Reload
        </button>
      </div>
    </header>
  );
}
