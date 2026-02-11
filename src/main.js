import Vue from 'vue'
import App from './App.vue'
import router from './router'
import ElementUI from 'element-ui'
import 'element-ui/lib/theme-chalk/index.css'
import * as echarts from 'echarts';
import 'lib-flexible'
import '@/assets/css/global.less'
import * as validate from '@/utils/validate'

Vue.use(ElementUI)
Vue.prototype.$echarts = echarts;
Vue.prototype.$validate = validate
Vue.config.productionTip = false
Vue.prototype.$bus = new Vue()


new Vue({
  router,
  render: h => h(App) 
}).$mount('#app') 