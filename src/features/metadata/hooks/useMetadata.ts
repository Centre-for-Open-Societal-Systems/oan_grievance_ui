'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  fetchAdministrativeAreaAncestors,
  fetchGrievanceOptions,
  fetchRoleLevels,
  fetchSubmitterOptions,
} from '../api/metadataApi';
import type {
  AdministrativeAreaAncestorsData,
  GrievanceOptionsData,
  GrievanceOptionsQueryParams,
  SubmitterOptionsData,
  SubmitterOptionsQueryParams,
} from '../types';

export interface UseAsyncState<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/**
 * Hook to retrieve public dropdown data for submitter types, intake channels,
 * preferred languages, service categories, grievance types, and phone extensions.
 */
export function useSubmitterOptions(
  params?: SubmitterOptionsQueryParams
): UseAsyncState<SubmitterOptionsData> {
  const [data, setData] = useState<SubmitterOptionsData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const searchCountry = params?.search_country;
  const country = params?.country;
  const includePhones = params?.include_phone_extensions;
  const serviceCategory = params?.service_category;

  useEffect(() => {
    let ignore = false;

    fetchSubmitterOptions({
      search_country: searchCountry,
      country,
      include_phone_extensions: includePhones,
      service_category: serviceCategory,
    })
      .then((result) => {
        if (!ignore) {
          setData(result);
          setIsLoading(false);
          setError(null);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err instanceof Error ? err.message : 'Failed to load submitter options');
          setIsLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [searchCountry, country, includePhones, serviceCategory]);

  const refetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await fetchSubmitterOptions({
        search_country: searchCountry,
        country,
        include_phone_extensions: includePhones,
        service_category: serviceCategory,
      });
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load submitter options');
    } finally {
      setIsLoading(false);
    }
  }, [searchCountry, country, includePhones, serviceCategory]);

  return { data, isLoading, error, refetch };
}

/**
 * Hook to retrieve ancestor breadcrumbs for a selected administrative area.
 */
export function useAdministrativeAreaAncestors(
  areaIdOrPath?: string | null
): UseAsyncState<AdministrativeAreaAncestorsData> {
  const [data, setData] = useState<AdministrativeAreaAncestorsData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(Boolean(areaIdOrPath));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!areaIdOrPath) {
      return;
    }

    let ignore = false;

    fetchAdministrativeAreaAncestors(areaIdOrPath)
      .then((result) => {
        if (!ignore) {
          setData(result);
          setIsLoading(false);
          setError(null);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err instanceof Error ? err.message : 'Failed to load ancestors');
          setIsLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [areaIdOrPath]);

  const refetch = useCallback(async () => {
    if (!areaIdOrPath) {
      setData(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const result = await fetchAdministrativeAreaAncestors(areaIdOrPath);
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load ancestors');
    } finally {
      setIsLoading(false);
    }
  }, [areaIdOrPath]);

  return { data, isLoading, error, refetch };
}

/**
 * Hook to retrieve staff-facing grievance options (departments, lifecycle statuses, categories, channels).
 */
export function useGrievanceOptions(
  params?: GrievanceOptionsQueryParams,
  options?: { skip?: boolean }
): UseAsyncState<GrievanceOptionsData> {
  const [data, setData] = useState<GrievanceOptionsData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(!options?.skip);
  const [error, setError] = useState<string | null>(null);

  const serviceCategory = params?.service_category;
  const department = params?.department;
  const ticketNumber = params?.ticket_number;
  const grievanceType = params?.grievance_type;
  const skip = options?.skip;

  useEffect(() => {
    if (skip) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsLoading(false);
      return;
    }

    let ignore = false;
    setIsLoading(true);

    fetchGrievanceOptions({
      service_category: serviceCategory,
      department: department,
      ticket_number: ticketNumber,
      grievance_type: grievanceType,
    })
      .then((result) => {
        if (!ignore) {
          setData(result);
          setIsLoading(false);
          setError(null);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err instanceof Error ? err.message : 'Failed to load grievance options');
          setIsLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [serviceCategory, department, ticketNumber, grievanceType, skip]);

  const refetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await fetchGrievanceOptions({
        service_category: serviceCategory,
        department: department,
        ticket_number: ticketNumber,
        grievance_type: grievanceType,
      });
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load grievance options');
    } finally {
      setIsLoading(false);
    }
  }, [serviceCategory, department, ticketNumber, grievanceType]);

  return { data, isLoading, error, refetch };
}

/**
 * Role level names by code, to label an officer with their designation. A failed load
 * gives an empty map: the officers still list, by name alone.
 */
export function useRoleLevelNames(options?: { skip?: boolean }): ReadonlyMap<string, string> {
  const [names, setNames] = useState<ReadonlyMap<string, string>>(() => new Map());
  const skip = options?.skip;

  useEffect(() => {
    if (skip) return;
    const controller = new AbortController();

    fetchRoleLevels({ signal: controller.signal })
      .then((levels) => {
        if (!controller.signal.aborted) {
          setNames(new Map(levels.map((level) => [level.level_code, level.level_name])));
        }
      })
      .catch(() => {});

    return () => controller.abort();
  }, [skip]);

  return names;
}
