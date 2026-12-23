"use client";
/** RegisterForm.jsx - Registers a client. Prefilled from ?phone=&name= (from Check). Handles validation, duplicates and the proof screen. */
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useDispatch } from "react-redux";
import { FilePlus2 } from "lucide-react";
import toast from "react-hot-toast";
import { registerClient } from "@/store/thunks";
import { useAuth } from "@/hooks/useAuth";
import { todayLocal, nowTimeLocal } from "@/utils/date";
import { PIPELINE_STAGE_LABEL, PROPERTY_TYPES, COUNTRY_CODES, STORAGE_KEYS } from "@/config/constants";
import { AppError } from "@/services/errors";
import { storage } from "@/services/storage";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import DuplicateBlockedCard from "./DuplicateBlockedCard";
import RaiseDisputeDialog from "./RaiseDisputeDialog";
import RegistrationProofCard from "./RegistrationProofCard";

const blank = (params) => ({
  name: params?.get("name") || "", phone: "", phoneCc: "+91",
  email: "", alternatePhone: "", alternatePhoneCc: "+91",
  city: "", budgetRange: "", propertyType: "", leadSource: "Walk-in",
  visitDate: "", visitTime: "", projectId: "", property: "", notes: "",
  pipelineStage: "lead", tags: "", nextFollowUp: "",
});

