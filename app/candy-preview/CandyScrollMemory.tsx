import { candyPaths } from '@/lib/candyRoutes'

const scrollScript = `
(function () {
    if (window.__candyScrollReady) return;
    window.__candyScrollReady = true;

    const key = () => 'candy-scroll:' +
        location.pathname + location.search + location.hash;

    const paths = ${JSON.stringify(candyPaths)};
    const isCandy = () => paths.includes(location.pathname) ||
        location.pathname === '/candy-preview' || location.pathname.startsWith('/candy-preview/');

    const nav = performance.getEntriesByType('navigation')[0];
    const initialKey = key();
    let saved = null;

    try {
        saved = sessionStorage.getItem(initialKey);
    } catch {}

    const target = Number(saved);
    let restoring = nav?.type === 'reload' &&
        saved !== null && Number.isFinite(target) && target > 0;

    let curtain;
    let frame;
    let deadline;
    let stableSince = 0;
    const previousMode = history.scrollRestoration;

    function save() {
        if (restoring || !isCandy()) return;
        try {
            sessionStorage.setItem(key(), String(window.scrollY));
        } catch {}
    }

    const inputs = ['wheel','touchstart','pointerdown','keydown'];

    function finish() {
        if (!restoring) return;
        restoring = false;
        inputs.forEach(event => window.removeEventListener(event, finish));
        cancelAnimationFrame(frame);
        clearTimeout(deadline);
        history.scrollRestoration = previousMode;
        curtain?.remove();
    }

    function restore(now) {
        if (!restoring || key() !== initialKey) {
            finish();
            return;
        }

        window.scrollTo({top: target, behavior: 'instant'});

        if (Math.abs(window.scrollY - target) <= 2) {
            if (!stableSince) stableSince = now;
            if (document.readyState === 'complete' &&
                now - stableSince > 120) {
                finish();
                return;
            }
        } else {
            stableSince = 0;
        }

        frame = requestAnimationFrame(restore);
    }

    if (restoring) {
        history.scrollRestoration = 'manual';

        curtain = document.createElement('style');
        curtain.textContent = 'body{opacity:0!important}';
        document.head.appendChild(curtain);

        inputs.forEach(event => window.addEventListener(event, finish, {passive:true}));
        deadline = setTimeout(finish, 2000);
        frame = requestAnimationFrame(restore);
    }

    window.addEventListener('scroll', save, {passive:true});
    window.addEventListener('pagehide', save);
})();
`

export default function CandyScrollMemory() {
    return <script dangerouslySetInnerHTML={{__html:scrollScript}} />
}
