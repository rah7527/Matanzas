<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useForecastStore, WATERSHED_LOCATIONS } from '@/stores/forecastStore';

const forecastStore = useForecastStore();
const expandedPeriod = ref<number | null>(1);

onMounted(() => {
  forecastStore.fetchForecast();
});

const onLocationChange = (event: Event) => {
  const target = event.target as HTMLSelectElement;
  expandedPeriod.value = 1;
  forecastStore.setLocation(target.value);
};

const togglePeriod = (periodNumber: number) => {
  expandedPeriod.value = expandedPeriod.value === periodNumber ? null : periodNumber;
};
</script>

<template>
  <div class="forecast-page">
    <header class="forecast-header">
      <div class="header-text">
        <h2>Watershed Forecast V2</h2>
        <p class="sub-caption">National Weather Service</p>
      </div>
      <button
        @click="forecastStore.fetchForecast"
        :disabled="forecastStore.isLoading"
        class="btn-refresh"
      >
        {{ forecastStore.isLoading ? 'Loading...' : '🔄 Refresh' }}
      </button>
    </header>

    <div class="selector-card">
      <label for="watershed-select" class="selector-label">Select Watershed Area:</label>
      <select
        id="watershed-select"
        :value="forecastStore.selectedLocationId"
        @change="onLocationChange"
        class="location-select"
      >
        <option
          v-for="loc in WATERSHED_LOCATIONS"
          :key="loc.id"
          :value="loc.id"
        >
          {{ loc.name }} — {{ loc.subtitle }}
        </option>
      </select>

      <div class="marine-bar">
        <span class="marine-zone-text">{{ forecastStore.currentLocation.marineLabel }}</span>
        <a
          :href="forecastStore.marineForecastUrl"
          target="_self"
          class="marine-link"
        >
          ⚓ Marine Forecast
        </a>
      </div>
    </div>

    <div v-if="forecastStore.alerts.length > 0" class="alerts-box">
      <div v-for="alert in forecastStore.alerts" :key="alert.id" class="alert-item">
        <strong>⚠️ {{ alert.event }}</strong>
        <p v-if="alert.headline">{{ alert.headline }}</p>
      </div>
    </div>

    <div v-if="forecastStore.isLoading && forecastStore.periods.length === 0" class="status-message">
      ⏳ Fetching NWS forecast for {{ forecastStore.currentLocation.name }}...
    </div>

    <div v-else-if="forecastStore.error && forecastStore.periods.length === 0" class="status-message error">
      ⚠️ {{ forecastStore.error }}
    </div>

    <div v-else class="forecast-content">
      <section v-if="forecastStore.hourlyWinds.length > 0" class="hourly-section">
        <h3 class="section-heading">Next 24 Hours — Wind &amp; Temp</h3>
        <div class="hourly-strip">
          <div
            v-for="(slot, idx) in forecastStore.hourlyWinds"
            :key="idx"
            class="hourly-chip"
          >
            <span class="hour-time">{{ slot.timeLabel }}</span>
            <strong class="hour-temp">{{ slot.temperature }}°</strong>
            <span class="hour-wind-dir">{{ slot.windDirection }}</span>
            <span class="hour-wind-spd">{{ slot.windSpeed }}</span>
          </div>
        </div>
      </section>

      <section class="periods-section">
        <h3 class="section-heading">7-Day Outlook (Tap card for details)</h3>
        <div class="periods-list">
          <div
            v-for="period in forecastStore.periods"
            :key="period.number"
            class="period-card"
            :class="{ 'is-night': !period.isDaytime }"
            @click="togglePeriod(period.number)"
          >
            <div class="period-top">
              <div class="period-name-group">
                <strong class="period-name">{{ period.name }}</strong>
                <span class="period-short">{{ period.shortForecast }}</span>
              </div>

              <div class="period-temp-group">
                <span class="temp-badge" :class="period.isDaytime ? 'high' : 'low'">
                  {{ period.isDaytime ? 'High' : 'Low' }} {{ period.temperature }}°{{ period.temperatureUnit }}
                </span>
              </div>
            </div>

            <div class="period-meta">
              <span class="meta-item">💨 {{ period.windDirection }} {{ period.windSpeed }}</span>
              <span v-if="period.precipChance !== null" class="meta-item">
                💧 {{ period.precipChance }}% precip
              </span>
              <span class="expand-hint">
                {{ expandedPeriod === period.number ? '▲ Less' : '▼ Details' }}
              </span>
            </div>

            <p v-if="expandedPeriod === period.number" class="period-detail">
              {{ period.detailedForecast }}
            </p>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>
