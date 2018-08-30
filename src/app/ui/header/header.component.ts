import { Component, OnInit } from '@angular/core';
import * as $ from 'jquery';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit {

  constructor() { }

  public ngOnInit() {
    $(document).ready(function() {
      $("#menu").click(function() {
        document.getElementById("side_nav").style.width = "300px";
      });

      $("#closebtn").click(function() {
        document.getElementById("side_nav").style.width = "0";
      });
    });
  }

}
