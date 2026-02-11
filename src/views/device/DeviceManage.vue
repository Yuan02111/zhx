<script>
import DeviceStatCard from '@/components/device/DeviceStatCard.vue'
import DeviceCategory from '@/components/device/DeviceCategory.vue'
import DetailDialog from '@/components/DetailDialog.vue'

const LOCAL_DEVICE_KEY = 'device_list_storage'
const LOCAL_CATEGORY_KEY = 'device_categories'

export default {
    name: 'DeviceManage',
    components: {
        DeviceStatCard,
        DeviceCategory,
        DetailDialog
    },
    data() {
        return {
        deviceStats: {},
        searchForm: {
            keyword: ''
        },
        deviceCategories: [],
        deviceList: [],
        pagination: {
            page: 1,
            size: 8,
            total: 0
        },
        detailVisible: false,
        currentDevice: null,
        deviceBaseInfo: {},
        deviceExtInfo: {}
        }
    },
    computed: {
        paginatedDeviceList() {
        const start = (this.pagination.page - 1) * this.pagination.size;
        const end = start + this.pagination.size;
        return this.deviceList.slice(start, end);
        }
    },
    mounted() {
        // 首先获取设备分类
        this.getDeviceCategories();
        // 然后获取设备列表
        this.getDeviceList();
        // 最后获取统计信息
        this.getDeviceStats();
    },
    methods: {
        // 从localStorage获取设备统计
        getDeviceStats() {
        try {
            const devices = this.getAllDevices();
            
            const stats = {
            total: devices.length,
            using: devices.filter(d => d.status === 'enabled').length,
            fault: devices.filter(d => d.status === 'fault').length,
            disabled: devices.filter(d => d.status === 'disabled').length
            };
            
            this.deviceStats = stats;
        } catch (error) {
            console.error('获取设备统计失败:', error);
            this.deviceStats = {
            total: 0,
            using: 0,
            fault: 0,
            disabled: 0
            };
        }
        },
        
        // 获取所有设备
        getAllDevices() {
        try {
            const devicesStr = localStorage.getItem(LOCAL_DEVICE_KEY);
            if (!devicesStr) {
            return [];
            }
            return JSON.parse(devicesStr);
        } catch (error) {
            console.error('读取设备数据失败:', error);
            return [];
        }
        },
        
        // 获取设备分类
        getDeviceCategories() {
        try {
            const categoriesStr = localStorage.getItem(LOCAL_CATEGORY_KEY);
            if (categoriesStr) {
            this.deviceCategories = JSON.parse(categoriesStr);
            } else {
            this.deviceCategories = this.getDefaultCategories();
            this.saveCategories();
            }
        } catch (error) {
            console.error('获取设备分类失败:', error);
            this.deviceCategories = [];
        }
        },
        
        getDefaultCategories() {
        return [
            {
            id: 1,
            name: '生产设备',
            count: 0, 
            children: [
                { id: 11, name: '加工机床', count: 0, description: '用于金属加工的机床设备' },
                { id: 12, name: '焊接设备', count: 0, description: '焊接作业专用设备' },
                { id: 13, name: '冲压设备', count: 0, description: '冲压成型设备' }
            ]
            },
            {
            id: 2,
            name: '检测设备',
            count: 0,
            children: [
                { id: 21, name: '精度检测仪', count: 0, description: '检测零件精度的设备' },
                { id: 22, name: '压力测试仪', count: 0, description: '压力测试专用设备' },
                { id: 23, name: '三坐标测量仪', count: 0, description: '三维坐标测量设备' }
            ]
            },
            {
            id: 3,
            name: '辅助设备',
            count: 0,
            children: [
                { id: 31, name: '输送线', count: 0, description: '物料输送设备' },
                { id: 32, name: '空压机', count: 0, description: '提供压缩空气的设备' },
                { id: 33, name: '冷却系统', count: 0, description: '设备冷却降温系统' }
            ]
            }
        ];
        },
        
        // 保存分类到localStorage
        saveCategories() {
        localStorage.setItem(LOCAL_CATEGORY_KEY, JSON.stringify(this.deviceCategories));
        },
        
        // 自动统计分类设备数量（修复版）
        recalculateCategoryCounts() {
        try {
            // 获取所有设备
            const devices = this.getAllDevices();
            console.log('所有设备:', devices);
            console.log('当前分类:', this.deviceCategories);
            
            // 重置所有分类的设备数量
            this.deviceCategories.forEach(category => {
            category.count = 0;
            if (category.children) {
                category.children.forEach(child => {
                child.count = 0;
                });
            }
            });
            
            // 统计每个分类的设备数量
            devices.forEach(device => {
            console.log(`设备 ${device.name} 的分类ID:`, device.categoryId, '子分类ID:', device.subCategoryId);
            
            // 首先尝试找到对应的父分类
            const category = this.deviceCategories.find(cat => cat.id === device.categoryId);
            
            if (category) {
                // 增加父分类的设备数量
                category.count++;
                
                // 如果有子分类ID，尝试找到对应的子分类
                if (device.subCategoryId && category.children) {
                const subCategory = category.children.find(child => child.id === device.subCategoryId);
                if (subCategory) {
                    subCategory.count++;
                } else {
                    console.warn(`设备 ${device.name} 的子分类ID ${device.subCategoryId} 在父分类 ${category.name} 中未找到`);
                }
                }
            } else {
                console.warn(`设备 ${device.name} 的父分类ID ${device.categoryId} 未找到`);
                // 由于移除了未分类设备，这里不再将设备计入未分类
            }
            });
            
            console.log('统计后的分类数据:', this.deviceCategories);
            
            // 保存更新后的分类数据
            this.saveCategories();
        } catch (error) {
            console.error('统计分类设备数量失败:', error);
        }
        },
        
        // 获取设备列表
        getDeviceList() {
        try {
            let list = this.getAllDevices();
            
            if (list.length === 0) {
            // 初始化默认设备数据
            const defaultDevices = this.getDefaultDevices();
            localStorage.setItem(LOCAL_DEVICE_KEY, JSON.stringify(defaultDevices));
            localStorage.setItem('device_id_counter', '100');
            list = defaultDevices;
            }
            
            // 重新统计分类数量
            this.recalculateCategoryCounts();
            
            // 搜索过滤逻辑
            const keyword = this.searchForm.keyword.toLowerCase();
            
            if (keyword) {
            list = list.filter(item => 
                (item.code && item.code.toLowerCase().includes(keyword)) || 
                (item.name && item.name.toLowerCase().includes(keyword)) ||
                (item.brand && item.brand.toLowerCase().includes(keyword)) ||
                (item.model && item.model.toLowerCase().includes(keyword))
            );
            }
            
            this.deviceList = list;
            this.pagination.total = list.length;
            
            // 更新统计信息
            this.getDeviceStats();
        } catch (error) {
            console.error('获取设备列表失败:', error);
            this.$message.error('获取设备列表失败');
        }
        },
        
        // 获取默认设备数据（修复版，确保分类ID匹配）
        getDefaultDevices() {
        return [
            {
            id: 1,
            code: 'EQ001',
            name: '数控车床',
            manufacturer: 'DMG MORI',
            model: 'NLX 2500',
            supplier: '精密机床供应商',
            productionDate: '2022-03-15',
            serviceLife: 10,
            depreciationMethod: 'straightLine',
            location: '1号车间A区',
            status: 'enabled',
            useStatus: 'using',
            brand: 'DMG MORI',
            purchasePrice: 250000,
            categoryId: 1,
            subCategoryId: 11,
            extendProps: {
                '功率': '11KW',
                '主轴转速': '50-4500rpm',
                '加工精度': '±0.005mm'
            }
            },
            {
            id: 2,
            code: 'EQ002',
            name: '加工中心',
            manufacturer: '沈阳机床',
            model: 'VMC850',
            supplier: '工业设备供应商',
            productionDate: '2023-05-12',
            serviceLife: 10,
            depreciationMethod: 'straightLine',
            location: '一号车间B区',
            status: 'enabled',
            useStatus: 'idle',
            brand: '沈阳机床',
            purchasePrice: 180000,
            categoryId: 1, 
            subCategoryId: 11, 
            extendProps: {
                '功率': '15KW',
                '工作台尺寸': '800×500mm',
                '行程': '850×500×550mm'
            }
            },
            {
            id: 3,
            code: 'EQ003',
            name: '激光切割机',
            manufacturer: '大族激光',
            model: 'HL-W3000',
            supplier: '激光设备供应商',
            productionDate: '2023-08-20',
            serviceLife: 8,
            depreciationMethod: 'accelerated',
            location: '二号车间A区',
            status: 'fault',
            useStatus: 'stopped',
            brand: '大族激光',
            purchasePrice: 320000,
            categoryId: 1, 
            subCategoryId: 12,
            extendProps: {
                '功率': '3000W',
                '切割厚度': '0.5-25mm',
                '工作台尺寸': '1500×3000mm'
            }
            },
            {
            id: 4,
            code: 'EQ004',
            name: '三坐标测量仪',
            manufacturer: '海克斯康',
            model: 'GLOBAL S',
            supplier: '精密检测设备商',
            productionDate: '2022-11-05',
            serviceLife: 15,
            depreciationMethod: 'straightLine',
            location: '检测室',
            status: 'enabled',
            useStatus: 'using',
            brand: '海克斯康',
            purchasePrice: 450000,
            categoryId: 2,
            subCategoryId: 23,
            extendProps: {
                '测量范围': '800×1000×600mm',
                '分辨率': '0.0001mm',
                '精度': '1.8+L/350μm'
            }
            },
            {
            id: 5,
            code: 'EQ005',
            name: '磨床',
            manufacturer: '杭州机床',
            model: 'M7130H',
            supplier: '精密磨床供应商',
            productionDate: '2021-06-18',
            serviceLife: 12,
            depreciationMethod: 'straightLine',
            location: '三号车间A区',
            status: 'disabled',
            useStatus: 'stopped',
            brand: '杭州机床',
            purchasePrice: 98000,
            categoryId: 1, 
            subCategoryId: 11,
            extendProps: {
                '工作台尺寸': '300×1000mm',
                '磨削高度': '400mm',
                '主轴功率': '7.5KW'
            }
            },
            {
            id: 6,
            code: 'EQ006',
            name: '注塑机',
            manufacturer: '海天国际',
            model: 'MA8000/370',
            supplier: '塑料机械供应商',
            productionDate: '2023-02-10',
            serviceLife: 10,
            depreciationMethod: 'accelerated',
            location: '注塑车间',
            status: 'enabled',
            useStatus: 'using',
            brand: '海天国际',
            purchasePrice: 280000,
            categoryId: 1,
            subCategoryId: 13,
            extendProps: {
                '锁模力': '800T',
                '注射量': '3700g',
                '最大开模距离': '1200mm'
            }
            },
            {
            id: 7,
            code: 'EQ007',
            name: '冲床',
            manufacturer: '扬力集团',
            model: 'JH21-110',
            supplier: '冲压设备供应商',
            productionDate: '2022-09-25',
            serviceLife: 10,
            depreciationMethod: 'straightLine',
            location: '冲压车间',
            status: 'enabled',
            useStatus: 'idle',
            brand: '扬力集团',
            purchasePrice: 125000,
            categoryId: 1, 
            subCategoryId: 13,
            extendProps: {
                '公称压力': '110T',
                '滑块行程': '120mm',
                '工作台尺寸': '800×500mm'
            }
            },
            {
            id: 8,
            code: 'EQ008',
            name: '钻床',
            manufacturer: '沈阳机床',
            model: 'Z3050×16',
            supplier: '机床设备供应商',
            productionDate: '2020-12-08',
            serviceLife: 15,
            depreciationMethod: 'straightLine',
            location: '一号车间C区',
            status: 'enabled',
            useStatus: 'using',
            brand: '沈阳机床',
            purchasePrice: 68000,
            categoryId: 1,
            subCategoryId: 11,
            extendProps: {
                '最大钻孔直径': '50mm',
                '主轴行程': '200mm',
                '主轴功率': '4KW'
            }
            },
            {
            id: 9,
            code: 'EQ009',
            name: '空压机',
            manufacturer: '阿特拉斯',
            model: 'GA37VSD',
            supplier: '空气压缩设备商',
            productionDate: '2023-04-18',
            serviceLife: 8,
            depreciationMethod: 'accelerated',
            location: '动力车间',
            status: 'enabled',
            useStatus: 'using',
            brand: '阿特拉斯',
            purchasePrice: 185000,
            categoryId: 3,
            subCategoryId: 32,
            extendProps: {
                '排气量': '6.5m³/min',
                '工作压力': '0.7MPa',
                '电机功率': '37KW'
            }
            },
            {
            id: 10,
            code: 'EQ010',
            name: '输送带',
            manufacturer: '英特诺',
            model: 'TB1000',
            supplier: '输送设备供应商',
            productionDate: '2022-07-22',
            serviceLife: 10,
            depreciationMethod: 'straightLine',
            location: '装配车间',
            status: 'enabled',
            useStatus: 'using',
            brand: '英特诺',
            purchasePrice: 85000,
            categoryId: 3, 
            subCategoryId: 31, 
            extendProps: {
                '输送长度': '25m',
                '带宽': '1000mm',
                '速度': '0.5-2.5m/s'
            }
            }
        ];
        },
        
        // 获取分类名称
        getCategoryName(categoryId, subCategoryId) {
        const category = this.deviceCategories.find(cat => cat.id === categoryId);
        if (!category) return '';
        
        if (subCategoryId) {
            const subCategory = category.children?.find(child => child.id === subCategoryId);
            if (subCategory) {
            return `${category.name} - ${subCategory.name}`;
            }
        }
        
        return category.name;
        },
        
        handleSearch() {
        this.pagination.page = 1;
        this.getDeviceList();
        },
        
        handleReset() {
        this.searchForm = { keyword: '' };
        this.pagination.page = 1;
        this.getDeviceList();
        },
        
        handleSizeChange(size) {
        this.pagination.size = size;
        this.pagination.page = 1;
        this.getDeviceList();
        },
        
        handleCurrentChange(page) {
        this.pagination.page = page;
        },
        
        handleAdd() {
        this.$router.push({ name: 'DeviceForm' });
        },
        
        handleEdit(device) {
        this.$router.push({ name: 'DeviceForm', params: { id: device.id } });
        },
        
        handleDetail(device) {
        this.currentDevice = { ...device };
        
        // 构建基础信息对象
        this.deviceBaseInfo = this.buildDeviceBaseInfo(device);
        
        // 构建扩展信息对象
        this.deviceExtInfo = device.extendProps || {};
        
        this.detailVisible = true;
        },
        
        // 新增分类按钮点击
        handleAddCategory() {
        this.$refs.deviceCategory.handleAddCategory();
        },
        
        // 新增顶级分类
        handleAddCategorySubmit(newCategory) {
        newCategory.count = 0;
        newCategory.children = [];
        this.deviceCategories.push(newCategory);
        this.saveCategories();
        // 重新统计分类数量
        this.recalculateCategoryCounts();
        this.$message.success('新增顶级分类成功');
        },
        
        // 新增子分类
        handleAddChildCategorySubmit({ parentId, child }) {
        const parentIndex = this.deviceCategories.findIndex(cat => cat.id === parentId);
        if (parentIndex !== -1) {
            if (!this.deviceCategories[parentIndex].children) {
            this.deviceCategories[parentIndex].children = [];
            }
            child.count = 0;
            this.deviceCategories[parentIndex].children.push(child);
            this.saveCategories();
            // 重新统计分类数量
            this.recalculateCategoryCounts();
            this.$message.success('新增子分类成功');
        }
        },
        
        // 更新分类
        handleUpdateCategorySubmit(updatedCategory) {
        if (updatedCategory.parentId) {
            // 更新子分类
            const parentIndex = this.deviceCategories.findIndex(cat => cat.id === updatedCategory.parentId);
            if (parentIndex !== -1) {
            const childIndex = this.deviceCategories[parentIndex].children.findIndex(
                child => child.id === updatedCategory.id
            );
            if (childIndex !== -1) {
                // 注意：不能直接修改count字段，设备数量会自动统计
                const originalCount = this.deviceCategories[parentIndex].children[childIndex].count;
                this.deviceCategories[parentIndex].children.splice(childIndex, 1, {
                ...updatedCategory,
                count: originalCount // 保持原有的设备数量
                });
            }
            }
        } else {
            // 更新顶级分类名称
            const categoryIndex = this.deviceCategories.findIndex(cat => cat.id === updatedCategory.id);
            if (categoryIndex !== -1) {
            this.deviceCategories[categoryIndex].name = updatedCategory.name;
            this.deviceCategories[categoryIndex].description = updatedCategory.description;
            }
        }
        this.saveCategories();
        this.$message.success('更新分类成功');
        },

        // 删除分类
        handleDeleteCategorySubmit({ parentId, childId }) {
        const parentIndex = this.deviceCategories.findIndex(cat => cat.id === parentId);
        
        if (parentIndex !== -1) {
            const childIndex = this.deviceCategories[parentIndex].children.findIndex(
            child => child.id === childId
            );
            
            if (childIndex !== -1) {
            const childCategory = this.deviceCategories[parentIndex].children[childIndex];
            const devices = this.getAllDevices();
            const hasDevices = devices.some(device => device.subCategoryId === childId);
            
            if (hasDevices) {
                this.$message.warning(`分类 "${childCategory.name}" 下有设备，无法删除。请先转移或删除相关设备。`);
                return;
            }

            this.$confirm(`确定要删除分类 "${childCategory.name}" 吗？`, '删除确认', {
                type: 'warning',
                confirmButtonText: '确定',
                cancelButtonText: '取消'
            }).then(() => {
                this.deviceCategories[parentIndex].children.splice(childIndex, 1);
                this.saveCategories();
                // 重新统计分类数量
                this.recalculateCategoryCounts();
                this.$message.success(`分类 "${childCategory.name}" 删除成功`);
            }).catch(() => {
                this.$message.info('已取消删除');
            });
            }
        }
        },

        buildDeviceBaseInfo(device) {
        return {
            '设备编码': device.code,
            '设备名称': device.name,
            '品牌': device.brand,
            '型号': device.model,
            '生产厂家': device.manufacturer,
            '供应商': device.supplier,
            '生产日期': device.productionDate,
            '使用年限': `${device.serviceLife}年`,
            '折旧方式': device.depreciationMethod === 'straightLine' ? '直线折旧法' : '加速折旧法',
            '位置': device.location,
            '设备状态': this.formatStatus(device.status),
            '使用状态': this.formatUseStatus(device.useStatus),
            '购买价格': device.purchasePrice ? `¥${device.purchasePrice.toLocaleString()}` : '无',
            '所属分类': this.getCategoryName(device.categoryId, device.subCategoryId)
        };
        },
        
        handleDelete(device) {
        this.$confirm(`确定要删除设备 ${device.name} (${device.code}) 吗？`, '删除确认', {
            type: 'warning',
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            customClass: 'delete-confirm'
        }).then(() => {
            try {
            const devices = this.getAllDevices();
            const index = devices.findIndex(item => item.id === device.id);
            
            if (index !== -1) {
                devices.splice(index, 1);
                localStorage.setItem(LOCAL_DEVICE_KEY, JSON.stringify(devices));
                
                // 重新统计分类数量
                this.recalculateCategoryCounts();
                
                // 重新应用搜索过滤
                this.deviceList = devices.filter(item => {
                const keyword = this.searchForm.keyword.toLowerCase();
                if (keyword) {
                    return (item.code && item.code.toLowerCase().includes(keyword)) || 
                            (item.name && item.name.toLowerCase().includes(keyword)) ||
                            (item.brand && item.brand.toLowerCase().includes(keyword)) ||
                            (item.model && item.model.toLowerCase().includes(keyword));
                }
                return true;
                });
                
                this.pagination.total = this.deviceList.length;
                this.getDeviceStats();
                
                this.$message.success('删除成功');
            }
            } catch (error) {
            console.error('删除设备失败:', error);
            this.$message.error('删除设备失败');
            }
        }).catch(() => {
            this.$message.info('已取消删除');
        });
        },
        
        getStatusColor(status) {
        const colors = {
            enabled: '#67c23a',
            fault: '#e6a23c',
            disabled: '#f56c6c'
        };
        return colors[status] || '#909399';
        },
        
        getUseStatusColor(useStatus) {
        const colors = {
            using: '#409eff',
            idle: '#909399',
            stopped: '#f56c6c'
        };
        return colors[useStatus] || '#909399';
        },
        
        formatStatus(status) {
        const statusMap = {
            enabled: '启用',
            fault: '故障',
            disabled: '停用'
        };
        return statusMap[status] || '未知';
        },
        
        formatUseStatus(useStatus) {
        const useStatusMap = {
            using: '使用中',
            idle: '空闲',
            stopped: '停止'
        };
        return useStatusMap[useStatus] || '未知';
        }
    }
}
</script>

