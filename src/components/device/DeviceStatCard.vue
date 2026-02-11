<script>
export default {
    name: 'DeviceStatCard',
    props: {
        stats: {
        type: Object,
        default: () => ({
            total: 0,
            using: 0,
            fault: 0,
            disabled: 0
        })
        }
    }
}
</script>

<template>
    <div class="device-stat-card">
        <div class="stat-item">
            <div class="stat-number total">{{ stats.total }}</div>
            <div class="stat-label">设备总数</div>
        </div>
        <div class="stat-item">
            <div class="stat-number using">{{ stats.using }}</div>
            <div class="stat-label">在用设备</div>
        </div>
        <div class="stat-item">
            <div class="stat-number fault">{{ stats.fault }}</div>
            <div class="stat-label">故障设备</div>
        </div>
        <div class="stat-item">
            <div class="stat-number disabled">{{ stats.disabled }}</div>
            <div class="stat-label">停用设备</div>
        </div>
    </div>
</template>