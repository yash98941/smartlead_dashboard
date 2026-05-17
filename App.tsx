import { Lead } from '../../types';
import { Modal, Badge } from '../ui';
import { STATUS_COLORS, SOURCE_COLORS, formatDate } from '../../utils';

interface LeadDetailProps {
  lead: Lead | null;
  isOpen: boolean;
  onClose: () => void;
}

export function LeadDetail({ lead, isOpen, onClose }: LeadDetailProps) {
  if (!lead) return null;

  const fields = [
    { label: 'Email', value: lead.email },
    { label: 'Created', value: formatDate(lead.createdAt) },
    { label: 'Updated', value: formatDate(lead.updatedAt) },
    { label: 'Created by', value: lead.createdBy?.name ?? 'Unknown' },
  ];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Lead Details">
      <div className="space-y-4">
        <div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">{lead.name}</h3>
          <div className="flex gap-2 mt-2">
            <Badge className={STATUS_COLORS[lead.status]}>{lead.status}</Badge>
            <Badge className={SOURCE_COLORS[lead.source]}>{lead.source}</Badge>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {fields.map(({ label, value }) => (
            <div key={label} className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-3">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{label}</p>
              <p className="text-sm font-medium text-gray-900 dark:text-white">{value}</p>
            </div>
          ))}
        </div>

        {lead.notes && (
          <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-3">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Notes</p>
            <p className="text-sm text-gray-700 dark:text-gray-300">{lead.notes}</p>
          </div>
        )}
      </div>
    </Modal>
  );
}
