"use client";
/** admin/brokers/page.jsx - Manage brokers and company agents: add, KYC actions, view profile, enable/disable, reset password. */
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { UserPlus, ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";
import { setBrokerStatus, updateBrokerKyc } from "@/store/thunks";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Modal from "@/components/ui/Modal";
import Textarea from "@/components/ui/Textarea";
import Badge from "@/components/ui/Badge";
import BrokersTable from "@/components/admin/brokers/BrokersTable";
import BrokerForm from "@/components/admin/brokers/BrokerForm";
import ResetPasswordModal from "@/components/admin/brokers/ResetPasswordModal";
import BrokerProfilePage from "@/components/admin/brokers/BrokerProfilePage";
import { KYC_STATUS_LABEL, KYC_STATUS_TONE, KYC_STATUS } from "@/config/constants";

export default function AdminBrokersPage() {
  const dispatch = useDispatch();
  const allUsers = useSelector((s) => s.users.items);
  const users = allUsers.filter((u) => u.role !== "admin");
  const clients = useSelector((s) => s.clients.items);
  const auditLogs = useSelector((s) => s.logs.audit);

  const [adding, setAdding] = useState(false);
  const [resetting, setResetting] = useState(null);
  const [toggling, setToggling] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [kycTarget, setKycTarget] = useState(null); // { user, status, reason }
  const [kycReason, setKycReason] = useState("");

  const disabling = toggling?.status === "active";

  const confirmToggle = async () => {
    await dispatch(setBrokerStatus({ userId: toggling.id, status: disabling ? "disabled" : "active" })).unwrap();
    toast.success(`${toggling.name} ${disabling ? "disabled" : "enabled"}.`);
  };

  const openKycDialog = (user, status) => { setKycTarget({ user, status }); setKycReason(""); };

  const submitKyc = async () => {
    if (!kycTarget || !kycReason.trim()) return;
    try {
      await dispatch(updateBrokerKyc({ userId: kycTarget.user.id, status: kycTarget.status, reason: kycReason.trim() })).unwrap();
      toast.success(`KYC ${KYC_STATUS_LABEL[kycTarget.status]}: ${kycTarget.user.name}`);
      setKycTarget(null); setKycReason("");
    } catch { /* handled */ }
  };

  if (viewing) {
    return <BrokerProfilePage user={viewing} clients={clients} auditLogs={auditLogs} onBack={() => setViewing(null)} />;
  }

  return (
    <div>
      <PageHeader title="Brokers" subtitle="Disabled users can't sign in; their records stay.">
        <Button icon={UserPlus} onClick={() => setAdding(true)}>Add broker</Button>
      </PageHeader>
      <BrokersTable
        users={users}
        clients={clients}
        onToggle={setToggling}
        onReset={setResetting}
        onViewProfile={setViewing}
        onKycAction={openKycDialog}
      />

      {adding && <BrokerForm onClose={() => setAdding(false)} />}
      {resetting && <ResetPasswordModal user={resetting} onClose={() => setResetting(null)} />}
      {toggling && (
        <ConfirmDialog open onClose={() => setToggling(null)} onConfirm={confirmToggle}
          title={`${disabling ? "Disable" : "Enable"} ${toggling.name}?`} tone={disabling ? "danger" : "primary"} confirmLabel={disabling ? "Disable" : "Enable"}
          message={disabling ? "They won't be able to sign in. Their registrations stay as they are." : "They will be able to sign in again."} />
      )}
      {kycTarget && (
        <Modal open onClose={() => setKycTarget(null)} title={`KYC: ${KYC_STATUS_LABEL[kycTarget.status]}`}>
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-item border border-card-border bg-page p-3">
              <ShieldCheck className="h-5 w-5" />
              <div>
                <p className="text-[14px] font-medium">{kycTarget.user.name}</p>
                <p className="text-[13px] text-ink-muted">Current: <Badge tone={KYC_STATUS_TONE[kycTarget.user.kycStatus]}>{KYC_STATUS_LABEL[kycTarget.user.kycStatus] || "Pending"}</Badge></p>
              </div>
            </div>
            <Textarea label="Reason" value={kycReason} onChange={(e) => setKycReason(e.target.value)} placeholder="Reason for this KYC action..." />
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setKycTarget(null)}>Cancel</Button>
              <Button onClick={submitKyc} disabled={!kycReason.trim()}>Confirm {KYC_STATUS_LABEL[kycTarget.status]}</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
