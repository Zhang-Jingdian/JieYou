// 错误处理组件
Component({
  /**
   * 组件的属性列表
   */
  properties: {
    // 是否显示错误页面
    show: {
      type: Boolean,
      value: false
    },
    // 错误类型
    type: {
      type: String,
      value: 'network' // network, server, notfound, permission, timeout
    },
    // 错误标题
    title: {
      type: String,
      value: ''
    },
    // 错误描述
    message: {
      type: String,
      value: ''
    },
    // 错误图标
    icon: {
      type: String,
      value: ''
    },
    // 是否显示重试按钮
    showRetry: {
      type: Boolean,
      value: true
    },
    // 重试按钮文本
    retryText: {
      type: String,
      value: '重试'
    },
    // 是否显示返回按钮
    showBack: {
      type: Boolean,
      value: false
    },
    // 返回按钮文本
    backText: {
      type: String,
      value: '返回'
    },
    // 自定义样式类名
    customClass: {
      type: String,
      value: ''
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    // 默认错误配置
    errorConfig: {
      network: {
        title: '网络连接失败',
        message: '请检查网络连接后重试',
        icon: '📡'
      },
      server: {
        title: '服务器错误',
        message: '服务器暂时无法响应，请稍后重试',
        icon: '⚠️'
      },
      notfound: {
        title: '页面不存在',
        message: '您访问的页面不存在或已被删除',
        icon: '🔍'
      },
      permission: {
        title: '权限不足',
        message: '您没有访问此内容的权限',
        icon: '🔒'
      },
      timeout: {
        title: '请求超时',
        message: '请求超时，请检查网络后重试',
        icon: '⏰'
      }
    }
  },

  /**
   * 组件的方法列表
   */
  methods: {
    /**
     * 点击重试按钮
     */
    onRetry() {
      this.triggerEvent('retry', {
        type: this.data.type
      });
    },

    /**
     * 点击返回按钮
     */
    onBack() {
      this.triggerEvent('back', {
        type: this.data.type
      });
    },

    /**
     * 获取错误配置
     */
    getErrorConfig() {
      const { type, title, message, icon } = this.data;
      const config = this.data.errorConfig[type] || this.data.errorConfig.network;
      
      return {
        title: title || config.title,
        message: message || config.message,
        icon: icon || config.icon
      };
    },

    /**
     * 显示错误页面
     */
    show(options = {}) {
      const { type = 'network', title = '', message = '', showRetry = true, showBack = false } = options;
      
      this.setData({
        show: true,
        type,
        title,
        message,
        showRetry,
        showBack
      });
    },

    /**
     * 隐藏错误页面
     */
    hide() {
      this.setData({
        show: false
      });
    }
  },

  /**
   * 组件生命周期
   */
  lifetimes: {
    attached() {
      // 组件实例进入页面节点树时执行
    },
    
    detached() {
      // 组件实例被从页面节点树移除时执行
    }
  }
});