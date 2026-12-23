"use client";
/** ClientFilters.jsx - Search, broker, source, status, pipeline stage and date-range filters for the admin clients table. */
import SearchInput from "@/components/ui/SearchInput";
import Select from "@/components/ui/Select";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { CLIENT_STATUS_LABEL, PIPELINE_STAGE_LABEL } from "@/config/constants";

const STATUS_OPTIONS = [{ value: "", label: "All statuses" }, ...Object.entries(CLIENT_STATUS_LABEL).map(([k, v]) => ({ value: k, label: v }))];
const STAGE_OPTIONS = [{ value: "", label: "All stages" }, ...Object.entries(PIPELINE_STAGE_LABEL).map(([k, v]) => ({ value: k, label: v }))];

export default function ClientFilters({ filters, setFilter, onReset, brokerOptions, onSearch }) {
  return (
    <div className="mb-4 space-y-3">
      <SearchInput onSearch={onSearch} placeholder="Search by client name or phone" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <Select label="Broker" value={filters.broker} onChange={(e) => setFilter("broker", e.target.value)}
          options={[{ value: "", label: "All owners" }, ...brokerOptions]} />
        <Select label="Source" value={filters.source} onChange={(e) => setFilter("source", e.target.value)}
          options={[{ value: "", label: "All sources" }, { value: "Broker", label: "Broker" }, { value: "Direct", label: "Direct" }]} />
        <Select label="Status" value={filters.status} onChange={(e) => setFilter("status", e.target.value)} options={STATUS_OPTIONS} />
        <Select label="Stage" value={filters.stage} onChange={(e) => setFilter("stage", e.target.value)} options={STAGE_OPTIONS} />
        <Input label="From" type="date" value={filters.from} onChange={(e) => setFilter("from", e.target.value)} />
        <Input label="To" type="date" value={filters.to} onChange={(e) => setFilter("to", e.target.value)} />
      </div>
      <div className="flex justify-end">
        <Button variant="secondary" onClick={onReset}>Reset filters</Button>
      </div>
    </div>
  );
}
