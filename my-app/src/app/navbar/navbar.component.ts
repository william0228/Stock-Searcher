import { Component, OnInit } from '@angular/core';
import { AppComponent } from '../app.component';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit {

  constructor(public app: AppComponent) { }

  ngOnInit(): void {
  }

  // navbar
  navbarClick(num: number): void {
    if (num == 0) this.app.navbar_border = [true, false, false]
    else if (num == 1) this.app.navbar_border = [false, true, false]
    else this.app.navbar_border = [false, false, true]
  }

}
