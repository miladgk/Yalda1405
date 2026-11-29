import { useEffect, useState, type RefObject } from 'react';
import { ChevronDown } from 'lucide-react';

interface ScrollDownCueProps {
  scrollContainerRef: RefObject<HTMLDivElement | null>;
  contentRef: RefObject<HTMLDivElement | null>;
  watchKey?: string | number;
}

export function ScrollDownCue({
  scrollContainerRef,
  contentRef,
  watchKey,
}: ScrollDownCueProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const updateVisibility = () => {
      const isScrollable = container.scrollHeight - container.clientHeight > 12;
      const isAtBottom =
        container.scrollTop + container.clientHeight >= container.scrollHeight - 16;
      setVisible(isScrollable && !isAtBottom);
    };

    updateVisibility();

    container.addEventListener('scroll', updateVisibility, { passive: true });
    window.addEventListener('resize', updateVisibility, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(updateVisibility);
      resizeObserver.observe(container);
      if (contentRef.current) {
        resizeObserver.observe(contentRef.current);
      }
    }

    const t1 = window.setTimeout(updateVisibility, 80);
    const t2 = window.setTimeout(updateVisibility, 420);

    return () => {
      container.removeEventListener('scroll', updateVisibility);
      window.removeEventListener('resize', updateVisibility);
      resizeObserver?.disconnect();
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [scrollContainerRef, contentRef, watchKey]);

  const handleScrollDown = () => {
    const container = scrollContainerRef.current;
    if (!container) return;
    container.scrollBy({
      top: Math.max(160, Math.round(container.clientHeight * 0.6)),
      behavior: 'smooth',
    });
  };

  return (
    <div
      aria-hidden={!visible}
      className={`pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col items-center justify-end transition-all duration-300 ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
      }`}
    >
      <div className="pointer-events-none h-10 w-full bg-gradient-to-t from-[#12070f]/85 via-[#12070f]/35 to-transparent" />
      <button
        type="button"
        tabIndex={visible ? 0 : -1}
        onClick={handleScrollDown}
        aria-label="ادامه صفحه در پایین"
        data-testid="scroll-down-cue"
        className={`absolute bottom-2 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#dfb16b]/55 bg-[#190b15]/85 text-[#fae3bb] shadow-[0_6px_18px_rgba(0,0,0,0.65),0_0_14px_rgba(223,177,107,0.3)] backdrop-blur-md transition hover:border-[#fae3bb] hover:bg-[#a61c31]/80 ${
          visible ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <ChevronDown className="h-4 w-4 translate-y-[1px] animate-bounce" aria-hidden="true" />
      </button>
    </div>
  );
}
