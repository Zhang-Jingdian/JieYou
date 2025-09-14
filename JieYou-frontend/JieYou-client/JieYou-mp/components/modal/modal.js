// 弹窗组件
Component({
  /**
   * 组件的属性列表
   */
  properties: {
    // 是否显示弹窗
    show: {
      type: Boolean,
      value: false
    },
    // 弹窗标题
    title: {
      type: String,
      value: ''
    },
    // 弹窗内容
    content: {
      type: String,
      value: ''
    },
    // 确认按钮文本
    confirmText: {
      type: String,
      value: '确定'
    },
    // 取消按钮文本
    cancelText: {
      type: String,
      value: '取消'
    },
    // 是否显示取消按钮
    showCancel: {
      type: Boolean,
      value: true
    },
    // 是否显示关闭按钮
    showClose: {
      type: Boolean,
      value: true
    },
    // 点击遮罩是否关闭
    maskClosable: {
      type: Boolean,
      value: true
    },
    // 弹窗类型：alert, confirm, custom
    type: {
      type: String,
      value: 'alert'
    },
    // 弹窗尺寸：small, medium, large
    size: {
      type: String,
      value: 'medium'
    },
    // 确认按钮颜色
    confirmColor: {
      type: String,
      value: '#667eea'
    },
    // 取消按钮颜色
    cancelColor: {
      type: String,
      value: '#999999'
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    
  },

  /**
   * 组件的方法列表
   */
  methods: {
    // 点击遮罩
    onMaskTap() {
      if (this.data.maskClosable) {
        this.hide();
        this.triggerEvent('cancel');
      }
    },

    // 点击关闭按钮
    onClose() {
      this.hide();
      this.triggerEvent('close');
    },

    // 点击确认按钮
    onConfirm() {
      this.triggerEvent('confirm');
      if (this.data.type !== 'custom') {
        this.hide();
      }
    },

    // 点击取消按钮
    onCancel() {
      this.hide();
      this.triggerEvent('cancel');
    },

    // 显示弹窗
    show(options = {}) {
      const { title, content, confirmText, cancelText, showCancel, type } = options;
      this.setData({
        show: true,
        ...(title !== undefined && { title }),
        ...(content !== undefined && { content }),
        ...(confirmText && { confirmText }),
        ...(cancelText && { cancelText }),
        ...(showCancel !== undefined && { showCancel }),
        ...(type && { type })
      });
    },

    // 隐藏弹窗
    hide() {
      this.setData({
        show: false
      });
    },

    // 阻止事件冒泡
    preventTap() {
      // 阻止点击事件冒泡到遮罩层
    }
  },

  /**
   * 组件生命周期
   */
  lifetimes: {
    attached() {
      // 组件实例被放到页面节点树后执行
    },
    
    detached() {
      // 组件实例被从页面节点树移除后执行
    }
  }
});