import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FormField, Input } from './FormField';

describe('FormField', () => {
  it('links label, hint and error to the input', () => {
    render(
      <FormField label="Nickname" hint="3 bis 20 Zeichen" error="Dieser Nickname ist vergeben">
        {(props) => <Input {...props} />}
      </FormField>,
    );
    const input = screen.getByLabelText('Nickname');
    const hint = screen.getByText('3 bis 20 Zeichen');
    const error = screen.getByText('Dieser Nickname ist vergeben');

    const describedBy = input.getAttribute('aria-describedby')!.split(' ');
    expect(describedBy).toEqual([hint.id, error.id]);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(error).toHaveAttribute('role', 'alert');
  });

  it('has no aria-describedby and is valid without hint and error', () => {
    render(<FormField label="E-Mail">{(props) => <Input {...props} />}</FormField>);
    const input = screen.getByLabelText('E-Mail');
    expect(input).not.toHaveAttribute('aria-describedby');
    expect(input).not.toHaveAttribute('aria-invalid');
  });

  it('marks required fields', () => {
    render(
      <FormField label="Passwort" required>
        {(props) => <Input type="password" {...props} />}
      </FormField>,
    );
    expect(screen.getByLabelText(/Passwort/)).toHaveAttribute('aria-required', 'true');
  });
});
