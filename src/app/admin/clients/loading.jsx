"use client";
import { TableSkeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return <div className="space-y-4"><TableSkeleton rows={8} /><TableSkeleton rows={4} /></div>;
}
