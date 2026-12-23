"use client";
/** Admin Analytics loading. */
import { CardSkeleton, StatCardSkeleton } from "@/components/ui/Skeleton";

export default function AnalyticsLoading() {
  return (
    <div className="space-y-gridgap">
      <div className="grid gap-gridgap sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => <StatCardSkeleton key={i} />)}
      </div>
      <CardSkeleton lines={5} />
      <CardSkeleton lines={4} />
    </div>
  );
}
