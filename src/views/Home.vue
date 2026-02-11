<script>
// 保持原有的script部分不变
export default {
    name: 'Home',
    data() {
        return {
            themeColor: '#409eff',
            hasUnread: true,
            unreadCount: 3,
            
            // 核心数据卡片
            coreCards: [
                {
                    id: 1,
                    title: '设备状态统计',
                    icon: 'el-icon-s-tools',
                    number: '12 / 15',
                    subTitle: '在用设备 / 设备总数\n故障2台 / 停用1台',
                    path: '/device-manage',
                    filter: 'fault',
                    color: '#409eff',
                    trend: 'up',
                    trendValue: '+2',
                    trendColor: '#67c23a'
                },
                {
                    id: 2,
                    title: '生产计划进度',
                    icon: 'el-icon-s-claim',
                    number: '8 / 12',
                    subTitle: '生产中 / 总计划\n已完成3个 / 已废弃1个',
                    path: '/production-plan',
                    filter: 'processing',
                    color: '#67c23a',
                    trend: 'up',
                    trendValue: '+15%',
                    trendColor: '#67c23a'
                },
                {
                    id: 3,
                    title: '批次完成情况',
                    icon: 'el-icon-s-order',
                    number: '5 / 8',
                    subTitle: '进行中 / 已完成\n待出站2批',
                    path: '/batch-manage',
                    filter: 'processing',
                    color: '#9c27b0',
                    trend: 'down',
                    trendValue: '-1',
                    trendColor: '#f56c6c'
                },
                {
                    id: 4,
                    title: '物料库存预警',
                    icon: 'el-icon-s-goods',
                    number: '3 / 235',
                    subTitle: '低库存 / 正常库存',
                    path: '/material-manage',
                    filter: 'low',
                    color: '#e6a23c',
                    trend: 'stable',
                    trendValue: '正常',
                    trendColor: '#909399'
                },
                {
                    id: 5,
                    title: '工艺路线统计',
                    icon: 'el-icon-s-data',
                    number: '3 / 5',
                    subTitle: '已配置 / 总需配置\n在用3条 / 待分配工序2条',
                    path: '/process-manage',
                    filter: 'configured',
                    color: '#f56c6c',
                    trend: 'up',
                    trendValue: '+1',
                    trendColor: '#67c23a'
                }
            ],
            
            // 模型图谱
            isGraphExpand: true,
            graphLoading: false,
            entityList: [
                { label: '全部', value: 'all', color: '#909399' },
                { label: '设备', value: 'device', color: '#409eff' },
                { label: '物料', value: 'material', color: '#67c23a' },
                { label: '工序', value: 'process', color: '#e6a23c' },
                { label: '工艺', value: 'tech', color: '#9c27b0' }
            ],
            selectEntity: 'all',
            myChart: null,
            currentNode: null,
            isNodeDetailVisible: false,
            
            // 图谱数据
            graphBaseData: {
                all: {
                    nodes: [
                        { id: 1, name: '中心轮零件加工', type: 'tech', properties: { status: 'active' } },
                        { id: 2, name: '粗车', type: 'process', properties: { status: 'active' } },
                        { id: 3, name: '精车', type: 'process', properties: { status: 'active' } },
                        { id: 4, name: '钻孔', type: 'process', properties: { status: 'active' } },
                        { id: 5, name: '打磨', type: 'process', properties: { status: 'pending' } },
                        { id: 6, name: '检测', type: 'process', properties: { status: 'active' } },
                        { id: 7, name: '数控车床001', type: 'device', properties: { status: 'running' } },
                        { id: 8, name: '数控车床002', type: 'device', properties: { status: 'idle' } },
                        { id: 9, name: '钻孔机001', type: 'device', properties: { status: 'maintenance' } },
                        { id: 10, name: '打磨机001', type: 'device', properties: { status: 'running' } },
                        { id: 11, name: '检测仪001', type: 'device', properties: { status: 'running' } },
                        { id: 12, name: '不锈钢圆钢', type: 'material', properties: { status: 'normal' } },
                        { id: 13, name: '切削液', type: 'material', properties: { status: 'low' } },
                        { id: 14, name: '砂纸', type: 'material', properties: { status: 'normal' } }
                    ],
                    links: [
                        { source: 1, target: 2, relation: 'contains' },
                        { source: 1, target: 3, relation: 'contains' },
                        { source: 1, target: 4, relation: 'contains' },
                        { source: 1, target: 5, relation: 'contains' },
                        { source: 1, target: 6, relation: 'contains' },
                        { source: 2, target: 7, relation: 'uses' },
                        { source: 3, target: 8, relation: 'uses' },
                        { source: 4, target: 9, relation: 'uses' },
                        { source: 5, target: 10, relation: 'uses' },
                        { source: 6, target: 11, relation: 'uses' },
                        { source: 2, target: 12, relation: 'consumes' },
                        { source: 2, target: 13, relation: 'consumes' },
                        { source: 5, target: 14, relation: 'consumes' }
                    ]
                }
            },
            
            // 节点详情数据
            nodeProps: {
                1: {
                    name: '中心轮零件加工',
                    type: 'tech',
                    icon: 'el-icon-s-data',
                    status: 'active',
                    description: '中心轮零件的完整加工工艺路线',
                    properties: [
                        { label: '编码', value: 'TECH001', important: true },
                        { label: '创建时间', value: '2026-02-01' },
                        { label: '工序数量', value: '5', important: true },
                        { label: '状态', value: '在用', important: true },
                        { label: '负责人', value: '张三' },
                        { label: '最后更新', value: '2026-02-08' }
                    ],
                    related: [
                        { type: 'process', name: '粗车', id: 2 },
                        { type: 'process', name: '精车', id: 3 },
                        { type: 'process', name: '钻孔', id: 4 }
                    ]
                },
                2: {
                    name: '粗车',
                    type: 'process',
                    icon: 'el-icon-s-operation',
                    status: 'active',
                    description: '粗车加工工序',
                    properties: [
                        { label: '编码', value: 'PROC001', important: true },
                        { label: '关联设备', value: '数控车床001', important: true },
                        { label: '关联物料', value: '不锈钢圆钢、切削液' },
                        { label: '标准工时', value: '2小时' },
                        { label: '状态', value: '运行中', important: true }
                    ],
                    related: [
                        { type: 'device', name: '数控车床001', id: 7 },
                        { type: 'material', name: '不锈钢圆钢', id: 12 },
                        { type: 'material', name: '切削液', id: 13 }
                    ]
                },
                7: {
                    name: '数控车床001',
                    type: 'device',
                    icon: 'el-icon-s-tools',
                    status: 'running',
                    description: '数控车床设备',
                    properties: [
                        { label: '编码', value: 'DEV001', important: true },
                        { label: '型号', value: 'CK6150', important: true },
                        { label: '生产厂家', value: '沈阳机床' },
                        { label: '使用年限', value: '5年/10年' },
                        { label: '状态', value: '生产中', important: true },
                        { label: '负责人', value: '李四' }
                    ],
                    related: [
                        { type: 'process', name: '粗车', id: 2 }
                    ]
                },
                12: {
                    name: '不锈钢圆钢',
                    type: 'material',
                    icon: 'el-icon-s-goods',
                    status: 'normal',
                    description: '不锈钢原材料',
                    properties: [
                        { label: '编码', value: 'MAT001', important: true },
                        { label: '规格', value: 'Φ50×2000mm' },
                        { label: '库存数量', value: '500kg', important: true },
                        { label: '安全库存', value: '100kg' },
                        { label: '供应商', value: '钢铁厂A' },
                        { label: '状态', value: '正常', important: true }
                    ],
                    related: [
                        { type: 'process', name: '粗车', id: 2 }
                    ]
                }
            },
            
            // 最近活动
            recentActivities: [
                { id: 1, type: 'warning', title: '设备异常', content: '钻孔机001出现故障报警', time: '10分钟前', icon: 'el-icon-warning' },
                { id: 2, type: 'success', title: '生产完成', content: '批次B20240208001已完成生产', time: '30分钟前', icon: 'el-icon-success' },
                { id: 3, type: 'info', title: '计划更新', content: '生产计划P20240208已更新', time: '1小时前', icon: 'el-icon-info' },
                { id: 4, type: 'danger', title: '库存预警', content: '切削液库存低于安全线', time: '2小时前', icon: 'el-icon-error' }
            ]
        }
    },
    mounted() {
        this.$nextTick(() => {
            this.initGraphData();
            // 延迟初始化图表，确保DOM已渲染
            setTimeout(() => {
                this.initEcharts();
            }, 100);
        });
        window.addEventListener('resize', this.handleResize);
    },
    beforeDestroy() {
        window.removeEventListener('resize', this.handleResize);
        this.myChart && this.myChart.dispose();
    },
    computed: {
        filteredGraphData() {
            if (this.selectEntity === 'all') {
                return this.graphBaseData.all;
            }
            const data = this.graphBaseData.all;
            return {
                nodes: data.nodes.filter(node => node.type === this.selectEntity),
                links: data.links.filter(link => {
                    const sourceNode = data.nodes.find(n => n.id === link.source);
                    const targetNode = data.nodes.find(n => n.id === link.target);
                    return sourceNode.type === this.selectEntity || targetNode.type === this.selectEntity;
                })
            };
        },
        // 修复：添加 currentNodeColor 计算属性
        currentNodeColor() {
            if (!this.currentNode) return '#909399';
            const entity = this.entityList.find(e => e.value === this.currentNode.type);
            return entity ? entity.color : '#909399';
        },
        // 修复：添加 currentNodeIcon 计算属性
        currentNodeIcon() {
            if (!this.currentNode) return 'el-icon-question';
            return this.currentNode.icon || 'el-icon-question';
        },
        // 修复：添加 currentNodeStatusText 计算属性
        currentNodeStatusText() {
            if (!this.currentNode) return '未知';
            if (this.currentNode.status === 'active' || this.currentNode.status === 'running' || this.currentNode.status === 'normal') {
                return '在用';
            } else {
                return '待用';
            }
        }
    },
    methods: {
        // 修复：添加 handleUser 方法
        handleUser() {
            this.$message.info('个人中心功能预留');
        },
        
        handleResize() {
            this.myChart && this.myChart.resize();
        },
        
        handleNotify() {
            this.$message.success('已查看所有消息');
            this.hasUnread = false;
            this.unreadCount = 0;
        },
        
        handleCardJump(path, filter) {
            this.$router.push({ path, query: { filter } });
        },
        
        initGraphData() {
            // 为节点添加样式配置
            this.graphBaseData.all.nodes.forEach(node => {
                const baseStyle = this.getNodeStyle(node);
                node.itemStyle = baseStyle.itemStyle;
                node.symbol = baseStyle.symbol;
                node.symbolSize = baseStyle.symbolSize;
                node.label = {
                    show: true,
                    position: 'inside',
                    fontSize: 11,
                    color: '#fff',
                    fontWeight: 'bold',
                    padding: [2, 4],
                    overflow: 'break',
                    lineHeight: 14
                };
            });
        },
        
        getNodeStyle(node) {
            const styles = {
                tech: {
                    symbol: 'circle',
                    symbolSize: [50, 50],
                    itemStyle: {
                        color: '#9c27b0',
                        borderColor: '#7b1fa2',
                        borderWidth: 2,
                        shadowColor: 'rgba(156, 39, 176, 0.3)',
                        shadowBlur: 8
                    }
                },
                process: {
                    symbol: 'roundRect',
                    symbolSize: [Math.max(60, node.name.length * 9), 32],
                    itemStyle: {
                        color: '#e6a23c',
                        borderColor: '#d48806',
                        borderRadius: 6,
                        shadowColor: 'rgba(230, 162, 60, 0.3)',
                        shadowBlur: 6
                    }
                },
                device: {
                    symbol: 'rect',
                    symbolSize: [Math.max(70, node.name.length * 10), 30],
                    itemStyle: {
                        color: '#409eff',
                        borderColor: '#1a73e8',
                        borderRadius: 4,
                        shadowColor: 'rgba(64, 158, 255, 0.3)',
                        shadowBlur: 6
                    }
                },
                material: {
                    symbol: 'ellipse',
                    symbolSize: [Math.max(65, node.name.length * 9), 28],
                    itemStyle: {
                        color: '#67c23a',
                        borderColor: '#5daf34',
                        shadowColor: 'rgba(103, 194, 58, 0.3)',
                        shadowBlur: 6
                    }
                }
            };
            
            // 根据状态调整颜色
            const style = styles[node.type];
            if (node.properties?.status) {
                const statusColors = {
                    active: null,
                    running: null,
                    normal: null,
                    idle: '#909399',
                    maintenance: '#f56c6c',
                    pending: '#e6a23c',
                    low: '#f56c6c'
                };
                if (statusColors[node.properties.status]) {
                    style.itemStyle.color = statusColors[node.properties.status];
                }
            }
            
            return style;
        },
        
        initEcharts() {
            // 修复：添加更多的检查
            if (!this.$refs.graphRef) {
                console.warn('图谱容器元素不存在，等待重试...');
                // 如果元素不存在，延迟重试
                setTimeout(() => {
                    this.initEcharts();
                }, 200);
                return;
            }
            
            try {
                this.myChart = this.$echarts.init(this.$refs.graphRef);
                
                const option = {
                    tooltip: {
                        trigger: 'item',
                        formatter: (params) => {
                            if (params.dataType === 'node') {
                                return `<div style="font-weight:bold;margin-bottom:5px">${params.name}</div>
                                        <div>类型：${params.data.type}</div>`;
                            }
                            return '';
                        },
                        backgroundColor: 'rgba(255,255,255,0.95)',
                        borderColor: '#dcdfe6',
                        borderWidth: 1,
                        textStyle: { color: '#333' }
                    },
                    series: [{
                        type: 'graph',
                        layout: 'force',
                        force: {
                            repulsion: 300,
                            edgeLength: 150,
                            gravity: 0.1,
                            friction: 0.6
                        },
                        roam: true,
                        draggable: true,
                        focusNodeAdjacency: true,
                        edgeSymbol: ['none', 'arrow'],
                        edgeSymbolSize: 8,
                        data: this.filteredGraphData.nodes,
                        links: this.filteredGraphData.links,
                        lineStyle: {
                            color: '#dcdfe6',
                            width: 2,
                            curveness: 0.2
                        },
                        edgeLabel: {
                            show: true,
                            fontSize: 10,
                            color: '#606266',
                            formatter: (params) => {
                                const relations = {
                                    contains: '包含',
                                    uses: '使用',
                                    consumes: '消耗'
                                };
                                return relations[params.data.relation] || '';
                            }
                        },
                        emphasis: {
                            focus: 'adjacency',
                            scale: true,
                            lineStyle: {
                                width: 3,
                                color: this.themeColor
                            },
                            itemStyle: {
                                shadowBlur: 15,
                                shadowColor: 'rgba(0, 0, 0, 0.3)'
                            }
                        },
                        animation: true,
                        animationDuration: 1000,
                        animationEasing: 'cubicOut'
                    }]
                };
                
                this.myChart.setOption(option);
                
                // 点击事件
                this.myChart.on('click', (params) => {
                    if (params.dataType === 'node') {
                        this.handleNodeClick(params.data.id);
                    }
                });
                
                // 双击事件 - 查看详情
                this.myChart.on('dblclick', (params) => {
                    if (params.dataType === 'node') {
                        this.showNodeDetail(params.data.id);
                    }
                });
                
                console.log('ECharts图表初始化成功');
            } catch (error) {
                console.error('ECharts初始化失败:', error);
            }
        },
        
        handleNodeClick(nodeId) {
            this.currentNode = this.nodeProps[nodeId] || null;
            this.isNodeDetailVisible = true;
            
            // 高亮相关节点
            if (this.currentNode && this.currentNode.related) {
                const relatedIds = this.currentNode.related.map(r => r.id) || [];
                const highlightNodes = [nodeId, ...relatedIds];
                
                if (this.myChart) {
                    this.myChart.dispatchAction({
                        type: 'highlight',
                        seriesIndex: 0,
                        dataIndex: this.filteredGraphData.nodes.findIndex(n => highlightNodes.includes(n.id))
                    });
                }
            }
        },
        
        showNodeDetail(nodeId) {
            this.currentNode = this.nodeProps[nodeId] || null;
            if (this.currentNode) {
                this.$message.info(`查看${this.currentNode.name}的详细信息`);
                // 这里可以打开详情弹窗或跳转到详情页
            }
        },
        
        handleEntityChange(val) {
            this.selectEntity = val; 
            this.graphLoading = true;
            this.currentNode = null;
            this.isNodeDetailVisible = false;
            
            setTimeout(() => {
                if (this.myChart) {
                    this.myChart.setOption({
                        series: [{
                            data: this.filteredGraphData.nodes,
                            links: this.filteredGraphData.links
                        }]
                    });
                }
                this.graphLoading = false;
            }, 300);
        },
        
        refreshGraph() {
            this.graphLoading = true;
            setTimeout(() => {
                if (this.myChart) {
                    this.myChart.clear();
                }
                this.initEcharts();
                this.graphLoading = false;
                this.$message.success('图谱已刷新');
            }, 500);
        },
        
        resetGraphView() {
            if (this.myChart) {
                this.myChart.dispatchAction({
                    type: 'restore'
                });
            }
        },
        
        handleActivityClick(activity) {
            this.$message.info(`查看活动详情：${activity.title}`);
        },
        
        // 修复：获取实体颜色的方法
        getEntityColor(type) {
            const entity = this.entityList.find(e => e.value === type);
            return entity ? entity.color : '#909399';
        },
        
        // 修复：获取实体标签的方法
        getEntityLabel(type) {
            const entity = this.entityList.find(e => e.value === type);
            return entity ? entity.label : '未知';
        }
    }
}
</script>

