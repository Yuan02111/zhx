<script>
export default {
    name: 'DetailDialog',
    props: {
        // 弹窗是否显示
        dialogVisible: {
            type: Boolean,
            default: false
        },
        // 弹窗标题
        dialogTitle: {
            type: String,
            default: '数据详情'
        },
        // 基础信息
        baseInfo: {
            type: Object,
            default: () => ({})
        },
        // 扩展信息
        extInfo: {
            type: Object,
            default: () => ({})
        },
        // 关联数据
        relationData: {
            type: Array,
            default: () => []
        },
        // 关联数据列配置
        relationCols: {
            type: Array,
            default: () => []
        },
        // 核心属性
        coreProps: {
            type: Array,
            default: () => []
        }
    },
    computed: {
        // 过滤基础信息，排除状态字段
        filteredBaseInfo() {
            const filtered = {};
            Object.keys(this.baseInfo || {}).forEach(key => {
                if (!key.includes('状态') && !key.includes('购买价格')) {
                    filtered[key] = this.baseInfo[key];
                }
            });
            return filtered;
        },
        showBaseInfoTab() {
            return Object.keys(this.baseInfo || {}).length > 0;
        },
        showExtInfoTab() {
            return Object.keys(this.extInfo || {}).length > 0;
        },
        showRelationTab() {
            return (this.relationData || []).length > 0;
        }
    },
    watch: {
        dialogVisible(val) {
            this.$emit('update:dialogVisible', val);
        }
    },
    methods: {
        closeDialog() {
            this.$emit('update:dialogVisible', false);
        },
        // 根据状态值获取标签样式类名
        getTagClass(status) {
            if (typeof status !== 'string') return '';
            
            if (status === '启用') return 'device-status-enabled';
            if (status === '故障') return 'device-status-fault';
            if (status === '停用') return 'device-status-disabled';
            if (status === '空闲') return 'use-status-idle';
            if (status === '使用中') return 'use-status-using';
            if (status === '停止') return 'use-status-stopped';
            
            return '';
        }
    }
}
</script>

<template>
    <el-dialog
        :title="dialogTitle"
        :visible.sync="dialogVisible"
        width="800px"
        top="20px"
        class="detail-dialog"
        modal-append-to-body
        @close="closeDialog"
    >
        <div class="detail-content">
            <!-- 基础信息卡片 -->
            <div v-if="showBaseInfoTab" class="info-card base-info">
                <div class="card-header">
                    <h3>基础信息</h3>
                </div>
                <div class="card-grid">
                    <!-- 循环过滤后的基础信息 -->
                    <div 
                        class="grid-item" 
                        v-for="(val, key) in filteredBaseInfo" 
                        :key="key"
                    >
                        <div class="item-label">{{ key }}</div>
                        <div class="item-value" :class="{ 'core-item': coreProps.includes(key) }">
                            {{ val || '无' }}
                        </div>
                    </div>
                    
                    <!-- 状态信息单独处理 -->
                    <div class="grid-item status-item" v-if="baseInfo['设备状态']">
                        <div class="item-label">设备状态</div>
                        <div class="item-value">
                            <el-tag 
                                size="small" 
                                :class="['status-tag', getTagClass(baseInfo['设备状态'])]"
                            >
                                {{ baseInfo['设备状态'] }}
                            </el-tag>
                        </div>
                    </div>
                    
                    <div class="grid-item status-item" v-if="baseInfo['使用状态']">
                        <div class="item-label">使用状态</div>
                        <div class="item-value">
                            <el-tag 
                                size="small" 
                                :class="['status-tag', getTagClass(baseInfo['使用状态'])]"
                            >
                                {{ baseInfo['使用状态'] }}
                            </el-tag>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 扩展信息卡片 -->
            <div v-if="showExtInfoTab" class="info-card ext-info">
                <div class="card-header">
                    <h3>扩展信息</h3>
                </div>
                <div class="card-grid">
                    <!-- 循环扩展信息，确保每个元素都有key -->
                    <div 
                        class="grid-item" 
                        v-for="(val, key) in extInfo" 
                        :key="key"
                    >
                        <div class="item-label">{{ key }}</div>
                        <div class="item-value">{{ val || '无' }}</div>
                    </div>
                </div>
            </div>

            <!-- 关联数据卡片 -->
            <div v-if="showRelationTab" class="info-card relation-info">
                <div class="card-header">
                    <h3>关联数据</h3>
                </div>
                <el-table :data="relationData" border stripe style="width: 100%;">
                    <el-table-column 
                        v-for="col in relationCols" 
                        :key="col.prop" 
                        :label="col.label" 
                        :prop="col.prop"
                    ></el-table-column>
                </el-table>
            </div>

            <!-- 无数据提示 -->
            <div v-if="!showBaseInfoTab && !showExtInfoTab && !showRelationTab" class="no-data">
                <el-empty description="暂无数据"></el-empty>
            </div>
        </div>
        
        <div slot="footer" class="dialog-footer">
            <el-button @click="closeDialog">关闭</el-button>
        </div>
    </el-dialog>
</template>

<style scoped lang="less">
.detail-dialog {
    ::v-deep .el-dialog__body {
        padding: 10px 20px;
        max-height: 600px;
        overflow: auto;
    }
    
    .detail-content {
        display: flex;
        flex-direction: column;
        gap: 20px;
    }
    
    .info-card {
        background: #fff;
        border: 1px solid #e4e7ed;
        border-radius: 8px;
        padding: 16px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
        
        .card-header {
            margin-bottom: 16px;
            padding-bottom: 12px;
            border-bottom: 1px solid #f0f0f0;
            
            h3 {
                font-size: 16px;
                font-weight: 600;
                color: #303133;
                margin: 0;
            }
        }
    }
    
    .card-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 16px;
    }
    
    .grid-item {
        display: flex;
        flex-direction: column;
        
        .item-label {
            font-size: 13px;
            color: #606266;
            margin-bottom: 4px;
            font-weight: 500;
        }
        
        .item-value {
            font-size: 14px;
            color: #303133;
            font-weight: 500;
            word-break: break-word;
            
            &.core-item {
                color: #1890ff;
                font-weight: 600;
            }
        }
        
        &.status-item {
            grid-column: span 2;
            display: flex;
            flex-direction: row;
            align-items: center;
            
            .item-label {
                width: 100px;
                margin-bottom: 0;
                font-size: 14px;
                color: #303133;
                font-weight: 600;
            }
            
            .item-value {
                flex: 1;
            }
        }
    }
    
    .status-tag {
        font-size: 12px;
        padding: 0px 10px;
        border-radius: 12px;
        font-weight: 600;
        color: white !important;
        border: none;
        
        // 设备状态颜色
        &.device-status-enabled {
            background-color: #67c23a !important;
        }
        
        &.device-status-fault {
            background-color: #e6a23c !important;
        }
        
        &.device-status-disabled {
            background-color: #f56c6c !important;
        }
        
        // 使用状态颜色
        &.use-status-idle {
            background-color: #909399 !important;
        }
        
        &.use-status-using {
            background-color: #409eff !important;
        }
        
        &.use-status-stopped {
            background-color: #f56c6c !important;
        }
    }
    
    .no-data {
        display: flex;
        align-items: center;
        justify-content: center;
        height: 200px;
    }
}

/* 响应式设计 */
@media (max-width: 768px) {
    .detail-dialog {
        ::v-deep .el-dialog {
            width: 95% !important;
            margin-top: 5vh !important;
        }
        
        .card-grid {
            grid-template-columns: 1fr;
        }
        
        .grid-item.status-item {
            grid-column: span 1;
        }
    }
}
</style>