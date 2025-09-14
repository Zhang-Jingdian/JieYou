// 加载组件
Component({
  /**
   * 组件的属性列表
   */
  properties: {
    // 是否显示加载
    show: {
      type: Boolean,
      value: false
    },
    // 加载文本
    text: {
      type: String,
      value: '加载中...'
    },
    // 加载类型：spinner, dots, pulse
    type: {
      type: String,
      value: 'spinner'
    },
    // 尺寸：small, medium, large
    size: {
      type: String,
      value: 'medium'
    },
    // 主题色
    color: {
      type: String,
      value: '#667eea'
    },
    // 是否显示遮罩
    mask: {
      type: Boolean,
      value: true
    },
    // 遮罩透明度
    maskOpacity: {
      type: Number,
      value: 0.5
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
      // 可以通过属性控制是否允许点击遮罩关闭
      this.triggerEvent('masktap');
    },

    // 显示加载
    show(options = {}) {
      const { text, type, size, color } = options;
      this.setData({
        show: true,
        ...(text && { text }),
        ...(type && { type }),
        ...(size && { size }),
        ...(color && { color })
      });
    },

    // 隐藏加载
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
      // 组件实例被放到页面节点树后执行
    },
    
    detached() {
      // 组件实例被从页面节点树移除后执行
    }
  }
});