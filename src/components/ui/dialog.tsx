import * as React from 'react';

interface DialogContextValue {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}
const DialogCtx = React.createContext<DialogContextValue>({ open: false, onOpenChange: () => {} });

export function Dialog({ open = false, onOpenChange = () => {}, children }: { open?: boolean; onOpenChange?: (o: boolean) => void; children: React.ReactNode }) {
  return <DialogCtx.Provider value={{ open, onOpenChange }}>{children}</DialogCtx.Provider>;
}
export function DialogTrigger({ asChild, children }: { asChild?: boolean; children: React.ReactElement }) {
  const { onOpenChange } = React.useContext(DialogCtx);
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children as React.ReactElement<any>, { onClick: () => onOpenChange(true) });
  }
  return <button type="button" onClick={() => onOpenChange(true)}>{children}</button>;
}
export function DialogContent({ className = '', children, onPointerDownOutside }: { className?: string; children: React.ReactNode; onPointerDownOutside?: (e: React.MouseEvent) => void }) {
  const { open, onOpenChange } = React.useContext(DialogCtx);
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onPointerDownOutside?.(e);
          if (!e.defaultPrevented) onOpenChange(false);
        }
      }}
    >
      <div className={`w-full max-w-lg rounded-lg border bg-card p-6 text-card-foreground shadow-lg ${className}`}>
        {children}
      </div>
    </div>
  );
}
export function DialogHeader({ className = '', ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`flex flex-col space-y-1.5 mb-4 ${className}`} {...props} />;
}
export function DialogTitle({ className = '', ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h2 className={`text-lg font-semibold ${className}`} {...props} />;
}
export function DialogDescription({ className = '', ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={`text-sm text-muted-foreground ${className}`} {...props} />;
}
