<script>
export default {
    name: 'TopNav',
    props: {
        sidebarWidth: {
            type: Number,
            default: 220
        }
    },
    data() {
        return {
            searchKey: '',
            searchLoading: false,
            searchHistory: JSON.parse(localStorage.getItem('searchHistory')) || [],
            searchList: [
                { value: '设备001', path: '/device-manage', type: 'device', icon: 'el-icon-s-tools' },
                { value: '中心轮零件加工工艺', path: '/process-manage', type: 'tech', icon: 'el-icon-s-data' },
                { value: '不锈钢物料', path: '/material-manage', type: 'material', icon: 'el-icon-s-goods' },
                { value: '生产计划005', path: '/production-plan', type: 'plan', icon: 'el-icon-s-claim' },
                { value: '批次003', path: '/batch-manage', type: 'batch', icon: 'el-icon-s-order' }
            ],
            userInfo: {
                name: '管理员',
                avatar: 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png',
                role: '系统管理员'
            }
        };
    },
    computed: {
        // 计算搜索建议
        filteredSuggestions() {
            if (!this.searchKey.trim()) {
                // 显示搜索历史
                return this.searchHistory.slice(0, 5).map(item => ({
                    ...item,
                    isHistory: true
                }));
            }
            
            const keyword = this.searchKey.toLowerCase();
            return this.searchList
                .filter(item => item.value.toLowerCase().includes(keyword))
                .slice(0, 8);
        },
        
        // 计算左侧内边距
        navPadding() {
            return {
                paddingLeft: `${this.sidebarWidth + 24}px`,
                transition: 'padding-left 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
            };
        }
    },
    methods: {
        async querySearch(queryString, cb) {
            if (!queryString) {
                // 显示历史记录
                cb(this.searchHistory.slice(0, 5).map(item => ({
                    ...item,
                    isHistory: true
                })));
                return;
            }
            
            const results = this.searchList.filter(item => 
                item.value.toLowerCase().includes(queryString.toLowerCase())
            );
            
            cb(results);
        },
        
        handleSearchSelect(item) {
            if (item && item.path) {
                // 保存到搜索历史
                this.saveToSearchHistory(item);
                
                // 导航到目标页面
                this.$router.push({
                    path: item.path,
                    query: { search: this.searchKey }
                });
                
                // 清空搜索框
                this.searchKey = '';
            }
        },
        
        saveToSearchHistory(item) {
            const historyItem = {
                value: item.value,
                path: item.path,
                type: item.type,
                timestamp: Date.now()
            };
            
            // 移除重复项
            this.searchHistory = this.searchHistory.filter(
                h => h.value !== item.value
            );
            
            // 添加到历史记录开头
            this.searchHistory.unshift(historyItem);
            
            // 保持最多10条记录
            if (this.searchHistory.length > 10) {
                this.searchHistory.pop();
            }
            
            // 保存到localStorage
            localStorage.setItem('searchHistory', JSON.stringify(this.searchHistory));
        },
        
        clearSearchHistory() {
            this.$confirm('确定清空搜索历史？', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(() => {
                this.searchHistory = [];
                localStorage.removeItem('searchHistory');
                this.$message.success('搜索历史已清空');
            });
        },
        
        handleSearchKeydown(event) {
            if (event.key === 'Enter' && this.searchKey.trim()) {
                this.performSearch();
            }
            
            // ESC键关闭下拉
            if (event.key === 'Escape') {
                this.$refs.searchInput.blur();
            }
        },
        
        performSearch() {
            const filtered = this.filteredSuggestions;
            if (filtered.length > 0) {
                this.handleSearchSelect(filtered[0]);
            } else {
                this.$message.warning('未找到相关结果');
                
                // 保存搜索记录
                const searchItem = {
                    value: this.searchKey,
                    path: '/search-result',
                    type: 'search',
                    timestamp: Date.now()
                };
                this.saveToSearchHistory(searchItem);
            }
        },
        
        handleDropdownCommand(command) {
            switch(command) {
                case 'profile':
                    this.$router.push('/user-center');
                    break;
                case 'logout':
                    this.handleLogout();
                    break;
            }
        },
        
        async handleLogout() {
            try {
                await this.$confirm('确定退出登录？', '提示', {
                    confirmButtonText: '确定',
                    cancelButtonText: '取消',
                    type: 'warning'
                });
                
                this.$message.success('退出成功');
                this.$router.push('/login');
            } catch (error) {
                // 用户取消
            }
        },
        
        handleAvatarClick() {
            this.$router.push('/user-center');
        },
        getItemColor(type) {
            const colorMap = {
                'device': '#409eff',
                'tech': '#9c27b0',
                'material': '#67c23a',
                'plan': '#e6a23c',
                'batch': '#f56c6c',
                'search': '#909399'
            };
            return colorMap[type] || '#909399';
        }
    },
    mounted() {
        // 监听全局快捷键
        document.addEventListener('keydown', (e) => {
            // Ctrl + K 聚焦搜索框
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                this.$refs.searchInput && this.$refs.searchInput.focus();
            }
        });
        
        // 监听侧边栏宽度变化
        this.$bus && this.$bus.$on('sidebar-width-change', (width) => {
            this.$emit('update:sidebarWidth', width);
        });
    },
    beforeDestroy() {
        document.removeEventListener('keydown', this.handleSearchKeydown);
        this.$bus && this.$bus.$off('sidebar-width-change');
    }
};
</script>

