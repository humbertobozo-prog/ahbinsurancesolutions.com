import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Calendar, Check, Download, MessageCircle, Search } from 'lucide-react';
import type { Language } from '../types';
import { SEOHead } from './SEOHead';
import {
  auth,
  ADMIN_EMAIL,
  LeadRecord,
  LeadStatus,
  signInWithGoogleAdmin,
  signOutAdmin,
  subscribeToAdminLeads,
  updateLeadCrm,
  updateLeadStatus,
} from '../utils/firebase';
import {
  CONSULTATION_MODE_OPTIONS,
  PRODUCT_OPTIONS,
} from '../utils/floridaZipValidator';
import { buildLeadWhatsAppUrl } from '../utils/whatsapp';

interface AdminLeadsPageProps {
  language: Language;
}

type FollowUpFilter = 'ALL' | 'OVERDUE' | 'TODAY' | 'SCHEDULED' | 'NONE';

function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function escapeCsvCell(raw: string): string {
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export const AdminLeadsPage: React.FC<AdminLeadsPageProps> = ({ language }) => {
  const isEs = language === 'es';
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterCounty, setFilterCounty] = useState<string>('ALL');
  const [filterProduct, setFilterProduct] = useState<string>('ALL');
  const [filterMode, setFilterMode] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [filterFollowUp, setFilterFollowUp] = useState<FollowUpFilter>('ALL');

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftNotes, setDraftNotes] = useState<string>('');
  const [draftFollowUp, setDraftFollowUp] = useState<string>('');
  const [savingCrmId, setSavingCrmId] = useState<string | null>(null);
  const [savedCrmId, setSavedCrmId] = useState<string | null>(null);

  const todayIso = useMemo(() => getTodayIsoDate(), []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const isAuthorizedAdmin = Boolean(
    user && user.email === ADMIN_EMAIL && user.emailVerified
  );

  useEffect(() => {
    if (!authReady || !isAuthorizedAdmin) {
      setLeads([]);
      return;
    }

    setLoadingLeads(true);
    setErrorMsg(null);
    const unsub = subscribeToAdminLeads(
      (items) => {
        setLeads(items);
        setLoadingLeads(false);
      },
      (err) => {
        setErrorMsg(err.message);
        setLoadingLeads(false);
      }
    );
    return () => unsub();
  }, [authReady, isAuthorizedAdmin]);

  const countiesPresent = useMemo(() => {
    const set = new Set<string>();
    leads.forEach((l) => {
      if (l.county) set.add(l.county);
    });
    return Array.from(set).sort();
  }, [leads]);

  const followUpSummary = useMemo(() => {
    let overdue = 0;
    let dueToday = 0;
    leads.forEach((l) => {
      if (l.status === 'closed' || !l.followUpDate) return;
      if (l.followUpDate < todayIso) overdue += 1;
      else if (l.followUpDate === todayIso) dueToday += 1;
    });
    return { overdue, dueToday };
  }, [leads, todayIso]);

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leads.filter((l) => {
      if (filterCounty !== 'ALL' && l.county !== filterCounty) return false;
      if (filterProduct !== 'ALL' && l.product !== filterProduct) return false;
      if (filterMode !== 'ALL' && l.consultationMode !== filterMode) return false;
      if (filterStatus !== 'ALL' && l.status !== filterStatus) return false;

      if (filterFollowUp === 'OVERDUE') {
        if (!l.followUpDate || l.followUpDate >= todayIso || l.status === 'closed') return false;
      } else if (filterFollowUp === 'TODAY') {
        if (l.followUpDate !== todayIso) return false;
      } else if (filterFollowUp === 'SCHEDULED') {
        if (!l.followUpDate) return false;
      } else if (filterFollowUp === 'NONE') {
        if (l.followUpDate) return false;
      }

      if (q) {
        const digitsQuery = q.replace(/\D/g, '');
        const phoneDigits = l.phone.replace(/\D/g, '');
        const matchText =
          l.name.toLowerCase().includes(q) ||
          l.email.toLowerCase().includes(q) ||
          l.phone.toLowerCase().includes(q) ||
          l.zipCode.toLowerCase().includes(q) ||
          l.county.toLowerCase().includes(q) ||
          (digitsQuery.length >= 3 && phoneDigits.includes(digitsQuery));
        if (!matchText) return false;
      }

      return true;
    });
  }, [
    leads,
    searchQuery,
    filterCounty,
    filterProduct,
    filterMode,
    filterStatus,
    filterFollowUp,
    todayIso,
  ]);

  const handleStatusChange = async (leadId: string, nextStatus: LeadStatus) => {
    setUpdatingId(leadId);
    setErrorMsg(null);
    try {
      await updateLeadStatus(leadId, nextStatus);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const openEditor = (lead: LeadRecord) => {
    if (editingId === lead.id) {
      setEditingId(null);
      return;
    }
    setEditingId(lead.id);
    setDraftNotes(lead.adminNotes || '');
    setDraftFollowUp(lead.followUpDate || '');
    setSavedCrmId(null);
  };

  const handleSaveCrm = async (lead: LeadRecord) => {
    const trimmedNotes = draftNotes.trim().slice(0, 2000);
    const trimmedDate = draftFollowUp.trim();
    if (trimmedNotes === (lead.adminNotes || '') && trimmedDate === (lead.followUpDate || '')) {
      setEditingId(null);
      return;
    }

    setSavingCrmId(lead.id);
    setErrorMsg(null);
    try {
      await updateLeadCrm(lead.id, {
        adminNotes: trimmedNotes,
        followUpDate: trimmedDate,
      });
      setSavedCrmId(lead.id);
      setTimeout(() => {
        setSavedCrmId((curr) => (curr === lead.id ? null : curr));
      }, 2500);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save notes');
    } finally {
      setSavingCrmId(null);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'ID',
      'Created At',
      'Name',
      'Email',
      'Phone',
      'County',
      'ZIP Code',
      'Birth Year',
      'Product',
      'Consultation Mode',
      'Language',
      'Status',
      'Follow-Up Date',
      'Admin Notes',
      'Customer Message',
      'Email Delivery',
      'Source Path',
    ];

    const rows = filteredLeads.map((l) => [
      l.id,
      l.createdAt ? l.createdAt.toDate().toISOString() : '',
      l.name,
      l.email,
      l.phone,
      l.county,
      l.zipCode,
      l.birthYear,
      l.product,
      l.consultationMode,
      l.language,
      l.status,
      l.followUpDate || '',
      l.adminNotes || '',
      l.message || '',
      l.emailDeliveryStatus,
      l.sourcePath,
    ]);

    const csv = [
      headers.map((h) => escapeCsvCell(h)).join(','),
      ...rows.map((r) => r.map((v) => escapeCsvCell(String(v))).join(',')),
    ].join('\r\n');

    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ahb-leads-${todayIso}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSignIn = async () => {
    setErrorMsg(null);
    try {
      await signInWithGoogleAdmin();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Sign-in cancelled or failed.');
    }
  };

  const getProductLabel = (id: string) => {
    const found = PRODUCT_OPTIONS.find((p) => p.id === id);
    return found ? (isEs ? found.labelEs : found.labelEn) : id;
  };

  const getModeLabel = (id: string) => {
    const found = CONSULTATION_MODE_OPTIONS.find((m) => m.id === id);
    return found ? (isEs ? found.labelEs : found.labelEn) : id;
  };

  const getFollowUpStatus = (lead: LeadRecord): { label: string; className: string } | null => {
    if (!lead.followUpDate) return null;
    if (lead.status !== 'closed' && lead.followUpDate < todayIso) {
      return {
        label: isEs ? `Vencido · ${lead.followUpDate}` : `Overdue · ${lead.followUpDate}`,
        className: 'text-red-700 font-bold',
      };
    }
    if (lead.followUpDate === todayIso && lead.status !== 'closed') {
      return {
        label: isEs ? `Hoy · ${lead.followUpDate}` : `Due today · ${lead.followUpDate}`,
        className: 'text-amber-800 font-bold',
      };
    }
    return {
      label: isEs ? `Seguimiento · ${lead.followUpDate}` : `Follow-up · ${lead.followUpDate}`,
      className: 'text-slate-600 font-medium',
    };
  };

  return (
    <div className="bg-slate-50 min-h-screen text-dark-gray font-sans py-8 px-4 md:px-8">
      <SEOHead
        title={isEs ? 'Panel de Solicitudes | AHB Insurance' : 'Leads Management | AHB Insurance'}
        description="Private administrative lead management dashboard for AHB Insurance Solutions."
        language={language}
        noindex={true}
      />

      <div className="max-w-7xl mx-auto space-y-6">
        <div className="bg-primary text-white rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-accent">
              AHB Insurance Solutions · NPN 21228432
            </p>
            <h1 className="text-2xl md:text-3xl font-black font-heading mt-1">
              {isEs ? 'Gestión de Solicitudes y Seguimiento' : 'Florida Lead Management & Follow-Up'}
            </h1>
            <p className="text-xs text-slate-200 mt-1">
              {isEs
                ? 'Busque prospectos, registre notas internas, programe seguimientos y exporte CSV.'
                : 'Search prospects, save internal notes, schedule follow-up dates, and export filtered CSV.'}
            </p>
          </div>

          {authReady && user && (
            <div className="flex items-center gap-3 bg-white/10 px-4 py-2.5 rounded-xl border border-white/15 shrink-0">
              <div className="text-right">
                <p className="text-xs font-bold text-white">{user.email}</p>
                <p className="text-xs text-accent font-medium">
                  {isAuthorizedAdmin
                    ? isEs
                      ? 'Administrador verificado'
                      : 'Admin verified'
                    : isEs
                    ? 'Cuenta no autorizada'
                    : 'Unauthorized account'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => signOutAdmin()}
                className="bg-white/20 hover:bg-white/30 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                {isEs ? 'Salir' : 'Sign Out'}
              </button>
            </div>
          )}
        </div>

        {!authReady ? (
          <div className="bg-white p-10 rounded-2xl border border-slate-200 text-center text-sm font-bold text-slate-600">
            {isEs ? 'Verificando sesión...' : 'Verifying session...'}
          </div>
        ) : !user ? (
          <div className="bg-white p-10 rounded-2xl border border-slate-200 max-w-lg mx-auto text-center space-y-4">
            <h2 className="text-xl font-black text-primary">
              {isEs ? 'Acceso Restringido al Administrador' : 'Administrator Sign-In Required'}
            </h2>
            <p className="text-sm text-slate-600">
              {isEs
                ? 'Inicie sesión con su cuenta de Google autorizada para consultar y gestionar las solicitudes registradas.'
                : 'Sign in with the authorized agency Google account to view and manage captured client leads.'}
            </p>
            <button
              type="button"
              onClick={handleSignIn}
              className="inline-flex items-center justify-center gap-2 bg-accent hover:bg-[#FFB81C] text-primary font-black text-sm px-6 py-3 rounded-xl transition-colors cursor-pointer"
            >
              <span>{isEs ? 'Iniciar Sesión con Google' : 'Sign In with Google'}</span>
            </button>
            {errorMsg && (
              <p className="text-xs text-red-700 font-semibold bg-red-50 p-3 rounded-xl border border-red-200">
                {errorMsg}
              </p>
            )}
          </div>
        ) : !isAuthorizedAdmin ? (
          <div className="bg-white p-8 rounded-2xl border border-red-200 max-w-lg mx-auto text-center space-y-3">
            <h2 className="text-lg font-black text-red-700">
              {isEs ? 'Cuenta No Autorizada' : 'Access Denied'}
            </h2>
            <p className="text-xs text-slate-600">
              {isEs
                ? `La cuenta ${user.email} no tiene permisos de administrador para acceder a datos de prospectos.`
                : `Account ${user.email} is not authorized to access private client lead records.`}
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Search, Summary & Export Bar */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-xl">
                  <Search
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      isEs
                        ? 'Buscar por nombre, correo, teléfono o ZIP...'
                        : 'Search by name, email, phone, or ZIP...'
                    }
                    aria-label={
                      isEs
                        ? 'Buscar solicitudes por nombre, correo, teléfono o código postal'
                        : 'Search leads by name, email, phone, or ZIP'
                    }
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <p className="text-xs text-slate-600 tabular-nums">
                    <span>
                      {isEs ? 'Mostrando' : 'Showing'} <strong className="text-primary">{filteredLeads.length}</strong> / {leads.length}
                    </span>
                    <span aria-hidden="true"> · </span>
                    <span className={followUpSummary.overdue > 0 ? 'text-red-700 font-bold' : ''}>
                      {isEs ? 'Vencidos' : 'Overdue'}: {followUpSummary.overdue}
                    </span>
                    <span aria-hidden="true"> · </span>
                    <span className={followUpSummary.dueToday > 0 ? 'text-amber-800 font-bold' : ''}>
                      {isEs ? 'Hoy' : 'Due today'}: {followUpSummary.dueToday}
                    </span>
                  </p>

                  <button
                    type="button"
                    onClick={handleExportCsv}
                    disabled={filteredLeads.length === 0}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary hover:bg-secondary disabled:opacity-40 text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isEs ? 'Exportar CSV' : 'Export CSV'}</span>
                  </button>
                </div>
              </div>

              {/* Filters */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-3 border-t border-slate-100">
                <div>
                  <label htmlFor="admin-filter-county" className="block text-xs font-semibold text-slate-600 mb-1">
                    {isEs ? 'Condado FL' : 'FL County'}
                  </label>
                  <select
                    id="admin-filter-county"
                    value={filterCounty}
                    onChange={(e) => setFilterCounty(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-slate-300 bg-slate-50"
                  >
                    <option value="ALL">
                      {isEs ? 'Todos los condados' : 'All Counties'} ({leads.length})
                    </option>
                    {countiesPresent.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="admin-filter-product" className="block text-xs font-semibold text-slate-600 mb-1">
                    {isEs ? 'Producto' : 'Product'}
                  </label>
                  <select
                    id="admin-filter-product"
                    value={filterProduct}
                    onChange={(e) => setFilterProduct(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-slate-300 bg-slate-50"
                  >
                    <option value="ALL">{isEs ? 'Todos los productos' : 'All Products'}</option>
                    {PRODUCT_OPTIONS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {isEs ? p.labelEs : p.labelEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="admin-filter-mode" className="block text-xs font-semibold text-slate-600 mb-1">
                    {isEs ? 'Modalidad' : 'Consultation Mode'}
                  </label>
                  <select
                    id="admin-filter-mode"
                    value={filterMode}
                    onChange={(e) => setFilterMode(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-slate-300 bg-slate-50"
                  >
                    <option value="ALL">{isEs ? 'Todas las modalidades' : 'All Modes'}</option>
                    {CONSULTATION_MODE_OPTIONS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {isEs ? m.labelEs : m.labelEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="admin-filter-status" className="block text-xs font-semibold text-slate-600 mb-1">
                    {isEs ? 'Estado' : 'Workflow Status'}
                  </label>
                  <select
                    id="admin-filter-status"
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-slate-300 bg-slate-50"
                  >
                    <option value="ALL">{isEs ? 'Todos' : 'All Statuses'}</option>
                    <option value="new">{isEs ? 'Nuevo' : 'New'}</option>
                    <option value="contacted">{isEs ? 'Contactado' : 'Contacted'}</option>
                    <option value="closed">{isEs ? 'Cerrado' : 'Closed'}</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="admin-filter-followup" className="block text-xs font-semibold text-slate-600 mb-1">
                    {isEs ? 'Seguimiento' : 'Follow-Up'}
                  </label>
                  <select
                    id="admin-filter-followup"
                    value={filterFollowUp}
                    onChange={(e) => setFilterFollowUp(e.target.value as FollowUpFilter)}
                    className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-slate-300 bg-slate-50"
                  >
                    <option value="ALL">{isEs ? 'Todos' : 'All'}</option>
                    <option value="OVERDUE">{isEs ? 'Vencidos' : 'Overdue'}</option>
                    <option value="TODAY">{isEs ? 'Para hoy' : 'Due today'}</option>
                    <option value="SCHEDULED">{isEs ? 'Con fecha' : 'Scheduled'}</option>
                    <option value="NONE">{isEs ? 'Sin fecha' : 'Unscheduled'}</option>
                  </select>
                </div>
              </div>
            </div>

            {errorMsg && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-semibold p-4 rounded-xl">
                {errorMsg}
              </div>
            )}

            {/* Leads List */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              {loadingLeads ? (
                <div className="p-8 text-center text-sm font-bold text-slate-500">
                  {isEs ? 'Cargando solicitudes...' : 'Loading leads...'}
                </div>
              ) : filteredLeads.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500 font-medium">
                  {isEs
                    ? 'No hay solicitudes que coincidan con la búsqueda o filtros seleccionados.'
                    : 'No leads match your search or selected filters.'}
                </div>
              ) : (
                <div className="divide-y divide-slate-200">
                  {filteredLeads.map((lead) => {
                    const followUpBadge = getFollowUpStatus(lead);
                    const isEditing = editingId === lead.id;
                    const whatsappUrl = buildLeadWhatsAppUrl({
                      phone: lead.phone,
                      name: lead.name,
                      productLabel: getProductLabel(lead.product),
                      county: lead.county,
                      language: lead.language,
                    });

                    return (
                      <div key={lead.id} className="p-5 hover:bg-slate-50/60 transition-colors space-y-3">
                        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                          <div className="space-y-1.5 flex-1 min-w-0">
                            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                              <h3 className="text-base font-black text-primary">{lead.name}</h3>
                              <span className="text-xs text-slate-500 tabular-nums">
                                {lead.county}
                                {lead.zipCode ? ` ${lead.zipCode}` : ''}
                                {' · '}
                                {getProductLabel(lead.product)}
                                {' · '}
                                {getModeLabel(lead.consultationMode)}
                                {' · '}
                                {isEs ? 'Correo' : 'Email'}: {lead.emailDeliveryStatus}
                              </span>
                            </div>

                            <p className="text-sm text-slate-800 font-medium tabular-nums break-words">
                              <a href={`tel:${lead.phone.replace(/[^\d+]/g, '')}`} className="hover:text-primary underline decoration-slate-300 underline-offset-2">
                                {lead.phone}
                              </a>
                              {' · '}
                              <a href={`mailto:${lead.email}`} className="hover:text-primary underline decoration-slate-300 underline-offset-2">
                                {lead.email}
                              </a>
                              {lead.birthYear ? ` · ${isEs ? 'Año nac.' : 'Born'}: ${lead.birthYear}` : ''}
                              {` · ${lead.language.toUpperCase()}`}
                            </p>

                            {lead.message && (
                              <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200 leading-relaxed">
                                {lead.message}
                              </p>
                            )}

                            {(lead.adminNotes || followUpBadge) && !isEditing && (
                              <div className="text-xs text-slate-700 pt-1 flex flex-col gap-1">
                                {followUpBadge && (
                                  <p className={`inline-flex items-center gap-1.5 tabular-nums ${followUpBadge.className}`}>
                                    <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                    <span>{followUpBadge.label}</span>
                                  </p>
                                )}
                                {lead.adminNotes && (
                                  <p className="text-slate-700 whitespace-pre-wrap">
                                    <strong className="text-slate-900">
                                      {isEs ? 'Nota:' : 'Note:'}
                                    </strong>{' '}
                                    {lead.adminNotes}
                                  </p>
                                )}
                              </div>
                            )}

                            <p className="text-xs text-slate-500 tabular-nums">
                              {lead.createdAt ? lead.createdAt.toDate().toLocaleString() : 'Pending timestamp'}
                              {' · '}
                              {lead.sourcePath}
                              {savedCrmId === lead.id && (
                                <span className="ml-2 inline-flex items-center gap-1 text-emerald-700 font-semibold">
                                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                  {isEs ? 'Guardado' : 'Saved'}
                                </span>
                              )}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {whatsappUrl && (
                              <a
                                href={whatsappUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={
                                  isEs
                                    ? `Abrir WhatsApp con ${lead.name}`
                                    : `Open WhatsApp with ${lead.name}`
                                }
                                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border border-emerald-600 bg-emerald-600 hover:bg-emerald-700 text-white transition-colors whitespace-nowrap"
                              >
                                <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                <span>WhatsApp</span>
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => openEditor(lead)}
                              className="px-3 py-2 rounded-xl text-xs font-bold border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 transition-colors whitespace-nowrap cursor-pointer"
                            >
                              {isEditing
                                ? isEs
                                  ? 'Cerrar'
                                  : 'Close'
                                : lead.adminNotes || lead.followUpDate
                                ? isEs
                                  ? 'Editar nota / fecha'
                                  : 'Edit note / date'
                                : isEs
                                ? 'Agregar nota / fecha'
                                : 'Add note / date'}
                            </button>

                            <select
                              aria-label={`Status for ${lead.name}`}
                              value={lead.status}
                              disabled={updatingId === lead.id}
                              onChange={(e) => handleStatusChange(lead.id, e.target.value as LeadStatus)}
                              className={`px-3 py-2 rounded-xl text-xs font-bold border outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 cursor-pointer ${
                                lead.status === 'new'
                                  ? 'border-amber-400 bg-amber-50 text-amber-900'
                                  : lead.status === 'contacted'
                                  ? 'border-blue-400 bg-blue-50 text-blue-900'
                                  : 'border-emerald-400 bg-emerald-50 text-emerald-900'
                              }`}
                            >
                              <option value="new">{isEs ? 'Nuevo' : 'New'}</option>
                              <option value="contacted">{isEs ? 'Contactado' : 'Contacted'}</option>
                              <option value="closed">{isEs ? 'Cerrado' : 'Closed'}</option>
                            </select>
                          </div>
                        </div>

                        {isEditing && (
                          <div className="mt-3 pt-4 border-t border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                            <div className="md:col-span-8">
                              <div className="flex justify-between items-center mb-1">
                                <label
                                  htmlFor={`notes-${lead.id}`}
                                  className="text-xs font-semibold text-slate-700"
                                >
                                  {isEs ? 'Notas internas del corredor' : 'Internal broker notes'}
                                </label>
                                <span className="text-xs text-slate-500 tabular-nums">
                                  {draftNotes.length}/2000
                                </span>
                              </div>
                              <textarea
                                id={`notes-${lead.id}`}
                                rows={3}
                                maxLength={2000}
                                value={draftNotes}
                                onChange={(e) => setDraftNotes(e.target.value)}
                                placeholder={
                                  isEs
                                    ? 'Ej. Prefiere llamada por la mañana, lista de medicamentos enviada...'
                                    : 'e.g. Prefers morning call, reviewing Plan G vs N quotes...'
                                }
                                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none"
                              />
                            </div>

                            <div className="md:col-span-4 space-y-3">
                              <div>
                                <label
                                  htmlFor={`followup-${lead.id}`}
                                  className="block text-xs font-semibold text-slate-700 mb-1"
                                >
                                  {isEs ? 'Próximo seguimiento' : 'Follow-up date'}
                                </label>
                                <input
                                  id={`followup-${lead.id}`}
                                  type="date"
                                  value={draftFollowUp}
                                  onChange={(e) => setDraftFollowUp(e.target.value)}
                                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none tabular-nums"
                                />
                              </div>

                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={savingCrmId === lead.id}
                                  onClick={() => handleSaveCrm(lead)}
                                  className="flex-1 bg-accent hover:bg-[#FFB81C] disabled:opacity-50 text-primary font-black text-xs px-4 py-2.5 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                                >
                                  {savingCrmId === lead.id
                                    ? isEs
                                      ? 'Guardando...'
                                      : 'Saving...'
                                    : isEs
                                    ? 'Guardar'
                                    : 'Save'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDraftFollowUp('');
                                  }}
                                  className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-600 cursor-pointer whitespace-nowrap"
                                >
                                  {isEs ? 'Quitar fecha' : 'Clear date'}
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminLeadsPage;