<template>
    <div class="home-page">
        <!-- 核心数据概览区 -->
        <div class="home-core">
            <div class="section-header">
                <h3>核心数据概览</h3>
                <span class="section-subtitle">实时生产数据统计</span>
            </div>
            <div class="core-grid">
                <div 
                    v-for="card in coreCards" 
                    :key="card.id"
                    class="core-card"
                    @click="handleCardJump(card.path, card.filter)"
                >
                    <div class="card-header">
                        <div class="card-icon-wrapper" :style="{ backgroundColor: card.color + '20' }">
                            <i :class="card.icon" class="card-icon" :style="{ color: card.color }"></i>
                        </div>
                        <div class="card-title-wrapper">
                            <h4 class="card-title">{{ card.title }}</h4>
                            <div class="card-trend" :class="card.trend" :style="{ color: card.trendColor }">
                                <i :class="`el-icon-arrow-${card.trend}`"></i>
                                {{ card.trendValue }}
                            </div>
                        </div>
                    </div>
                    <div class="card-content">
                        <div class="number-display">
                            <span class="main-number">{{ card.number.split(' / ')[0] }}</span>
                            <span class="total-number">/ {{ card.number.split(' / ')[1] }}</span>
                        </div>
                        <div class="subtitle-text">{{ card.subTitle }}</div>
                    </div>
                    <div class="card-footer">
                        <span class="view-details">查看详情</span>
                        <i class="el-icon-arrow-right"></i>
                    </div>
                </div>
            </div>
        </div>

        <!-- 模型图谱预览区 -->
        <div class="home-graph">
            <div class="section-header expandable" @click="isGraphExpand = !isGraphExpand">
                <div class="header-left">
                    <h3>模型图谱预览</h3>
                    <span class="section-subtitle">实体关系可视化</span>
                </div>
                <div class="header-right">
                    <el-tag size="small" effect="dark" :color="getEntityColor(selectEntity)">
                        {{ getEntityLabel(selectEntity) }}
                    </el-tag>
                    <i :class="['expand-icon', isGraphExpand ? 'el-icon-arrow-up' : 'el-icon-arrow-down']"></i>
                </div>
            </div>
            
            <el-collapse-transition>
                <div v-show="isGraphExpand" class="graph-container">
                    <!-- 控制面板 -->
                    <div class="graph-controls">
                        <div class="entity-filter">
                            <h4>实体类型筛选</h4>
                            <div class="filter-buttons">
                                <div class="entity-tabs">
                                    <div 
                                        v-for="entity in entityList"
                                        :key="entity.value"
                                        class="entity-tab-item"
                                        :class="{ 'active': selectEntity === entity.value }"
                                        @click="handleEntityChange(entity.value)"
                                        :style="{
                                            borderColor: entity.color,
                                            color: selectEntity === entity.value ? '#fff' : entity.color,
                                            backgroundColor: selectEntity === entity.value ? entity.color : '#fff'
                                        }"
                                    >
                                        <div class="tab-content">
                                            <div class="tab-label">{{ entity.label }}</div>
                                        </div>
                                        <div 
                                            v-if="selectEntity === entity.value"
                                            class="tab-indicator"
                                            :style="{ backgroundColor: entity.color }"
                                        ></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="graph-tools">
                            <el-button size="small" @click="resetGraphView">
                                <i class="el-icon-aim"></i>
                                重置视图
                            </el-button>
                            <el-button size="small" @click="refreshGraph" :loading="graphLoading">
                                <i class="el-icon-refresh"></i>
                                刷新
                            </el-button>
                        </div>
                    </div>

                    <!-- 图谱区域 -->
                    <div class="graph-main">
                        <div class="graph-wrapper">
                            <div 
                                v-loading="graphLoading"
                                element-loading-text="加载图谱中..."
                                class="graph-canvas"
                                ref="graphRef"
                            ></div>
                            <div class="graph-legend">
                                <div class="legend-item" v-for="entity in entityList" :key="entity.value">
                                    <span class="legend-color" :style="{ backgroundColor: entity.color }"></span>
                                    <span class="legend-label">{{ entity.label }}</span>
                                </div>
                            </div>
                        </div>

                        <!-- 节点详情面板 -->
                        <div v-if="isNodeDetailVisible && currentNode" class="node-detail-panel">
                            <div class="detail-header">
                                <h4>节点详情</h4>
                                <el-button 
                                    type="text" 
                                    icon="el-icon-close" 
                                    @click="isNodeDetailVisible = false"
                                ></el-button>
                            </div>
                            <div class="detail-content">
                                <div class="node-header">
                                    <div class="node-icon" :style="{ backgroundColor: currentNodeColor }">
                                        <i :class="currentNodeIcon"></i>
                                    </div>
                                    <div class="node-info">
                                        <h5>{{ currentNode.name }}</h5>
                                        <el-tag 
                                            size="small" 
                                            :type="currentNode.status === 'active' || currentNode.status === 'running' || currentNode.status === 'normal' ? 'success' : 'warning'"
                                        >
                                            {{ currentNodeStatusText }}
                                        </el-tag>
                                    </div>
                                </div>
                                <p class="node-description">{{ currentNode.description }}</p>
                                
                                <div class="properties-section">
                                    <h6>属性信息</h6>
                                    <div class="properties-grid">
                                        <div 
                                            v-for="prop in currentNode.properties"
                                            :key="prop.label"
                                            class="property-item"
                                            :class="{ 'important': prop.important }"
                                        >
                                            <span class="prop-label">{{ prop.label }}</span>
                                            <span class="prop-value">{{ prop.value }}</span>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="related-section" v-if="currentNode.related && currentNode.related.length > 0">
                                    <h6>关联实体</h6>
                                    <div class="related-tags">
                                        <el-tag 
                                            v-for="item in currentNode.related"
                                            :key="item.id"
                                            size="small"
                                            :color="getEntityColor(item.type)"
                                            effect="dark"
                                            class="related-tag"
                                        >
                                            {{ item.name }}
                                        </el-tag>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </el-collapse-transition>
        </div>

        <!-- 最近活动区 -->
        <div class="recent-activities">
            <div class="section-header">
                <h3>最近活动</h3>
                <span class="section-subtitle">系统实时动态</span>
            </div>
            <div class="activities-list">
                <div 
                    v-for="activity in recentActivities"
                    :key="activity.id"
                    class="activity-item"
                    @click="handleActivityClick(activity)"
                >
                    <div class="activity-icon" :class="`icon-${activity.type}`">
                        <i :class="activity.icon"></i>
                    </div>
                    <div class="activity-content">
                        <div class="activity-title">{{ activity.title }}</div>
                        <div class="activity-desc">{{ activity.content }}</div>
                        <div class="activity-time">{{ activity.time }}</div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
