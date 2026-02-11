import Vue from 'vue'
import VueRouter from 'vue-router'
import Home from '@/views/Home'
import DeviceManage from '@/views/device/DeviceManage.vue'
import DeviceForm from '@/views/device/DeviceForm.vue'
// import ProcessManage from '@/views/ProcessManage'
// import ProductionPlan from '@/views/ProductionPlan'
// import BatchManage from '@/views/BatchManage'
// import MaterialManage from '@/views/MaterialManage'

Vue.use(VueRouter)

const routes = [
    {
        path: '/',
        redirect: '/home'
    },
    {
        path: '/home',
        name: 'Home',
        component: Home,
        meta: { 
            title: '首页', 
            icon: 'el-icon-s-home',
            sideShow: true
        }
    },
    {
        path: '/device-manage',
        name: 'DeviceManage',
        component: DeviceManage,
        meta: { 
            title: '设备管理', 
            icon: 'el-icon-s-tools' ,
            sideShow: true
        }
    },
    {
        path: '/device/form/:id?',
        name: 'DeviceForm',
        component: DeviceForm,
        meta: { title: '设备表单' }
    },
    {
        path: '/process-manage',
        name: 'ProcessManage',
        // component: ProcessManage,
        meta: { 
            title: '工艺管理', 
            icon: 'el-icon-s-data',
            sideShow: true
        }
    },
    {
        path: '/production-plan',
        name: 'ProductionPlan',
        // component: ProductionPlan,
        meta: { 
            title: '生产计划管理', 
            icon: 'el-icon-s-claim',
            sideShow: true
        }
    },
    {
        path: '/batch-manage',
        name: 'BatchManage',
        // component: BatchManage,
        meta: { 
            title: '批次管理',
            icon: 'el-icon-s-order',
            sideShow: true
        }
    },
    {
        path: '/material-manage',
        name: 'MaterialManage',
        // component: MaterialManage,
        meta: { 
            title: '物料管理',
            icon: 'el-icon-s-goods',
            sideShow: true
        }
    }
]

const router = new VueRouter({
    mode: 'hash',
    base: process.env.BASE_URL,
    routes
})

router.afterEach((to) => {
    document.title = to.meta.title ? `工业管理系统 - ${to.meta.title}` : '工业管理系统'
})

export default router