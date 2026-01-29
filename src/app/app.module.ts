import 'zone.js/dist/zone-mix';
import 'reflect-metadata';
import '../polyfills';
import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { FormsModule, NgModel } from '@angular/forms';
import { HttpClientModule, HttpClient } from '@angular/common/http';

import { AppRoutingModule } from './app-routing.module';

// NG Translate
import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';

import { ElectronService } from './providers/electron.service';

import { WebviewDirective } from './directives/webview.directive';

import { AppComponent } from './app.component';
import { MainAppComponent } from './components/mainApp/mainApp.component';
import { AddTrackTimeComponent } from './components/addTrackTime/addtracktime.component';
import { AddStandupComponent } from './components/addStandup/addstandup.component';
import { AboutComponent } from './components/about/about.component';
import { UiModule } from './ui/ui.module';
import { RouteActiveService } from './route-active.service';
import { LoginComponent } from './components/login/login.component';
import { ChangelogComponent } from './components/changelog/changelog.component';
import { ShareComponent } from './components/share/share.component';
import { SyncLoginComponent } from './components/syncLogin/syncLogin.component';
import { SettingComponent } from './components/setting/setting.component';
import { NgbModule, NgbDatepickerConfig } from '@ng-bootstrap/ng-bootstrap';
import { NotifyComponent } from './components/notify/notify.component';
import { init } from '@sentry/electron';
import { TodayTaskComponent } from './components/sandclockAssistant/today-task/today-task.component';
import { SandclockAssistantComponent } from './components/sandclockAssistant/sandclock-assistant/sandclock-assistant.component';
import { LastWeekTaskComponent } from './components/sandclockAssistant/last-week-task/last-week-task.component';
import { LeavePlanComponent } from './components/sandclockAssistant/leave-plan/leave-plan.component';
import { LeaveStatusComponent } from './components/sandclockAssistant/leave-status/leave-status.component';

init({
  dsn: "https://1eff1162d9d54149a73b607071fe4a73@o206587.ingest.us.sentry.io/1456732"
});

// AoT requires an exported function for factories
export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http, './assets/i18n/', '.json');
}

@NgModule({
  declarations: [
    AppComponent,
    WebviewDirective,
    MainAppComponent,
    AddTrackTimeComponent,
    AddStandupComponent,
    AboutComponent,
    LoginComponent,
    ChangelogComponent,
    ShareComponent,
    SyncLoginComponent,
    SettingComponent,
    NotifyComponent,
    TodayTaskComponent,
    SandclockAssistantComponent,
    LastWeekTaskComponent,
    LeavePlanComponent,
    LeaveStatusComponent
  ],
  imports: [
    NgbModule,
    BrowserModule,
    HttpClientModule,
    AppRoutingModule,
    FormsModule,
    TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useFactory: (HttpLoaderFactory),
        deps: [HttpClient]
      }
    }),
    UiModule
  ],
  providers: [
    ElectronService,
    RouteActiveService,
    NgbDatepickerConfig
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
