import { Component, OnInit, ViewChild } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
// import * as Highcharts from 'highcharts';

import { interval, Subject, Subscription, mergeMap } from 'rxjs';

import { NgbAlert } from '@ng-bootstrap/ng-bootstrap';

import { FormControl, FormBuilder } from '@angular/forms';
import { debounceTime, tap, switchMap, finalize, distinctUntilChanged, filter } from 'rxjs/operators';

import { AppComponent } from '../app.component';
import { LocalStorageService } from '../local-storage.service';


// highchart model
import * as Highcharts from 'highcharts/highstock';
import IndicatorsCore from "highcharts/indicators/indicators";
import vbp from 'highcharts/indicators/volume-by-price';

IndicatorsCore(Highcharts);
vbp(Highcharts);

@Component({
  selector: 'app-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.css']
})

export class SearchComponent implements OnInit {
  tickerLoading = false
  didi = false
  show = false
  emptyInput = false
  noData = false
  inList = false;

  constructor(
    public app: AppComponent,
    private httpClient: HttpClient, 
    private activatedRoute:ActivatedRoute,
    private formBuilder: FormBuilder,
    private router: Router,
    public localStorageService: LocalStorageService
  ) { }

  //

  public getAPI(ticker: string) {
    this.tickerLoading = true
    this.app.data.ticker = ticker
    
    this.noData = false

    this.app.getCompanyData(ticker).subscribe(data => {
      // this.company = data

      this.app.data.name = data.data?.name
      this.app.data.finnhubIndustry = data.data?.finnhubIndustry
      this.app.data.ipo = data.data?.ipo
      this.app.data.logo = data.data?.logo
      this.app.data.weburl = data.data?.weburl
      this.app.data.exchange = data.data?.exchange

      // console.log(data.data?.name)

      if (data.data?.name != undefined) {
        setTimeout(() => {
          this.tickerLoading = false
          this.show = true
        }, 2000);
      } else {
        this.tickerLoading = false
        this.noData = true
      }
    });

    this.app.getPriceData(ticker).subscribe(data => {
      this.app.data.c = data.data?.c
      this.app.data.d = data.data?.d
      this.app.data.dp = data.data?.dp
      this.app.data.h = data.data?.h
      this.app.data.l = data.data?.l
      this.app.data.o = data.data?.o
      this.app.data.pc = data.data?.pc
      this.app.data.t = data.data?.t

      this.app.hour_color = (data.data?.dp > 0) ? "green" : "red"
      this.hourChart.series[0].color = (data.data?.dp > 0) ? "green" : "red"

      if (data.data?.t >= this.getmin()) {
        interval(15000)
          .pipe(
            mergeMap(() => 
              this.app.getPriceData(this.activatedRoute.snapshot.params['ticker'])
            )
          )
          .subscribe(data => {
            this.app.data.c = data.data?.c
            this.app.data.d = data.data?.d
            this.app.data.dp = data.data?.dp
            this.app.data.t = data.data?.t
          })
      }
    });

    this.app.getPeerData(ticker).subscribe(data => {
      this.app.data.peer = data.data
    });

    this.app.getNewsData(ticker).subscribe((data:any) => {
      this.app.data.news = data.data
    });

    this.app.getSentimentData(ticker).subscribe(data => {
      this.app.data.reddit_mention = (data.data?.reddit) ? data.data?.reddit?.mention : "0"
      this.app.data.twitter_mention = (data.data?.twitter) ? data.data?.twitter?.mention : "0"
      this.app.data.reddit_negativeMention = (data.data?.reddit) ? data.data?.reddit?.negativeMention : "0"
      this.app.data.twitter_negativeMention = (data.data?.twitter) ? data.data?.twitter?.negativeMention : "0"
      this.app.data.reddit_positiveMention = (data.data?.reddit) ? data.data?.reddit?.positiveMention : "0"
      this.app.data.twitter_positiveMention = (data.data?.twitter) ? data.data?.twitter?.positiveMention : "0"
    });

    this.app.getTrendData(ticker).subscribe(data => {
      let tmp = []
      

      this.app.column_period = data.data?.period;
      this.columnChart.xAxis.categories = data.data?.period;

      tmp.push({ name: 'Strong Buy', type:'column', data: data.data?.strongBuy });
      tmp.push({ name: 'Buy', type:'column', data: data.data?.buy });
      tmp.push({ name: 'Hold', type:'column', data: data.data?.hold });
      tmp.push({ name: 'Sell', type:'column', data: data.data?.sell });
      tmp.push({ name: 'Strong Sell', type:'column', data: data.data?.strongSell });

      this.app.column_chart = tmp
      this.columnChart.series = tmp
    });

    this.app.getEarningsData(ticker).subscribe(data => {
      let tmp = []

      if (data.data?.period) {
        for (let i = 0; i < data.data?.period.length; i += 1) {
          tmp.push(data.data?.period[i] + "<br>Surprise: " + data.data?.surprise[i])
        }
        
        this.app.insight_period = tmp
        this.insightChart.xAxis.categories = tmp;
  
        tmp = []
  
        tmp.push({ name: 'Actual', data: data.data?.actual });
        tmp.push({ name: 'Estimate', data: data.data?.estimate });
        
        this.app.insight_chart = tmp
        this.insightChart.series = tmp
      }
      
    });

    this.app.getHistoricalDData(ticker).subscribe(data => {

      this.app.complex_title = ticker + ' Historical'
      this.app.complex_ticker = ticker

      this.complexChart.title.text = ticker + ' Historical'
      this.complexChart.series[0].name = ticker
      this.complexChart.series[0].id = ticker
      this.complexChart.series[2].linkedTo = ticker
      this.complexChart.series[3].linkedTo = ticker
      
      let tmp1 = []
      let tmp2 = []

      if (data.data?.t) {
        for (let i = 0; i < data.data?.t.length; i += 1) {
          tmp1.push([data.data?.t[i] * 1000, data.data?.o[i], data.data?.h[i], data.data?.l[i], data.data?.c[i]])
          tmp2.push([data.data?.t[i] * 1000, data.data?.v[i]])
        }

        this.app.complex_data1 = tmp1
        this.app.complex_data2 = tmp2

        this.complexChart.series[0].data = tmp1
        this.complexChart.series[1].data = tmp2
      }
    });

    this.app.getHistorical5Data(ticker).subscribe(data => {
      let tmp = []
      if (data.data?.t) {
        for (let i = 0; i < data.data?.t.length; i += 1) {
          tmp.push([data.data?.t[i] * 1000, data.data?.c[i]])
        }

        this.app.hour_chart = tmp
        this.hourChart.series[0].data = tmp

        this.app.hour_title = ticker

        this.hourChart.title.text = ticker + " Hourly Price Variation"
        this.hourChart.series[0].name = ticker
      }
      
    });
    
  }

