"use client";
/** ProjectForm.jsx - Create/edit form for projects (basic info, pricing, RERA & timeline, description, amenities). */
import { useState } from "react";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import Textarea from "@/components/ui/Textarea";
import { PROPERTY_TYPES, PROJECT_STATUS, PROJECT_STATUS_LABEL, PROJECT_FACING, AMENITIES_LIST } from "@/config/constants";

export default function ProjectForm({ project, onSubmit, onCancel }) {
  const [form, setForm] = useState(() => {
    const p = project || {};
    return {
      name: p.name || "", location: p.location || "", city: p.city || "", state: p.state || "", country: p.country || "India",
      type: p.type || PROPERTY_TYPES[0], status: p.status || PROJECT_STATUS.ACTIVE, facing: p.facing || "",
      priceRange: p.priceRange || "", startingPrice: p.startingPrice || "",
      reraNo: p.reraNo || "",
      launchDate: p.launchDate ? p.launchDate.slice(0, 10) : "", possessionDate: p.possessionDate ? p.possessionDate.slice(0, 10) : "",
      description: p.description || "",
      amenities: Array.isArray(p.amenities) ? p.amenities : [],
    };
  });

  const [errors, setErrors] = useState({});
  const set = (field) => (e) => { setForm((f) => ({ ...f, [field]: e.target.value })); setErrors((x) => ({ ...x, [field]: "" })); };
  const toggleAmenity = (a) => setForm((f) => ({ ...f, amenities: f.amenities.includes(a) ? f.amenities.filter((x) => x !== a) : [...f.amenities, a] }));

  const validate = () => {
    const fields = {};
    if (!form.name.trim()) fields.name = "Project name is required.";
    if (!form.location.trim()) fields.location = "Location is required.";
    return fields;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onSubmit({
      ...form,
      configurations: [],
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-3xl">
      {/* ─── Basic Info ─── */}
      <Card>
        <h3 className="text-item-title font-serif mb-3">Basic Information</h3>
        <div className="space-y-4">
          <Input label="Project Name *" value={form.name} onChange={set("name")} error={errors.name} placeholder="e.g. Emperium Premio" autoFocus />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Location *" value={form.location} onChange={set("location")} error={errors.location} placeholder="e.g. Sector 37C, Gurugram" />
            <Input label="City" value={form.city} onChange={set("city")} placeholder="Gurugram" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input label="State" value={form.state} onChange={set("state")} placeholder="Haryana" />
            <Input label="Country" value={form.country} onChange={set("country")} placeholder="India" />
            <Select label="Property Type" value={form.type} onChange={set("type")} options={PROPERTY_TYPES.map((t) => ({ value: t, label: t }))} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select label="Status" value={form.status} onChange={set("status")} options={Object.entries(PROJECT_STATUS_LABEL).map(([k, v]) => ({ value: k, label: v }))} />
            <Select label="Facing" value={form.facing} onChange={set("facing")} options={[{ value: "", label: "Select facing" }, ...PROJECT_FACING.map((f) => ({ value: f, label: f }))]} />
          </div>
        </div>
      </Card>

      {/* ─── Pricing ─── */}
      <Card>
        <h3 className="text-item-title font-serif mb-3">Pricing</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Price Range" value={form.priceRange} onChange={set("priceRange")} placeholder="e.g. ₹30L - ₹80L" />
          <Input label="Starting Price" value={form.startingPrice} onChange={set("startingPrice")} placeholder="e.g. ₹30L onwards" />
        </div>
      </Card>

      {/* ─── RERA & Dates ─── */}
      <Card>
        <h3 className="text-item-title font-serif mb-3">RERA &amp; Timeline</h3>
        <Input label="RERA Number" value={form.reraNo} onChange={set("reraNo")} placeholder="e.g. HARYERA100123" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3">
          <Input label="Launch Date" type="date" value={form.launchDate} onChange={set("launchDate")} />
          <Input label="Possession Date" type="date" value={form.possessionDate} onChange={set("possessionDate")} />
        </div>
      </Card>

      {/* ─── Description ─── */}
      <Card>
        <h3 className="text-item-title font-serif mb-3">Description</h3>
        <Textarea label="Project Description" value={form.description} onChange={set("description")} placeholder="Detailed project description..." rows={5} />
      </Card>

      {/* ─── Amenities ─── */}
      <Card>
        <h3 className="text-item-title font-serif mb-3">Amenities</h3>
        <p className="text-[13px] text-ink-muted mb-3">Select all amenities available in this project.</p>
        <div className="flex flex-wrap gap-2">
          {AMENITIES_LIST.map((a) => (
            <button key={a} type="button" onClick={() => toggleAmenity(a)} className={`rounded-pill border px-3 py-1.5 text-[13px] transition ${form.amenities.includes(a) ? "border-gold bg-gold/10 text-gold font-medium" : "border-card-border bg-page text-ink-muted hover:border-gold/50"}`}>
              {a}
            </button>
          ))}
        </div>
        {form.amenities.length > 0 && (
          <p className="text-[12px] text-ink-muted mt-2">{form.amenities.length} selected</p>
        )}
      </Card>

      {/* ─── Actions ─── */}
      <div className="flex gap-3">
        <Button type="submit" className="flex-1">{project ? "Update Project" : "Create Project"}</Button>
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}
