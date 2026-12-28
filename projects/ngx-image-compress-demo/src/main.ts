import {enableProdMode} from '@angular/core';
import {bootstrapApplication} from '@angular/platform-browser';

import {trackPageview} from './analytics';
import {AppComponent} from './app/app.component';
import {environment} from './environments/environment';

if (environment.production) {
    enableProdMode();
}

bootstrapApplication(AppComponent)
    .then(() => {
        if (environment.production) trackPageview();
    })
    .catch(err => console.error(err));
