import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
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
  updateLeadStatus,
} from '../utils/firebase';
import {
  CONSULTATION_MODE_OPTIONS,
  PRODUCT_OPTIONS,
} from '../utils/floridaZipValidator';

interface AdminLeadsPageProps {
  language: Language;
}

export const AdminLeadsPage: React.FC<AdminLeadsPageProps> = ({ language }) => {
  const isEs = language === 'es';
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [filterCounty, setFilterCounty] = useState<string>('ALL');
  const [filterProduct, setFilterProduct] = useState<string>('ALL');
  const [filterMode, setFilterMode] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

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

  const filteredLeads = useMemo(() => {
    return leads.filter((l) => {
      if (filterCounty !== 'ALL' && l.county !== filterCounty) return false;
      if (filterProduct !== 'ALL' && l.product !== filterProduct) return false;
      if (filterMode !== 'ALL' && l.consultationMode !== filterMode) return false;
      if (filterStatus !== 'ALL' && l.status !== filterStatus) return false;
      return true;
    });
  }, [leads, filterCounty, filterProduct, filterMode, filterStatus]);

  const handleStatusChange = async (leadId: string, nextStatus: LeadStatus) => {
    setUpdatingId(leadId);
    try {
      await updateLeadStatus(leadId, nextStatus);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to update status');
    } finally {
      setUpdatingId(null);
    }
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

  return (
    <div className="bg-slate-50 min-h-screen text-dark-gray font-sans py-10 px-4 md:px-8">
      <SEOHead
        title={isEs ? 'Panel de Solicitudes | AHB Insurance' : 'Leads Management | AHB Insurance'}
        description="Private administrative lead management dashboard for AHB Insurance Solutions."
        language={language}
        noindex={true}
      />

      <div className="max-w-7xl mx-auto space-y-6">
        <div className="bg-primary text-white rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md">
          <div>
            <span className="text-xs font-black uppercase tracking-widest text-accent">
              AHB Insurance Solutions · NPN 21228432
            </span>
            <h1 className="text-2xl md:text-3xl font-black font-heading mt-1">
              {isEs ? 'Registro Persistente de Solicitudes (Leads)' : 'Persistent Florida Lead Intake Dashboard'}
            </h1>
            <p className="text-xs text-gray-300 mt-1">
              {isEs
                ? 'Respaldo automático en Firestore clasificable por condado, producto y modalidad de consulta.'
                : 'Durable Firestore intake classified by Florida county, product interest, and consultation modality.'}
            </p>
          </div>

          {authReady && user && (
            <div className="flex items-center gap-3 bg-white/10 px-4 py-2.5 rounded-xl border border-white/15">
              <div className="text-right">
                <p className="text-xs font-bold text-white">{user.email}</p>
                <p className="text-[11px] text-accent font-semibold">
                  {isAuthorizedAdmin ? 'Admin Verified' : 'Unauthorized Account'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => signOutAdmin()}
                className="bg-white/20 hover:bg-white/30 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors"
              >
                {isEs ? 'Salir' : 'Sign Out'}
              </button>
            </div>
          )}
        </div>

        {!authReady ? (
          <div className="bg-white p-10 rounded-2xl border border-gray-200 text-center text-sm font-bold text-gray-600">
            {isEs ? 'Verificando sesión...' : 'Verifying session...'}
          </div>
        ) : !user ? (
          <div className="bg-white p-10 rounded-2xl border border-gray-200 max-w-lg mx-auto text-center space-y-4 shadow-sm">
            <h2 className="text-xl font-black text-primary">
              {isEs ? 'Acceso Restringido al Administrador' : 'Administrator Sign-In Required'}
            </h2>
            <p className="text-sm text-gray-600">
              {isEs
                ? 'Inicie sesión con su cuenta de Google autorizada para consultar y gestionar las solicitudes registradas.'
                : 'Sign in with the authorized agency Google account to view and manage captured client leads.'}
            </p>
            <button
              type="button"
              onClick={handleSignIn}
              className="inline-flex items-center justify-center gap-2 bg-accent hover:bg-[#FFB81C] text-primary font-black text-sm px-6 py-3 rounded-xl shadow transition-all"
            >
              <span>{isEs ? 'Iniciar Sesión con Google' : 'Sign In with Google'}</span>
            </button>
            {errorMsg && (
              <p className="text-xs text-red-600 font-bold bg-red-50 p-3 rounded-xl border border-red-200">
                {errorMsg}
              </p>
            )}
          </div>
        ) : !isAuthorizedAdmin ? (
          <div className="bg-white p-8 rounded-2xl border border-red-200 max-w-lg mx-auto text-center space-y-3 shadow-sm">
            <h2 className="text-lg font-black text-red-700">
              {isEs ? 'Cuenta No Autorizada' : 'Access Denied'}
            </h2>
            <p className="text-xs text-gray-600">
              {isEs
                ? `La cuenta ${user.email} no tiene permisos de administrador para acceder a datos de prospectos.`
                : `Account ${user.email} is not authorized to access private client lead records.`}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Filters */}
            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-black uppercase text-gray-500 mb-1">
                  {isEs ? 'Condado FL' : 'FL County'}
                </label>
                <select
                  value={filterCounty}
                  onChange={(e) => setFilterCounty(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-bold rounded-xl border border-gray-300 bg-gray-50"
                >
                  <option value="ALL">{isEs ? 'Todos los condados' : 'All Counties'} ({leads.length})</option>
                  {countiesPresent.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-black uppercase text-gray-500 mb-1">
                  {isEs ? 'Producto' : 'Product'}
                </label>
                <select
                  value={filterProduct}
                  onChange={(e) => setFilterProduct(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-bold rounded-xl border border-gray-300 bg-gray-50"
                >
                  <option value="ALL">{isEs ? 'Todos los productos' : 'All Products'}</option>
                  {PRODUCT_OPTIONS.map((p) => (
                    <option key={p.id} value={p.id}>{isEs ? p.labelEs : p.labelEn}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-black uppercase text-gray-500 mb-1">
                  {isEs ? 'Modalidad' : 'Consultation Mode'}
                </label>
                <select
                  value={filterMode}
                  onChange={(e) => setFilterMode(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-bold rounded-xl border border-gray-300 bg-gray-50"
                >
                  <option value="ALL">{isEs ? 'Todas las modalidades' : 'All Modes'}</option>
                  {CONSULTATION_MODE_OPTIONS.map((m) => (
                    <option key={m.id} value={m.id}>{isEs ? m.labelEs : m.labelEn}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-black uppercase text-gray-500 mb-1">
                  {isEs ? 'Estado' : 'Workflow Status'}
                </label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-bold rounded-xl border border-gray-300 bg-gray-50"
                >
                  <option value="ALL">{isEs ? 'Todos' : 'All Statuses'}</option>
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
            </div>

            {errorMsg && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-bold p-4 rounded-xl">
                {errorMsg}
              </div>
            )}

            {/* Leads List */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
              {loadingLeads ? (
                <div className="p-8 text-center text-sm font-bold text-gray-500">
                  {isEs ? 'Cargando solicitudes...' : 'Loading leads...'}
                </div>
              ) : filteredLeads.length === 0 ? (
                <div className="p-8 text-center text-sm text-gray-500 font-medium">
                  {isEs ? 'No hay solicitudes que coincidan con los filtros seleccionados.' : 'No leads match the selected filters.'}
                </div>
              ) : (
                <div className="divide-y divide-gray-200">
                  {filteredLeads.map((lead) => (
                    <div key={lead.id} className="p-5 hover:bg-slate-50/70 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="space-y-1.5 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-black text-primary">{lead.name}</h3>
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-primary/10 text-primary">
                            {lead.county}{lead.zipCode ? ` (${lead.zipCode})` : ''}
                          </span>
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-900">
                            {getProductLabel(lead.product)}
                          </span>
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-900">
                            {getModeLabel(lead.consultationMode)}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                            lead.emailDeliveryStatus === 'sent'
                              ? 'bg-green-100 text-green-800'
                              : lead.emailDeliveryStatus === 'failed'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-gray-100 text-gray-700'
                          }`}>
                            Email: {lead.emailDeliveryStatus}
                          </span>
                        </div>

                        <p className="text-xs text-gray-700 font-semibold">
                          📞 {lead.phone} · ✉️ {lead.email}
                          {lead.birthYear ? ` · Birth Year: ${lead.birthYear}` : ''}
                          {` · Lang: ${lead.language.toUpperCase()}`}
                        </p>

                        {lead.message && (
                          <p className="text-xs text-gray-600 bg-gray-50 p-2.5 rounded-lg border border-gray-200">
                            {lead.message}
                          </p>
                        )}

                        <p className="text-[11px] text-gray-400">
                          {lead.createdAt ? lead.createdAt.toDate().toLocaleString() : 'Pending timestamp'} · Path: {lead.sourcePath}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          aria-label={`Status for ${lead.name}`}
                          value={lead.status}
                          disabled={updatingId === lead.id}
                          onChange={(e) => handleStatusChange(lead.id, e.target.value as LeadStatus)}
                          className={`px-3 py-2 rounded-xl text-xs font-black border-2 outline-none ${
                            lead.status === 'new'
                              ? 'border-amber-400 bg-amber-50 text-amber-900'
                              : lead.status === 'contacted'
                              ? 'border-blue-400 bg-blue-50 text-blue-900'
                              : 'border-emerald-400 bg-emerald-50 text-emerald-900'
                          }`}
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="closed">Closed</option>
                        </select>
                      </div>
                    </div>
                  ))}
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
