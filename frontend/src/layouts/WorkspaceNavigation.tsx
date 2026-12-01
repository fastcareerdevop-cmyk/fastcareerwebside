import { useId, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

export const WorkspaceNavigation = ({ label, children }: { label: string; children: ReactNode }) => {
  const [expanded, setExpanded] = useState(false);
  const navigationId = useId();

  return (
    <div className="fast-workspace-navigation" data-expanded={expanded}>
      <button
        type="button"
        className="flex w-full items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-primary lg:hidden"
        aria-expanded={expanded}
        aria-controls={navigationId}
        onClick={() => setExpanded(!expanded)}
      >
        {label} menu
        <ChevronDown size={16} className={expanded ? 'rotate-180' : ''} aria-hidden="true" />
      </button>
      <nav id={navigationId} aria-label={label} className="fast-workspace-nav">
        {children}
      </nav>
    </div>
  );
};
