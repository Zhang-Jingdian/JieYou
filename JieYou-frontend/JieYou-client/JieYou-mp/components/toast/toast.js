// 消息提示组件
Component({
  /**
   * 组件的属性列表
   */
  properties: {
    // 是否显示
    show: {
      type: Boolean,
      value: false
    },
    // 提示文本
    text: {
      type: String,
      value: ''
    },
    // 提示类型：success, error, warning, info
    type: {
      type: String,
      value: 'info'
    },
    // 显示时长（毫秒）
    duration: {
      type: Number,
      value: 2000
    },
    // 位置：top, center, bottom
    position: {
      type: String,
      value: 'center'
    },
    // 是否显示图标
    showIcon: {
      type: Boolean,
      value: true
    },
    // 自定义图标
    icon: {
      type: String,
      value: ''
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    timer: null
  },

  /**
   * 组件的方法列表
   */
  methods: {
    /**
     * 显示提示
     * @param {Object} options 配置选项
     */
    show(options = {}) {
      const { text, type, duration, position, showIcon, icon } = options;
      
      // 清除之前的定时器
      if (this.data.timer) {
        clearTimeout(this.data.timer);
      }
      
      // 更新数据
      this.setData({
        show: true,
        ...(text !== undefined && { text }),
        ...(type && { type }),
        ...(duration !== undefined && { duration }),
        ...(position && { position }),
        ...(showIcon !== undefined && { showIcon }),
        ...(icon && { icon })
      });
      
      // 设置自动隐藏
      const hideDelay = duration !== undefined ? duration : this.data.duration;
      if (hideDelay > 0) {
        const timer = setTimeout(() => {
          this.hide();
        }, hideDelay);
        
        this.setData({ timer });
      }
    },

    /**
     * 隐藏提示
     */
    hide() {
      if (this.data.timer) {
        clearTimeout(this.data.timer);
      }
      
      this.setData({
        show: false,
        timer: null
      });
      
      this.triggerEvent('hide');
    },

    /**
     * 获取默认图标
     */
    getDefaultIcon() {
      const iconMap = {
        success: '✓',
        error: '✕',
        warning: '⚠',
        info: 'ℹ'
      };
      
      return this.data.icon || iconMap[this.data.type] || iconMap.info;
    }
  },

  /**
   * 组件生命周期
   */
  lifetimes: {
    detached() {
      // 组件销毁时清除定时器
      if (this.data.timer) {
        clearTimeout(this.data.timer);
      }
    }
  },

  /**
   * 监听属性变化
   */
  observers: {
    'show': function(show) {
      if (!show && this.data.timer) {
        clearTimeout(this.data.timer);
        this.setData({ timer: null });
      }
    }
  }
});