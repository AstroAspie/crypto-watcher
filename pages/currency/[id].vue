<script setup>
import { Line } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip)

const route = useRoute()
const { data: tickerData } = await useFetch('/api/ticker?id=' + route.params.id)
const { data: ohlcvData } = await useFetch('/api/coin/ohlcv/?coin=' + route.params.id)

const coin = computed(() => tickerData.value?.[0] ?? null)

const headers = [
  { title: 'Symbol', key: 'symbol' },
  { title: 'Rank', key: 'rank' },
  { title: 'Price', key: 'price_usd' },
  { title: 'Market Cap', key: 'market_cap_usd' },
]

const coinData = computed(() => {
  if (!coin.value) return []
  return [{
    symbol: coin.value.symbol,
    rank: coin.value.rank,
    price_usd: coin.value.price_usd,
    market_cap_usd: coin.value.market_cap_usd,
  }]
})

const periods = [
  { label: '7D', value: 7 },
  { label: '30D', value: 30 },
  { label: '90D', value: 90 },
  { label: '1Y', value: 365 },
]
const selectedPeriod = ref(30)

const candles = computed(() => {
  const raw = ohlcvData.value
  if (!raw || typeof raw !== 'object') return []
  return Object.entries(raw)
    .map(([date, c]) => ({ date, timestamp: c[0], close: c[4] }))
    .sort((a, b) => a.timestamp - b.timestamp)
})

const visibleCandles = computed(() =>
  candles.value.slice(-selectedPeriod.value)
)

const chartData = computed(() => {
  if (!visibleCandles.value.length) return null
  return {
    labels: visibleCandles.value.map(c =>
      new Date(c.timestamp * 1000).toLocaleDateString([], { month: 'short', day: 'numeric' })
    ),
    datasets: [{
      label: 'Price (USD)',
      data: visibleCandles.value.map(c => c.close),
      borderColor: '#0080FF',
      backgroundColor: 'rgba(0, 128, 255, 0.08)',
      fill: true,
      tension: 0.2,
      pointRadius: 0,
      pointHitRadius: 6,
    }],
  }
})

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      mode: 'index',
      intersect: false,
      backgroundColor: '#1e1e1e',
      titleColor: '#e0e0e0',
      bodyColor: '#0080FF',
      borderColor: 'rgba(255,255,255,0.1)',
      borderWidth: 1,
      padding: 10,
      callbacks: {
        label: (ctx) => '$' + Number(ctx.parsed.y).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      },
    },
  },
  scales: {
    x: {
      grid: { color: 'rgba(255,255,255,0.04)' },
      ticks: { color: '#9e9e9e', maxTicksLimit: 10 },
    },
    y: {
      grid: { color: 'rgba(255,255,255,0.04)' },
      ticks: {
        color: '#9e9e9e',
        callback: (v) => '$' + Number(v).toLocaleString(),
      },
    },
  },
  interaction: {
    intersect: false,
    mode: 'index',
  },
}
</script>

<template>
  <main>
    <h2 v-if="coin" class="text-primary text-h4 mb-6">{{ coin.name }}</h2>
    <p v-else>Loading...</p>

    <v-table v-if="coinData.length" class="coin-table" hover>
      <thead>
        <tr>
          <th v-for="header in headers" :key="header.key">{{ header.title }}</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td v-for="header in headers" :key="header.key">{{ coinData[0][header.key] }}</td>
        </tr>
      </tbody>
    </v-table>

    <div v-if="coin" class="chart-section">
      <h3 class="text-body-1 mb-2">Price History</h3>
      <v-btn-toggle v-model="selectedPeriod" density="compact" color="primary" class="mb-4" mandatory>
        <v-btn v-for="p in periods" :key="p.value" :value="p.value" size="small">{{ p.label }}</v-btn>
      </v-btn-toggle>
      <div class="chart-wrapper">
        <ClientOnly>
          <Line v-if="chartData" :data="chartData" :options="chartOptions" />
          <template #fallback><p class="text-grey">Loading chart...</p></template>
        </ClientOnly>
        <p v-if="!chartData" class="text-grey">No historical data available</p>
      </div>
    </div>
  </main>
</template>

<style scoped>
.coin-table {
  width: 80%;
  margin: 0 auto 2rem;
}

.chart-section {
  width: 80%;
  margin: 0 auto;
}

.chart-wrapper {
  height: 320px;
}

th {
  border-bottom: 2px solid rgb(var(--v-theme-primary));
  font-weight: 700;
}

tbody tr:hover td {
  background-color: rgba(var(--v-theme-primary), 0.06);
}
</style>
