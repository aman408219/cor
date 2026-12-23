"use client";
/** pipeline/page.jsx - Kanban pipeline board showing clients by stage. */
import PageHeader from "@/components/ui/PageHeader";
import PipelineBoard from "@/components/admin/PipelineBoard";

export default function PipelinePage() {
  return (
    <div>
      <PageHeader title="Pipeline" subtitle="Clients by deal stage." />
      <PipelineBoard />
    </div>
  );
}
