// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { OtpInput } from './otp-input';

function Harness() {
  const [value, setValue] = useState('');
  return (
    <>
      <OtpInput value={value} onChange={setValue} />
      <output data-testid="value">{value}</output>
    </>
  );
}

const box = (n: number) => screen.getByLabelText(`Chiffre ${n} sur 6`);

describe('OtpInput', () => {
  it('shows six labelled boxes', () => {
    render(<Harness />);
    expect(screen.getAllByLabelText(/^Chiffre \d sur 6$/)).toHaveLength(6);
  });

  it('moves on after a digit and ignores letters', () => {
    render(<Harness />);
    fireEvent.change(box(1), { target: { value: 'a' } });
    expect(screen.getByTestId('value').textContent).toBe('');
    fireEvent.change(box(1), { target: { value: '4' } });
    expect(screen.getByTestId('value').textContent).toBe('4');
    expect(document.activeElement).toBe(box(2));
  });

  it('fills every box from a pasted code', () => {
    render(<Harness />);
    fireEvent.paste(box(1), { clipboardData: { getData: () => '12 34 56' } });
    expect(screen.getByTestId('value').textContent).toBe('123456');
  });
});
