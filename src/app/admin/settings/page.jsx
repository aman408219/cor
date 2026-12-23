/** admin/settings/page.jsx - Settings: business rules, backup/restore, integrations, branding. */
"use client";
import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Settings as SettingsIcon, Globe } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import {
  saveGhlConfig, disconnectGhl, getGhlConfig,
  listProjects,
} from "@/store/thunks";
import { storage } from "@/services/storage";
import { STORAGE_KEYS } from "@/config/constants";
import { ENV } from "@/config/env";
import toast from "react-hot-toast";

const K = STORAGE_KEYS;
const GHL_SYNC_STATUS_LABEL = { not_synced: "Not Synced", pending: "Pending", synced: "Synced", failed: "Failed" };
const GHL_SYNC_STATUS_TONE = { not_synced: "grey", pending: "orange", synced: "green", failed: "red" };

export default function SettingsPage() {
  const dispatch = useDispatch();
  const ghlConfig = useSelector((s) => s.ghl?.config);

  // GHL state
  const [ghlKey, setGhlKey] = useState("");
  const [ghlLoc, setGhlLoc] = useState("");
  const [ghlSecret, setGhlSecret] = useState("");
  const [ghlTestLoading, setGhlTestLoading] = useState(false);

  // Business rules
  const [rules, setRules] = useState(storage.get(K.preferences, {}) || {});

  useEffect(() => {
    dispatch(getGhlConfig()).then((r) => {
      if (r?.payload) { setGhlLoc(r.payload.locationId || ""); setGhlSecret(r.payload.webhookSecret || ""); }
    });
  }, [dispatch]);

  const handleGhlConnect = async () => {
    if (!ghlKey || !ghlLoc) { toast.error("API Key and Location ID required."); return; }
    setGhlTestLoading(true);
    try {
      await dispatch(saveGhlConfig({ apiKey: ghlKey, locationId: ghlLoc, webhookSecret: ghlSecret, enabled: true })).unwrap();
      toast.success("GHL connected!");
    } catch { toast.error("Failed to connect."); }
    setGhlTestLoading(false);
  };

  const handleGhlDisconnect = async () => {
    await dispatch(disconnectGhl()).unwrap();
    toast.success("GHL disconnected.");
  };

  const savePrefs = (updates) => {
    const p = { ...storage.get(K.preferences, {}), ...updates };
    storage.set(K.preferences, p);
    setRules(p);
  };

  return (
    <div>
      <PageHeader title="Settings" subtitle="System configuration, integrations, and data management." />

      <div className="grid gap-gridgap md:grid-cols-2">

        {/* Business Rules */}
        <Card accent="blue">
          <h2 className="text-section-title flex items-center gap-2"><SettingsIcon className="h-5 w-5" /> Business Rules</h2>
          <p className="mb-5 mt-2 text-section-sub text-ink-muted">Configure core CRM rules.</p>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div><p className="text-[14px] font-medium">Ownership Validity</p><p className="text-[13px] text-ink-muted">Auto-expire after N days</p></div>
              <div className="flex items-center gap-2">
                <input type="number" className="w-20 rounded-pill border border-card-border bg-page px-3 py-1.5 text-[14px] text-center" value={rules.ownershipExpiryDays || 90} onChange={(e) => savePrefs({ ownershipExpiryDays: parseInt(e.target.value) || 90 })} />
                <span className="text-[13px] text-ink-muted">days</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div><p className="text-[14px] font-medium">Grace Period</p><p className="text-[13px] text-ink-muted">After expiry, re-registration allowed</p></div>
              <div className="flex items-center gap-2">
                <input type="number" className="w-20 rounded-pill border border-card-border bg-page px-3 py-1.5 text-[14px] text-center" value={rules.gracePeriodDays || 30} onChange={(e) => savePrefs({ gracePeriodDays: parseInt(e.target.value) || 30 })} />
                <span className="text-[13px] text-ink-muted">days</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div><p className="text-[14px] font-medium">Search Limit</p><p className="text-[13px] text-ink-muted">Max searches per minute (non-admin)</p></div>
              <input type="number" className="w-20 rounded-pill border border-card-border bg-page px-3 py-1.5 text-[14px] text-center" value={rules.searchLimit || ENV.searchLimitPerMin} onChange={(e) => savePrefs({ searchLimit: parseInt(e.target.value) || 10 })} />
            </div>
            <div className="flex items-center justify-between">
              <div><p className="text-[14px] font-medium">Dispute SLA</p><p className="text-[13px] text-ink-muted">Resolution deadline</p></div>
              <div className="flex items-center gap-2">
                <input type="number" className="w-20 rounded-pill border border-card-border bg-page px-3 py-1.5 text-[14px] text-center" value={rules.disputeSLAHours || 48} onChange={(e) => savePrefs({ disputeSLAHours: parseInt(e.target.value) || 48 })} />
                <span className="text-[13px] text-ink-muted">hours</span>
              </div>
            </div>
          </div>
        </Card>

        {/* GHL Integration */}
        <Card accent="amber">
          <h2 className="text-section-title flex items-center gap-2"><Globe className="h-5 w-5" /> GoHighLevel Integration</h2>
          <p className="mb-5 mt-2 text-section-sub text-ink-muted">Connect your GHL account for auto-sync.</p>

          {ghlConfig?.enabled ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-item border border-status-green/30 bg-status-green/5 p-4">
                <div>
                  <p className="text-[14px] font-medium text-status-green">Connected</p>
                  <p className="text-[13px] text-ink-muted">Location: {ghlConfig.locationId}</p>
                </div>
                <Badge tone="green">Active</Badge>
              </div>
              <div className="flex gap-3">
                <Button variant="secondary" size="sm" onClick={() => { }}>Sync All Clients</Button>
                <Button variant="danger" size="sm" onClick={handleGhlDisconnect}>Disconnect</Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <Input label="Location ID" placeholder="your-location-id" value={ghlLoc} onChange={(e) => setGhlLoc(e.target.value)} />
              <Input label="API Key (Private Integration Token)" placeholder="pit-xxxxxxxxxxxx" type="password" value={ghlKey} onChange={(e) => setGhlKey(e.target.value)} />
              <Input label="Webhook Secret (optional)" placeholder="webhook secret" value={ghlSecret} onChange={(e) => setGhlSecret(e.target.value)} />
              <Button onClick={handleGhlConnect} loading={ghlTestLoading}>Connect & Enable Sync</Button>
            </div>
          )}
        </Card>

      </div>
    </div>
  );
}
