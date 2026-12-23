import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary: 'bg-forest-900 text-ivory-50 hover:bg-forest-700',
  terracotta: 'bg-terracotta-600 text-white hover:bg-terracotta-700',
  secondary: 'border border-sand-200 bg-surface text-forest-900 hover:bg-sand-100',
  danger:
    'border border-status-danger/30 bg-terracotta-100 text-status-danger hover:bg-terracotta-600 hover:text-white',
};

export function Button({
  type = 'button',
  variant = 'primary',
  loading = false,
  disabled = false,
  className = '',
  children,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant] || VARIANTS.primary} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
