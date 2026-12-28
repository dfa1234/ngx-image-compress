const optOutKey = 'analytics-ignore';

function optedOut(): boolean {
    try {
        return localStorage.getItem(optOutKey) === '1';
    } catch {
        return false;
    }
}

// Open any page with #toggle-analytics to stop or resume counting this browser.
function toggleOptOut(): void {
    if (location.hash !== '#toggle-analytics') return;
    try {
        if (optedOut()) localStorage.removeItem(optOutKey);
        else localStorage.setItem(optOutKey, '1');
        alert(optedOut() ? 'Analytics : ce navigateur est ignoré.' : 'Analytics : ce navigateur est compté.');
    } catch {
        // Storage is unavailable, so the browser stays counted.
    }
}

function ignored(): boolean {
    const {globalPrivacyControl} = navigator as Navigator & {globalPrivacyControl?: boolean};
    return Boolean(globalPrivacyControl) || navigator.doNotTrack === '1' || navigator.webdriver || window.self !== window.top || optedOut();
}

// A tagged link names its campaign and its own source.
function linkTags(): {campaign?: string; source?: string} {
    const query = new URLSearchParams(location.search);
    const first = (...keys: string[]) => keys.map(key => query.get(key)).find(Boolean);
    const campaign = first('utm_campaign', 'campaign');
    const source = first('utm_source', 'ref', 'src', 'source');
    return {...(campaign ? {campaign} : {}), ...(source ? {source} : {})};
}

// Prerendered and background tabs count only once someone looks at them.
function whenVisible(send: () => void): void {
    if (document.visibilityState === 'visible') return send();
    const onVisible = () => {
        if (document.visibilityState !== 'visible') return;
        document.removeEventListener('visibilitychange', onVisible);
        send();
    };
    document.addEventListener('visibilitychange', onVisible);
}

export function trackPageview(): void {
    if (location.origin !== 'https://dfa1234.github.io') return;
    toggleOptOut();
    if (ignored()) return;
    const referrer = document.referrer ? new URL(document.referrer).hostname : '';
    const body = JSON.stringify({name: 'pageview', path: '/ngx-image-compress/', referrer, ...linkTags()});
    whenVisible(() => {
        // No Content-Type header: a text/plain body keeps this cross-origin request free of a preflight.
        void fetch('https://ci-status.parole-lab.com/api/analytics-events?project=ngx-image-compress', {
            method: 'POST',
            credentials: 'omit',
            referrerPolicy: 'no-referrer',
            keepalive: true,
            body,
        }).catch(() => {});
    });
}