  ngOnInit(): void { 
    let ticker = this.activatedRoute.snapshot.params['ticker'];
    this.inList = this.listChecked(ticker);


    if (ticker == "home" || ticker == "") {}
    else if (ticker == this.app.data.ticker) {
      this.tickerLoading = false
      this.didi = false
      this.show = true
      this.emptyInput = false
      this.noData = false

      this.app.getPriceData(ticker).subscribe(data => {  
        if (data.data?.t >= this.getmin()) {
          interval(15000)
            .pipe(
              mergeMap(() => 
                this.app.getPriceData(this.activatedRoute.snapshot.params['ticker'])
              )
            )
            .subscribe(data => {
              this.app.data.c = data.data?.c
              this.app.data.d = data.data?.d
              this.app.data.dp = data.data?.dp
              this.app.data.t = data.data?.t
            })
        }
      });
    }
    else {
      this.getAPI(ticker);
    }
    
    this.alertAll();
    this.app.data.prevUrl = this.router.url;

    this.tickerSearch()

    if (!this.localStorageService.getItem('total_money')) this.localStorageService.setItem('total_money', String(25000))

    this.app.navbar_border = [true, false, false]

    // console.log("new")
  }

  // chart

  columnHighcharts = Highcharts;
  insightHighcharts = Highcharts;
  complexHighcharts = Highcharts;
  hourHighcharts = Highcharts;

