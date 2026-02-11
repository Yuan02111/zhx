<script>
export default {
    name: 'Sidebar',
    data() {
        return {
            isCollapse: false,
            isMobile: false, 
            screenWidth: window.innerWidth,
            defaultActive: '' // 添加一个响应式的默认激活项
        }
    },
    computed: {
        validRoutes() {
            return this.$router.options.routes.filter(route => {
                return route.meta && route.meta.title && route.meta.sideShow === true;
            });
        },
        sidebarWidth() {
            if (this.isMobile && this.isCollapse) {
                return 0;
            }
            return this.isCollapse ? 64 : 220;
        }
    },
    watch: {
        // 监听路由变化，更新激活的菜单项
        '$route': {
            immediate: true,
            handler(newRoute) {
                this.updateActiveMenu(newRoute);
            }
        }
    },
    methods: {
        toggleCollapse() {
            this.isCollapse = !this.isCollapse;
            const changeData = {
                isCollapse: this.isCollapse,
                width: this.sidebarWidth
            };
            this.$emit('collapse-change', changeData);
            this.$bus && this.$bus.$emit('sidebar-width-change', changeData.width);
            this.$forceUpdate();
        },
        checkScreenSize() {
            this.screenWidth = window.innerWidth;
            if (this.screenWidth < 768) {
                this.isMobile = true;
                this.isCollapse = this.screenWidth < 480 ? true : this.isCollapse;
            } else {
                this.isMobile = false;
            }
            this.$emit('collapse-change', {
                isCollapse: this.isCollapse,
                width: this.sidebarWidth
            });
            this.$bus && this.$bus.$emit('sidebar-width-change', this.sidebarWidth);
        },
        handleSidebarCollapse(changeData) {
            console.log('侧边栏状态变化:', changeData);
            // 根据changeData调整主内容区域
        },
        // 更新激活的菜单项
        updateActiveMenu(route) {
            // 获取当前路由路径
            const currentPath = route.path;
            
            // 尝试匹配当前路由的路径
            let activePath = currentPath;
            
            // 检查当前路径是否在有效路由中
            const isInValidRoutes = this.validRoutes.some(route => {
                return activePath.startsWith(route.path);
            });
            
            // 如果当前路径不在有效路由中，尝试查找匹配的父级路由
            if (!isInValidRoutes) {
                // 检查是否有子路由匹配
                for (const routeItem of this.validRoutes) {
                    if (routeItem.children) {
                        const matchedChild = routeItem.children.find(child => 
                            child.path && currentPath.startsWith(child.path)
                        );
                        if (matchedChild) {
                            activePath = routeItem.path;
                            break;
                        }
                    }
                }
            }
            
            // 设置默认激活项
            this.defaultActive = activePath;
        }
    },
    mounted() {
        // 初始化检测屏幕尺寸
        this.checkScreenSize();
        // 监听窗口大小变化
        window.addEventListener('resize', this.checkScreenSize);
        this.$bus.$on('sidebar-width-change', (width) => {
            // 调整主内容区域的边距
            const mainContent = document.querySelector('.main-content');
            if (mainContent) {
                mainContent.style.marginLeft = width + 'px';
                mainContent.style.transition = 'margin-left 0.3s ease';
            }
        });
        
        // 初始化激活的菜单项
        this.updateActiveMenu(this.$route);
    },
    beforeDestroy() {
        // 移除监听，避免内存泄漏
        window.removeEventListener('resize', this.checkScreenSize);
    }
}
</script>

<template>
    <div 
        class="sidebar" 
        :class="{ 
            'sidebar-collapsed': isCollapse, 
            'mobile': isMobile 
        }"
        :style="{ width: sidebarWidth + 'px' }"
    >
        <div class="collapse-btn" @click="toggleCollapse">
            <div class="top-left" v-if="!isCollapse && !isMobile">
                <h2>工业MiniAPP</h2>
                <p>欢迎，张工</p>
            </div>
            <i 
                :class="isCollapse ? 'el-icon-s-unfold' : 'el-icon-s-fold'"
                class="collapse-icon"
            ></i>
        </div>

        <el-menu
            :default-active="defaultActive"
            class="sidebar-menu"
            :collapse="isCollapse"
            :collapse-transition="false"
            background-color="transparent"
            text-color="#333"
            active-text-color="#007bff"
            router
        >
            <el-menu-item
                v-for="route in validRoutes"
                :key="route.path"
                :index="route.path"
            >
                <i :class="route.meta.icon"></i>
                <span slot="title">{{ route.meta.title }}</span>
            </el-menu-item>
        </el-menu>
    </div>
</template>

