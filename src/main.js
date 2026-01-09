import Vue from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'

// 引入Vant
import Vant from 'vant'
import 'vant/lib/index.css'

// 引入全局样式
import './assets/styles/global.scss'

// 使用Vant
Vue.use(Vant)

Vue.config.productionTip = false

new Vue({
  router,
  store,
  render: h => h(App)
}).$mount('#app')
