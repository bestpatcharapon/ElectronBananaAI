import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { RouteActiveService } from '../../route-active.service';
import { SandclockService } from '../../providers/sandcloock.service';
import { AppConfig } from '../../../environments/environment';
import { Notifyarray } from '../../model/notifyarray';

@Component({
  selector: 'app-notify',
  templateUrl: './notify.component.html',
  styleUrls: ['./notify.component.scss'],
  providers: [ SandclockService ]
})
export class NotifyComponent implements OnInit {
  @Output() finished: EventEmitter<any> = new EventEmitter();

  notify_array: Notifyarray[];
  constructor(private router: Router, private sandclockService: SandclockService, private routeActiveService: RouteActiveService) {
  }

  ngOnInit() {
    let notifyStorage = window.localStorage.getItem(AppConfig.environment + "notify");
    if (notifyStorage == null) {
      this.notify_array = [];
    }else{
      this.notify_array = JSON.parse(notifyStorage);
      this.notify_array = this.notify_array.sort((n, m) => (n.type > m.type ? 1 : -1));
    }

  }

  toSolveNotify(data) {
    if(data.type == "Standup"){
      this.finished.emit(data);
    }else {
      this.finished.emit(data);
      this.routeActiveService.changeRoute('isStartTrackingPage');
    }
  }

}
