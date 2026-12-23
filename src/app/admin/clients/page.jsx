"use client";
/** admin/clients/page.jsx - Full client table: search, filters, paging, edit/transfer, CSV export, status filter, pipeline filter. */
import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useDispatch, useSelector } from "react-redux";
import { makeSelectFilteredClients, selectBrokerOptions, selectProjects } from "@/store/selectors";
import { usePagination } from "@/hooks/usePagination";
import PageHeader from "@/components/ui/PageHeader";
import Pagination from "@/components/ui/Pagination";
import { TableSkeleton } from "@/components/ui/Skeleton";
import ClientFilters from "@/components/admin/clients/ClientFilters";
import ExportCsvButton from "@/components/admin/clients/ExportCsvButton";
import { syncClientToGhl, listProjects, deleteClient } from "@/store/thunks";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import toast from "react-hot-toast";
import { Trash2 } from "lucide-react";

// Heavy / rarely used pieces are downloaded only when needed.
const ClientsTable = dynamic(() => import("@/components/admin/clients/ClientsTable"), { loading: () => <TableSkeleton /> });
const ClientEditModal = dynamic(() => import("@/components/admin/clients/ClientEditModal"));
const OwnershipTransferModal = dynamic(() => import("@/components/admin/clients/OwnershipTransferModal"));

const EMPTY = { search: "", broker: "", source: "", from: "", to: "", status: "", stage: "" };

export default function AdminClientsPage() {
  const dispatch = useDispatch();
  const [filters, setFilters] = useState(EMPTY);
  const [resetCount, setResetCount] = useState(0);
  const [modal, setModal] = useState(null); // { type: "edit" | "transfer" | "delete", id }
  const [projects, setProjects] = useState([]);
  const [retryingGhl, setRetryingGhl] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => { dispatch(listProjects()).then((r) => setProjects(r.payload || [])); }, [dispatch]);

  const setFilter = useCallback((k, v) => setFilters((f) => (f[k] === v ? f : { ...f, [k]: v })), []);
  const onSearch = useCallback((v) => setFilter("search", v), [setFilter]);
  const reset = () => { setFilters(EMPTY); setResetCount((n) => n + 1); };

  const select = useMemo(makeSelectFilteredClients, []);
  const rows = useSelector((s) => select(s, filters));
  const allClients = useSelector((s) => s.clients.items);
  const brokerOptions = useSelector(selectBrokerOptions);
  const { page, setPage, pageCount, pageItems } = usePagination(rows);
  useEffect(() => setPage(1), [filters, setPage]);

  const selected = modal && allClients.find((c) => c.id === modal.id);
  const close = () => setModal(null);
  const open = (type) => (id) => setModal({ type, id });

  const handleRetryGhl = async (client) => {
    setRetryingGhl(client.id);
    try { await dispatch(syncClientToGhl(client)).unwrap(); toast.success("GHL sync retried."); } catch { /* ignore */ }
    setRetryingGhl(null);
  };

  const handleDeleteClick = (id) => setDeleteTarget(id);
  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try { await dispatch(deleteClient(deleteTarget)).unwrap(); toast.success("Client deleted."); }
    catch (e) { toast.error(e.message || "Delete failed."); }
    setDeleteTarget(null);
  };

  return (
    <div>
      <PageHeader title="Clients" subtitle={`${rows.length} matching record${rows.length === 1 ? "" : "s"}.`}>
        <ExportCsvButton rows={rows} />
      </PageHeader>
      <ClientFilters key={resetCount} filters={filters} setFilter={setFilter} onSearch={onSearch} onReset={reset} brokerOptions={brokerOptions} />
      <ClientsTable rows={pageItems} onEdit={open("edit")} onTransfer={open("transfer")} onDelete={handleDeleteClick} onRetryGhl={handleRetryGhl} retryingId={retryingGhl} projects={projects} />
      <Pagination page={page} pageCount={pageCount} onChange={setPage} />

      {selected && modal.type === "edit" && <ClientEditModal client={selected} onClose={close} projects={projects} />}
      {selected && modal.type === "transfer" && <OwnershipTransferModal client={selected} onClose={close} />}

      <ConfirmDialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDeleteConfirm} tone="danger" confirmLabel="Delete" title="Delete client?"
        message={`Are you sure you want to delete this client? This action cannot be undone.`} />
    </div>
  );
}
