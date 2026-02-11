import request from '@/utils/request.js'

// 获取设备列表
export function getDeviceList(params) {
    return request({
        url: '/device/list',
        method: 'get',
        params
    })
}

// 获取设备统计
export function getDeviceStats() {
    return request({
        url: '/device/stats',
        method: 'get'
    })
}

// 获取设备分类
export function getDeviceCategories() {
    return request({
        url: '/device/categories',
        method: 'get'
    })
}

// 获取品牌列表
export function getBrandList() {
    return request({
        url: '/device/brands',
        method: 'get'
    })
}

// 获取设备详情
export function getDeviceDetail(id) {
    return request({
        url: `/device/${id}`,
        method: 'get'
    })
}

// 新增设备
export function addDevice(data) {
    return request({
        url: '/device',
        method: 'post',
        data
    })
}

// 编辑设备
export function editDevice(data) {
    return request({
        url: `/device/${data.id}`,
        method: 'put',
        data
    })
}

// 删除设备
export function deleteDevice(id) {
    return request({
        url: `/device/${id}`,
        method: 'delete'
    })
}

// 新增设备分类
export function addDeviceCategory(data) {
    return request({
        url: '/device/category',
        method: 'post',
        data
    })
}

// 编辑设备分类
export function editDeviceCategory(data) {
    return request({
        url: `/device/category/${data.id}`,
        method: 'put',
        data
    })
}

// 删除设备分类
export function deleteDeviceCategory(id) {
    return request({
        url: `/device/category/${id}`,
        method: 'delete'
    })
}