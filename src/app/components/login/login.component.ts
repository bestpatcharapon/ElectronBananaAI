import { User } from '../../model/user';
import { RouteActiveService } from '../../route-active.service';
import { MyDataService } from '../../providers/my_data.service';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  providers: [ MyDataService ]
})
export class LoginComponent implements OnInit {
  username: string;
  password: string;

  private token;

  constructor(private router: Router, private myDataService: MyDataService, private routeActiveService: RouteActiveService) {
  }

  ngOnInit() {}

  closeTracking() {
    this.routeActiveService.changeRoute('');
    this.router.navigate(['mainapp']);
  }

  getPastelProject() {
    this.myDataService.getTestData(this.username, this.password).subscribe(resp => {
      this.token = resp;
      this.sendToken();
    }, e => {
      console.log(e);
      // Incorrect username or password
    });
  }

  sendToken() {
    this.myDataService.sendTokenToPastel(this.token).subscribe(resp => {
      console.log(resp);
      this.routeActiveService.setUserProject(resp);
      this.closeTracking();
    }, e => {
      console.log(e);
    });
  }
}
