"use client";

import { useEffect, useRef } from "react";
import { announce } from "@/components/live-announcer";

/** Tells screen reader users when search, filters or pagination change the list,
 *  and moves focus to the top of the list when the page number changes. */
export default function ResultsAnnouncer({
  message,
  page,
}: {
  message: string;
  page: number;
}) {
  const previous = useRef({ message, page });

  useEffect(() => {
    if (previous.current.message === message) return;
    // Search and filters reset the page to 1 but keep focus where the user is
    const usedPagination =
      previous.current.page !== page &&
      !!document.activeElement?.closest("[data-pagination]");
    previous.current = { message, page };

    announce(message);
    // The clicked link may already be gone from the page, leaving focus on body
    if (usedPagination || document.activeElement === document.body) {
      const heading = document.getElementById("experiences-heading");
      heading?.focus({ preventScroll: true });
      heading?.scrollIntoView({ block: "start" });
    }
  }, [message, page]);

  return null;
}
