"use client";

import NavLink from "./NavLink";
import { CircleDollarSign } from "lucide-react";
import { localToday } from "@/utils/timezone";

export default function ExpensesNavLink() {
  return (
    <NavLink
      href={`/expenses/categories?month=${localToday()}`}
      Icon={CircleDollarSign}
      text="Expenses"
    />
  );
}