export default function RegisterForm() {
  const params = useSearchParams();
  const dispatch = useDispatch();
  const { user } = useAuth();
  const [form, setForm] = useState(() => blank(params));
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [duplicate, setDuplicate] = useState(null);
  const [proof, setProof] = useState(null);
  const [raiseFor, setRaiseFor] = useState(null);
  const [projects, setProjects] = useState(() => storage.get(STORAGE_KEYS.projects, []));

  // Refresh projects from storage on mount (handles tab sync)
  useEffect(() => {
    const stored = storage.get(STORAGE_KEYS.projects, []);
    setProjects(stored);
  }, []);

  // Prefill name from search params if present
  useEffect(() => {
    const nameParam = params.get("name");
    const phoneParam = params.get("phone");
    if (nameParam || phoneParam) {
      setForm((f) => ({
        ...f,
        name: nameParam || f.name,
        phone: phoneParam ? (phoneParam.startsWith("+") ? phoneParam : phoneParam) : f.phone,
      }));
    }
    setForm((f) => ({ ...f, visitDate: f.visitDate || todayLocal(), visitTime: f.visitTime || nowTimeLocal() }));
  }, [params]);

  const set = (field) => (e) => { setForm((f) => ({ ...f, [field]: e.target.value })); setErrors((x) => ({ ...x, [field]: "" })); setDuplicate(null); };

  const reset = () => {
    setProof(null); setDuplicate(null); setRaiseFor(null); setErrors({});
    setForm({ ...blank(), visitDate: todayLocal(), visitTime: nowTimeLocal() });
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setDuplicate(null);
    try {
      const fields = {};
      if (!form.name?.trim()) fields.name = "Client name is required.";
      if (!form.city?.trim()) fields.city = "City is required.";
      const phoneDigits = String(form.phone).replace(/\D/g, "");
      if (phoneDigits.length < 10) fields.phone = "Enter a valid 10-digit phone number.";
      if (form.alternatePhone && String(form.alternatePhone).replace(/\D/g, "").length < 10) fields.alternatePhone = "Enter a valid 10-digit number.";
      if (!form.visitDate) fields.visitDate = "Visit date is required.";
      if (!form.visitTime) fields.visitTime = "Visit time is required.";
      if (Object.keys(fields).length) throw new AppError("VALIDATION", "Please fix the highlighted fields.", { fields });

      setProof(await dispatch(registerClient({
        ...form,
        phone: phoneDigits,
        phoneCc: form.phoneCc,
        alternatePhone: form.alternatePhone ? String(form.alternatePhone).replace(/\D/g, "") : "",
        alternatePhoneCc: form.alternatePhoneCc,
      })).unwrap());
    } catch (err) {
      if (err.code === "DUPLICATE") setDuplicate(err.owner);
      else if (err.code === "VALIDATION" && err.fields) setErrors(err.fields);
      else toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (proof) return <RegistrationProofCard client={proof} registeredBy={user.name} onAnother={reset} />;

  const projectOptions = [{ value: "", label: "Select project" }, ...projects.map((p) => ({ value: p.id, label: p.name }))];
  const ccOptions = COUNTRY_CODES.map((c) => ({ value: c.value, label: `${c.flag} ${c.label}` }));

  return (
    <>
      {duplicate && <DuplicateBlockedCard owner={duplicate} onCreateDispute={() => setRaiseFor(duplicate)} />}
      <Card>
        <form onSubmit={submit} noValidate className="space-y-4">
          {/* Name + Phone with CC */}
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Client name *" value={form.name} onChange={set("name")} error={errors.name} autoComplete="off" />
            <div>
              <label className="mb-1.5 block text-stat-label text-ink">Phone number *</label>
              <div className="flex gap-2">
                <Select options={ccOptions} value={form.phoneCc} onChange={set("phoneCc")} className="!w-24 shrink-0" />
                <Input type="tel" inputMode="tel" value={form.phone} onChange={set("phone")} error={errors.phone} placeholder="98765 43210" className="flex-1" />
              </div>
            </div>
          </div>
          {/* Email + Alternate Phone with CC */}
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Email" type="email" value={form.email} onChange={set("email")} placeholder="client@example.com" />
            <div>
              <label className="mb-1.5 block text-stat-label text-ink">Alternate Phone</label>
              <div className="flex gap-2">
                <Select options={ccOptions} value={form.alternatePhoneCc} onChange={set("alternatePhoneCc")} className="!w-24 shrink-0" />
                <Input type="tel" inputMode="tel" value={form.alternatePhone} onChange={set("alternatePhone")} error={errors.alternatePhone} placeholder="98765 43210" className="flex-1" />
              </div>
            </div>
          </div>
          {/* City + Budget + Property Type */}
          <div className="grid gap-4 sm:grid-cols-3">
            <Input label="City *" value={form.city} onChange={set("city")} error={errors.city} placeholder="Gurugram" />
            <Input label="Budget Range" value={form.budgetRange} onChange={set("budgetRange")} placeholder="₹50L - ₹1Cr" />
            <Select label="Property Type" value={form.propertyType} onChange={set("propertyType")} options={[{ value: "", label: "Select type" }, ...PROPERTY_TYPES.map((t) => ({ value: t, label: t }))]} />
          </div>
          {/* Lead Source + Visit Date + Visit Time */}
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Lead Source" value={form.leadSource} onChange={set("leadSource")} options={["Walk-in", "Referral", "Ad", "Website", "Social Media"].map((s) => ({ value: s, label: s }))} />
            <Input label="Visit date *" type="date" value={form.visitDate} onChange={set("visitDate")} error={errors.visitDate} />
            <Input label="Visit time *" type="time" value={form.visitTime} onChange={set("visitTime")} error={errors.visitTime} />
          </div>
          {/* Project dropdown + Property text */}
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Project" value={form.projectId} onChange={(e) => { setForm((f) => ({ ...f, projectId: e.target.value, property: e.target.value ? projects.find((p) => p.id === e.target.value)?.name || f.property : "" })); }} options={projectOptions} />
            <Input label="Property / Unit" value={form.property} onChange={set("property")} placeholder="e.g. Unit 405, 3BHK" />
          </div>
          {/* Pipeline + Tags */}
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Pipeline stage" value={form.pipelineStage} onChange={set("pipelineStage")} options={Object.entries(PIPELINE_STAGE_LABEL).map(([k, v]) => ({ value: k, label: v }))} />
            <Input label="Tags (comma separated)" value={form.tags} onChange={set("tags")} placeholder="hot, nri, referral" />
          </div>
          <Input label="Follow-up date" type="date" value={form.nextFollowUp} onChange={set("nextFollowUp")} />
          <Textarea label="Notes" value={form.notes} onChange={set("notes")} />
          <p className="text-meta text-ink-muted">The registration time is recorded automatically when you submit.</p>
          <Button type="submit" icon={FilePlus2} loading={loading}>Register client</Button>
        </form>
      </Card>
      {raiseFor && <RaiseDisputeDialog owner={raiseFor} onClose={() => setRaiseFor(null)} />}
    </>
  );
}