<style scoped>
.forecast-page {
  max-width: 760px;
  margin: 0 auto;
  padding: 16px;
  font-family: inherit;
  box-sizing: border-box;
}

.forecast-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 14px;
}

.header-text h2 {
  margin: 0 0 4px 0;
  font-size: 18px;
  color: #262626;
}

.sub-caption {
  margin: 0;
  font-size: 12px;
  color: #8c8c8c;
}

.btn-refresh {
  background: #1890ff;
  color: white;
  border: none;
  padding: 10px 14px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
}

.btn-refresh:disabled {
  background: #91d5ff;
  cursor: not-allowed;
}

.selector-card {
  background: #ffffff;
  border: 1px solid #e8e8e8;
  border-radius: 10px;
  padding: 14px;
  margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
}

.selector-label {
  display: block;
  font-size: 12px;
  font-weight: 700;
  color: #595959;
  margin-bottom: 6px;
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

.location-select {
  width: 100%;
  padding: 10px 12px;
  font-size: 15px;
  font-weight: 600;
  color: #262626;
  background: #f5f7fa;
  border: 1px solid #d9d9d9;
  border-radius: 8px;
  box-sizing: border-box;
}

.marine-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px dashed #f0f0f0;
  flex-wrap: wrap;
}

.marine-zone-text {
  font-size: 12px;
  color: #595959;
}

.marine-link {
  background: #e6f7ff;
  color: #096dd9;
  border: 1px solid #91d5ff;
  text-decoration: none;
  font-size: 13px;
  font-weight: 600;
  padding: 6px 12px;
  border-radius: 6px;
  white-space: nowrap;
}

.alerts-box {
  background: #fff2f0;
  border: 1px solid #ffccc7;
  border-radius: 8px;
  padding: 12px 14px;
  margin-bottom: 16px;
  color: #cf1322;
}

.alert-item strong {
  display: block;
  font-size: 14px;
  margin-bottom: 4px;
}

.alert-item p {
  margin: 0;
  font-size: 13px;
  line-height: 1.4;
}

.status-message {
  text-align: center;
  padding: 40px 0;
  font-size: 16px;
  color: #8c8c8c;
}

.status-message.error {
  color: #ff4d4f;
}

.section-heading {
  margin: 0 0 10px 0;
  font-size: 14px;
  font-weight: 700;
  color: #595959;
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

.hourly-section {
  margin-bottom: 18px;
}

.hourly-strip {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 6px;
  -webkit-overflow-scrolling: touch;
}

.hourly-chip {
  flex: 0 0 74px;
  background: #ffffff;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  padding: 8px 6px;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 3px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.02);
}

.hour-time {
  font-size: 11px;
  font-weight: 600;
  color: #8c8c8c;
}

.hour-temp {
  font-size: 15px;
  color: #262626;
}

.hour-wind-dir {
  font-size: 12px;
  font-weight: 700;
  color: #096dd9;
}

.hour-wind-spd {
  font-size: 11px;
  color: #595959;
}

.periods-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.period-card {
  background: #ffffff;
  border: 1px solid #e8e8e8;
  border-radius: 10px;
  padding: 14px;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.02);
}

.period-card.is-night {
  background: #fafafa;
}

.period-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 8px;
}

.period-name-group {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.period-name {
  font-size: 16px;
  color: #262626;
}

.period-short {
  font-size: 13px;
  color: #595959;
}

.temp-badge {
  font-size: 13px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 12px;
  white-space: nowrap;
}

.temp-badge.high {
  background: #fff7e6;
  color: #d46b08;
  border: 1px solid #ffd591;
}

.temp-badge.low {
  background: #e6f7ff;
  color: #096dd9;
  border: 1px solid #91d5ff;
}

.period-meta {
  display: flex;
  align-items: center;
  gap: 14px;
  font-size: 13px;
  font-weight: 600;
  color: #595959;
  flex-wrap: wrap;
}

.expand-hint {
  margin-left: auto;
  font-size: 12px;
  color: #1890ff;
}

.period-detail {
  margin: 10px 0 0 0;
  padding-top: 10px;
  border-top: 1px dashed #e8e8e8;
  font-size: 14px;
  line-height: 1.55;
  color: #434343;
}

@media (min-width: 600px) {
  .header-text h2 {
    font-size: 22px;
  }
}
</style>

