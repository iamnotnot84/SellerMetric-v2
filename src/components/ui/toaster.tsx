import { Toaster as Sonner } from 'sonner';

export function Toaster() {
  return (
    <Sonner
      position="bottom-right"
      toastOptions={{
        style: {
          background: 'var(--surface)',
          color: 'var(--ink)',
          border: '1px solid var(--line)',
          borderRadius: '10px',
          fontSize: '13px',
          boxShadow: 'var(--shadow-raised)',
        },
      }}
      className="no-print"
    />
  );
}
