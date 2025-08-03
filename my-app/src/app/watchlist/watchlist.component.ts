import { Component, OnInit } from '@angular/core';
import { AppComponent } from '../app.component';
import { LocalStorageService } from '../local-storage.service';


@Component({
  selector: 'app-watchlist',
  templateUrl: './watchlist.component.html',
  styleUrls: ['./watchlist.component.css']
})

export class WatchlistComponent implements OnInit {
  constructor(
    public app: AppComponent,
    public localStorageService: LocalStorageService
  ) { }

  ngOnInit(): void {
  }

  removeData(ticker: string) {
    this.localStorageService.removeItem('watchlist_' + ticker)
  }
}