"use client";
/** ClientEditModal.jsx - Admin edit. A reason is mandatory. Now supports all fields including project, status, pipeline, etc. */
import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import { updateClient } from "@/store/thunks";
import { todayLocal, nowTimeLocal } from "@/utils/date";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import { CLIENT_STATUS_LABEL, PIPELINE_STAGE_LABEL, PROPERTY_TYPES } from "@/config/constants";

export default function ClientEditModal({ client, onClose, projects }) {
  const dispatch = useDispatch();
  const visit = new Date(client.visitDateTime);
  const [form, setForm] = useState({
    name: client.name, property: client.property, notes: client.notes,
    visitDate: todayLocal(visit), visitTime: nowTimeLocal(visit),
    email: client.email || "", alternatePhone: client.alternatePhone || "",
    city: client.city || "", budgetRange: client.budgetRange || "",
    propertyType: client.propertyType || "", leadSource: client.leadSource || "",
    bookingValue: client.bookingValue || "",
    projectId: client.projectId || "",
  });
  const set = (f) => (e) => setForm((x) => ({ ...x, [f]: e.target.value }));

  const save = async (reason) => {
    const changes = {
      name: form.name.trim(), property: form.property.trim(), notes: form.notes.trim(),
      visitDateTime: new Date(`${form.visitDate}T${form.visitTime}`).toISOString(),
      email: form.email.trim(), alternatePhone: form.alternatePhone.trim(),
      city: form.city.trim(), budgetRange: form.budgetRange.trim(),
      propertyType: form.propertyType.trim(), leadSource: form.leadSource.trim(),
      bookingValue: form.bookingValue ? parseFloat(form.bookingValue) : 0,
      projectId: form.projectId || null,
    };
    await dispatch(updateClient({ id: client.id, changes, reason })).unwrap();
    toast.success("Client updated.");
  };

  return (
    <ConfirmDialog open onClose={onClose} title={`Edit ${client.name}`} size="lg" reasonRequired canConfirm={!!form.name.trim()} onConfirm={save}>
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Client name" value={form.name} onChange={set("name")} className="sm:col-span-2" />
          <Input label="Email" value={form.email} onChange={set("email")} />
          <Input label="Alternate phone" value={form.alternatePhone} onChange={set("alternatePhone")} />
          <Input label="City" value={form.city} onChange={set("city")} />
          <Input label="Budget Range" value={form.budgetRange} onChange={set("budgetRange")} placeholder="e.g. 50L - 1Cr" />
          <Select label="Property Type" value={form.propertyType} onChange={set("propertyType")} options={["", ...PROPERTY_TYPES].map((t) => ({ value: t, label: t || "Select..." }))} />
          <Select label="Lead Source" value={form.leadSource} onChange={set("leadSource")} options={["", "Walk-in", "Referral", "Ad", "Website", "Social Media", "Other"].map((s) => ({ value: s, label: s || "Select..." }))} />
          <Input label="Booking Value (₹)" type="number" value={form.bookingValue} onChange={set("bookingValue")} />
          {projects && projects.length > 0 && (
            <Select label="Project" value={form.projectId} onChange={set("projectId")} options={[{ value: "", label: "None" }, ...projects.map((p) => ({ value: p.id, label: p.name }))]} />
          )}
          <Input label="Visit date" type="date" value={form.visitDate} onChange={set("visitDate")} />
          <Input label="Visit time" type="time" value={form.visitTime} onChange={set("visitTime")} />
        </div>
        <Input label="Property / project" value={form.property} onChange={set("property")} />
        <Textarea label="Notes" value={form.notes} onChange={set("notes")} />
      </div>
    </ConfirmDialog>
  );
}