  public columnChart: any = {
    chart: {
      type: 'column',
      height: 300,
      width: 300
    },
    title: {
      text: 'Recommendation Trends'
    },
    legend: {
      verticalAlign: 'bottom'
    },
    xAxis:{
      categories: this.app.column_period
    },
    yAxis : {
      min: 0,
      title: {
        text: '#Analysis',
        align: 'high'
      },
      labels: {
        verticalAlign: 'bottom'
      }
    },
    tooltip : {
      valueSuffix: ''
    },
    plotOptions : {
      column: {
        pointPadding: 0.2,
        borderWidth: 0,
        dataLabels: {
          enabled: true
        }
      },
      series: {
        stacking: 'normal'
      }
    },
    credits:{
      enabled: false
    },
    series: this.app.column_chart
  }
    
  public insightChart: any = {
    chart: {
      type: 'spline',
      height: 300,
      width: 300
    },
    title: {
      text: 'Historical EPS Surprises'
    },
    xAxis: {
      categories: this.app.insight_period
    },
    yAxis: {
      title: {
        text: 'Quarterly EPS'
      },
      labels: {
        labels: {
          format: '{value}'
        },
        verticalAlign: 'bottom'
      }
    },
    tooltip: {
      shared: true,
    },
    plotOptions : {
      column: {
        pointPadding: 0.2,
        borderWidth: 0,
        dataLabels: {
          enabled: true
        }
      },
      series: {
        stacking: 'normal'
      }
    },
    credits:{
      enabled: false
    },
    series: this.app.insight_chart
  }

  public complexChart: any = {
    rangeSelector: {
      enabled: true,
      selected: 2
    },
    navigator: {
      enabled: true
    },
    scrollbar: {
      enabled: true
    },

    title: {
      text: this.app.complex_title
    },

    subtitle: {
      text: 'With SMA and Volume by Price technical indicators'
    },
    xAxis: { 
      type: 'datetime',
      ordinal: true
    },
    yAxis: [{
      startOnTick: false,
      endOnTick: false,
      labels: {
        align: 'right',
        x: -3
      },
      title: {
        text: 'OHLC'
      },
      height: '60%',
      lineWidth: 2,
      resize: {
        enabled: true
      }
    }, {
      labels: {
        align: 'right',
        x: -3
      },
      title: {
        text: 'Volume'
      },
      top: '65%',
      height: '35%',
      offset: 0,
      lineWidth: 2
    }],

    tooltip: {
      split: true
    },

    plotOptions: {
      series: {
        dataGrouping: {
          units: []
        }
      }
    },

    series: [{
      type: 'candlestick',
      name: this.app.complex_ticker,
      id: this.app.complex_ticker,
      zIndex: 2,
      data: this.app.complex_data1
    }, {
      type: 'column',
      name: 'Volume',
      id: 'volume',
      data: this.app.complex_data2,
      yAxis: 1
    }, {
      type: 'vbp',
      linkedTo: this.app.complex_ticker,
      params: {
        volumeSeriesID: 'volume'
      },
      dataLabels: {
        enabled: false
      },
      zoneLines: {
        enabled: false
      }
    }, {
      type: 'sma',
      linkedTo: this.app.complex_ticker,
      zIndex: 1,
      marker: {
        enabled: false
      }
    }]
  }

  public hourChart: any = {
    chart: {
      type: "line",
      height: 300,
      width: 400
    },
    title: {
      text: this.app.hour_title + " Hourly Price Variation"
    },
    xAxis:{
      type: 'datetime',
      tickInterval: 1000 * 3600
    },
    yAxis: {
      title: "",
      opposite: true,
    },
    tooltip: {
      split: true,
    },
    series: [{
      data: this.app.hour_chart,
      name: this.app.hour_title,
      color: this.app.hour_color
    }]
  }

