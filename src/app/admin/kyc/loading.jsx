"use client";
/** admin/kyc/loading.jsx - Skeleton for KYC queue page. */
import { StatCardSkeleton, CardSkeleton } from "@/components/ui/Skeleton";

export default function KycLoading() {
  return (
    <div className="space-y-gridgap">
      <CardSkeleton lines={2} />
      <div className="grid gap-gridgap sm:grid-cols-3">
        {[1, 2, 3].map((i) => <StatCardSkeleton key={i} />)}
      </div>
      <CardSkeleton lines={5} />
      <CardSkeleton lines={4} />
    </div>
  );
}
