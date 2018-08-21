import { Component, OnInit } from '@angular/core';
import { MyDataService } from '../../providers/my_data.service';
// import '../../../../node_modules/rxjs/add/operator/map';

@Component({
  selector: 'app-home',
  templateUrl: './second.component.html',
  styleUrls: ['./second.component.scss'],
  providers: [ MyDataService ]
})

export class SecondComponent implements OnInit {
  private myDatas: any;
  constructor(private myDataService: MyDataService) {}

  ngOnInit() {
    this.getAll();
  }

  getAll() {
    this.myDataService.getData().subscribe(resp => {
      console.log(resp);
      this.myDatas = resp;
    }, e => {
      console.log(e);
    });
  }


}
