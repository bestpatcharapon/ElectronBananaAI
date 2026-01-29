import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { MainAppComponent } from './components/mainApp/mainApp.component';
import { AddTrackTimeComponent } from './components/addTrackTime/addtracktime.component';
import { AboutComponent } from './components/about/about.component';
import { LoginComponent } from './components/login/login.component';
import { ChangelogComponent } from './components/changelog/changelog.component';
import { ShareComponent } from './components/share/share.component';
import { SettingComponent } from './components/setting/setting.component';
import { SyncLoginComponent } from './components/syncLogin/syncLogin.component';
import { UiModule } from './ui/ui.module';
import { AddStandupComponent } from './components/addStandup/addstandup.component';
import { NotifyComponent } from './components/notify/notify.component';
import { SandclockAssistantComponent } from './components/sandclockAssistant/sandclock-assistant/sandclock-assistant.component';
import { TodayTaskComponent } from './components/sandclockAssistant/today-task/today-task.component';
import { LastWeekTaskComponent } from './components/sandclockAssistant/last-week-task/last-week-task.component';
import { LeavePlanComponent } from './components/sandclockAssistant/leave-plan/leave-plan.component';
import { LeaveStatusComponent } from './components/sandclockAssistant/leave-status/leave-status.component';

const routes: Routes = [
    { path: '', component: LoginComponent },
    { path: 'about' , component: AboutComponent },
    { path: 'addtracktime', component: AddTrackTimeComponent },
    { path: 'addstandup', component: AddStandupComponent },
    { path: 'changelog' , component: ChangelogComponent },
    { path: 'mainapp' , component: MainAppComponent },
    { path: 'setting' , component: SettingComponent },
    { path: 'share' , component: ShareComponent },
    { path: 'synclogin' , component: SyncLoginComponent },
    { path: 'notify' , component: NotifyComponent },
    { path: 'assistant' , component: SandclockAssistantComponent },
    { path: 'today-task' , component: TodayTaskComponent },
    { path: 'last-week-task' , component: LastWeekTaskComponent },
    { path: 'leave-plan' , component: LeavePlanComponent },
    { path: 'leave-status' , component: LeaveStatusComponent },
];

@NgModule({
    imports: [RouterModule.forRoot(routes, {useHash: true})],
    exports: [RouterModule]
})
export class AppRoutingModule { }