<template>
    <div class="top-nav" :style="navPadding">
        <!-- 搜索区域 -->
        <div class="search-container">
            <el-autocomplete
                ref="searchInput"
                v-model="searchKey"
                :fetch-suggestions="querySearch"
                placeholder="搜索设备、工艺、物料..."
                @select="handleSearchSelect"
                @keydown="handleSearchKeydown"
                clearable
                size="medium"
                :trigger-on-focus="false"
                class="search-autocomplete"
            >
                <template #prefix>
                    <i class="el-icon-search"></i>
                </template>
                
                <template #default="{ item }">
                    <div class="search-result-item" :class="{ 'history-item': item.isHistory }">
                        <div class="result-icon">
                            <i 
                                :class="[
                                    item.isHistory ? 'el-icon-time' : item.icon || 'el-icon-document'
                                ]"
                                :style="{ color: getItemColor(item.type) }"
                            ></i>
                        </div>
                        <div class="result-content">
                            <div class="result-title">
                                {{ item.value }}
                                <span v-if="item.isHistory" class="history-label">历史</span>
                            </div>
                        </div>
                    </div>
                </template>
            </el-autocomplete>
        </div>

        <!-- 用户菜单 -->
        <div class="user-area">
            <el-dropdown
                @command="handleDropdownCommand"
                trigger="click"
                class="user-dropdown"
            >
                <div class="user-info">
                    <el-avatar 
                        :size="36"
                        :src="userInfo.avatar"
                        class="user-avatar"
                    >
                        {{ userInfo.name.charAt(0) }}
                    </el-avatar>
                    <div class="user-details">
                        <span class="username">{{ userInfo.name }}</span>
                    </div>
                    <i class="el-icon-arrow-down"></i>
                </div>
                
                <template #dropdown>
                    <el-dropdown-menu>
                        <el-dropdown-item command="profile">
                            <i class="el-icon-user"></i>
                            个人中心
                        </el-dropdown-item>
                        <el-dropdown-item divided command="logout" class="logout-item">
                            <i class="el-icon-switch-button"></i>
                            退出登录
                        </el-dropdown-item>
                    </el-dropdown-menu>
                </template>
            </el-dropdown>
        </div>
    </div>
</template>

<style scoped lang="less">
@nav-height: 64px;
@theme-color: #409eff;
@bg-color: #ffffff;
@border-color: #e4e7ed;
@text-primary: #303133;
@text-secondary: #606266;
@text-tertiary: #909399;
@hover-bg: #f5f7fa;
@transition-speed: 0.3s;

