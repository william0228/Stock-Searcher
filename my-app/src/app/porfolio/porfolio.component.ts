import { Component, OnInit, ViewChild } from '@angular/core';
import { AppComponent } from '../app.component';
import { FormControl } from '@angular/forms';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';

import { NgbAlert } from '@ng-bootstrap/ng-bootstrap';
import { LocalStorageService } from '../local-storage.service';

@Component({
  selector: 'app-porfolio',
  templateUrl: './porfolio.component.html',
  styleUrls: ['./porfolio.component.css']
})
export class PorfolioComponent implements OnInit {
  constructor(
    public app: AppComponent,
    public localStorageService: LocalStorageService
  ) { }

  ngOnInit(): void {
    this.alertAll();
  }
  
  amount = new FormControl(0);

  public alertBought = false;
  public alertSold = false;

  sellShow(ticker: string): boolean {
    return (this.localStorageService.getItem('portfolio_' + ticker)) ? true : false
  }

  clearForm() {
    this.amount = new FormControl(0);
  }

  buyStock(ticker: string, curr: number): void {
    let tmp = {
      ticker: "",
      name: "",
      quantity: 0,
      total_cost: 0,
      average_cost: 0,
      current_price: 0,
      change: 0,
      market_value: 0
    };

    const amount = Number(this.amount.value);
    this.alertBought = true;
    this.alertSold = false;

    let stock = this.localStorageService.getItem('portfolio_' + ticker)
    this.localStorageService.removeItem('portfolio_' + ticker)

    // 
    tmp.ticker = stock.ticker;
    tmp.name = stock.name;
    tmp.quantity = stock.quantity + amount;
    tmp.total_cost = stock.total_cost + (curr * amount);
    tmp.average_cost = tmp.total_cost / tmp.quantity;
    tmp.change = curr - tmp.average_cost;
    tmp.current_price = curr;
    tmp.market_value = tmp.quantity * curr;
  

    this.localStorageService.setItem('portfolio_' + ticker, JSON.stringify(tmp))
    let money = Number(this.localStorageService.getItem('total_money')) - curr * amount;
    this.localStorageService.removeItem('total_money')
    this.localStorageService.setItem('total_money', String(money))
  }

  sellStock(ticker: string, curr: number): void {
    const amount = Number(this.amount.value);
    this.alertSold = true;
    this.alertBought = false;

    let stock = this.localStorageService.getItem('portfolio_' + ticker)
    this.localStorageService.removeItem('portfolio_' + ticker)

    if (stock.quantity != amount) {
      stock.quantity = stock.quantity - amount;
      stock.total_cost = stock.total_cost - (curr * amount);
      stock.average_cost = stock.total_cost / stock.quantity;

      stock.change = curr - stock.average_cost;
      stock.current_price = curr;
      stock.market_value = amount * curr;

      this.localStorageService.setItem('portfolio_' + ticker, JSON.stringify(stock))
    }
    
    let money = Number(this.localStorageService.getItem('total_money')) + curr * amount;
    this.localStorageService.removeItem('total_money')
    this.localStorageService.setItem('total_money', String(money))
  }

  getQuantity(ticker: string): number {
    return (this.localStorageService.getItem('portfolio_' + ticker)) ? this.localStorageService.getItem('portfolio_' + ticker).quantity : 0
  }

  private _spsuccess = new Subject<string>();
  spsMessage = '';
  @ViewChild('spsAlert', {static: false}) spsAlert!: NgbAlert;
  public changespsMessage() { this._spsuccess.next(this.trade_ticker + " bought successfully."); }

  private _spdanger= new Subject<string>();
  spdMessage = '';
  @ViewChild('spdAlert', {static: false}) spdAlert!: NgbAlert;
  public changespdMessage() { this._spdanger.next(this.trade_ticker + " sold successfully."); }


  alertAll() {
    // P S
    this._spsuccess.subscribe(message => this.spsMessage = message);
    this._spsuccess.pipe(debounceTime(3000)).subscribe(() => { if (this.spsAlert) { this.spsAlert.close(); } });

    // P D
    this._spdanger.subscribe(message => this.spdMessage = message);
    this._spdanger.pipe(debounceTime(3000)).subscribe(() => { if (this.spdAlert) { this.spdAlert.close(); } });
  }

  trade_ticker = ""
  current_price = 0

  setModal(ticker: string, current_price: number) {
    this.trade_ticker = ticker
    this.current_price = current_price
  }
}