  // search
  ticker_search = new FormControl('');

  redirect (ticker: string): void {
    this.didi = false
    this.filteredTicker = [];

    // console.log("qwert")
    this.selectedTicker = this.selectedTicker;
    if (ticker == "") { 
      this.noData = false
      this.emptyInput = true; 
      this.tickerLoading = false
      this.show = false
    }
    else {
      this.emptyInput = false

      this.tickerLoading = true
      this.show = false

      const new_ticker = ticker.toString().replace(/<b>/gi, "").replace(/<\/b>/gi, "")
      // console.log(new_ticker)
      // navigateByUrl
      this.router.navigateByUrl('/search/' + new_ticker);
      this.app.data.prevUrl = '/search/' + new_ticker;
      this.getAPI(new_ticker);
      this.inList = this.listChecked(new_ticker); 
    }
  }

 
  // star part
  public alertAdded = false;
  public alertRemoved = false;

  listChecked(ticker: string): boolean {
    for (let item of this.localStorageService.getKey()) {
      if (item == 'watchlist_' + ticker) {
        return true
      }
    }
    return false
  }

  checkWatchList(): void {
    this.inList = !this.inList;

    let ticker = this.activatedRoute.snapshot.params['ticker'];
    
    // previous is false
    if (this.inList == true) {
      this.alertAdded = true;
      this.alertRemoved = false;
      this.addWatchList(ticker);
    } else {
      this.alertAdded = false;
      this.alertRemoved = true;
      this.removeWatchList(ticker);
    }
  }

  addWatchList(ticker: string): void {
    let tmp = {
      ticker: "",
      name: "",
      c: 0,
      d: 0,
      dp: 0
    };

    this.app.getWatchlistData(ticker).subscribe(data => {
      tmp.ticker = data.data?.ticker
      tmp.name = data.data?.name
      tmp.c = data.data?.c
      tmp.d = data.data?.d
      tmp.dp = data.data?.dp

      this.localStorageService.setItem('watchlist_' + ticker,  JSON.stringify(tmp))
    });

    
  }

  removeWatchList(ticker: string): void {
    this.localStorageService.removeItem('watchlist_' + ticker);
  }



  // buy/sell stock part
  amount = new FormControl(0);

  public alertBought = false;
  public alertSold = false;

  sellShow(ticker: string): boolean {
    return (this.localStorageService.getItem('portfolio_' + ticker)) ? true : false
  }

  clearForm() {
    this.amount = new FormControl(0);
  }

