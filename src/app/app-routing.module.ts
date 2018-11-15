import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { MainAppComponent } from './components/mainApp/mainApp.component';
import { AddTrackTimeComponent } from './components/addTrackTime/addtracktime.component';
import { AboutComponent } from './components/about/about.component';
import { LoginComponent } from './components/login/login.component';
import { ChangelogComponent } from './components/changelog/changelog.component';
import { ShareComponent } from './components/share/share.component';
import { UiModule } from './ui/ui.module';

const routes: Routes = [
    { path: '', component: LoginComponent },
    { path: 'addtracktime', component: AddTrackTimeComponent },
    { path: 'mainapp' , component: MainAppComponent },
    { path: 'about' , component: AboutComponent },
    { path: 'changelog' , component: ChangelogComponent },
    { path: 'share' , component: ShareComponent }
];

@NgModule({
    imports: [RouterModule.forRoot(routes, {useHash: true})],
    exports: [RouterModule]
})
export class AppRoutingModule { }