<template>
    <div class="device-manage-page">
        <!-- 统计卡片 -->
        <DeviceStatCard :stats="deviceStats" />

        <!-- 设备分类管理 -->
        <div class="category-management">
        <div class="category-header">
            <h2>设备分类管理</h2>
            <el-button 
            type="primary" 
            icon="el-icon-plus" 
            class="btn-large"
            @click="handleAddCategory"
            >
            新增分类
            </el-button>
        </div>
        <DeviceCategory 
            ref="deviceCategory"
            :categories="deviceCategories" 
            @add-category="handleAddCategorySubmit"
            @add-child-category="handleAddChildCategorySubmit"
            @update-category="handleUpdateCategorySubmit"
            @delete-category="handleDeleteCategorySubmit"
        />
        </div>

        <!-- 搜索筛选区 -->
        <div class="search-filter">
        <el-input
            placeholder="搜索设备编码、名称、品牌、型号..."
            v-model="searchForm.keyword"
            clearable
            prefix-icon="el-icon-search"
            style="width: 100%; margin-right: 16px;"
            class="search-input-large"
            @keyup.enter.native="handleSearch"
        />
        <el-button type="primary" icon="el-icon-search" @click="handleSearch" class="btn-large">搜索</el-button>
        <el-button icon="el-icon-refresh" @click="handleReset" class="btn-large">重置</el-button>
        </div>

        <!-- 设备列表（卡片式） -->
        <el-card shadow="hover" class="device-list-card">
        <div slot="header" class="card-header">
            <h2>设备列表 (共{{ pagination.total }}台)</h2>
            <el-button type="primary" icon="el-icon-plus" @click="handleAdd" class="btn-large">新增设备</el-button>
        </div>

        <!-- 卡片式设备列表 -->
        <div class="device-card-list">
            <div 
            v-for="device in paginatedDeviceList" 
            :key="device.id" 
            class="device-card"
            >
            <!-- 设备名称与状态 -->
            <div class="device-header">
                <div class="device-info">
                <h3 class="device-name">{{ device.name }}</h3>
                <span class="device-code">{{ device.code }}</span>
                <div class="device-category">
                    <el-tag size="small" v-if="getCategoryName(device.categoryId, device.subCategoryId)">
                    {{ getCategoryName(device.categoryId, device.subCategoryId) }}
                    </el-tag>
                </div>
                </div>
                <div class="device-status">
                <el-tag 
                    :style="{ backgroundColor: getStatusColor(device.status) }" 
                    size="medium"
                    class="status-tag"
                >
                    {{ formatStatus(device.status) }}
                </el-tag>
                <el-tag 
                    :style="{ backgroundColor: getUseStatusColor(device.useStatus) }" 
                    size="medium"
                    class="status-tag"
                >
                    {{ formatUseStatus(device.useStatus) }}
                </el-tag>
                </div>
            </div>

            <!-- 设备基础信息 -->
            <div class="device-meta">
                <div class="meta-item">
                <span class="meta-label">品牌:</span>
                <span class="meta-value">{{ device.brand }}</span>
                </div>
                <div class="meta-item">
                <span class="meta-label">型号:</span>
                <span class="meta-value">{{ device.model }}</span>
                </div>
                <div class="meta-item">
                <span class="meta-label">位置:</span>
                <span class="meta-value">{{ device.location }}</span>
                </div>
                <div class="meta-item">
                <span class="meta-label">使用年限:</span>
                <span class="meta-value">{{ device.serviceLife }}年</span>
                </div>
            </div>

            <!-- 操作按钮 -->
            <div class="device-actions">
                <el-button 
                icon="el-icon-view" 
                @click="handleDetail(device)"
                class="action-btn detail-btn btn-large"
                >
                详情
                </el-button>
                <el-button 
                type="primary" 
                icon="el-icon-edit" 
                @click="handleEdit(device)"
                class="action-btn edit-btn btn-large"
                >
                编辑
                </el-button>
                <el-button 
                type="danger" 
                icon="el-icon-delete" 
                @click="handleDelete(device)"
                class="action-btn delete-btn btn-large"
                >
                删除
                </el-button>
            </div>
            </div>
            
            <!-- 空状态显示 -->
            <div v-if="paginatedDeviceList.length === 0" class="empty-state">
            <el-empty description="暂无设备数据">
                <el-button type="primary" @click="handleAdd">新增设备</el-button>
            </el-empty>
            </div>
        </div>

        <!-- 分页 -->
        <div v-if="pagination.total > 0" class="pagination-section">
            <el-pagination
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="pagination.page"
            :page-sizes="[8, 16, 24]"
            :page-size="pagination.size"
            layout="total, sizes, prev, pager, next, jumper"
            :total="pagination.total"
            class="pagination-large"
            />
        </div>
        </el-card>

        <!-- 设备详情弹窗 -->
        <DetailDialog
        :dialogVisible.sync="detailVisible"
        :dialogTitle="`设备详情 - ${currentDevice?.name}`"
        :baseInfo="deviceBaseInfo"
        :extInfo="deviceExtInfo"
        :coreProps="['设备编码', '设备名称', '设备状态']"
        :relationData="[]"
        :relationCols="[]"
        class="detail-dialog-large"
        />
    </div>
