export function requiredValidate(value) {
    if (!value && value !== 0 && value !== false) {
        return false;
    }
    return true;
}

export function numberValidate(value) {
    if (!/^\d+(\.\d+)?$/.test(value)) {
        return false;
    }
    return true;
}

export function formValidate(formRef) {
    return new Promise((resolve, reject) => {
        formRef.validate((valid) => {
            if (valid) {
                resolve(true);
            } else {
                reject(new Error('表单校验失败，请检查必填项'));
            }
        });
    });
}