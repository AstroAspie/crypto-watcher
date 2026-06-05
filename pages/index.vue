<script setup>
const { data } = await useFetch('/api/tickers/?start=0&limit=10')

const tableHeaders = [
  { title: 'Name', key: 'name' },
  { title: 'Symbol', key: 'symbol' },
  { title: 'Price', key: 'price_usd' },
  { title: 'Details', key: 'details' },
]

const tableItems = computed(() => {
  if (!data.value?.data) return []
  return data.value.data.map(currency => ({
    name: currency.name,
    symbol: currency.symbol,
    price_usd: currency.price_usd,
    details: currency.id,
  }))
})
</script>

<template>
  <main>
    <h1 class="text-primary text-h4 mb-6">Crypto Watcher</h1>
    <v-table class="crypto-table" hover>
      <thead>
        <tr>
          <th v-for="header in tableHeaders" :key="header.key">{{ header.title }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in tableItems" :key="item.details">
          <td class="font-weight-bold">{{ item.name }}</td>
          <td>{{ item.symbol }}</td>
          <td>{{ item.price_usd }}</td>
          <td><NuxtLink :to="'/currency/' + item.details" class="text-primary">View Details</NuxtLink></td>
        </tr>
      </tbody>
    </v-table>
  </main>
</template>

<style scoped>
.crypto-table {
  width: 80%;
  margin: 0 auto;
}

th {
  border-bottom: 2px solid rgb(var(--v-theme-primary));
  font-weight: 700;
}

tbody tr:hover td {
  background-color: rgba(var(--v-theme-primary), 0.06);
}
</style>
