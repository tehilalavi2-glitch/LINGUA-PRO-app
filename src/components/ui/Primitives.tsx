import React from 'react';
import { X } from 'lucide-react';

export function ProgressBar({
  value,
  max = 100,
  label,
  valueText,
  tone = 'accent',
}: {
  value: number;
  max?: number;
  label?: string;
  valueText?: string;
  tone?: 'accent' | 'success' | 'warning' | 'danger';
}) {
  const pct = max > 0 ? Math.max(0, Math.min(100, Math.round((value / max) * 100))) : 0;
  const barColor =
    tone === 'success'
      ? 'bg-[#45C996]'
      : tone === 'warning'
      ? 'bg-[#E5B45C]'
      : tone === 'danger'
      ? 'bg-[#E86A6A]'
      : 'bg-[#20D6C2]';

  return (
    <div className="w-full">
      {(label || valueText) && (
        <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
          {label ? <span className="text-[#C4CDD3]">{label}</span> : <span />}
          {valueText ? (
            <span className="tabular-nums text-[#87949C]">{valueText}</span>
          ) : (
            <span className="tabular-nums text-[#87949C]">{pct}%</span>
          )}
        </div>
      )}
      <div className="h-2 w-full overflow-hidden rounded-full bg-[#101820]">
        <div
          className={`h-full rounded-full transition-transform duration-300 ease-out origin-left ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function ProgressRing({
  percent,
  size = 84,
  stroke = 7,
  label,
}: {
  percent: number;
  size?: number;
  stroke?: number;
  label?: string;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#101820"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#20D6C2"
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-semibold tabular-nums text-[#F5F8FA]">{Math.round(clamped)}%</span>
        {label && <span className="text-[10px] text-[#87949C]">{label}</span>}
      </div>
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between pb-5 border-b border-[#F5F8FA]/10">
      <div className="min-w-0">
        <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-[#F5F8FA] text-balance">
          {title}
        </h1>
        {subtitle && <p className="mt-1 text-sm text-[#87949C] max-w-2xl">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl bg-[#17242D] px-6 py-10 text-center">
      <p className="text-base font-medium text-[#F5F8FA]">{title}</p>
      <p className="mt-1.5 text-sm text-[#87949C] max-w-md mx-auto">{description}</p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

export function Modal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-[#17242D] border border-[#F5F8FA]/10 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#F5F8FA]/10">
          <h2 className="text-lg font-semibold text-[#F5F8FA]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl text-[#87949C] hover:text-[#F5F8FA] hover:bg-[#101820] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="pt-4">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  onConfirm,
  onCancel,
  destructive = false,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  destructive?: boolean;
}) {
  return (
    <Modal open={open} title={title} onClose={onCancel}>
      <p className="text-sm leading-relaxed text-[#C4CDD3]">{message}</p>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[44px] px-5 rounded-xl bg-[#101820] text-sm font-medium text-[#C4CDD3] hover:text-[#F5F8FA] transition-colors cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className={`min-h-[44px] px-5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
            destructive
              ? 'bg-[#E86A6A] text-[#101820] hover:opacity-90'
              : 'bg-[#20D6C2] text-[#101820] hover:bg-[#17A898]'
          }`}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export const primaryBtnClass =
  'min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#20D6C2] px-5 py-2.5 text-sm font-semibold text-[#101820] hover:bg-[#17A898] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed';

export const secondaryBtnClass =
  'min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#17242D] border border-[#F5F8FA]/12 px-4 py-2.5 text-sm font-medium text-[#F5F8FA] hover:bg-[#1D2C37] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed';

export const inputClass =
  'w-full min-h-[44px] rounded-xl bg-[#101820] border border-[#F5F8FA]/12 px-3.5 py-2.5 text-sm text-[#F5F8FA] placeholder:text-[#87949C] focus:border-[#20D6C2] focus:outline-none';
