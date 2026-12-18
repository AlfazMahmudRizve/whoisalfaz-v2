'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

const GlobalChatWidget = dynamic(() => import('./GlobalChatWidget'), {
    ssr: false,
});

// Gate the chat chunk on idle/interaction so it does not load on first paint.
export default function LazyChatWidget() {
    const [ready, setReady] = useState(false);
    useEffect(() => {
        if (ready) return;
        const load = () => setReady(true);
        const events = ['pointerdown', 'keydown', 'scroll', 'touchstart'] as const;
        events.forEach((e) => window.addEventListener(e, load, { once: true, passive: true }));
        const idle: number = typeof window.requestIdleCallback === 'function'
            ? window.requestIdleCallback(load, { timeout: 4000 })
            : window.setTimeout(load, 4000);
        return () => {
            events.forEach((e) => window.removeEventListener(e, load));
            if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idle);
            window.clearTimeout(idle);
        };
    }, [ready]);
    return ready ? <GlobalChatWidget /> : null;
}
