import { Injectable } from '@angular/core';

// interface watchlistPackage {
//   ticker: string,
//   name: string,
//   c: number,
//   d: number,
//   dp: number
// }

@Injectable({
    providedIn: 'root'
})
export class LocalStorageService {
  constructor() {  }

  // // value is stringJSON watchlist
  // public setWatchlistItem(key: string, value: string) {
  //   let tmpArray = []
    
  //   tmpArray.push(value)
  //   localStorage.setItem("watchlist", JSON.stringify(tmpArray))
  // }

  // public getWatchlistItem() {
  //   let jsonArray = []

  //   for (let i of JSON.parse(localStorage.getItem('watchlist')!)){
  //     jsonArray.push(JSON.parse(i))
  //   }
    
  //   return jsonArray
  // }

  // public removeWatchlistItem(key: string) {
  //   console.log("qq")

  //   let jsonArray = []

  //   for (let i of JSON.parse(localStorage.getItem('watchlist')!)){
  //     jsonArray.push(JSON.parse(i))
  //   }
    
  //   console.log(jsonArray)
    
  //   for (let i = 0; i < jsonArray.length; i += 1){
  //     if (jsonArray[i].ticker == key) {
  //       jsonArray.splice(i, 1)
  //     }
  //   }
  // }

  // // // value is stringJSON portfolio
  // // public setPortfolioItem(key: string, value: string) {
  // //   let tmp = { portfolio: ""}
  // //   tmp.portfolio = value
  // //   localStorage.setItem(key, JSON.stringify(tmp))
  // // }

  // // public getPortfolioItem() { 
  // //   let keyArray = Object.keys(localStorage)

  // //   let tmp = []
  // //   for (let item of keyArray) {
  // //     tmp.push(JSON.parse(JSON.parse(localStorage.getItem(item)!).portfolio))
  // //   }

  // //   return tmp
  // // }

  // // public removePortfolioItem(key: string) {
  // //   let tickerJSON = JSON.parse(localStorage.getItem(key)!);
  // //   localStorage.removeItem(key);
  // //   if (tickerJSON?.watchlist) {
  // //     delete tickerJSON.portfolio;
  // //     localStorage.setItem(key, tickerJSON);
  // //   } 
  // // }



  // global
  public setItem(key: string, value: string) {
    localStorage.setItem(key, value);
  }
  public getItem(key: string){ 
    return JSON.parse(localStorage.getItem(key)!)
  }
  public removeItem(key:string) {
    localStorage.removeItem(key);
  }
  public clear(){
    localStorage.clear(); 
  }
  public getKey(){
    return Object.keys(localStorage)
  }

  // watchlist
  public getWatchlistItem() {
    let all_key = this.getKey(), res = []
    for (let item of all_key) {
      if (item.includes('watchlist_')){
        res.push(this.getItem(item))
      }
    }
    return res
  }

  public getWatchlistCount(): number {
    let all_key = this.getKey(), count = 0
    for (let item of all_key) {
      if (item.includes('watchlist_')){
        count += 1
      }
    }
    return count
  }

  // portfolio
  public getProtfolioItem() {
    let all_key = this.getKey(), res = []
    for (let item of all_key) {
      if (item.includes('portfolio_')){
        res.push(this.getItem(item))
      }
    }
    return res
  }

  public getProtfolioCount(): number {
    let all_key = this.getKey(), count = 0
    for (let item of all_key) {
      if (item.includes('portfolio_')){
        count += 1
      }
    }
    return count
  }

  // money
  public getMoney(): number {
    return Number(this.getItem('total_money'))
  }
}