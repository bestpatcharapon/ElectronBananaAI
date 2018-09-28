import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { RouteActiveService } from '../../route-active.service';
import * as moment from 'moment';

@Component({
  selector: 'app-about',
  templateUrl: './about.component.html',
  styleUrls: ['./about.component.scss']
})
export class AboutComponent implements OnInit {

  constructor(private router: Router, private routeActiveService: RouteActiveService) {}

  ngOnInit() {
  }

  toMainScreen() {
    this.routeActiveService.changeRoute('');
  }

  toChangelog() {
    this.routeActiveService.changeRoute('Changelog');
  }
}
