import type { ButtonHTMLAttributes, ReactNode } from 'react';

export interface LiquidGlassButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  active?: boolean;
  compact?: boolean;
}

/**
 * Clean minimal monochrome translucent button with smooth hover/press feedback.
 */
export function LiquidGlassButton({
  children,
  active = false,
  compact = false,
  className = '',
  ...rest
}: LiquidGlassButtonProps) {
  return (
    <button
      type={rest.type ?? 'button'}
      className={`glass-btn whitespace-nowrap shrink-0 ${
        compact ? 'min-h-[36px] px-4 py-1.5 text-[10px]' : 'min-h-[42px] px-6 py-2.5 text-[11px]'
      } ${
        active
          ? 'bg-white/14 border-white/28 text-white'
          : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
