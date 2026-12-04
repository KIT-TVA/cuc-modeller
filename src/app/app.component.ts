import { Component } from "@angular/core";
import { MatIconRegistry } from "@angular/material/icon";
import { DomSanitizer, Title } from "@angular/platform-browser";
import {
  ActivatedRoute,
  NavigationEnd,
  Router,
  RouterOutlet,
} from "@angular/router";
import { filter } from "rxjs";
import { map } from "rxjs/operators";
import { HomeComponent } from "./core/modules/pages/components/home/home.component";

@Component({
  selector: "app-root",
  templateUrl: "./app.component.html",
  styleUrls: ["./app.component.scss"],
  standalone: true,
  imports: [RouterOutlet],
})
export class AppComponent {
  constructor(
    private matIconRegistry: MatIconRegistry,
    private domSanitizer: DomSanitizer,
    private titleService: Title,
    private router: Router,
    private activatedRoute: ActivatedRoute,
  ) {
    this.setPageTitle();
    this.registerCustomIcons();
  }

  private registerCustomIcons() {
    this.matIconRegistry.addSvgIcon(
      "wfp",
      this.domSanitizer.bypassSecurityTrustResourceUrl(
        "./assets/elements/wfp.svg",
      ),
    );
    this.matIconRegistry.addSvgIcon(
      "filter",
      this.domSanitizer.bypassSecurityTrustResourceUrl(
        "./assets/elements/filter.svg",
      ),
    );
    this.matIconRegistry.addSvgIcon(
      "filter-filled",
      this.domSanitizer.bypassSecurityTrustResourceUrl(
        "./assets/elements/filter-filled.svg",
      ),
    );
    this.matIconRegistry.addSvgIcon(
      "connector",
      this.domSanitizer.bypassSecurityTrustResourceUrl(
        "./assets/elements/connector.svg",
      ),
    );
    this.matIconRegistry.addSvgIcon(
      "function",
      this.domSanitizer.bypassSecurityTrustResourceUrl(
        "./assets/elements/function.svg",
      ),
    );
    this.matIconRegistry.addSvgIcon(
      "lss",
      this.domSanitizer.bypassSecurityTrustResourceUrl(
        "./assets/elements/lss.svg",
      ),
    );
    this.matIconRegistry.addSvgIcon(
      "cursor",
      this.domSanitizer.bypassSecurityTrustResourceUrl("./assets/cursor.svg"),
    );

    this.matIconRegistry.addSvgIcon(
      "home",
      this.domSanitizer.bypassSecurityTrustResourceUrl("./assets/home.svg"),
    );
  }

  private setPageTitle() {
    let appTitle = this.titleService.getTitle();
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        map(() => {
          // @ts-ignore
          return this.activatedRoute.firstChild?.component?.TITLE;
        }),
      )
      .subscribe((title) => {
        let newTitle: string;
        if (title) {
          appTitle = appTitle.replace(" - ", " ");
          newTitle = `${title} - ${appTitle}`;
        } else {
          newTitle = appTitle;
        }
        this.titleService.setTitle(newTitle);
      });
  }
}
