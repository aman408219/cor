"use client";
/** BrokerForm.jsx - Add a broker or company agent with full details including KYC-related fields. */
import { useState } from "react";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import { addBroker } from "@/store/thunks";
import Modal from "@/components/ui/Modal";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import Textarea from "@/components/ui/Textarea";

export default function BrokerForm({ onClose }) {
  const dispatch = useDispatch();
  const [form, setForm] = useState({
    name: "", loginId: "", phone: "", password: "", role: "broker",
    companyName: "", reraNo: "", pan: "", address: "", bankDetails: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const set = (f) => (e) => { setForm((x) => ({ ...x, [f]: e.target.value })); setError(""); };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await dispatch(addBroker(form)).unwrap();
      toast.success(`${form.name} added.`);
      onClose();
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <Modal open onClose={onClose} title="Add broker" size="md">
      <form onSubmit={submit} noValidate className="space-y-4">
        {error && <p role="alert" className="rounded-item border border-status-red/30 bg-status-red/10 px-4 py-3 text-[15px] text-status-red">{error}</p>}

        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Full name" value={form.name} onChange={set("name")} className="sm:col-span-2" />
          <Input label="Login ID" value={form.loginId} onChange={set("loginId")} autoComplete="off" />
          <Input label="Password" type="password" value={form.password} onChange={set("password")} autoComplete="new-password" hint="At least 6 characters." />
          <Input label="Phone (optional)" type="tel" value={form.phone} onChange={set("phone")} />
          <Select label="Type" value={form.role} onChange={set("role")} options={[{ value: "broker", label: "External broker" }, { value: "agent", label: "Company agent" }]} />
        </div>

        <div className="border-t border-card-border pt-4">
          <p className="text-[13px] font-semibold uppercase tracking-wide text-ink-muted mb-3">Additional Details</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Company Name" value={form.companyName} onChange={set("companyName")} placeholder="Optional" />
            <Input label="RERA No" value={form.reraNo} onChange={set("reraNo")} placeholder="Optional" />
            <Input label="PAN" value={form.pan} onChange={set("pan")} placeholder="Optional" />
            <div className="sm:col-span-2">
              <Textarea label="Address" value={form.address} onChange={set("address")} placeholder="Optional" rows={2} />
            </div>
            <div className="sm:col-span-2">
              <Textarea label="Bank Details" value={form.bankDetails} onChange={set("bankDetails")} placeholder="Account number, IFSC, etc. (Optional)" rows={2} />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading} disabled={!form.name.trim() || !form.loginId.trim() || form.password.length < 6}>Add broker</Button>
        </div>
      </form>
    </Modal>
  );
}
