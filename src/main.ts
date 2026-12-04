import { enableProdMode, importProvidersFrom } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { provideRouter } from "@angular/router";
import { provideStore, StoreModule } from "@ngrx/store";
import { provideEffects } from "@ngrx/effects";
import { provideAnimations } from "@angular/platform-browser/animations";
import { provideStoreDevtools } from "@ngrx/store-devtools";
import { MatSnackBarModule } from "@angular/material/snack-bar";
import { Title } from "@angular/platform-browser";
import { ToastrModule } from "ngx-toastr";
import { provideHttpClient } from "@angular/common/http";
import { AppComponent } from "./app/app.component";
import { environment } from "./environments/environment";
import { routes } from "./app.routes";
import { reducers } from "./app/state/app.reducers";
import { effects } from "./app/state/app.effects";

if (environment.production) {
  enableProdMode();
}

bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(routes), // Routing
    provideAnimations(), // Browser Animations
    provideStore(reducers), // NgRx Store
    provideEffects(effects), // NgRx Effects
    provideHttpClient(),
    !environment.production ? provideStoreDevtools() : [], // Devtools
    importProvidersFrom(
      // ✅ Correct way to use ToastrModule
      ToastrModule.forRoot({
        timeOut: 3000,
        positionClass: "toast-top-right",
        preventDuplicates: true,
        closeButton: true,
      }),
    ),
    { provide: MatSnackBarModule, useValue: {} }, // Provide Material Snackbar
    Title, // Title Service
  ],
}).catch((err) => console.error(err));