</template>

<style scoped>
.device-manage-page {
    padding: 24px;
    background: #f5f7fa;
    min-height: 100vh;
    font-size: 16px; 
}

.search-filter {
    display: flex;
    align-items: center;
    margin-bottom: 24px;
    padding: 20px;
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.05);
    font-size: 16px;
}

.search-input-large :deep(.el-input__inner) {
    font-size: 16px;
    height: 42px;
    line-height: 42px;
}

.search-input-large :deep(.el-input__prefix) {
    font-size: 18px;
    line-height: 42px;
}

.btn-large {
    font-size: 16px;
    height: 42px;
    padding: 0 20px;
}

/* 分类管理区域 */
.category-management {
    background: #fff;
    border-radius: 8px;
    padding: 20px;
    margin-bottom: 24px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}

.category-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
}

.category-header h2 {
    font-size: 20px;
    font-weight: 600;
    color: #303133;
    margin: 0;
}

/* 设备列表卡片 */
.device-list-card {
    margin-top: 24px;
}

.card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.card-header h2 {
    font-size: 20px;
    font-weight: 600;
    color: #303133;
    margin: 0;
}

/* 空状态样式 */
.empty-state {
    grid-column: 1 / -1;
    text-align: center;
    padding: 40px 20px;
}

.device-card-list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
    gap: 20px;
    margin-top: 20px;
    min-height: 300px;
}

