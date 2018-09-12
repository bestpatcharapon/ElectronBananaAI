import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { MainAppComponent } from './components/mainApp/mainApp.component';
import { AddTrackTimeComponent } from './components/addTrackTime/addtracktime.component';
import { UiModule } from './ui/ui.module';

const routes: Routes = [
    { path: '', component: MainAppComponent },
    { path: 'addtracktime', component: AddTrackTimeComponent }
];

@NgModule({
    imports: [RouterModule.forRoot(routes, {useHash: true})],
    exports: [RouterModule]
})
export class AppRoutingModule { }
