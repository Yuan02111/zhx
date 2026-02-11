<script>
export default {
    name: 'CommonList',
    props: {
        // 表格列配置：[{label: '名称', prop: 'name', sortable: true, width: 120}]
        tableColumns: {
        type: Array,
        required: true
        },
        // 表格数据
        tableData: {
        type: Array,
        default: () => []
        },
        // 分页信息
        pageInfo: {
        type: Object,
        default: () => ({
            current: 1,
            size: 10,
            total: 0
        })
        }
    },
    data() {
        return {
        selectRows: []  // 勾选的行数据
        }
    },
    methods: {
        // 勾选行变化
        handleSelectChange(val) {
        this.selectRows = val
        this.$emit('select-change', val)
        },
        // 分页大小变化
        handleSizeChange(val) {
        this.$emit('page-change', { type: 'size', value: val })
        },
        // 当前页变化
        handleCurrentChange(val) {
        this.$emit('page-change', { type: 'current', value: val })
        },
        // 编辑
        handleEdit(row) {
        this.$emit('edit', row)
        },
        // 单条软删除（二次确认）
        handleDel(row) {
        this.$confirm('此操作将执行软删除，是否继续?', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
        }).then(() => {
            this.$emit('del', row)
            this.$message.success('软删除成功')
        }).catch(() => {
            this.$message.info('已取消软删除')
        })
        },
        // 批量操作
        handleBatch() {
        if (this.selectRows.length === 0) {
            return this.$message.warning('请选择需要操作的行')
        }
        this.$emit('batch', this.selectRows)
        },
        // 批量软删除（二次确认）
        handleBatchDel() {
        if (this.selectRows.length === 0) {
            return this.$message.warning('请选择需要删除的行')
        }
        this.$confirm('此操作将批量软删除选中数据，是否继续?', '提示', {
            type: 'danger'
        }).then(() => {
            this.$emit('batch-del', this.selectRows)
            this.$message.success('批量软删除成功')
        }).catch(() => {
            this.$message.info('已取消批量软删除')
        })
        }
    }
}
</script>
<template>
    <div class="common-list">
        <!-- 批量操作区 -->
        <div class="batch-op">
        <el-button type="primary" icon="el-icon-check" @click="handleBatch">批量操作</el-button>
        <el-button type="danger" icon="el-icon-delete" @click="handleBatchDel">批量软删除</el-button>
        </div>
        <!-- 数据表格 -->
        <el-table
            :data="tableData"
            border
            stripe
            @selection-change="handleSelectChange"
            style="width: 100%; margin: 10px 0;"
        >
        <!-- 勾选列 -->
        <el-table-column type="selection" width="55"></el-table-column>
        <!-- 自定义列 -->
        <el-table-column
            v-for="col in tableColumns"
            :key="col.prop"
            :prop="col.prop"
            :label="col.label"
            :sortable="col.sortable"
            :width="col.width"
        ></el-table-column>
        <!-- 操作列 -->
        <el-table-column label="操作" width="150">
            <template slot-scope="scope">
            <el-button size="mini" type="primary" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button size="mini" type="danger" @click="handleDel(scope.row)">软删除</el-button>
            </template>
        </el-table-column>
        </el-table>
        <!-- 分页 -->
        <el-pagination
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="pageInfo.current"
            :page-sizes="[10, 20, 50, 100]"
            :page-size="pageInfo.size"
            layout="total, sizes, prev, pager, next, jumper"
            :total="pageInfo.total"
            style="text-align: right;"
        ></el-pagination>
    </div>
</template>



<style scoped lang="less">
.common-list {
    width: 100%;
    .batch-op {
        display: flex;
        gap: 10px;
        padding: 10px 0;
    }
    }
</style>