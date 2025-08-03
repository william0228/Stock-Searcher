'use strict';

var express = require('express');
const cors = require('cors');
var app = express();
app.use(cors());

const fetch = require('node-fetch');

const API_KEY = 'c83426aad3ie4lt0cu8g';

const options = {
  "method": "GET",
};

app.get('/', (req, res) => {
  res.status(200).send('Hello, world!').end();
});

// company information
app.get('/company/:ticker', async (req, res) => {
  const ticker = req.params.ticker
  const url = `https://finnhub.io/api/v1/stock/profile2?symbol=${ticker}&token=${API_KEY}`;
  const data = await fetch(url, options).then(res => res.json());

  res.send({
    data
  }).end();
});

// price
app.get('/price/:ticker', async (req, res) => {
  const ticker = req.params.ticker
  const url = `https://finnhub.io/api/v1/quote?symbol=${ticker}&token=${API_KEY}`;
  var data = await fetch(url, options).then(res => res.json());

  const time = new Date(parseInt(data.t, 10) * 1000);
  data.t = time.getFullYear() + "-" + ("0" + (time.getMonth() + 1)).slice(-2) + "-" + ("0" + time.getDate()).slice(-2) + " " + ("0" + time.getHours()).slice(-2) + ":" + ("0" + time.getMinutes()).slice(-2) + ":" + ("0" + time.getSeconds()).slice(-2);
  data.c = Math.round(data.c * 100) / 100

  res.send({
    data
  }).end();
});

// autocomplete
app.get('/autocomplete/:ticker', async (req, res) => {
  const ticker = req.params.ticker
  
  const url = `https://finnhub.io/api/v1/search?q=${ticker}&token=${API_KEY}`;
  const tmp_data = await fetch(url, options).then(res => res.json());

  var data = []

  if (tmp_data?.count) {
    tmp_data?.result?.forEach(ele => {
      if ((!ele?.symbol.includes('.')) && ele?.type == "Common Stock") {
        let tmp = {}
        tmp.ticker = ele?.symbol
        tmp.description = ele?.description
        data.push(tmp);
      }
    })
  }

  res.send({
    data
  }).end();
});

const formatDate = (date) => {
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  return months[date.getMonth()] + " " +  date.getDate() + ", " + date.getFullYear();
}

// news
app.get('/news/:ticker', async (req, res) => {
  const ticker = req.params.ticker
  
  // time
  const now = new Date();
  const to = now.toISOString().slice(0, 10);
  now.setDate(now.getDate() - 7);
  const from = now.toISOString().slice(0, 10);
  const url = `https://finnhub.io/api/v1/company-news?symbol=${ticker}&from=${from}&to=${to}&token=${API_KEY}`;

  const tmp_data = await fetch(url, options).then(res => res.json());

  var data = []

  if (tmp_data?.length) {
    tmp_data?.forEach(ele => {
      if (ele?.image && data.length < 20) {
        ele.datetime = formatDate(new Date(parseInt(ele?.datetime, 10) * 1000));
        data.push(ele)
      }
    })
  }

  res.send({
    data
  }).end();
});

// trend
app.get('/trend/:ticker', async (req, res) => {
  const ticker = req.params.ticker
  const url = `https://finnhub.io/api/v1/stock/recommendation?symbol=${ticker}&token=${API_KEY}`;
  const tmp_data = await fetch(url, options).then(res => res.json());

  var data = {};

  if (tmp_data?.length) {
    var tmp = []

    tmp_data?.forEach(ele => tmp.push(ele.strongBuy));
    data.strongBuy = tmp;

    tmp = []
    tmp_data?.forEach(ele => tmp.push(ele.buy));
    data.buy = tmp;

    tmp = []
    tmp_data?.forEach(ele => tmp.push(ele.hold));
    data.hold = tmp;

    tmp = []
    tmp_data?.forEach(ele => tmp.push(ele.sell));
    data.sell = tmp;

    tmp = []
    tmp_data?.forEach(ele => tmp.push(ele.strongSell));
    data.strongSell = tmp;

    tmp = []
    tmp_data?.forEach(ele => tmp.push(ele.period));
    data.period = tmp;

    data.ticker = ticker;
  } 

  res.send({
    data
  }).end();
});

