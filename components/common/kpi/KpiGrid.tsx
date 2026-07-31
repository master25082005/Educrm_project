"use client";

import React from "react";
import KpiCard, { KpiCardProps } from "./KpiCard";

interface KpiGridProps {
  cards: KpiCardProps[];
  /** Number of columns. Defaults to 3. */
  columns?: 2 | 3 | 4 | 5 | 6;
  className?: string;
}

const colsMap: Record<number, string> = {
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
  5: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5",
  6: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6",
};

export default function KpiGrid({ cards, columns = 3, className = "" }: KpiGridProps) {
  const gridCols = colsMap[columns] ?? colsMap[3];

  return (
    <div className={`grid ${gridCols} gap-3 ${className}`}>
      {cards.map((card, idx) => (
        <KpiCard key={idx} {...card} />
      ))}
    </div>
  );
}
