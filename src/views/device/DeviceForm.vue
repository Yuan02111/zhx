<script>
// 移除API导入，改为本地存储
// import { getDeviceDetail, addDevice, editDevice } from '@/api/device.js'

// 创建一个本地存储的设备数据
const LOCAL_DEVICE_KEY = 'device_list_storage'
const LOCAL_DEVICE_ID_KEY = 'device_id_counter'

export default {
    name: 'DeviceForm',
    data() {
        return {
            form: {
                id: null,
                code: '',
                name: '',
                brand: '',
                manufacturer: '',
                model: '',
                supplier: '',
                productionDate: new Date().toISOString().split('T')[0],
                serviceLife: 10,
                depreciationMethod: 'straightLine',
                location: '',
                status: 'enabled', // 添加默认状态
                useStatus: 'idle',  // 添加默认使用状态
                extendProps: [{ key: '', value: '' }]
            },
            rules: {
                code: [
                    { required: true, message: '设备编码不能为空', trigger: 'blur' },
                    { pattern: /^[A-Za-z0-9_-]+$/, message: '设备编码只能包含字母、数字、下划线和横线', trigger: 'blur' },
                    { min: 3, max: 50, message: '设备编码长度在3到50个字符之间', trigger: 'blur' }
                ],
                name: [
                    { required: true, message: '设备名称不能为空', trigger: 'blur' }
                ],
                serviceLife: [
                    { required: true, message: '使用年限不能为空', trigger: 'blur' },
                    { type: 'number', min: 1, message: '使用年限必须大于0', trigger: 'blur' }
                ],
                depreciationMethod: [
                    { required: true, message: '折旧方式不能为空', trigger: 'change' }
                ]
            }
        }
    },
    computed: {
        // 判断是否为编辑模式
        isEditMode() {
            return !!this.form.id
        }
    },
    mounted() {
        const { id } = this.$route.params
        if (id) {
            this.getDeviceDetail(id)
        }
    },
    methods: {
        // 从本地存储获取设备详情
        getDeviceDetail(id) {
            try {
                // 从localStorage获取设备列表
                const devicesStr = localStorage.getItem(LOCAL_DEVICE_KEY)
                if (!devicesStr) {
                    this.$message.error('设备不存在')
                    this.$router.push({ name: 'DeviceManage' })
                    return
                }
                
                const devices = JSON.parse(devicesStr)
                const device = devices.find(item => item.id === parseInt(id))
                
                if (!device) {
                    this.$message.error('设备不存在')
                    this.$router.push({ name: 'DeviceManage' })
                    return
                }
                
                // 扩展属性转换为数组
                if (device.extendProps && typeof device.extendProps === 'object') {
                    device.extendProps = Object.entries(device.extendProps).map(([key, value]) => ({ key, value }))
                } else {
                    device.extendProps = [{ key: '', value: '' }]
                }
                
                this.form = device
            } catch (error) {
                console.error('获取设备详情失败:', error)
                this.$message.error('获取设备详情失败，请重试')
            }
        },
        
        // 提交表单
        async handleSubmit() {
            try {
                await this.$refs.deviceForm.validate()
                
                // 扩展属性转换为对象
                const extendPropsObj = this.form.extendProps.reduce((obj, item) => {
                    if (item.key && item.value) obj[item.key] = item.value
                    return obj
                }, {})
                
                const deviceData = {
                    ...this.form,
                    extendProps: extendPropsObj
                }
                
                // 获取现有的设备列表
                const devicesStr = localStorage.getItem(LOCAL_DEVICE_KEY)
                let devices = devicesStr ? JSON.parse(devicesStr) : []
                
                if (deviceData.id) {
                    // 编辑模式：更新设备
                    const index = devices.findIndex(item => item.id === deviceData.id)
                    if (index !== -1) {
                        devices[index] = deviceData
                    }
                } else {
                    // 新增模式：添加设备
                    // 生成新的ID
                    let nextId = parseInt(localStorage.getItem(LOCAL_DEVICE_ID_KEY)) || 100
                    deviceData.id = nextId
                    
                    // 保存设备
                    devices.push(deviceData)
                    
                    // 更新ID计数器
                    localStorage.setItem(LOCAL_DEVICE_ID_KEY, (nextId + 1).toString())
                }
                
                // 保存到localStorage
                localStorage.setItem(LOCAL_DEVICE_KEY, JSON.stringify(devices))
                
                this.$message.success('保存成功')
                this.$router.push({ name: 'DeviceManage' })
                
            } catch (error) {
                if (error.message === 'valid') {
                    // 验证失败，不处理
                    return
                } else {
                    console.error('提交表单失败:', error)
                    this.$message.error('保存失败，请重试')
                }
            }
        },
        
        // 返回
        handleBack() {
            this.$router.back()
        }
    }
}
</script>

