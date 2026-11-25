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