.top-nav {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: @nav-height;
    background: @bg-color;
    border-bottom: 1px solid @border-color;
    position: sticky;
    top: 0;
    z-index: 1000;
    box-sizing: border-box;
    width: 100%;
    padding: 0 24px;

    // 搜索容器
    .search-container {
        flex: 1;
        max-width: 600px;
        margin-right: 24px;

        .search-autocomplete {
            width: 100%;

            :deep(.el-input__inner) {
                height: 40px;
                border-radius: 20px;
                border: 1px solid @border-color;
                background: @hover-bg;
                font-size: 14px;
                transition: all @transition-speed ease;
                padding-left: 40px;
                padding-right: 12px;

                &:focus {
                    border-color: @theme-color;
                    background: #ffffff;
                    box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
                }

                &::placeholder {
                    color: @text-tertiary;
                }
            }

            :deep(.el-input__prefix) {
                left: 12px;
                display: flex;
                align-items: center;

                .el-icon-search {
                    color: @text-tertiary;
                    font-size: 16px;
                }
            }
        }

        // 搜索结果项样式
        .search-result-item {
            display: flex;
            align-items: center;
            padding: 8px 12px;
            cursor: pointer;
            transition: background-color 0.2s;

            &:hover {
                background-color: @hover-bg;
            }

            .result-icon {
                margin-right: 12px;
                width: 24px;
                height: 24px;
                display: flex;
                align-items: center;
                justify-content: center;

                i {
                    font-size: 16px;
                }
            }

            .result-content {
                flex: 1;
                min-width: 0;

                .result-title {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    font-size: 14px;
                    color: @text-primary;
                    font-weight: 500;

                    .history-label {
                        font-size: 11px;
                        color: @text-tertiary;
                        background: @hover-bg;
                        padding: 1px 4px;
                        border-radius: 3px;
                    }
                }
            }
        }
    }

    // 用户区域
    .user-area {
        .user-dropdown {
            .user-info {
                display: flex;
                align-items: center;
                gap: 12px;
                padding: 8px 12px;
                border-radius: 8px;
                cursor: pointer;
                transition: all @transition-speed ease;

                &:hover {
                    background: @hover-bg;
                }

                .user-avatar {
                    border: 2px solid @theme-color;
                    background: linear-gradient(135deg, @theme-color, #67c23a);
                    font-weight: 600;
                    color: #ffffff;
                }

                .user-details {
                    .username {
                        font-size: 14px;
                        font-weight: 600;
                        color: @text-primary;
                    }
                }

                .el-icon-arrow-down {
                    color: @text-tertiary;
                    font-size: 12px;
                }
            }

            :deep(.el-dropdown-menu) {
                border-radius: 8px;
                box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
                border: 1px solid @border-color;
                min-width: 160px;

                .el-dropdown-menu__item {
                    padding: 10px 16px;
                    font-size: 14px;
                    display: flex;
                    align-items: center;
                    gap: 10px;

                    i {
                        font-size: 16px;
                        width: 20px;
                        text-align: center;
                    }
                }

                .logout-item {
                    color: #f56c6c;

                    i {
                        color: #f56c6c;
                    }
                }
            }
        }
    }
}

// 响应式设计
@media (max-width: 992px) {
    .top-nav {
        .search-container {
            max-width: 400px;
            margin-right: 16px;
        }
    }
}

@media (max-width: 768px) {
    .top-nav {
        padding: 0 16px !important;
        height: 56px;

        .search-container {
            margin-right: 12px;
            
            .search-autocomplete {
                :deep(.el-input__inner) {
                    font-size: 13px;
                    padding-left: 36px;
                }
            }
        }
        
        .user-area {
            .user-info {
                .user-details {
                    display: none;
                }
                
                .user-avatar {
                    width: 32px !important;
                    height: 32px !important;
                }
            }
        }
    }
}

@media (max-width: 480px) {
    .top-nav {
        padding: 0 12px !important;
        
        .search-container {
            margin-right: 8px;
            
            .search-autocomplete {
                :deep(.el-input__inner) {
                    font-size: 12px;
                }
            }
        }
    }
}
</style>