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
  unauthorized: boolean;


  constructor(private router: Router, private myDataService: MyDataService, private routeActiveService: RouteActiveService) {
  }

  ngOnInit() {
    this.unauthorized = false;
    this.username = 'test@bananacoding.com';
    this.password = 'Password';
  }

  closeTracking() {
    this.routeActiveService.changeRoute('');
    this.router.navigate(['mainapp']);
  }

  loginPastel() {
    this.myDataService.getPastelToken(this.username, this.password).subscribe(resp => {
      this.getProjectFromPastel(resp);
    }, e => {
      // Incorrect username or password
      if (e.statusText === 'Unauthorized') {
        this.unauthorized = true;
        console.log('Incorrect username or password');
      }
    });
  }

  getProjectFromPastel(token) {
    this.myDataService.getProjectAndCatagory(token).subscribe(resp => {
      this.routeActiveService.setUserProject(resp);
      this.routeActiveService.setUserToken(token);
      this.closeTracking();
    }, e => {
      console.log(e);
    });
  }
}