:root {
    --theme-color: #409eff;
    --bg-color: #f5f7fa;
    --card-bg: #ffffff;
    --border-color: #e4e7ed;
    --text-primary: #303133;
    --text-secondary: #606266;
    --text-tertiary: #909399;
}

.home-page {
    min-height: 100vh;
    background-color: var(--bg-color);
    display: flex;
    flex-direction: column;
    gap: 24px;
}

/* 核心数据概览区 */
.home-core {
    height: 100%;
    background: var(--card-bg);
    border-radius: 12px;
    padding: 20px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
    transition: box-shadow 0.3s ease;
}

.home-core:hover {
    box-shadow: 0 4px 20px 0 rgba(0, 0, 0, 0.15);
}

.home-core .section-header {
    margin-bottom: 24px;
}

.home-core .section-header h3 {
    font-size: 18px;
    color: var(--text-primary);
    margin: 0 0 8px 0;
}

.home-core .section-header .section-subtitle {
    font-size: 14px;
    color: var(--text-tertiary);
}

.core-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 20px;
}

.core-card {
    border-radius: 12px;
    padding: 24px;
    background: var(--bg-color);
    border: 1px solid var(--border-color);
    cursor: pointer;
    transition: all 0.3s ease;
    display: flex;
    flex-direction: column;
}

