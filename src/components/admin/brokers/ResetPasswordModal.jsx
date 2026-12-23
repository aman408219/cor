"use client";
/** ResetPasswordModal.jsx - Admin sets a new password for a broker/agent. */
import { useState } from "react";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import { resetBrokerPassword } from "@/store/thunks";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Input from "@/components/ui/Input";

export default function ResetPasswordModal({ user, onClose }) {
  const dispatch = useDispatch();
  const [password, setPassword] = useState("");
  return (
    <ConfirmDialog open onClose={onClose} title={`Reset password for ${user.name}`} confirmLabel="Reset password" canConfirm={password.length >= 6} onConfirm={async () => {
      // .unwrap() resolves on success and THROWS the error on failure (e.g. same password);
      // ConfirmDialog catches that throw and shows the message inline.
      await dispatch(resetBrokerPassword({ userId: user.id, password })).unwrap();
      toast.success("Password reset.");
    }}>
      <Input label="New password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
        autoComplete="new-password" hint="At least 6 characters, and different from the current one." />
    </ConfirmDialog>
  );
}
