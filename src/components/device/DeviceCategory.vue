<script>
export default {
    name: 'DeviceCategory',
    props: {
        categories: {
        type: Array,
        default: () => []
        }
    },
    data() {
        return {
        activeCategory: '',
        categoryDialogVisible: false,
        saveLoading: false,
        isEditing: false,
        categoryFormData: {
            id: null,
            name: '',
            parentId: null,
            description: '',
            count: 0
        },
        categoryRules: {
            name: [
            { required: true, message: '分类名称不能为空', trigger: 'blur' },
            { min: 2, max: 20, message: '长度在 2 到 20 个字符', trigger: 'blur' }
            ]
        }
        }
    },
    computed: {
        dialogTitle() {
        return this.isEditing ? '编辑分类' : '新增分类'
        }
    },
    methods: {
        // 打开新增分类对话框
        handleAddCategory() {
        this.isEditing = false
        this.categoryFormData = {
            id: null,
            name: '',
            parentId: null,
            description: '',
            count: 0
        }
        this.categoryDialogVisible = true
        },
        
        // 打开编辑分类对话框
        handleEditCategory(row) {
        this.isEditing = true
        
        // 找出子分类对应的父分类ID
        let parentId = null
        for (const category of this.categories) {
            const child = category.children?.find(c => c.id === row.id)
            if (child) {
            parentId = category.id
            break
            }
        }
        
        this.categoryFormData = {
            id: row.id,
            name: row.name,
            parentId: parentId,
            description: row.description || '',
            count: row.count || 0
        }
        this.categoryDialogVisible = true
        },
        
        // 保存分类
        saveCategory() {
        this.$refs.categoryForm.validate((valid) => {
            if (!valid) {
            return
            }
            
            this.saveLoading = true
            
            // 模拟API调用
            setTimeout(() => {
            if (this.isEditing) {
                // 编辑分类
                this.$emit('update-category', this.categoryFormData)
                this.$message.success('编辑分类成功')
            } else {
                // 新增分类
                const newCategory = {
                id: Date.now(), // 实际项目中应由后端生成
                name: this.categoryFormData.name,
                description: this.categoryFormData.description,
                count: 0 // 新分类设备数量为0
                }
                
                if (this.categoryFormData.parentId) {
                // 新增子分类
                this.$emit('add-child-category', {
                    parentId: this.categoryFormData.parentId,
                    child: newCategory
                })
                } else {
                // 新增顶级分类
                newCategory.children = []
                this.$emit('add-category', newCategory)
                }
                
                this.$message.success('新增分类成功')
            }
            
            this.saveLoading = false
            this.categoryDialogVisible = false
            }, 500)
        })
        },
        
        // 删除分类
        handleDeleteCategory(childId, parentCategory) {
        this.$confirm('确定要删除该分类吗？', '提示', {
            type: 'warning',
            confirmButtonText: '确定',
            cancelButtonText: '取消'
        }).then(() => {
            this.$emit('delete-category', {
            parentId: parentCategory.id,
            childId: childId
            })
        }).catch(() => {
            this.$message.info('已取消删除')
        })
        },
        
        // 对话框关闭时的处理
        handleDialogClose() {
        this.$refs.categoryForm.resetFields()
        }
    }
}
</script>

<template>
    <div>
        <!-- 分类卡片 -->
        <el-card shadow="hover" class="category-card">
        <el-collapse v-model="activeCategory" accordion class="category-collapse">
            <el-collapse-item 
            v-for="category in categories" 
            :key="category.id" 
            :title="`${category.name}（${category.count}台）`" 
            :name="category.id"
            >
            <div v-for="child in category.children" :key="child.id" class="category-item">
                <span>{{ child.name }}（{{ child.count }}台）</span>
                <div class="category-actions">
                <el-button size="mini" icon="el-icon-edit" @click="handleEditCategory(child)">编辑</el-button>
                <el-button size="mini" icon="el-icon-delete" type="danger" @click="handleDeleteCategory(child.id, category)">删除</el-button>
                </div>
            </div>
            </el-collapse-item>
        </el-collapse>
        </el-card>

        <!-- 新增/编辑分类对话框 -->
        <el-dialog
        :title="dialogTitle"
        :visible.sync="categoryDialogVisible"
        width="500px"
        @close="handleDialogClose"
        >
        <el-form 
            ref="categoryForm" 
            :model="categoryFormData" 
            :rules="categoryRules"
            label-width="80px"
        >
            <el-form-item label="分类名称" prop="name">
            <el-input 
                v-model="categoryFormData.name" 
                placeholder="请输入分类名称"
                clearable
            />
            </el-form-item>
            
            <el-form-item label="父级分类" prop="parentId">
            <el-select 
                v-model="categoryFormData.parentId" 
                placeholder="请选择父级分类"
                style="width: 100%"
                clearable
                :disabled="isEditing"
            >
                <el-option 
                v-for="category in categories.filter(cat => cat.id !== 4)" 
                :key="category.id" 
                :label="category.name" 
                :value="category.id"
                />
                <el-option label="无（顶级分类）" :value="null" />
            </el-select>
            <div v-if="isEditing" style="font-size: 12px; color: #999; margin-top: 5px;">
                注意：编辑模式下不能修改父级分类
            </div>
            </el-form-item>
            
            <el-form-item label="分类描述">
            <el-input
                v-model="categoryFormData.description"
                type="textarea"
                :rows="3"
                placeholder="请输入分类描述（可选）"
                maxlength="200"
                show-word-limit
            />
            </el-form-item>

            <el-form-item label="设备数量">
            <el-input
                :value="categoryFormData.count || 0"
                disabled
                placeholder="设备数量自动统计"
            />
            <div style="font-size: 12px; color: #999; margin-top: 5px;">
                注意：设备数量根据实际设备数据自动统计，不可手动修改
            </div>
            </el-form-item>
        </el-form>
        
        <span slot="footer" class="dialog-footer">
            <el-button @click="categoryDialogVisible = false">取 消</el-button>
            <el-button 
            type="primary" 
            @click="saveCategory"
            :loading="saveLoading"
            >
            确 定
            </el-button>
        </span>
        </el-dialog>
    </div>
</template>

<style scoped>
.category-card {
    margin-bottom: 24px;
}

.category-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 20px;
    border-bottom: 1px dashed #e4e7ed;
}
.category-item:last-child {
    border-bottom: none;
}

.category-collapse /deep/ .el-collapse-item__header {
    font-size: 16px !important;
    font-weight: bold !important;
    color: #303133;
}

.category-collapse /deep/ .el-collapse-item__content {
    padding-bottom: 0px !important; 
}

.category-actions {
    display: flex;
    gap: 8px;
}
</style>