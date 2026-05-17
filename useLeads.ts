import { Pencil, Trash2, Eye } from 'lucide-react';
import { Lead } from '../../types';
import { Badge, Button, Spinner, EmptyState } from '../ui';
import { STATUS_COLORS, SOURCE_COLORS, formatDate } from '../../utils';
import { useAuthStore } from '../../store/authStore';

interface LeadsTableProps {
  leads: Lead[];
  isLoading: boolean;
  error: string | null;
  onEdit: (lead: Lead) => void;
  onDeleteRequest: (lead: Lead) => void;
  onView: (lead: Lead) => void;
}

export function LeadsTable({
  leads,
  isLoading,
  error,
  onEdit,
  onDeleteRequest,
  onView,
}: LeadsTableProps) {
  const { user } = useAuthStore();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size="lg" className="text-brand-600" />
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        title="Failed to load leads"
        description={error}
        icon={
          <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
        }
      />
    );
  }

  if (leads.length === 0) {
    return (
      <EmptyState
        title="No leads found"
        description="Try adjusting your filters or create a new lead."
        icon={
          <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        }
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200 dark:border-gray-700">
            {['Name', 'Email', 'Status', 'Source', 'Created', 'Actions'].map((col) => (
              <th key={col}
                className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400 text-xs uppercase tracking-wider">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
          {leads.map((lead) => {
            const canDelete = user?.role === 'admin' || lead.createdBy?.id === user?.id;
            return (
              <tr key={lead._id}
                className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors animate-fade-in">
                <td className="px-4 py-3.5 font-medium text-gray-900 dark:text-white">{lead.name}</td>
                <td className="px-4 py-3.5 text-gray-600 dark:text-gray-400">{lead.email}</td>
                <td className="px-4 py-3.5">
                  <Badge className={STATUS_COLORS[lead.status]}>{lead.status}</Badge>
                </td>
                <td className="px-4 py-3.5">
                  <Badge className={SOURCE_COLORS[lead.source]}>{lead.source}</Badge>
                </td>
                <td className="px-4 py-3.5 text-gray-500 dark:text-gray-400">{formatDate(lead.createdAt)}</td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="sm" onClick={() => onView(lead)} title="View">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => onEdit(lead)} title="Edit">
                      <Pencil className="w-4 h-4" />
                    </Button>
                    {canDelete && (
                      <Button variant="ghost" size="sm" onClick={() => onDeleteRequest(lead)} title="Delete"
                        className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
