import { useMemo } from 'react';
import useSWR, { mutate } from 'swr';

import axios, { fetcher, endpoints } from 'src/utils/axios';

// Data for the rents.ma admin dashboard (super-admin endpoints of the Laravel API).

const swrOptions = { revalidateOnFocus: true, revalidateIfStale: true };

export function useMarketplaceOverview() {
  const { data, isLoading, error, isValidating } = useSWR(endpoints.admin.overview, fetcher, swrOptions);

  return useMemo(
    () => ({
      overview: data?.data || null,
      overviewLoading: isLoading,
      overviewError: error,
      overviewValidating: isValidating,
    }),
    [data, isLoading, error, isValidating]
  );
}

export function useAdminStores(status) {
  const url = status ? `${endpoints.admin.stores}?status=${status}` : endpoints.admin.stores;
  const { data, isLoading, error } = useSWR(url, fetcher, swrOptions);

  return useMemo(
    () => ({
      stores: data?.data || [],
      pendingCount: data?.meta?.pending ?? 0,
      storesLoading: isLoading,
      storesError: error,
    }),
    [data, isLoading, error]
  );
}

/** Reload every list and the overview after a change. */
function refreshAll() {
  return mutate((key) => typeof key === 'string' && key.startsWith('admin/'));
}

async function post(url, body) {
  const res = await axios.post(url, body);
  await refreshAll();
  return res.data;
}

export const approveStore = (id) => post(endpoints.admin.approve(id));
export const rejectStore = (id, reason) => post(endpoints.admin.reject(id), { reason });
export const suspendStore = (id, reason) => post(endpoints.admin.suspend(id), { reason });
export const recordStorePayment = (id, payment) => post(endpoints.admin.payment(id), payment);
export const remindStore = (id) => post(endpoints.admin.remind(id));
/** Email from the rents.ma team to a company: { subject, message, lang? } */
export const messageStore = (id, body) => post(endpoints.admin.message(id), body);
/** Block / unblock a customer or seller account: suspend { reason, notify }, reactivate { notify } */
export const suspendUser = (id, body) => post(endpoints.admin.suspendUser(id), body);
export const reactivateUser = (id, body) => post(endpoints.admin.reactivateUser(id), body);

/** One page of an admin list (bookings, customers, reviews) with its filters. */
export function useAdminList(path, params) {
  const query = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null)).toString();
  const url = query ? `${path}?${query}` : path;
  const { data, isLoading, error } = useSWR(url, fetcher, { ...swrOptions, keepPreviousData: true });

  return useMemo(
    () => ({ rows: data?.data || [], meta: data?.meta || {}, loading: isLoading, error }),
    [data, isLoading, error]
  );
}

export async function setReviewStatus(id, status) {
  const res = await axios.patch(endpoints.admin.reviewStatus(id), { status });
  await refreshAll();
  return res.data;
}

// ---- Blog articles ----

export const BLOG_IMAGE_BASE = 'https://cdn.rents.ma/storage'; // + thumb ("/blog/...webp")

export function useAdminArticle(id) {
  const { data, isLoading, error } = useSWR(id ? endpoints.admin.article(id) : null, fetcher, { revalidateOnFocus: false });
  return useMemo(() => ({ article: data?.data || null, options: data?.meta || {}, loading: isLoading, error }), [data, isLoading, error]);
}

/** Create (id empty) or update an article. `fields` may contain a File in `thumb`. */
export async function saveArticle(id, fields) {
  const form = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (value == null || value === '') return;
    if (Array.isArray(value)) value.forEach((v) => form.append(`${key}[]`, v));
    else form.append(key, value);
  });
  const res = await axios.post(id ? endpoints.admin.article(id) : endpoints.admin.articles, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  await refreshAll();
  return res.data;
}

export async function deleteArticle(id) {
  await axios.delete(endpoints.admin.article(id));
  await refreshAll();
}

/** Suspend (with a reason, emailed to the company) or restore a listing. */
export async function moderateListing(id, action, reason) {
  const res = await axios.patch(endpoints.admin.moderate(id), { action, reason });
  await refreshAll();
  return res.data;
}

// ----------------------------------------------------------------------
// Settings: subscription price, free month, grace days, how to pay

export function useAdminSettings() {
  const { data, isLoading, error } = useSWR(endpoints.admin.settings, fetcher, swrOptions);

  return useMemo(
    () => ({ settings: data?.data || null, lastChange: data?.meta?.last_change || null, settingsLoading: isLoading, settingsError: error }),
    [data, isLoading, error]
  );
}

export async function saveSettings(values) {
  const res = await axios.put(endpoints.admin.settings, values);
  await refreshAll();
  return res.data;
}

/** New blog tag (POST blogs/tag, super-admins only). Returns { id, name }. */
export async function createBlogTag(name) {
  const res = await axios.post(endpoints.admin.blogTag, { name });
  const tag = res.data?.data;
  await refreshAll();
  return { id: String(tag.id), name: tag.name };
}

