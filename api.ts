import { useState, useEffect } from 'react';
import axios from 'axios';
import { Modal, Button, Input, Select } from '../ui';
import { Lead, CreateLeadPayload, LeadStatus, LeadSource } from '../../types';
import { leadsService } from '../../services/leadsService';
import { LEAD_STATUSES, LEAD_SOURCES } from '../../utils';
import toast from 'react-hot-toast';

interface LeadFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  lead?: Lead | null;
}

const EMPTY_FORM: CreateLeadPayload = {
  name: '',
  email: '',
  status: 'New',
  source: 'Website',
  notes: '',
};

interface FormErrors {
  name?: string;
  email?: string;
  source?: string;
}

export function LeadForm({ isOpen, onClose, onSuccess, lead }: LeadFormProps) {
  const [form, setForm] = useState<CreateLeadPayload>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (lead) {
      setForm({
        name: lead.name,
        email: lead.email,
        status: lead.status,
        source: lead.source,
        notes: lead.notes ?? '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
  }, [lead, isOpen]);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!form.name.trim() || form.name.length < 2)
      newErrors.name = 'Name must be at least 2 characters';
    if (!form.email.match(/^\S+@\S+\.\S+$/))
      newErrors.email = 'Valid email is required';
    if (!form.source)
      newErrors.source = 'Source is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      if (lead) {
        await leadsService.updateLead(lead._id, form);
        toast.success('Lead updated successfully');
      } else {
        await leadsService.createLead(form);
        toast.success('Lead created successfully');
      }
      onSuccess();
      onClose();
    } catch (err: unknown) {
      // Surface the actual server error message if available
      let message = 'Something went wrong. Please try again.';
      if (axios.isAxiosError(err)) {
        const serverMsg = err.response?.data?.message as string | undefined;
        if (serverMsg) message = serverMsg;
      } else if (err instanceof Error) {
        message = err.message;
      }
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={lead ? 'Edit Lead' : 'Add New Lead'}>
      <div className="space-y-4">
        <Input
          label="Full Name"
          placeholder="John Doe"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          error={errors.name}
        />
        <Input
          label="Email Address"
          type="email"
          placeholder="john@example.com"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          error={errors.email}
        />
        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Status"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value as LeadStatus })}
            options={LEAD_STATUSES.map((s) => ({ value: s, label: s }))}
          />
          <Select
            label="Source"
            value={form.source}
            onChange={(e) => setForm({ ...form, source: e.target.value as LeadSource })}
            options={LEAD_SOURCES.map((s) => ({ value: s, label: s }))}
            error={errors.source}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Notes <span className="text-gray-400 font-normal">(optional)</span>
          </label>
          <textarea
            className="block w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent resize-none"
            rows={3}
            placeholder="Additional notes..."
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            maxLength={500}
          />
          <p className="mt-1 text-xs text-gray-400 text-right">{form.notes?.length ?? 0}/500</p>
        </div>
        <div className="flex gap-3 pt-2">
          <Button variant="secondary" className="flex-1" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button className="flex-1" isLoading={isSubmitting} onClick={handleSubmit}>
            {lead ? 'Update Lead' : 'Create Lead'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