.core-card:hover {
    border-color: var(--theme-color);
    transform: translateY(-4px);
    box-shadow: 0 4px 20px 0 rgba(0, 0, 0, 0.15);
}

.core-card:hover .card-footer {
    color: var(--theme-color);
}

.card-header {
    display: flex;
    align-items: center;
    margin-bottom: 20px;
}

.card-icon-wrapper {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 48px;
    height: 48px;
    border-radius: 12px;
    margin-right: 16px;
}

.card-icon {
    font-size: 24px;
}

.card-title-wrapper {
    flex: 1;
}

.card-title {
    font-size: 16px;
    color: var(--text-primary);
    margin: 0 0 4px 0;
}

.card-trend {
    font-size: 12px;
    display: flex;
    align-items: center;
    gap: 4px;
}

.card-trend.up {
    color: #67c23a;
}

.card-trend.down {
    color: #f56c6c;
}

.card-trend.stable {
    color: #909399;
}

.card-content {
    flex: 1;
}

.number-display {
    font-size: 32px;
    font-weight: 700;
    color: var(--text-primary);
    margin-bottom: 12px;
}

.main-number {
    color: var(--theme-color);
}

.total-number {
    font-size: 24px;
    color: var(--text-tertiary);
}

.subtitle-text {
    font-size: 14px;
    color: var(--text-secondary);
    line-height: 1.5;
    white-space: pre-line;
}

