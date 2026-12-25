import { useCallback, useMemo } from 'react';
import axios from '../utils/axios';
import useAuth from './useAuth';
import { shopQuery } from '../utils/rentalShop';

const STORAGE_KEY = 'snowmatch.rentalShop.providerId';

export function readStoredProviderId() {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) || '';
  } catch (e) {
    return '';
  }
}

export function writeStoredProviderId(id) {
  try {
    if (id) window.sessionStorage.setItem(STORAGE_KEY, id);
    else window.sessionStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    /* ignore */
  }
}

function withShop(path, qs) {
  if (!qs) return `/api/rental/shop${path}`;
  return path.includes('?') ? `/api/rental/shop${path}&${qs.slice(1)}` : `/api/rental/shop${path}${qs}`;
}

export default function useRentalShopApi() {
  const { user, isAdmin, isRentalAdmin } = useAuth();
  const providerId = isRentalAdmin ? user?.managedRentalProviderId || '' : readStoredProviderId();
  const qs = useMemo(() => shopQuery(isAdmin ? providerId : ''), [isAdmin, providerId]);

  const get = useCallback((path) => axios.get(withShop(path, qs)), [qs]);
  const post = useCallback((path, body) => axios.post(withShop(path, qs), body), [qs]);
  const put = useCallback((path, body) => axios.put(withShop(path, qs), body), [qs]);
  const del = useCallback((path) => axios.delete(withShop(path, qs)), [qs]);

  return useMemo(
    () => ({ providerId, isAdmin, isRentalAdmin, get, post, put, del, qs }),
    [providerId, isAdmin, isRentalAdmin, get, post, put, del, qs],
  );
}
