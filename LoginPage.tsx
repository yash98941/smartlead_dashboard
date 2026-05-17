import { useState, useEffect, useCallback } from 'react';
import { Lead, LeadFilters, PaginationMeta } from '../types';
import { leadsService } from '../services/leadsService';
import { useDebounce } from './useDebounce';
import toast from 'react-hot-toast';

interface UseLeadsReturn {
  leads: Lead[];
  meta: PaginationMeta | null;
  isLoading: boolean;
  error: string | null;
  filters: LeadFilters;
  setFilters: (filters: Partial<LeadFilters>) => void;
  refetch: () => void;
  deleteLead: (id: string) => Promise<void>;
  exportCSV: () => Promise<void>;
}

const DEFAULT_FILTERS: LeadFilters = {
  status: '',
  source: '',
  search: '',
  sort: 'latest',
  page: 1,
  limit: 10,
};

export function useLeads(): UseLeadsReturn {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFiltersState] = useState<LeadFilters>(DEFAULT_FILTERS);

  const debouncedSearch = useDebounce(filters.search, 400);

  const fetchLeads = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await leadsService.getLeads({
        ...filters,
        search: debouncedSearch,
      });
      setLeads(response.data ?? []);
      setMeta(response.meta ?? null);
    } catch {
      setError('Failed to fetch leads. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [filters, debouncedSearch]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const setFilters = (newFilters: Partial<LeadFilters>) => {
    setFiltersState((prev) => ({
      ...prev,
      ...newFilters,
      ...(!('page' in newFilters) && { page: 1 }),
    }));
  };

  // Plain async — caller decides when to invoke (after confirmation)
  const deleteLead = async (id: string): Promise<void> => {
    try {
      await leadsService.deleteLead(id);
      toast.success('Lead deleted successfully');
      fetchLeads();
    } catch {
      toast.error('Failed to delete lead');
    }
  };

  const exportCSV = async () => {
    try {
      await leadsService.exportCSV(filters);
      toast.success('CSV exported successfully');
    } catch {
      toast.error('Failed to export CSV');
    }
  };

  return {
    leads,
    meta,
    isLoading,
    error,
    filters,
    setFilters,
    refetch: fetchLeads,
    deleteLead,
    exportCSV,
  };
}
