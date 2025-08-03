import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';

interface portfolioJSON {
  ticker: string,
  name: string,
  c: string,
  
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'my-app';

  rootURL = "https://homework8-api-sw.uw.r.appspot.com/"
  // rootURL = "http://localhost:8080/"

  navbar_border = [false, false, false]
  
  column_period: any = []
  column_chart: any = []

  insight_period: any = []
  insight_chart: any = []

  complex_title = ''
  complex_ticker = ''
  complex_data1: any = []
  complex_data2: any = []

  hour_color = ''
  hour_title = ''
  hour_chart: any = []


  data = {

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

  constructor( private httpClient: HttpClient,  ) {
    
  }

  // get data from finhub
  getCompanyData(ticker: string) {
    return this.httpClient.get<any>(this.rootURL + 'company/' + ticker);
  }

  getPriceData(ticker: string) {
    return this.httpClient.get<any>(this.rootURL + 'price/' + ticker);
  }

  getPeerData(ticker: string) {
    return this.httpClient.get<any>(this.rootURL + 'peer/' + ticker);
  }

  getNewsData(ticker: string) {
    return this.httpClient.get<any[]>(this.rootURL + 'news/' + ticker);
  }

  getSentimentData(ticker: string) {
    return this.httpClient.get<any>(this.rootURL + 'sentiment/' + ticker);
  }

  getTrendData(ticker: string) {
    return this.httpClient.get<any>(this.rootURL + 'trend/' + ticker);
  }

  getEarningsData(ticker: string) {
    return this.httpClient.get<any>(this.rootURL + 'earnings/' + ticker);
  }

  getAutocompleteData(ticker: string) {
    return this.httpClient.get(this.rootURL + 'autocomplete/' + ticker);
  }

  getWatchlistData(ticker: string) {
    return this.httpClient.get<any>(this.rootURL + 'watchlist/' + ticker);
  }

  getPortfolioData(ticker: string) {
    return this.httpClient.get<portfolioJSON>(this.rootURL + 'portfolio/' + ticker);
  }

  getHistoricalDData(ticker: string) {
    return this.httpClient.get<any>(this.rootURL + 'historical-chart/' + ticker);
  }

  getHistorical5Data(ticker: string) {
    return this.httpClient.get<any>(this.rootURL + 'historical-summary/' + ticker);
  }

  isGreater(fir: number, sec: number): boolean {
    let fir_tmp = fir.toFixed(2);
    let sec_tmp = fir.toFixed(2);

    // console.log(fir_tmp, sec_tmp)

    if (fir_tmp < sec_tmp) {
      return true
    }

    return false
  }
}
