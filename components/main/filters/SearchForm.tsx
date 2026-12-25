// components/main/filters/SearchForm.tsx
"use client";

import { Search } from "lucide-react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useDebouncedCallback } from "use-debounce";

export default function SearchForm() {
  const searchParams = useSearchParams();
  const { replace } = useRouter();
  const pathname = usePathname();

  const handleSearch = useDebouncedCallback((term) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", "1");

    if (term) {
      params.set("q", term);
    } else {
      params.delete("q");
    }
    replace(`${pathname}?${params.toString()}`);
  }, 300);

  return (
    <div role="search" className="flex gap-3">
      <label htmlFor="experience-search" className="sr-only">
        ابحث في التجارب
      </label>
      <input
        id="experience-search"
        type="search"
        name="q"
        defaultValue={searchParams.get("q") ?? ""}
        onChange={(e) => {
          handleSearch(e.target.value);
        }}
        placeholder="ابحث في التجارب..."
        className="border border-input w-73 rounded-md py-2 pr-3 pl-9 placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
      />
      <Search className="absolute size-4 mt-3 mr-66 text-muted-foreground pointer-events-none" />
    </div>
  );
}