// sentiment
app.get('/sentiment/:ticker', async (req, res) => {
  const ticker = req.params.ticker
  const url = `https://finnhub.io/api/v1/stock/social-sentiment?symbol=${ticker}&from=2022-01-01&token=${API_KEY}`;
  const tmp_data = await fetch(url, options).then(res => res.json());

  var data = {}

  if (tmp_data?.length) {
    data.reddit = tmp_data?.reddit[0]
    data.twitter = tmp_data?.twitter[0]
    data.ticker = tmp_data?.symbol
  }

  res.send({
    data
  }).end();
});

// peer
app.get('/peer/:ticker', async (req, res) => {
  const ticker = req.params.ticker
  const url = `https://finnhub.io/api/v1/stock/peers?symbol=${ticker}&token=${API_KEY}`;
  const data = await fetch(url, options).then(res => res.json());

  res.send({
    data
  }).end();
});

// earnings
app.get('/earnings/:ticker', async (req, res) => {
  const ticker = req.params.ticker
  const url = `https://finnhub.io/api/v1/stock/earnings?symbol=${ticker}&token=${API_KEY}`;
  const tmp_data = await fetch(url, options).then(res => res.json());

  var data = {};

  if (tmp_data?.length) {
    var tmp = []
  
    tmp_data?.forEach(ele => tmp.push(
      (ele?.actual) ? ele?.actual : 0
    ));
    data.actual = tmp;
  
    tmp = []
    tmp_data?.forEach(ele => tmp.push(
      (ele?.estimate) ? ele?.estimate : 0
    ));
    data.estimate = tmp;
  
    tmp = []
    tmp_data?.forEach(ele => tmp.push(
      (ele?.period) ? ele?.period : 0
    ));
    data.period = tmp;
  
    tmp = []
    tmp_data?.forEach(ele => tmp.push(
      (ele?.surprise) ? ele?.surprise : 0
    ));
    data.surprise = tmp;
  
    data.ticker = ticker;
  } 

  res.send({
    data
  }).end();
});

// historical summary
app.get('/historical-summary/:ticker', async (req, res) => {
  const ticker = req.params.ticker;
  // const present = Math.round(Date.now() / 1000);
  // const now = new Date();
  // const past = Math.round(now.setHours(now.getHours() - 6) / 1000);

  const price_url = `https://finnhub.io/api/v1/quote?symbol=${ticker}&token=${API_KEY}`;
  var tmp_data = await fetch(price_url, options).then(res => res.json());

  var data = {};

  if (tmp_data?.t) {
    const present = tmp_data?.t
    const past = tmp_data?.t - 6 * 3600
    const url = `https://finnhub.io/api/v1/stock/candle?symbol=${ticker}&resolution=5&from=${past}&to=${present}&token=${API_KEY}`;

    data = await fetch(url, options).then(res => res.json());
  }

  res.send({
    data
  }).end();
});

// historical chart
app.get('/historical-chart/:ticker', async (req, res) => {
  const ticker = req.params.ticker;
  const present = Math.round(Date.now() / 1000);
  const now = new Date();
  const past = Math.round(now.setYear(now.getFullYear() - 2) / 1000);
  const url = `https://finnhub.io/api/v1/stock/candle?symbol=${ticker}&resolution=D&from=${past}&to=${present}&token=${API_KEY}`;
  
  const data = await fetch(url, options).then(res => res.json());

  res.send({
    data
  }).end();
});

// watchlist
app.get('/watchlist/:ticker', async (req, res) => {
  const ticker = req.params.ticker;
  const company_url = `https://finnhub.io/api/v1/stock/profile2?symbol=${ticker}&token=${API_KEY}`;
  const price_url = `https://finnhub.io/api/v1/quote?symbol=${ticker}&token=${API_KEY}`;
  const c_data = await fetch(company_url, options).then(res => res.json());
  const p_data = await fetch(price_url, options).then(res => res.json());

  var data = {};
  
  data.ticker = ticker;
  data.c = p_data?.c;
  data.d = p_data?.d;
  data.dp = p_data?.dp;
  data.name = c_data?.name;

  res.send({
    data
  }).end();
});

// Start the server
const PORT = parseInt(process.env.PORT) || 8080;
app.listen(PORT, () => {
  console.log(`App listening on port ${PORT}`);
  console.log('Press Ctrl+C to quit.');
});
// [END gae_node_request_example]

module.exports = app;