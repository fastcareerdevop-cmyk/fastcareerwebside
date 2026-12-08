import { ArrowUpRight } from 'lucide-react';

interface TickerBannerProps {
  onOpenIndustrialTraining: () => void;
}

export const TickerBanner = ({ onOpenIndustrialTraining }: TickerBannerProps) => (
  <div className="flex min-h-9 w-full items-center justify-center gap-3 border-b border-white/15 bg-[#02436A] px-2 py-1 text-white sm:gap-4">
    <span className="text-xs font-semibold sm:text-[13px]">Looking for CA-IT opportunities?</span>
    <button
      type="button"
      onClick={onOpenIndustrialTraining}
      className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#02436A] transition-colors hover:bg-amber-300 sm:text-xs"
    >
      Explore Now
      <ArrowUpRight size={12} strokeWidth={2.5} aria-hidden="true" className="shrink-0 rounded-sm bg-blue-700 p-px text-white motion-safe:animate-[ca-it-arrow-blink_1.6s_steps(1,end)_infinite]" />
    </button>
  </div>
);
