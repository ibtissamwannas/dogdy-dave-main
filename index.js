import { dates } from './utils/dates.js'

// Worker that writes the report with AI
const WORKER_URL = 'https://openai-worker.open-ai5.workers.dev'
// Worker that fetches stock prices from Polygon (it keeps the Polygon key secret)
const POLYGON_WORKER_URL = 'https://polygon-worker.open-ai5.workers.dev'

const MAX_TICKERS = 3
const tickersArr = []

const generateReportBtn = document.querySelector('.generate-report-btn')

generateReportBtn.addEventListener('click', fetchStockData)

document.getElementById('ticker-input-form').addEventListener('submit', (e) => {
    e.preventDefault()
    const tickerInput = document.getElementById('ticker-input')
    const label = document.getElementsByTagName('label')[0]
    const newTicker = tickerInput.value.trim().toUpperCase()
    if (tickersArr.length >= MAX_TICKERS) {
        label.style.color = 'red'
        label.textContent = `You can add up to ${MAX_TICKERS} tickers.`
    } else if (/^[A-Z]{3,5}(\.[A-Z])?$/.test(newTicker)) {
        generateReportBtn.disabled = false
        if (!tickersArr.includes(newTicker)) {
            tickersArr.push(newTicker)
        }
        tickerInput.value = ''
        renderTickers()
    } else {
        label.style.color = 'red'
        label.textContent = 'You must add at least one ticker. A ticker is a 3 to 5 letter code for a stock. E.g TSLA for Tesla.'
    }
})

function renderTickers() {
    const tickersDiv = document.querySelector('.ticker-choice-display')
    tickersDiv.innerHTML = ''
    tickersArr.forEach((ticker) => {
        const newTickerSpan = document.createElement('span')
        newTickerSpan.textContent = ticker
        newTickerSpan.classList.add('ticker')
        tickersDiv.appendChild(newTickerSpan)
    })
}

const loadingArea = document.querySelector('.loading-panel')
const apiMessage = document.getElementById('api-message')

async function fetchStockData() {
    document.querySelector('.action-panel').style.display = 'none'
    loadingArea.style.display = 'flex'
    try {
        const stockData = await Promise.all(tickersArr.map(async (ticker) => {
            const params = new URLSearchParams({
                ticker,
                startDate: dates.startDate,
                endDate: dates.endDate
            })
            const response = await fetch(`${POLYGON_WORKER_URL}?${params}`)
            // The worker sends JSON on success and plain text on errors
            const data = await response.text()
            if (!response.ok) {
                throw new Error(`Polygon worker ${response.status} for ${ticker}: ${data}`)
            }
            apiMessage.innerText = 'Creating report...'
            return data
        }))
        fetchReport(stockData.join(''))
    } catch (err) {
        loadingArea.innerText = 'There was an error fetching stock data.'
        console.error('error: ', err)
    }
}

async function fetchReport(data) {
    // Only the stock data is sent: Dave's prompt lives in the AI Worker
    try {
        const response = await fetch(WORKER_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ data })
        })
        const result = await response.json()
        if (!response.ok) {
            throw new Error(result.error)
        }
        renderReport(result.reply)

    } catch (err) {
        console.log('Error:', err)
        loadingArea.innerText = 'Unable to access AI. Please refresh and try again'
    }
}

function renderReport(output) {
    loadingArea.style.display = 'none'
    const outputArea = document.querySelector('.output-panel')
    const report = document.createElement('p')
    outputArea.appendChild(report)
    report.textContent = output
    outputArea.style.display = 'flex'
}