.device-card {
    background: #fff;
    border: 1px solid #e4e7ed;
    border-radius: 8px;
    padding: 24px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.05);
    transition: all 0.3s ease;
}

.device-card:hover {
    border-color: #409eff;
    box-shadow: 0 4px 16px rgba(0,0,0,0.1);
    transform: translateY(-2px);
}

.device-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 20px;
}

.device-info .device-name {
    font-size: 18px;
    font-weight: 600;
    color: #303133;
    margin: 0 0 8px 0;
}

.device-info .device-code {
    font-size: 16px;
    color: #606266;
    font-weight: 500;
}

.device-status {
    display: flex;
    flex-direction: column;
    gap: 5px;
    align-items: flex-end;
}

.status-tag {
    font-size: 14px;
    height: 28px;
    line-height: 26px;
    padding: 0 10px;
    color: white;
    border: none;
}

.device-meta {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    margin-bottom: 24px;
    padding-bottom: 20px;
    border-bottom: 1px dashed #e4e7ed;
}

.meta-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.meta-label {
    font-size: 15px;
    color: #606266;
    font-weight: 500;
}

.meta-value {
    font-size: 15px;
    color: #303133;
    font-weight: 600;
}

.device-actions {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 12px;
}

.action-btn {
    width: 100%;
    border-radius: 6px;
    font-size: 15px;
}

.detail-btn {
    background: #fff;
    color: #303133;
    border: 1px solid #dcdfe6;
}

.edit-btn {
    background: #409eff;
    border-color: #409eff;
    color: white;
}

.delete-btn {
    background: #f56c6c;
    border-color: #f56c6c;
    color: white;
}

.pagination-section {
    margin-top: 20px;
    text-align: right;
}

.pagination-large :deep(.el-pagination__total),
.pagination-large :deep(.el-pagination__jump),
.pagination-large :deep(.el-pagination__sizes) {
    font-size: 16px;
}

.pagination-large :deep(.el-pagination__editor) {
    font-size: 16px;
}

.pagination-large :deep(.el-pagination button) {
    font-size: 16px;
}

.pagination-large :deep(.el-pagination .number) {
    font-size: 16px;
}

.pagination-large :deep(.el-pagination .el-icon) {
    font-size: 18px;
}

.device-category {
    margin-top: 5px;
}

.device-category .el-tag {
    background-color: #f0f9ff;
    border-color: #a0cfff;
    color: #409eff;
    font-size: 12px;
}
</style>