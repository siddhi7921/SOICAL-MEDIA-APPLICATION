import * as React from 'react';

interface SelectContextValue {
  value: string;
  onValueChange: (val: string) => void;
}
const SelectCtx = React.createContext<SelectContextValue>({ value: '', onValueChange: () => {} });

export function Select({ value = '', onValueChange = () => {}, disabled, children }: { value?: string; onValueChange?: (v: string) => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <SelectCtx.Provider value={{ value, onValueChange }}>
      <div className={disabled ? 'opacity-50 pointer-events-none' : ''}>{children}</div>
    </SelectCtx.Provider>
  );
}
export function SelectTrigger({ className = '', children }: { className?: string; children: React.ReactNode }) {
  return <div className={`flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ${className}`}>{children}</div>;
}
export function SelectValue() {
  const { value } = React.useContext(SelectCtx);
  return <span>{value}</span>;
}
export function SelectContent({ children }: { children: React.ReactNode }) {
  return <div className="mt-1 flex flex-wrap gap-2">{children}</div>;
}
export function SelectItem({ value, children }: { value: string; children: React.ReactNode }) {
  const ctx = React.useContext(SelectCtx);
  const active = ctx.value === value;
  return (
    <button
      type="button"
      onClick={() => ctx.onValueChange(value)}
      className={`rounded-md border px-3 py-1.5 text-xs font-medium ${active ? 'bg-primary text-primary-foreground border-primary' : 'bg-background border-border'}`}
    >
      {children}
    </button>
  );
}
