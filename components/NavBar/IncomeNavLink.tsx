"use client";

import NavLink from "./NavLink";
import { HandCoins } from "lucide-react";
import { localToday } from "@/utils/timezone";

export default function IncomeNavLink() {
  return (
    <NavLink
      href={`/incomes/categories?month=${localToday()}`}
      Icon={HandCoins}
      text="Income"
    />
  );
}
