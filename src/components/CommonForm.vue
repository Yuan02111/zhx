<script>
export default {
    name: 'CommonForm',
    props: {
        formItems: {
            type: Array,
            required: true
        },
        // 表单初始数据
        initForm: {
            type: Object,
            default: () => ({})
        },
        // 标签位置：left/top
        labelPosition: {
            type: String,
            default: 'left',
            validator: (val) => ['left', 'top'].includes(val)
        },
        // 标签宽度（labelPosition为left时生效）
        labelWidth: {
            type: String,
            default: '120px'
        }
    },
    data() {
        return {
        formData: {},
        formRules: {}
        }
    },
    watch: {
        initForm: {
            handler(val) {
                this.formData = { ...val }
                this.initRules()
            },
            immediate: true,
            deep: true
        }
    },
    methods: {
        // 初始化表单校验规则
        initRules() {
            const rules = {}
            this.formItems.forEach(item => {
                if (item.required) {
                rules[item.prop] = [
                    { required: true, message: `请填写/选择${item.label}`, trigger: item.type === 'switch' ? 'change' : 'blur' }
                ]
                // 数字校验（库存、年限等）
                if (item.type === 'number') {
                    rules[item.prop].push({ validator: this.numberCheck, trigger: 'blur' })
                }
                }
            })
            this.formRules = rules
        },
        // 数字校验方法
            numberCheck(rule, value, callback) {
            if (!this.$validate.numberValidate(value)) {
                callback(new Error('请输入有效数字'))
            } else {
                callback()
            }
        },
        // 关联字段搜索
        handleRelationSearch(query, cb, list) {
            const results = query ? list.filter(item => item.includes(query)) : []
            cb(results.map(item => ({ value: item })))
        },
        // 提交表单（前置校验）
        async handleSubmit() {
            try {
                await this.$validate.formValidate(this.$refs.formRef)
                this.$emit('submit', this.formData)
                this.$message.success('表单提交成功')
            } catch (err) {
                this.$message.error(err.message)
            }
        },
        // 重置表单
        handleReset() {
            this.$refs.formRef.resetFields()
            this.formData = { ...this.initForm }
            this.$emit('reset')
        }
    }
}
</script>

<template>
    <el-form
        ref="formRef"
        :model="formData"
        :label-position="labelPosition"
        :label-width="labelWidth"
        class="common-form"
        :rules="formRules"
    >
        <!-- 自定义表单项 -->
        <el-form-item
            v-for="item in formItems"
            :key="item.prop"
            :label="item.label"
            :prop="item.prop"
            :required="item.required"
        >
        <!-- 输入框 -->
        <el-input v-if="item.type === 'input'" v-model="formData[item.prop]" :placeholder="`请输入${item.label}`" clearable></el-input>
        <!-- 数字输入框 -->
        <el-input-number v-if="item.type === 'number'" v-model="formData[item.prop]" :min="item.min || 0" clearable></el-input-number>
        <!-- 开关（启用/停用） -->
        <el-switch v-if="item.type === 'switch'" v-model="formData[item.prop]" active-text="启用" inactive-text="停用" active-color="@enable-color" inactive-color="@disable-color"></el-switch>
        <!-- 下拉框（状态类） -->
        <el-select v-if="item.type === 'select'" v-model="formData[item.prop]" :placeholder="`请选择${item.label}`" clearable>
            <el-option v-for="opt in item.options" :key="opt.value" :label="opt.label" :value="opt.value"></el-option>
        </el-select>
        <!-- 关联搜索选择（关联设备/工艺等） -->
        <el-autocomplete
            v-if="item.type === 'relation'"
            v-model="formData[item.prop]"
            :fetch-suggestions="(query, cb) => handleRelationSearch(query, cb, item.relationList)"
            placeholder="`请搜索选择${item.label}`"
            clearable
        ></el-autocomplete>
        </el-form-item>
        <!-- 提交/重置按钮 -->
        <el-form-item class="form-btn">
        <el-button type="primary" @click="handleSubmit">提交</el-button>
        <el-button @click="handleReset">重置</el-button>
        </el-form-item>
    </el-form>
</template>



<style scoped lang="less">
.common-form {
    width: 100%;
    padding: 20px;
    .form-btn {
        margin-top: 20px;
        text-align: center;
    }
    ::v-deep.el-form-item__label {
        &.is-required::before {
        color: @error-color;
        content: '*';
        margin-right: 4px;
        }
    }
}
</style>