.card-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 20px;
    padding-top: 16px;
    border-top: 1px dashed var(--border-color);
    color: var(--text-secondary);
    font-size: 14px;
}

.view-details {
    font-weight: 500;
}

/* 模型图谱预览区 */
.home-graph {
    height: 100%;
    background: var(--card-bg);
    border-radius: 12px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
    overflow: hidden; 
}

.section-header.expandable {
    padding: 20px 24px;
    cursor: pointer;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: linear-gradient(90deg, #f8f9fa 0%, #ffffff 100%);
}

.section-header.expandable:hover {
    background: linear-gradient(90deg, #f1f3f4 0%, #ffffff 100%);
}

.entity-tabs {
    display: flex;
    gap: 12px;
}

.entity-tab-item {
    position: relative;
    min-width: 80px;
    height: 48px;
    border: 2px solid;
    border-radius: 8px;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    font-weight: 500;
    font-size: 14px;
    overflow: hidden;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
    user-select: none;
}

.entity-tab-item:not(.active):hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    background-color: rgba(255, 255, 255, 0.9) !important;
}

.entity-tab-item.active {
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
    transform: translateY(-3px);
    font-weight: 600;
    letter-spacing: 0.2px;
}

.tab-content {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    padding: 0 16px;
    z-index: 1;
}

.tab-label {
    text-align: center;
    line-height: 1.2;
}

.tab-indicator {
    position: absolute;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 60%;
    height: 3px;
    border-radius: 2px 2px 0 0;
    animation: slideUp 0.3s ease;
}

@keyframes slideUp {
    from {
        width: 20%;
        opacity: 0.5;
    }
    to {
        width: 60%;
        opacity: 1;
    }
}


.header-left h3 {
    font-size: 18px;
    color: var(--text-primary);
    margin: 0 0 8px 0;
}

.header-left .section-subtitle {
    font-size: 14px;
    color: var(--text-tertiary);
}

.header-right {
    display: flex;
    align-items: center;
    gap: 16px;
}

.expand-icon {
    font-size: 18px;
    color: var(--text-tertiary);
    transition: transform 0.3s ease;
}

.graph-container {
    padding: 0 24px 24px;
}

.graph-controls {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding: 16px 0;
    border-bottom: 1px solid var(--border-color);
}

.entity-filter h4 {
    font-size: 16px;
    color: var(--text-primary);
    margin: 0 0 12px 0;
}

.filter-buttons {
    display: flex;
    gap: 8px;
}

.graph-tools {
    display: flex;
    gap: 8px;
}

.graph-main {
    display: flex;
    gap: 24px;
    height: 600px;
    position: relative; 
}

.graph-wrapper {
    flex: 1;
    position: relative;
    background: var(--bg-color);
    border-radius: 8px;
    overflow: hidden;
}

.graph-canvas {
    width: 100%;
    height: 100%;
    min-height: 500px;
}

.graph-legend {
    position: absolute;
    top: 16px;
    left: 16px;
    background: rgba(255, 255, 255, 0.9);
    padding: 12px;
    border-radius: 6px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.legend-item {
    display: flex;
    align-items: center;
    margin-bottom: 8px;
}

.legend-item:last-child {
    margin-bottom: 0;
}

.legend-color {
    width: 12px;
    height: 12px;
    border-radius: 2px;
    margin-right: 8px;
}

.legend-label {
    font-size: 12px;
    color: var(--text-secondary);
}

.node-detail-panel {
    width: 320px;
    background: var(--card-bg);
    border-radius: 8px;
    border: 1px solid var(--border-color);
    overflow: hidden;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
    position: absolute;
    right: 0;
    top: 0;
    height: 100%;
    z-index: 10;
    display: flex;
    flex-direction: column;
}

.detail-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px;
    background: linear-gradient(90deg, #f8f9fa 0%, #ffffff 100%);
    border-bottom: 1px solid var(--border-color);
}

.detail-header h4 {
    margin: 0;
    font-size: 16px;
    color: var(--text-primary);
}

.detail-content {
    padding: 16px;
    max-height: 560px;
    overflow-y: auto;
}

.node-header {
    display: flex;
    align-items: center;
    margin-bottom: 16px;
}

.node-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 48px;
    height: 48px;
    border-radius: 12px;
    margin-right: 12px;
    color: white;
    font-size: 20px;
}

.node-info {
    flex: 1;
}

.node-info h5 {
    margin: 0 0 8px 0;
    font-size: 16px;
    color: var(--text-primary);
}

.node-description {
    font-size: 14px;
    color: var(--text-secondary);
    line-height: 1.6;
    margin-bottom: 20px;
    padding-bottom: 16px;
    border-bottom: 1px dashed var(--border-color);
}

.properties-section h6 {
    font-size: 14px;
    color: var(--text-primary);
    margin: 0 0 12px 0;
    font-weight: 500;
}

.properties-grid {
    display: flex;
    flex-direction: column;
}

.property-item {
    display: flex;
    justify-content: space-between;
    padding: 8px 0;
    border-bottom: 1px solid var(--border-color);
}

.property-item:last-child {
    border-bottom: none;
}

.property-item.important .prop-label {
    font-weight: 600;
    color: var(--theme-color);
}

.property-item.important .prop-value {
    font-weight: 600;
    color: var(--text-primary);
}

.prop-label {
    font-size: 14px;
    color: var(--text-secondary);
}

.prop-value {
    font-size: 14px;
    color: var(--text-primary);
}

.related-section h6 {
    font-size: 14px;
    color: var(--text-primary);
    margin: 0 0 12px 0;
    font-weight: 500;
}

.related-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}

