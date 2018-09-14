import { Component, OnInit } from '@angular/core';
import { RouteActiveService } from '../../route-active.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-changelog',
  templateUrl: './changelog.component.html',
  styleUrls: ['./changelog.component.scss']
})
export class ChangelogComponent implements OnInit {

  constructor(private router: Router, private routeActiveService: RouteActiveService) { }

  ngOnInit() {
  }

  toMainScreen() {
    this.routeActiveService.changeRoute('');
    this.router.navigate(['mainapp']);
  }
}