// ----------------------------------------------------------------------
// Blog setup: categories, authors, tags (GET/POST/DELETE admin/blog-setup)

export function useBlogSetup() {
  const { data, isLoading, error } = useSWR(endpoints.admin.blogSetup, fetcher, swrOptions);
  return useMemo(() => ({ setup: data?.data || null, loading: isLoading, error }), [data, isLoading, error]);
}

/** kind: categories | authors | tags. fields: { name, bio?, image? (File) } */
export async function saveBlogItem(kind, id, fields) {
  const form = new FormData();
  Object.entries(fields).forEach(([k, v]) => {
    if (v !== undefined && v !== null) form.append(k, v);
  });
  const res = await axios.post(endpoints.admin.blogSetupItem(kind, id), form, { headers: { 'Content-Type': 'multipart/form-data' } });
  await refreshAll();
  return res.data;
}

export async function deleteBlogItem(kind, id) {
  await axios.delete(endpoints.admin.blogSetupItem(kind, id));
  await refreshAll();
}

/** One listing in full (GET admin/listings/{id}), for moderation. */
export function useAdminListing(id) {
  const { data, isLoading, error } = useSWR(id ? endpoints.admin.listing(id) : null, fetcher, swrOptions);
  return useMemo(() => ({ listing: data?.data || null, loading: isLoading, error }), [data, isLoading, error]);
}

/** One booking (GET admin/bookings/{id}). */
export function useAdminBooking(id) {
  const { data, isLoading, error } = useSWR(id ? endpoints.admin.booking(id) : null, fetcher, swrOptions);
  return useMemo(() => ({ booking: data?.data || null, loading: isLoading, error }), [data, isLoading, error]);
}

/** Change a booking's status as rents.ma: { status, reason?, notify? } */
export async function setBookingStatus(id, body) {
  const res = await axios.patch(endpoints.admin.bookingStatus(id), body);
  await refreshAll();
  return res.data;
}

// ----------------------------------------------------------------------
// Company verification: legal identity and documents

export function useStoreVerification(storeId) {
  const { data, isLoading, error, mutate: reload } = useSWR(storeId ? endpoints.admin.verification(storeId) : null, fetcher, swrOptions);
  return useMemo(() => ({ verification: data?.data || null, loading: isLoading, error, reload }), [data, isLoading, error, reload]);
}

/** Approve or refuse one document: { status: 'approved' | 'rejected', reason? } */
export async function reviewDocument(id, body) {
  const res = await axios.patch(endpoints.admin.reviewDocument(id), body);
  await refreshAll();
  return res.data;
}

/** Open a private document in a new tab (fetched with the admin's token, never a public link). */
export async function openDocument(id, path = endpoints.admin.documentFile(id)) {
  const tab = window.open('', '_blank');
  try {
    const res = await axios.get(path, { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    if (tab) tab.location.href = url;
    else window.location.href = url;
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  } catch (e) {
    if (tab) tab.close();
    throw e;
  }
}

// Same file as openDocument, for the in-page preview: returns { url, type }. The caller revokes
// the object URL (URL.revokeObjectURL) when the preview closes.
export async function fetchDocumentUrl(id, path = endpoints.admin.documentFile(id)) {
  const res = await axios.get(path, { responseType: 'blob' });
  return { url: URL.createObjectURL(res.data), type: res.data?.type || '' };
}

// ----------------------------------------------------------------------
// Problems reported by travellers (admin/reports)

export function useReports({ status = 'open', store = '' } = {}) {
  const key = `${endpoints.admin.reports}?status=${status}${store ? `&store=${store}` : ''}`;
  const { data, isLoading, error } = useSWR(key, fetcher, swrOptions);
  return useMemo(() => ({ reports: data?.data || [], open: data?.meta?.open ?? 0, loading: isLoading, error }), [data, isLoading, error]);
}

export async function updateReport(id, body) {
  const res = await axios.patch(endpoints.admin.report(id), body);
  await refreshAll();
  return res.data;
}

// ----------------------------------------------------------------------
// Payment receipts declared by companies (admin/payment-receipts)

export function useReceipts(status = 'pending') {
  const { data, isLoading, error } = useSWR(`${endpoints.admin.receipts}?status=${status}`, fetcher, swrOptions);
  return useMemo(() => ({ receipts: data?.data || [], pending: data?.meta?.pending ?? 0, loading: isLoading, error }), [data, isLoading, error]);
}

export const openReceipt = (id) => openDocument(id, endpoints.admin.receiptFile(id));
export const fetchReceiptUrl = (id) => fetchDocumentUrl(id, endpoints.admin.receiptFile(id));

export async function confirmReceipt(id, body = {}) {
  const res = await axios.post(endpoints.admin.confirmReceipt(id), body);
  await refreshAll();
  return res.data;
}

export async function rejectReceipt(id, reason) {
  const res = await axios.post(endpoints.admin.rejectReceipt(id), { reason });
  await refreshAll();
  return res.data;
}
