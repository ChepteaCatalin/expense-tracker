"use client";

import dynamic from "next/dynamic";
import { Spinner } from "@/components/ui/spinner";

const loadDateRangeForm = () => import("./DateRangeForm");

/** Starts loading the form, e.g. once the pointer reaches the button that opens it. */
export function preloadDateRangeForm() {
  void loadDateRangeForm();
}

// The form is only needed once a date range popover opens, so it, its calendar
// and their libraries (react-hook-form, zod, react-day-picker) are loaded then
// instead of with the page.
const LazyDateRangeForm = dynamic(loadDateRangeForm, {
  ssr: false,
  loading: () => (
    <div className="flex h-40 w-56 items-center justify-center">
      <Spinner />
    </div>
  ),
});

export default LazyDateRangeForm;
