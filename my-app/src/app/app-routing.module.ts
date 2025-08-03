import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PorfolioComponent } from './porfolio/porfolio.component';
import { SearchComponent } from './search/search.component';
import { WatchlistComponent } from './watchlist/watchlist.component';

const routes: Routes = [
  { 
    path: '', 
    redirectTo: 'search/home',
    pathMatch: 'full'
  },
  {
    path: 'search/:ticker', 
    component: SearchComponent
  },
  {
    path: 'watchlist', 
    component: WatchlistComponent
  },
  {
    path: 'porfolio', 
    component: PorfolioComponent
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
export const routingComponents = [SearchComponent, WatchlistComponent, PorfolioComponent]
