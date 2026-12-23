'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormError } from '@/components/form/form-error';
import { NumberField } from '@/components/form/number-field';
import { SelectField } from '@/components/form/select-field';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { useCreatePanel } from '@/features/panels/create-panel/use-create-panel';
import { panelCategoryOptions } from '../../panels.constants';
import { createPanelSchema, type CreatePanelValues } from './create-panel-modal.schema';

interface CreatePanelModalProps {
  onClose: () => void;
  onCreated: (panelId: string) => void;
}

export function CreatePanelModal({ onClose, onCreated }: CreatePanelModalProps) {
  const createPanel = useCreatePanel();
  const { control, handleSubmit } = useForm<CreatePanelValues>({
    resolver: zodResolver(createPanelSchema),
    defaultValues: {
      name: '',
      code: '',
      category: '',
      price: undefined,
      specimenType: '',
      tatMinutes: undefined,
      sectionName: 'Results',
      parameterName: '',
    },
  });

  const savePanel = handleSubmit((values) =>
    createPanel.mutate(
      {
        name: values.name,
        code: values.code || undefined,
        category: values.category,
        price: values.price,
        specimenType: values.specimenType,
        tatMinutes: values.tatMinutes,
        sections: [
          {
            name: values.sectionName,
            sortOrder: 1,
            // Unit and normal range are left empty for the lab to fill in: an invented range would flag real patients.
            parameters: [{ name: values.parameterName, inputType: 'NUMBER', sortOrder: 1 }],
          },
        ],
      },
      { onSuccess: ({ id }) => onCreated(id) },
    ),
  );

  return (
    <Modal isOpen onClose={onClose} title="New test" description="You add units, normal ranges and more parameters in the next step." size="lg">
      <form onSubmit={savePanel} noValidate className="space-y-4">
        <TextField control={control} name="name" label="Test name" placeholder="HbA1c" required />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SelectField control={control} name="category" label="Category" options={panelCategoryOptions()} placeholder="Choose…" required />
          <TextField control={control} name="code" label="Short code" placeholder="BIO-09" inputClassName="uppercase" />
          <NumberField control={control} name="price" label="Price (₹)" min={0} required />
          <NumberField control={control} name="tatMinutes" label="Time to report (minutes)" min={1} inputMode="numeric" />
        </div>
        <TextField control={control} name="specimenType" label="Sample" placeholder="Whole blood, EDTA 2 mL" required />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-border">
          <TextField control={control} name="sectionName" label="Heading on the report" required />
          <TextField control={control} name="parameterName" label="First parameter" placeholder="HbA1c" required />
        </div>
        <FormError title="The test was not created" error={createPanel.error} />
        <div className="flex justify-end gap-2 pt-4 border-t border-border">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={createPanel.isPending}>
            {createPanel.isPending ? 'Creating…' : 'Create test'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