.related-tag {
    cursor: pointer;
    transition: transform 0.3s ease;
}

.related-tag:hover {
    transform: translateY(-2px);
}

/* 最近活动区 */
.recent-activities {
    background: var(--card-bg);
    border-radius: 12px;
    padding: 20px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.recent-activities .section-header {
    margin-bottom: 24px;
}

.recent-activities .section-header h3 {
    font-size: 18px;
    color: var(--text-primary);
    margin: 0 0 8px 0;
}

.recent-activities .section-header .section-subtitle {
    font-size: 14px;
    color: var(--text-tertiary);
}

.activities-list {
    display: flex;
    flex-direction: column;
}

.activity-item {
    display: flex;
    align-items: flex-start;
    padding: 16px;
    border-radius: 8px;
    margin-bottom: 12px;
    background: var(--bg-color);
    cursor: pointer;
    transition: all 0.3s ease;
}

.activity-item:hover {
    background: rgba(64, 158, 255, 0.1);
    transform: translateX(4px);
}

.activity-item:last-child {
    margin-bottom: 0;
}

.activity-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border-radius: 8px;
    margin-right: 16px;
    color: white;
    font-size: 18px;
}

.activity-icon.icon-success {
    background-color: #67c23a;
}

.activity-icon.icon-warning {
    background-color: #e6a23c;
}

