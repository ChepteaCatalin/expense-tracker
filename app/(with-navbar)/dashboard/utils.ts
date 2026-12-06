import type { DashboardSearchParams } from "@/types/dashboard";
import { parseURLDate } from "@/utils/url";
import {
  differenceInCalendarMonths,
  format,
  isAfter,
  isSameDay,
  isValid,
  parseISO,
  startOfYear,
} from "date-fns";

// The charts query one row per month of the period, so its length is capped:
// otherwise a crafted URL could ask for thousands of years in one request.
const MAX_PERIOD_MONTHS = 20 * 12;

export function validSearchParams({ from, to }: DashboardSearchParams) {
  if (!from && !to) return true;

  const fromDate = parseURLDate(from);
  const toDate = parseURLDate(to);

  return (
    isValid(fromDate) &&
    isValid(toDate) &&
    (isAfter(toDate, fromDate) || isSameDay(toDate, fromDate)) &&
    differenceInCalendarMonths(toDate, fromDate) < MAX_PERIOD_MONTHS
  );
}

export function normalizedSearchParams(
  { from, to }: DashboardSearchParams,
  today = format(new Date(), "yyyy-MM-dd"),
): DashboardSearchParams {
  if (!from && !to)
    return {
      from: format(startOfYear(parseISO(today)), "yyyy-MM-dd"),
      to: today,
    };

  return { from, to };
}
