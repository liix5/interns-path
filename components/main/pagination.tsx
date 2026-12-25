"use client";

import clsx from "clsx";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { generatePagination } from "@/app/lib/utils";

export default function Pagination({ totalPages }: { totalPages: number }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentPage = Number(searchParams.get("page")) || 1;
  const allPages = generatePagination(currentPage, totalPages);

  const createPageURL = (pageNumber: number | string) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", pageNumber.toString());
    return `${pathname}?${params.toString()}`;
  };

  return (
    <nav
      aria-label="صفحات التجارب"
      data-pagination
      className="inline-flex"
    >
        <PaginationArrow
          direction="left"
          href={createPageURL(currentPage - 1)}
          isDisabled={currentPage <= 1}
        />

        <div className="flex -space-x-px">
          {allPages.map((page, index) => {
            let position: "first" | "last" | "single" | "middle" | undefined;

            if (index === 0) position = "first";
            if (index === allPages.length - 1) position = "last";
            if (allPages.length === 1) position = "single";
            if (page === "...") position = "middle";

            return (
              <PaginationNumber
                key={`${page}-${index}`}
                href={createPageURL(page)}
                page={page}
                position={position}
                isActive={currentPage === page}
              />
            );
          })}
        </div>

        <PaginationArrow
          direction="right"
          href={createPageURL(currentPage + 1)}
          isDisabled={currentPage >= totalPages}
        />
    </nav>
  );
}

function PaginationNumber({
  page,
  href,
  isActive,
  position,
}: {
  page: number | string;
  href: string;
  position?: "first" | "last" | "middle" | "single";
  isActive: boolean;
}) {
  const className = clsx(
    "flex h-10 w-10 items-center justify-center text-sm border",
    {
      "rounded-r-md": position === "first" || position === "single",
      "rounded-l-md": position === "last" || position === "single",
      "z-10 bg-primary border-primary text-primary-foreground": isActive,
      "hover:bg-secondary": !isActive && position !== "middle",
      "text-muted-foreground": position === "middle",
    }
  );

  return position === "middle" ? (
    <span aria-hidden="true" className={className}>
      {page}
    </span>
  ) : (
    <Link
      href={href}
      scroll={false}
      aria-label={`صفحة ${page}`}
      aria-current={isActive ? "page" : undefined}
      className={clsx(className, "focus-visible:z-20")}
    >
      {page}
    </Link>
  );
}

function PaginationArrow({
  href,
  direction,
  isDisabled,
}: {
  href: string;
  direction: "left" | "right";
  isDisabled?: boolean;
}) {
  const className = clsx(
    "flex h-10 w-10 items-center justify-center rounded-md border",
    {
      "text-muted-foreground opacity-50": isDisabled,
      "hover:bg-secondary": !isDisabled,
      "ml-2 md:mr-4": direction === "left",
      "mr-2 md:ml-4": direction === "right",
    }
  );

  const icon =
    direction === "left" ? (
      <ArrowRight className="w-4" />
    ) : (
      <ArrowLeft className="w-4" />
    );

  return isDisabled ? (
    <span aria-hidden="true" className={className}>
      {icon}
    </span>
  ) : (
    <Link
      className={className}
      href={href}
      scroll={false}
      aria-label={direction === "left" ? "الصفحة السابقة" : "الصفحة التالية"}
    >
      {icon}
    </Link>
  );
}