  buyStock(ticker: string, name: string, curr: number): void {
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

    if (this.localStorageService.getItem('portfolio_' + ticker)) {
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
    } else {
      tmp.ticker = ticker;
      tmp.name = name;
      tmp.quantity = amount;
      tmp.total_cost = (curr * amount);
      tmp.average_cost = tmp.total_cost / tmp.quantity;
      tmp.change = curr - tmp.average_cost;
      tmp.current_price = curr;
      tmp.market_value = tmp.quantity * curr;
    }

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





  // alert
  private _wsuccess = new Subject<string>();
  wsMessage = '';
  @ViewChild('wsAlert', {static: false}) wsAlert!: NgbAlert;
  public changewsMessage() { this._wsuccess.next(this.app.data.ticker + " added to WatchList."); }

  private _wdanger= new Subject<string>();
  wdMessage = '';
  @ViewChild('wdAlert', {static: false}) wdAlert!: NgbAlert;
  public changewdMessage() { this._wdanger.next(this.app.data.ticker + " removed from WatchList."); }

  private _psuccess = new Subject<string>();
  psMessage = '';
  @ViewChild('psAlert', {static: false}) psAlert!: NgbAlert;
  public changepsMessage() { this._psuccess.next(this.app.data.ticker + " bought successfully."); }

  private _pdanger= new Subject<string>();
  pdMessage = '';
  @ViewChild('pdAlert', {static: false}) pdAlert!: NgbAlert;
  public changepdMessage() { this._pdanger.next(this.app.data.ticker + " sold successfully."); }


  alertAll() {
    // W S
    this._wsuccess.subscribe(message => this.wsMessage = message);
    this._wsuccess.pipe(debounceTime(3000)).subscribe(() => { if (this.wsAlert) { this.wsAlert.close(); } });

    // W D
    this._wdanger.subscribe(message => this.wdMessage = message);
    this._wdanger.pipe(debounceTime(3000)).subscribe(() => { if (this.wdAlert) { this.wdAlert.close(); } });

    // P S
    this._psuccess.subscribe(message => this.psMessage = message);
    this._psuccess.pipe(debounceTime(3000)).subscribe(() => { if (this.psAlert) { this.psAlert.close(); } });

    // P D
    this._pdanger.subscribe(message => this.pdMessage = message);
    this._pdanger.pipe(debounceTime(3000)).subscribe(() => { if (this.pdAlert) { this.pdAlert.close(); } });
  }


  // time 
  getNow() {
    let time = new Date();
    return time.getFullYear() + "-" + ("0" + (time.getMonth() + 1)).slice(-2) + "-" + ("0" + time.getDate()).slice(-2) + " " + ("0" + time.getHours()).slice(-2) + ":" + ("0" + time.getMinutes()).slice(-2) + ":" + ("0" + time.getSeconds()).slice(-2);
  }

  getmin() {
    let time = new Date();
    time.setMinutes(time.getMinutes() - 5);
    return time.getFullYear() + "-" + ("0" + (time.getMonth() + 1)).slice(-2) + "-" + ("0" + time.getDate()).slice(-2) + " " + ("0" + time.getHours()).slice(-2) + ":" + ("0" + time.getMinutes()).slice(-2) + ":" + ("0" + time.getSeconds()).slice(-2);
  }

  compareMarket(): boolean {
    return (this.app.data.t >= this.getmin()) ? true : false
  }


  /////
  tickerSearch() {
    this.searchCtrl.valueChanges.pipe(
      filter(res => {
        return res !== null && res.length >= this.minLengthTerm
      }),
      distinctUntilChanged(),
      debounceTime(1000),
      tap(() => {
        this.filteredTicker = [];
        this.didi = true
        this.isLoading = true;
      }),
      switchMap(value => this.app.getAutocompleteData(value)
        .pipe(
          finalize(() => {
            this.isLoading = false
          }),
        )
      )
    ).subscribe((data: any) => {
      this.filteredTicker = data.data;
    });
  }

  searchCtrl = new FormControl();
  filteredTicker: any;
  isLoading = false;
  minLengthTerm = 1;
  selectedTicker: any = "";

  //
  onSelected() {
    // console.log(this.selectedTicker);
    this.selectedTicker = this.selectedTicker;
    this.redirect(this.selectedTicker.ticker);
  }

  displayWith(value: any) {
    return value?.ticker;
  }

  clearSelection() {
    this.selectedTicker = "";
    this.filteredTicker = [];

    this.tickerLoading = false
    this.show = false
    this.emptyInput = false

    this.app.data = {
      market_message: '',
      prevUrl: "/search/home",
  
      ticker: '',
      name: '',
      
      exchange: '',
      logo: '',
  
      c: 0,
      d: 0,
      dp: 0,
      t: '',
  
      h: 0,
      l: 0,
      o: 0,
      pc: 0,
  
      ipo: '',
      finnhubIndustry: '',
      weburl: '',
      peer: [],
  
      reddit_mention: '',
      twitter_mention: '',
      reddit_positiveMention: '',
      twitter_positiveMention: '',
      reddit_negativeMention: '',
      twitter_negativeMention: '',
  
      news: <any>[],
  
      check: false
    }
  }
}