<style scoped lang="less">
@sidebar-width: 220px;
@sidebar-collapsed-width: 64px;
@mobile-collapsed-width: 0px;
@primary-color: #007bff;
@bg-color: #f1f2f4;
@hover-bg: #e9ecef;
@transition-speed: 0.3s;

.sidebar {
    width: @sidebar-width;
    height: 100vh;
    background: linear-gradient(180deg, @bg-color 0%, #ffffff 100%);
    position: fixed;
    left: 0;
    top: 0;
    z-index: 99;
    transition: all @transition-speed cubic-bezier(0.4, 0, 0.2, 1);
    box-sizing: border-box;
    overflow: hidden;
    box-shadow: 2px 0 20px rgba(0, 0, 0, 0.05);

    // 遮罩层
    .sidebar-mask {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        z-index: -1;
    }

    &.sidebar-collapsed {
        width: @sidebar-collapsed-width !important;
        box-shadow: 2px 0 12px rgba(0, 0, 0, 0.08);

        .top-left {
            display: none !important;
        }
        
        /deep/ .el-menu.el-menu-collapse {
            width: 100% !important;
            padding: 15px 0 !important;
        }

        /deep/ .el-menu.el-menu-collapse .el-menu-item {
            display: flex !important;
            justify-content: center !important;
            align-items: center !important;
            padding: 0 !important;
            margin: 10px auto !important;
            width: 44px !important;
            height: 44px !important;
            border-radius: 12px !important;
            text-align: center !important;
            background: transparent !important;
            transition: all @transition-speed ease;

            &:hover {
                background: rgba(@primary-color, 0.1) !important;
                transform: translateY(-2px);
            }

            &.is-active {
                background: @primary-color !important;
                box-shadow: 0 4px 12px rgba(@primary-color, 0.3);
                
                .el-menu-item__icon {
                    color: #fff !important;
                }
            }
        }

        /deep/ .el-menu.el-menu-collapse .el-menu-item__icon {
            margin: 0 !important;
            font-size: 20px !important;
            color: #6c757d !important;
            transition: color @transition-speed ease;
        }

        /deep/ .el-menu.el-menu-collapse .el-menu-item__title {
            display: none !important;
        }
    }

    &.mobile {
        z-index: 9999;
        box-shadow: 2px 0 20px rgba(0,0,0,0.15);

        &.sidebar-collapsed {
            width: @mobile-collapsed-width !important;
            box-shadow: none;

            .collapse-btn {
                position: fixed;
                top: 15px;
                left: 15px;
                width: 44px;
                height: 44px;
                border-radius: 12px;
                background: #fff;
                box-shadow: 0 2px 12px rgba(0,0,0,0.1);
                z-index: 10000;
                padding: 0;
                display: flex;
                align-items: center;
                justify-content: center;

                .collapse-icon {
                    font-size: 20px;
                    color: @primary-color;
                }
            }
        }
    }

    .collapse-btn {
        width: 100%;
        height: 80px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 10px;
        border-bottom: 1px solid rgba(233, 236, 239, 0.6);
        cursor: pointer;
        transition: all @transition-speed ease;
        h2 {
            font-size: 22px;
            padding: 0 2px;
        }

        p {
            padding: 5px 30px;
            font-size: 14px;
            color: #6d6666;
        }
        .collapse-icon {
            font-size: 20px;
        }
        &:hover {
            background: @hover-bg;
            
            .collapse-icon {
                color: @primary-color;
                transform: scale(1.1);
            }
        }

        .top-left {
            .app-logo {
                display: flex;
                align-items: center;
                gap: 10px;
                margin-bottom: 8px;

                .logo-icon {
                    font-size: 24px;
                    color: @primary-color;
                }

                h2 {
                    font-size: 20px;
                    font-weight: 700;
                    color: @primary-color;
                    margin: 0;
                    background: linear-gradient(45deg, @primary-color, #00b4d8);
                    -webkit-background-clip: text;
                    background-clip: text; 
                    -webkit-text-fill-color: transparent;
                }
            }
            
            .welcome-text {
                font-size: 14px;
                color: #6c757d;
                font-weight: 500;
            }
        }

        .collapse-icon {
            color: #6c757d;
            transition: all @transition-speed ease;
        }
    }

    .sidebar-menu {
        height: calc(100vh - 80px);
        border-right: none;
        padding-top: 10px;
        overflow-y: auto;
        overflow-x: hidden;

        /deep/ .el-menu {
            background: transparent !important;
        }

        /deep/ .el-menu-item {
            font-weight: 600;
            font-size: 15px;
            text-align: left;
            padding: 0 16px !important;
            height: 48px !important;
            line-height: 48px !important;
            margin: 4px 0;
            border-radius: 8px;
            box-sizing: border-box;
            transition: all @transition-speed ease;

            &:hover {
                background: @hover-bg !important;
                color: @primary-color !important;
                transform: translateX(4px);
                
                .el-menu-item__icon {
                    color: @primary-color !important;
                    transform: scale(1.1);
                }
            }

            &.is-active {
                background: linear-gradient(90deg, rgba(@primary-color, 0.1) 0%, rgba(@primary-color, 0.05) 100%) !important;
                color: @primary-color !important;
                font-weight: 700;
                position: relative;
                
                &::before {
                    content: '';
                    position: absolute;
                    left: 0;
                    top: 50%;
                    transform: translateY(-50%);
                    width: 4px;
                    height: 24px;
                    background: @primary-color;
                    border-radius: 0 4px 4px 0;
                }
            }
        }

        /deep/ .el-menu-item__icon {
            font-size: 18px !important;
            color: #6c757d !important;
            margin-right: 12px !important;
            transition: all @transition-speed ease;
        }
        
        /deep/ .el-submenu {
            .el-submenu__title {
                font-weight: 600;
                font-size: 15px;
                height: 48px;
                line-height: 48px;
                margin: 4px 0;
                border-radius: 8px;
                
                &:hover {
                    background: @hover-bg !important;
                    color: @primary-color !important;
                }
            }
        }
    }
    .sidebar-footer {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        padding: 20px;
        border-top: 1px solid rgba(233, 236, 239, 0.6);
        background: rgba(255, 255, 255, 0.9);
        
        .user-info {
            display: flex;
            align-items: center;
            gap: 12px;
            margin-bottom: 15px;
            
            .user-details {
                display: flex;
                flex-direction: column;
                
                .user-name {
                    font-weight: 600;
                    color: #333;
                    font-size: 14px;
                }
                
                .user-role {
                    font-size: 12px;
                    color: #6c757d;
                }
            }
        }
        
        .logout-btn {
            width: 100%;
            text-align: left;
            color: #6c757d;
            font-weight: 500;
            
            &:hover {
                color: #f56c6c;
            }
            
            i {
                margin-right: 8px;
            }
        }
    }
}

// 滚动条样式
.sidebar-menu::-webkit-scrollbar {
    width: 4px;
}

.sidebar-menu::-webkit-scrollbar-track {
    background: transparent;
}

.sidebar-menu::-webkit-scrollbar-thumb {
    background: rgba(0, 0, 0, 0.1);
    border-radius: 4px;
}

.sidebar-menu::-webkit-scrollbar-thumb:hover {
    background: rgba(0, 0, 0, 0.2);
}

@media (max-width: 768px) {
    .sidebar {
        &:not(.sidebar-collapsed) {
            width: 280px !important;
        }
        
        .collapse-btn {
            height: 70px;
        }
        
        .sidebar-menu {
            height: calc(100vh - 70px);
        }
    }
}

@media (max-width: 480px) {
    .sidebar {
        &:not(.sidebar-collapsed) {
            width: 100vw !important;
        }
        
        .collapse-btn {
            height: 60px;
        }
        
        .sidebar-menu {
            height: calc(100vh - 60px);
        }
        
        /deep/ .el-menu-item {
            font-size: 16px !important;
            height: 50px !important;
            line-height: 50px !important;
        }
        
        /deep/ .el-menu-item__icon {
            font-size: 20px !important;
        }
    }
}

// 暗色主题适配
@media (prefers-color-scheme: dark) {
    .sidebar {
        background: linear-gradient(180deg, #1e1e2e 0%, #2d2d44 100%);
        
        .collapse-btn {
            border-bottom-color: rgba(255, 255, 255, 0.1);
            
            .top-left {
                .welcome-text {
                    color: rgba(255, 255, 255, 0.7);
                }
            }
        }
        
        .sidebar-menu {
            /deep/ .el-menu-item {
                color: rgba(255, 255, 255, 0.8);
                
                &:hover {
                    background: rgba(255, 255, 255, 0.1) !important;
                }
                
                &.is-active {
                    background: rgba(@primary-color, 0.2) !important;
                }
            }
            
            /deep/ .el-menu-item__icon {
                color: rgba(255, 255, 255, 0.7) !important;
            }
        }
        
        .sidebar-footer {
            background: rgba(30, 30, 46, 0.9);
            border-top-color: rgba(255, 255, 255, 0.1);
            
            .user-details {
                .user-name {
                    color: rgba(255, 255, 255, 0.9);
                }
                
                .user-role {
                    color: rgba(255, 255, 255, 0.6);
                }
            }
        }
    }
}
</style>