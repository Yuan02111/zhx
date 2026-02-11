import axios from 'axios'
import { Message } from 'element-ui'

// 创建axios实例
const service = axios.create({
    baseURL: process.env.VUE_APP_BASE_API, // 后端接口地址
    timeout: 15000 // 请求超时时间
})

// 请求拦截器
service.interceptors.request.use(
    config => {
        // 可以在这里添加token等请求头
        return config
    },
    error => {
        console.error('请求错误:', error)
        return Promise.reject(error)
    }
)

// 响应拦截器
service.interceptors.response.use(
    response => {
        const res = response.data
        // 这里可以根据后端返回的状态码做统一处理
        if (res.code !== 200) {
            Message({
                message: res.message || '请求错误',
                type: 'error',
                duration: 3 * 1000
            })
            return Promise.reject(new Error(res.message || '请求错误'))
        } else {
            return res
        }
    },
    error => {
        console.error('响应错误:', error)
        Message({
            message: error.message || '网络错误',
            type: 'error',
            duration: 3 * 1000
        })
        return Promise.reject(error)
    }
)

export default service