<template>
    <div class="device-form-page">
        <el-card shadow="hover">
            <div slot="header" class="card-header">
                <div class="header-left">
                    <el-button icon="el-icon-back" @click="handleBack" class="back-btn">返回</el-button>
                    <span class="form-title">{{ form.id ? '编辑设备' : '新增设备' }}</span>
                </div>
            </div>
            
            <el-form
                ref="deviceForm"
                :model="form"
                :rules="rules"
                label-width="120px"
                style="margin-top: 24px;"
            >
                <el-row :gutter="24">
                    <el-col :span="12">
                        <el-form-item label="设备编码" prop="code" required>
                            <el-input 
                                v-model="form.code" 
                                :placeholder="isEditMode ? '设备编码不可修改' : '请输入设备编码'" 
                                :disabled="isEditMode"
                                clearable
                                maxlength="50"
                            />
                            <div v-if="!isEditMode" class="form-tips">
                                请输入设备编码，如：EQ001、EQ-2023-001
                            </div>
                        </el-form-item>
                    </el-col>
                    
                    <el-col :span="12">
                        <el-form-item label="设备名称" prop="name" required>
                            <el-input 
                                v-model="form.name" 
                                placeholder="请输入设备名称" 
                                clearable
                                maxlength="100"
                            />
                        </el-form-item>
                    </el-col>
                    
                    <el-col :span="12">
                        <el-form-item label="品牌">
                            <el-input 
                                v-model="form.brand" 
                                placeholder="请输入品牌" 
                                clearable
                                maxlength="50"
                            />
                        </el-form-item>
                    </el-col>
                    
                    <el-col :span="12">
                        <el-form-item label="生产厂家">
                            <el-input 
                                v-model="form.manufacturer" 
                                placeholder="请输入生产厂家" 
                                clearable
                                maxlength="100"
                            />
                        </el-form-item>
                    </el-col>
                    
                    <el-col :span="12">
                        <el-form-item label="规格型号">
                            <el-input 
                                v-model="form.model" 
                                placeholder="请输入规格型号" 
                                clearable
                                maxlength="100"
                            />
                        </el-form-item>
                    </el-col>
                    
                    <el-col :span="12">
                        <el-form-item label="供应商">
                            <el-input 
                                v-model="form.supplier" 
                                placeholder="请输入供应商" 
                                clearable
                                maxlength="100"
                            />
                        </el-form-item>
                    </el-col>
                    
                    <el-col :span="12">
                        <el-form-item label="生产日期">
                            <el-date-picker 
                                v-model="form.productionDate" 
                                type="date" 
                                placeholder="选择生产日期" 
                                format="yyyy-MM-dd"
                                value-format="yyyy-MM-dd"
                                style="width: 100%"
                            />
                        </el-form-item>
                    </el-col>
                    
                    <el-col :span="12">
                        <el-form-item label="使用年限" prop="serviceLife" required>
                            <el-input-number
                                v-model="form.serviceLife"
                                :min="1"
                                :max="50"
                                placeholder="请输入使用年限"
                                style="width: 100%"
                            >
                                <template #append>年</template>
                            </el-input-number>
                        </el-form-item>
                    </el-col>
                    
                    <el-col :span="12">
                        <el-form-item label="折旧方式" prop="depreciationMethod" required>
                            <el-select 
                                v-model="form.depreciationMethod" 
                                placeholder="请选择折旧方式"
                                style="width: 100%"
                            >
                                <el-option label="直线折旧法" value="straightLine" />
                                <el-option label="加速折旧法" value="accelerated" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                    
                    <el-col :span="12">
                        <el-form-item label="位置">
                            <el-input 
                                v-model="form.location" 
                                placeholder="请输入设备位置" 
                                clearable
                                maxlength="200"
                            />
                        </el-form-item>
                    </el-col>
                </el-row>

                <!-- 扩展属性 -->
                <el-form-item label="扩展属性">
                    <div v-for="(item, index) in form.extendProps" :key="index" class="extend-prop-item">
                        <el-input 
                            v-model="item.key" 
                            placeholder="属性名称，如：功率" 
                            style="width: 200px; margin-right: 8px;" 
                            maxlength="50"
                        />
                        <el-input 
                            v-model="item.value" 
                            placeholder="属性值，如：11KW" 
                            style="width: 200px; margin-right: 8px;" 
                            maxlength="100"
                        />
                        <el-button 
                            icon="el-icon-delete" 
                            type="danger" 
                            @click="form.extendProps.splice(index, 1)"
                            circle
                            size="small"
                        />
                    </div>
                    <el-button 
                        icon="el-icon-plus" 
                        type="primary" 
                        @click="form.extendProps.push({ key: '', value: '' })"
                        size="small"
                    >
                        添加属性
                    </el-button>
                    <div class="form-tips">
                        例如：功率、尺寸、精度等设备特有属性
                    </div>
                </el-form-item>

                <el-form-item>
                    <el-button type="primary" @click="handleSubmit">保存</el-button>
                    <el-button @click="handleBack">取消</el-button>
                </el-form-item>
            </el-form>
        </el-card>
    </div>
</template>

<style scoped>
.device-form-page {
    padding: 20px;
    background: #f5f7fa;
    min-height: 100vh;
}

.card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 18px 20px;
}

.header-left {
    display: flex;
    align-items: center;
    gap: 16px;
}

.back-btn {
    padding: 8px 12px;
    font-size: 14px;
}

.form-title {
    font-size: 18px;
    font-weight: 600;
    color: #303133;
}

.extend-prop-item {
    display: flex;
    align-items: center;
    margin-bottom: 12px;
}

.form-tips {
    font-size: 12px;
    color: #909399;
    margin-top: 4px;
    line-height: 1.5;
}

/* 输入框样式调整 */
:deep(.el-input-number) {
    width: 100%;
}

:deep(.el-input-number__decrease),
:deep(.el-input-number__increase) {
    background-color: #f5f7fa;
}
</style>