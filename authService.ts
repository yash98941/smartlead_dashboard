import { Search, SlidersHorizontal } from 'lucide-react';
import { Input, Select, Button } from '../ui';
import { LeadFilters, LeadStatus, LeadSource } from '../../types';
import { LEAD_STATUSES, LEAD_SOURCES } from '../../utils';

interface FiltersBarProps {
  filters: LeadFilters;
  onFiltersChange: (filters: Partial<LeadFilters>) => void;
  onExport: () => void;
}

export function FiltersBar({ filters, onFiltersChange, onExport }: FiltersBarProps) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="flex-1 min-w-[200px]">
        <Input
          placeholder="Search by name or email..."
          value={filters.search ?? ''}
          onChange={(e) => onFiltersChange({ search: e.target.value })}
          leftIcon={<Search className="w-4 h-4" />}
        />
      </div>

      <div className="w-36">
        <Select
          value={filters.status ?? ''}
          onChange={(e) => onFiltersChange({ status: e.target.value as LeadStatus | '' })}
          placeholder="All Status"
          options={LEAD_STATUSES.map((s) => ({ value: s, label: s }))}
        />
      </div>

      <div className="w-36">
        <Select
          value={filters.source ?? ''}
          onChange={(e) => onFiltersChange({ source: e.target.value as LeadSource | '' })}
          placeholder="All Sources"
          options={LEAD_SOURCES.map((s) => ({ value: s, label: s }))}
        />
      </div>

      <div className="w-36">
        <Select
          value={filters.sort ?? 'latest'}
          onChange={(e) => onFiltersChange({ sort: e.target.value as 'latest' | 'oldest' })}
          options={[
            { value: 'latest', label: 'Newest First' },
            { value: 'oldest', label: 'Oldest First' },
          ]}
        />
      </div>

      <Button variant="secondary" size="md" onClick={onExport} className="gap-2">
        <SlidersHorizontal className="w-4 h-4" />
        Export CSV
      </Button>
    </div>
  );
}
