const path = require('path');

function resolve(dir) {
    return path.join(__dirname, dir);
}

module.exports = {
    // 项目部署路径
    publicPath: process.env.NODE_ENV === 'production' ? './' : '/',

    // 输出文件目录
    outputDir: 'dist',

    // 静态资源目录
    assetsDir: 'static',

    // 生产环境 sourceMap
    productionSourceMap: false,

    // 开发服务器配置
    devServer: {
        port: 8081,
        host: '0.0.0.0',
        open: true,
        hot: true,
        overlay: {
            warnings: true,
            errors: true
        },
        proxy: {
            // 配置代理（如果需要）
            '/api': {
                target: 'http://localhost:8080',
                changeOrigin: true,
                pathRewrite: {
                    '^/api': ''
                }
            }
        }
    },

    // CSS 相关配置
    css: {
        // 是否将组件中的 CSS 提取至一个独立的 CSS 文件中
        extract: process.env.NODE_ENV === 'production',

        // 是否为 CSS 开启 source map
        sourceMap: process.env.NODE_ENV !== 'production',

        // CSS 预处理器配置
        loaderOptions: {
            // PostCSS 配置
            postcss: {
                postcssOptions: {
                    plugins: [
                        require('postcss-px2rem')({
                            remUnit: 75,
                            propList: ['*'],
                            exclude: /node_modules/
                        })
                    ]
                }
            },

            // Less 配置
            less: {
                lessOptions: {
                    javascriptEnabled: true,
                    // 全局变量
                    modifyVars: {
                        // 可以在这里定义变量
                        'primary-color': '#409eff',
                        'success-color': '#67c23a',
                        'warning-color': '#e6a23c',
                        'danger-color': '#f56c6c',
                        'info-color': '#909399'
                    }
                },
                // 全局导入
                additionalData: `@import "${resolve('src/assets/css/global.less')}";`
            }
        }
    },

    // webpack 配置
    configureWebpack: {
        // 简单的配置方式
        resolve: {
            alias: {
                '@': resolve('src'),
                '@assets': resolve('src/assets'),
                '@components': resolve('src/components'),
                '@views': resolve('src/views'),
                '@utils': resolve('src/utils')
            }
        }
    },

    // 链式配置
    chainWebpack: config => {
        // 可以在这里进行更详细的配置
        config.plugin('html').tap(args => {
            args[0].title = '工业管理系统';
            return args;
        });
    }
};