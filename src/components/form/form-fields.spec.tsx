import { zodResolver } from '@hookform/resolvers/zod';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm } from 'react-hook-form';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { CheckboxField } from './checkbox-field';
import { NumberField } from './number-field';
import { PasswordField } from './password-field';
import { RadioCardField } from './radio-card-field';
import { SelectField } from './select-field';
import { TextField } from './text-field';
import { TextareaField } from './textarea-field';

const schema = z.object({
  fullName: z.string().min(1, 'Enter the full name'),
  price: z.number({ required_error: 'Enter a price', invalid_type_error: 'Enter a price' }).min(0),
  role: z.string().min(1, 'Choose a role'),
  notes: z.string().optional(),
  isUrgent: z.boolean(),
});
type Values = z.infer<typeof schema>;

function TestForm({ onSubmit }: { onSubmit: (values: Values) => void }) {
  const { control, handleSubmit } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: '', price: undefined, role: '', notes: '', isUrgent: false },
  });
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <TextField name="fullName" control={control} label="Full name" required hint="As on the ID" />
      <NumberField name="price" control={control} label="Price" />
      <SelectField
        name="role"
        control={control}
        label="Role"
        placeholder="Choose…"
        options={[{ value: 'TECHNICIAN', label: 'Technician' }]}
      />
      <TextareaField name="notes" control={control} label="Notes" />
      <CheckboxField name="isUrgent" control={control} label="Urgent" />
      <button type="submit">Save</button>
    </form>
  );
}

describe('form fields', () => {
  it('link each label to its input and mark required fields', () => {
    render(<TestForm onSubmit={vi.fn()} />);
    expect(screen.getByLabelText(/Full name/)).toHaveAttribute('aria-describedby');
    expect(screen.getByText('As on the ID')).toBeInTheDocument();
    expect(screen.getByText('*')).toBeInTheDocument();
  });

  it('show each Zod error under its field and block submit', async () => {
    const onSubmit = vi.fn();
    render(<TestForm onSubmit={onSubmit} />);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Enter the full name')).toBeInTheDocument();
    expect(screen.getByText('Enter a price')).toBeInTheDocument();
    expect(screen.getByText('Choose a role')).toBeInTheDocument();
    expect(screen.getByLabelText(/Full name/)).toHaveAttribute('aria-invalid', 'true');
    expect(screen.queryByText('As on the ID')).not.toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submit typed values: numbers as numbers, checkboxes as booleans', async () => {
    const onSubmit = vi.fn();
    render(<TestForm onSubmit={onSubmit} />);
    await userEvent.type(screen.getByLabelText(/Full name/), 'Dr. Anita');
    await userEvent.type(screen.getByLabelText('Price'), '250.5');
    await userEvent.selectOptions(screen.getByLabelText('Role'), 'TECHNICIAN');
    await userEvent.type(screen.getByLabelText('Notes'), 'Fasting');
    await userEvent.click(screen.getByLabelText('Urgent'));
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(onSubmit).toHaveBeenCalledWith(
      { fullName: 'Dr. Anita', price: 250.5, role: 'TECHNICIAN', notes: 'Fasting', isUrgent: true },
      expect.anything(),
    );
  });

  it('store an emptied number box as undefined, not 0 or NaN', async () => {
    const onSubmit = vi.fn();
    render(<TestForm onSubmit={onSubmit} />);
    const price = screen.getByLabelText('Price');
    await userEvent.type(price, '7');
    await userEvent.clear(price);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('Enter a price')).toBeInTheDocument();
  });
});

const accessSchema = z.object({
  password: z.string().min(8, 'Use at least 8 characters'),
  role: z.string().min(1, 'Choose a role'),
});
type AccessValues = z.infer<typeof accessSchema>;

function AccessForm({ onSubmit }: { onSubmit: (values: AccessValues) => void }) {
  const { control, handleSubmit } = useForm<AccessValues>({
    resolver: zodResolver(accessSchema),
    defaultValues: { password: '', role: '' },
  });
  return (
    <form onSubmit={handleSubmit((values) => onSubmit(values))}>
      <PasswordField name="password" control={control} label="Password" />
      <RadioCardField
        name="role"
        control={control}
        label="Role"
        options={[
          { value: 'PATHOLOGIST', label: 'Pathologist', description: 'Signs reports' },
          { value: 'TECHNICIAN', label: 'Technician' },
        ]}
      />
      <button type="submit">Save</button>
    </form>
  );
}

describe('password and radio card fields', () => {
  it('hides the password until asked to show it', async () => {
    render(<AccessForm onSubmit={vi.fn()} />);
    const password = screen.getByLabelText('Password');
    expect(password).toHaveAttribute('type', 'password');
    await userEvent.click(screen.getByRole('button', { name: 'Show characters' }));
    expect(password).toHaveAttribute('type', 'text');
  });

  it('show their errors, then submit the typed password and chosen role', async () => {
    const onSubmit = vi.fn();
    render(<AccessForm onSubmit={onSubmit} />);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('Use at least 8 characters')).toBeInTheDocument();
    expect(screen.getByText('Choose a role')).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Password'), 'Secret123');
    await userEvent.click(screen.getByRole('radio', { name: /Pathologist/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onSubmit).toHaveBeenCalledWith({ password: 'Secret123', role: 'PATHOLOGIST' });
  });
});

describe('number field', () => {
  it('a number that was filled in can be emptied, typed again and reset', async () => {
    const onSubmit = vi.fn();
    function PriceForm() {
      const { control, handleSubmit, reset } = useForm<{ price?: number }>({ defaultValues: { price: 499 } });
      return (
        <form onSubmit={handleSubmit((values) => onSubmit(values.price))}>
          <NumberField name="price" control={control} label="Price" />
          <button type="submit">Save</button>
          <button type="button" onClick={() => reset()}>
            Reset
          </button>
        </form>
      );
    }
    render(<PriceForm />);
    const price = screen.getByLabelText('Price');

    fireEvent.change(price, { target: { value: '' } });
    expect(price).toHaveValue(null);
    fireEvent.click(screen.getByText('Save'));
    await waitFor(() => expect(onSubmit).toHaveBeenLastCalledWith(undefined));

    fireEvent.change(price, { target: { value: '499' } });
    expect(price).toHaveValue(499);
    fireEvent.click(screen.getByText('Save'));
    await waitFor(() => expect(onSubmit).toHaveBeenLastCalledWith(499));

    fireEvent.change(price, { target: { value: '' } });
    fireEvent.click(screen.getByText('Reset'));
    expect(price).toHaveValue(499);
  });
});
