import {enableProdMode} from '@angular/core';
import {bootstrapApplication} from '@angular/platform-browser';

import {AppComponent} from './app/app.component';
import {environment} from './environments/environment';

if (environment.production) {
    enableProdMode();
}

bootstrapApplication(AppComponent)
    .then(() => {
        if (!environment.production || location.origin !== 'https://dfa1234.github.io') return;
        const {globalPrivacyControl} = navigator as Navigator & {globalPrivacyControl?: boolean};
        if (globalPrivacyControl || navigator.doNotTrack === '1') return;

        void fetch('https://ci-status.parole-lab.com/api/analytics-events?project=ngx-image-compress', {
            method: 'POST',
            credentials: 'omit',
            referrerPolicy: 'no-referrer',
            keepalive: true,
            body: JSON.stringify({
                name: 'pageview',
                path: '/ngx-image-compress/',
                referrer: document.referrer ? new URL(document.referrer).hostname : '',
            }),
        }).catch(() => {});
    })
    .catch(err => console.error(err));
