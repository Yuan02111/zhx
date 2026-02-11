<template>
  <div id="app">
    <Sidebar @collapse-change="handleCollapse" />
    <div class="main-content" :style="{ marginLeft: sidebarWidth + 'px' }">
      <TopNav :sidebarWidth="sidebarWidth" />
      <div class="page-content">
        <router-view />
      </div>
    </div>
  </div>
</template>

<script>
import TopNav from '@/components/TopNav'
import Sidebar from '@/components/Sidebar'

export default {
  name: 'App',
  components: { Sidebar, TopNav },
  data() {
    return {
      sidebarWidth: 220
    }
  },
  methods: {
    handleCollapse(changeData) {
      this.sidebarWidth = changeData.width;
    }
  },
  mounted() {
    this.$bus && this.$bus.$on('sidebar-width-change', (width) => {
      this.sidebarWidth = width;
    });
  },
  beforeDestroy() {
    this.$bus && this.$bus.$off('sidebar-width-change');
  }
}
</script>

<style lang="less">
#app {
  width: 100%;
  height: 100vh;
  overflow: hidden;
  display: flex;
}

.main-content {
  flex: 1;
  height: 100vh;
  transition: margin-left 0.3s ease;
  box-sizing: border-box;
}

.page-content {
  height: calc(100vh - 60px);
  overflow-y: auto;
  padding: 20px;
  background-color: #f9f9f9;
}
</style>