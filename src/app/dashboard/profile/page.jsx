"use client";
/** dashboard/profile/page.jsx - Broker profile view with KYC submission form. */
import { useMemo, useState } from "react";
import { ShieldCheck, UserCog } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import StatCard from "@/components/ui/StatCard";
import Button from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import { selectMyClients } from "@/store/selectors";
import { useSelector, useDispatch } from "react-redux";
import { setUser } from "@/store/slices/authSlice";
import { formatDateTime } from "@/utils/date";
import { KYC_STATUS_LABEL, KYC_STATUS_TONE, KYC_STATUS } from "@/config/constants";
import { fieldClass } from "@/components/ui/Input";
import { submitKyc } from "@/store/thunks";
import toast from "react-hot-toast";

export default function DashboardProfilePage() {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const myClients = useSelector(selectMyClients);
  const [showKycForm, setShowKycForm] = useState(false);
  const [kycForm, setKycForm] = useState({ reraNo: user?.reraNo || "", pan: user?.pan || "", address: user?.address || "", bankDetails: user?.bankDetails || "" });
  const [submitting, setSubmitting] = useState(false);

  const stats = useMemo(() => ({
    total: myClients.length,
    active: myClients.filter((c) => c.status === "active").length,
    cold: myClients.filter((c) => c.status === "cold_lead").length,
    converted: myClients.filter((c) => c.status === "converted").length,
  }), [myClients]);

  const handleKycSubmit = async () => {
    if (!kycForm.reraNo.trim() || !kycForm.pan.trim() || !kycForm.address.trim() || !kycForm.bankDetails.trim()) {
      toast.error("All KYC fields are required.");
      return;
    }
    setSubmitting(true);
    try {
      const updated = await dispatch(submitKyc(kycForm)).unwrap();
      setUser(updated);
      toast.success("KYC submitted! Waiting for admin verification.");
      setShowKycForm(false);
    } catch (e) {
      toast.error(e.message || "Failed to submit KYC.");
    } finally {
      setSubmitting(false);
    }
  };

  const isKycEditable = !user || user.kycStatus === KYC_STATUS.REJECTED || user.kycStatus === KYC_STATUS.PENDING;

  return (
    <div>
      <PageHeader title="My Profile" subtitle="Your account details and activity.">
        <div className="flex items-center gap-3">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-sidebar text-xl font-bold text-white">
            {user?.name?.[0]?.toUpperCase()}
          </span>
          <div>
            <p className="text-[18px] font-semibold">{user?.name}</p>
            <p className="text-[14px] text-ink-muted capitalize">{user?.role}</p>
          </div>
        </div>
      </PageHeader>

      <div className="grid gap-gridgap sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <StatCard label="Total Clients" value={stats.total} icon={UserCog} tone="blue" />
        <StatCard label="Active" value={stats.active} icon={null} tone="green" />
        <StatCard label="Cold Leads" value={stats.cold} icon={null} tone="amber" />
        <StatCard label="Converted" value={stats.converted} icon={null} tone="blue" />
      </div>

      <Card className="mb-6">
        <h3 className="text-item-title font-serif mb-4">KYC Verification</h3>
        <div className="flex items-center gap-3 mb-4">
          <Badge tone={user?.kycStatus ? KYC_STATUS_TONE[user.kycStatus] : "amber"}>
            {user?.kycStatus ? KYC_STATUS_LABEL[user.kycStatus] : "Pending"}
          </Badge>
          <p className="text-[13px] text-ink-muted">
            {user?.kycStatus === KYC_STATUS.VERIFIED
              ? "Your identity has been verified."
              : "Submit your documents for admin verification."}
          </p>
        </div>
        {user?.kycVerifiedAt && <p className="text-[12px] text-ink-muted">Verified on: {new Date(user.kycVerifiedAt).toLocaleString("en-IN")}</p>}
        {user?.kycRejectionReason && <p className="text-[13px] text-status-red mt-1">Rejection reason: {user.kycRejectionReason}</p>}

        {isKycEditable && !showKycForm && (
          <Button size="sm" variant="primary" icon={ShieldCheck} onClick={() => setShowKycForm(true)} className="mt-3">
            {user?.kycStatus === KYC_STATUS.REJECTED ? "Resubmit KYC" : user?.kycStatus === KYC_STATUS.VERIFIED ? "Update KYC Details" : "Submit for KYC Verification"}
          </Button>
        )}

        {showKycForm && (
          <div className="mt-4 space-y-3 border-t border-card-border pt-4">
            <p className="text-[14px] font-medium">KYC Details</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-stat-label text-ink">RERA Registration No.</label>
                <input value={kycForm.reraNo} onChange={(e) => setKycForm({ ...kycForm, reraNo: e.target.value })} placeholder="MH1234567890" className="field-input" />
              </div>
              <div>
                <label className="mb-1 block text-stat-label text-ink">PAN Number</label>
                <input value={kycForm.pan} onChange={(e) => setKycForm({ ...kycForm, pan: e.target.value })} placeholder="ABCDE1234F" className="field-input" />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-stat-label text-ink">Address</label>
                <input value={kycForm.address} onChange={(e) => setKycForm({ ...kycForm, address: e.target.value })} placeholder="Full address" className="field-input" />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-stat-label text-ink">Bank Account Details</label>
                <input value={kycForm.bankDetails} onChange={(e) => setKycForm({ ...kycForm, bankDetails: e.target.value })} placeholder="Account No | IFSC Code" className="field-input" />
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setShowKycForm(false)}>Cancel</Button>
              <Button onClick={handleKycSubmit} loading={submitting}>Submit for Verification</Button>
            </div>
          </div>
        )}
      </Card>

      <Card>
        <h3 className="text-item-title font-serif mb-4">Account Details</h3>
        <dl className="divide-y divide-card-border">
          {[["Name", user?.name], ["Login ID", user?.loginId], ["Role", user?.role === "agent" ? "Company Agent" : "External Broker"], ["Phone", user?.phone || "-"], ["Company", user?.companyName || "-"], ["RERA No", user?.reraNo || "-"], ["PAN", user?.pan || "-"], ["Address", user?.address || "-"], ["Bank Details", user?.bankDetails || "-"], ["Member Since", formatDateTime(user?.createdAt)]].map(([k, v]) => (
            <div key={k} className="grid grid-cols-3 gap-4 py-3 text-[15px]">
              <dt className="text-ink-muted">{k}</dt>
              <dd className="col-span-2 break-words">{typeof v === "string" ? v : v}</dd>
            </div>
          ))}
        </dl>
      </Card>
    </div>
  );
}
