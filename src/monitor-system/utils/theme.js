export const colors = {
  primary: '#4f46e5',
  primaryLight: '#eef2ff',
  secondary: '#0891b2',
  success: '#059669',
  successLight: '#ecfdf5',
  warning: '#d97706',
  warningLight: '#fffbeb',
  danger: '#dc2626',
  dangerLight: '#fef2f2',
  info: '#0284c7',
  infoLight: '#f0f9ff',
  bg: '#f8fafc',
  card: '#ffffff',
  text: '#1e293b',
  muted: '#64748b',
  border: '#e2e8f0',
  navBg: '#0f172a',
};

export const spacing = {
  xs: '4px',
  sm: '8px',
  md: '16px',
  lg: '24px',
  xl: '32px',
};

export const radius = {
  sm: '4px',
  md: '8px',
  lg: '12px',
  xl: '16px',
};

const btnBase = (bg, fg = '#fff') => ({
  padding: '8px 20px',
  background: bg,
  color: fg,
  border: 'none',
  borderRadius: radius.md,
  cursor: 'pointer',
  fontWeight: 600,
  fontSize: '0.875rem',
  transition: 'opacity 0.2s',
});

export const btn = {
  primary: btnBase(colors.primary),
  success: btnBase(colors.success),
  warning: btnBase(colors.warning),
  danger: btnBase(colors.danger),
  ghost: btnBase('transparent', colors.primary),
  small: (bg) => ({
    ...btnBase(bg),
    padding: '4px 12px',
    fontSize: '0.8rem',
    borderRadius: radius.sm,
  }),
};

export const card = {
  background: colors.card,
  borderRadius: radius.lg,
  padding: spacing.lg,
  border: `1px solid ${colors.border}`,
  boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
};

export const input = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: radius.md,
  border: `1px solid ${colors.border}`,
  fontSize: '0.9rem',
  boxSizing: 'border-box',
  outline: 'none',
  transition: 'border-color 0.2s',
};

export const th = { padding: '12px 10px', textAlign: 'left', fontSize: '0.8rem', fontWeight: 600 };
export const td = { padding: '10px', fontSize: '0.875rem' };

export const section = {
  padding: spacing.lg,
};
