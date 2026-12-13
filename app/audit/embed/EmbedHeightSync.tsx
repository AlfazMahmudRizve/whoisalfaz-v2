'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * Height sync for the fasttools.me iframe embed.
 *
 * The host page cannot measure cross-origin iframe content, so this
 * wrapper reports its own content height to the parent window whenever
 * it changes (tool idle -> running -> results). The message is addressed
 * to the exact parent origin, so it is delivered nowhere else:
 *
 *   { type: 'audit-embed-height', height: <px number> }
 *
 * Host side: listen for 'message', check event.origin ===
 * 'https://whoisalfaz.me' and event.data.type, then set the iframe
 * height to event.data.height.
 */
const PARENT_ORIGIN = 'https://fasttools.me';
export const EMBED_HEIGHT_MESSAGE_TYPE = 'audit-embed-height';

export default function EmbedHeightSync({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.parent === window) return;

    let lastHeight = 0;
    let frame = 0;
    const send = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const height = Math.ceil(el.getBoundingClientRect().height);
        if (height > 0 && height !== lastHeight) {
          lastHeight = height;
          window.parent.postMessage(
            { type: EMBED_HEIGHT_MESSAGE_TYPE, height },
            PARENT_ORIGIN,
          );
        }
      });
    };

    send();
    const observer = new ResizeObserver(send);
    observer.observe(el);
    window.addEventListener('resize', send);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('resize', send);
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