.activity-icon.icon-danger {
    background-color: #f56c6c;
}

.activity-icon.icon-info {
    background-color: #909399;
}

.activity-content {
    flex: 1;
}

.activity-title {
    font-size: 14px;
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: 4px;
}

.activity-desc {
    font-size: 13px;
    color: var(--text-secondary);
    margin-bottom: 4px;
    line-height: 1.5;
}

.activity-time {
    font-size: 12px;
    color: var(--text-tertiary);
}

/* 响应式设计 */
@media (max-width: 1200px) {
    .core-grid {
        grid-template-columns: repeat(2, 1fr) !important;
    }
    
    .graph-main {
        flex-direction: column;
        height: auto !important;
    }
    
    .graph-wrapper {
        height: 500px;
    }
    
    .node-detail-panel {
        width: 100% !important;
        margin-top: 20px;
    }
}

@media (max-width: 992px) {
    .home-page {
        padding: 12px;
    }
    
    .core-grid {
        grid-template-columns: 1fr !important;
    }
    
    .graph-controls {
        flex-direction: column;
        align-items: flex-start !important;
        gap: 16px;
    }
}

@media (max-width: 768px) {
    .graph-main .graph-wrapper {
        height: 400px !important;
    }
    .entity-tabs {
        flex-wrap: wrap;
        gap: 8px;
        padding: 8px;
    }
    
    .entity-tab-item {
        min-width: 70px;
        height: 44px;
        font-size: 13px;
    }
}

@media (min-width: 1920px) {
    .home-page {
        max-width: 1920px;
        margin: 0 auto;
    }
    
    .core-grid {
        grid-template-columns: repeat(5, 1fr) !important;
    }
}
</style>