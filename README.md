<div align="center">

<img src="images/logo-dave-text.png" alt="Dodgy Dave's Stock Predictions" width="420">

# Dodgy Dave's Stock Predictions

**An AI-powered (and totally untrustworthy 😜) stock report generator**

Pick up to three stock tickers, and Dodgy Dave fetches their latest prices and writes you a flashy buy / hold / sell report.

*Always correct 15% of the time!*

### [🚀 Try the live demo](https://dogdy-dave-main.open-ai5.workers.dev/)

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare_Workers-F38020?logo=cloudflare&logoColor=white)
![Workers AI](https://img.shields.io/badge/Workers_AI-Llama_3.3_70B-F38020?logo=cloudflare&logoColor=white)
![Polygon.io](https://img.shields.io/badge/Market_data-Polygon.io-7B61FF)

</div>

---

## Screenshots

| 1. Pick your stocks | 2. Dave crunches the numbers | 3. Get your report |
|:---:|:---:|:---:|
| <img src="images/screenshots/2-tickers.png" alt="Choosing the TSLA, AAPL and NVDA tickers" width="260"> | <img src="images/screenshots/3-loading.png" alt="Loading screen while stock data is fetched" width="260"> | <img src="images/screenshots/4-report.png" alt="AI-generated stock report" width="260"> |

---

## How it works

```mermaid
flowchart LR
    A[🧑 User enters<br>TSLA, AAPL, NVDA] --> B[Front end<br>index.js]
    B -->|ticker + dates| C[polygon-worker<br>Cloudflare Worker]
    C -->|secret API key| D[(Polygon.io<br>stock prices)]
    B -->|stock prices| E[openai-worker<br>Cloudflare Worker]
    E -->|AI binding via<br>AI Gateway| F[🤖 Workers AI<br>Llama 3.3 70B]
    F -->|report| B
```

1. **Pick tickers.** Add up to three stock symbols (for example `TSLA` for Tesla or `AAPL` for Apple).
2. **Fetch prices.** For each ticker, the front end asks the **Polygon Worker** for the last few days of prices. The Worker holds the Polygon API key as a secret, so it never reaches the browser.
3. **Write the report.** The prices go to the **AI Worker**, which adds a system prompt ("You are a trading guru...") and a couple of example reports. The examples teach the model Dave's over-the-top style, a technique called *few-shot prompting*.
4. **Show it.** The AI Worker calls Cloudflare **Workers AI** through its built-in binding, routed through **AI Gateway** for logging and analytics. The report then appears on the page.

### Why use Workers?

Anything in front-end JavaScript can be read by anyone who opens the page. Putting the API calls in Cloudflare Workers keeps the keys and the AI access on the server side, out of the browser.

The Workers are also locked down:

- **The prompt lives in the AI Worker.** The page sends only stock data, so the Worker can't be used as a free general-purpose chatbot.
- **Only this site's origin is allowed (CORS),** so other websites can't call the Workers from their visitors' browsers.
- **Inputs are validated.** Tickers must be 1–5 capital letters, dates must be `YYYY-MM-DD`, and the stock data has a size limit.

---

## Tech stack

| Layer | Technology |
|---|---|
| Front end | HTML, CSS, vanilla JavaScript (ES modules) |
| Stock data | [Polygon.io](https://polygon.io) aggregates API, proxied by a Cloudflare Worker |
| AI | [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/) (`@cf/meta/llama-3.3-70b-instruct-fp8-fast`) |
| Observability | [Cloudflare AI Gateway](https://developers.cloudflare.com/ai-gateway/) |

---

## Live demo

**👉 [dogdy-dave-main.open-ai5.workers.dev](https://dogdy-dave-main.open-ai5.workers.dev/)**

The site is a static Cloudflare Worker (see [`wrangler.jsonc`](wrangler.jsonc)). It deploys automatically on every push to `main`.

---

## Run it locally

The page uses ES modules, so it has to be served over HTTP. Opening `index.html` directly from your file system won't work.

```bash
git clone https://github.com/ibtissamwannas/dogdy-dave-main.git
cd dogdy-dave-main
python3 -m http.server 8000
```

Then open **http://localhost:8000**.

The Worker URLs are set at the top of [`index.js`](index.js):

```js
const WORKER_URL = 'https://openai-worker.open-ai5.workers.dev'
const POLYGON_WORKER_URL = 'https://polygon-worker.open-ai5.workers.dev'
```

### Deploying your own Workers

```bash
npm create cloudflare@latest          # create a Worker project
npx wrangler secret put POLYGON_API_KEY   # Polygon Worker only
npx wrangler deploy
```

The AI Worker needs an AI binding in its `wrangler.jsonc` and no API key:

```jsonc
"ai": { "binding": "AI" }
```

---

## What I learned

- Calling AI models from a web app **without exposing API keys**
- Prompt engineering with **system prompts** and **few-shot examples**
- Building and deploying **Cloudflare Workers**, using secrets and the Workers AI binding
- Adding **AI Gateway** for logs, analytics and caching
- Handling **CORS** between a static front end and serverless back ends

---

## Credits

Built while following Scrimba's [Intro to AI Engineering](https://scrimba.com/learn/introtoaiengineering) course.

> ⚠️ **Disclaimer:** Dodgy Dave is a joke. This is **not** real financial advice!
