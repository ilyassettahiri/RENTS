'use client';

import { useQuery } from '@tanstack/react-query';

import httpService from 'src/services/http.service';

// Detail pages (listing, activity, tour, service) are cached on the server and shared by all
// visitors, so their data can be up to 10 minutes old and never contains a user's favourites.
// This reloads the same API data in the browser on every visit (with the visitor's login when
// they have one), so booked dates in the calendar and favourites are always current.
// Until the fresh data arrives, the cached server data is shown, so the server HTML (what
// Google reads) and the first browser render stay identical.
export function useFreshDetail(serverData, endpoint) {
  const { data } = useQuery({
    queryKey: ['fresh-detail', endpoint],
    queryFn: () => httpService.get(endpoint),
    enabled: !!endpoint,
    staleTime: 0,
    refetchOnMount: 'always',
  });

  return data?.data ? data : serverData;
}
