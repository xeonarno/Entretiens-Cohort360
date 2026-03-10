import type { PropsWithChildren, ReactNode } from "react";

interface DrawerProps extends PropsWithChildren {
  open: boolean;
  title: string;
  subtitle?: string;
  footer?: ReactNode;
  onClose: () => void;
}

export function Drawer({
  open,
  title,
  subtitle,
  footer,
  onClose,
  children,
}: DrawerProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="drawer-root" role="dialog" aria-modal="true">
      <button
        type="button"
        className="drawer-root__backdrop"
        onClick={onClose}
        aria-label="Close drawer"
      />
      <section className="drawer">
        <header className="drawer__header">
          <div>
            <p className="eyebrow">New record</p>
            <h2>{title}</h2>
            {subtitle ? <p className="drawer__subtitle">{subtitle}</p> : null}
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="Close drawer"
          >
            x
          </button>
        </header>
        <div className="drawer__body">{children}</div>
        {footer ? <footer className="drawer__footer">{footer}</footer> : null}
      </section>
    </div>
  );
}
