// 侧边栏组件
Component({
  properties: {
    show: {
      type: Boolean,
      value: false
    },
    userInfo: {
      type: Object,
      value: {}
    }
  },

  methods: {
    // 关闭侧边栏
    closeSidebar() {
      this.triggerEvent('close');
    },

    // 阻止事件冒泡
    preventClose() {
      // 阻止点击侧边栏内容时关闭
    },

    // 导航到指定页面
    navigateToPage(e) {
      const page = e.currentTarget.dataset.page;
      
      // 关闭侧边栏
      this.closeSidebar();
      
      // 获取当前页面路径
      const pages = getCurrentPages();
      const currentPage = pages[pages.length - 1];
      const currentRoute = currentPage.route;
      
      // 如果是当前页面，不需要跳转
      if (currentRoute.includes(page)) {
        return;
      }
      
      // 处理特殊页面路径映射
      let targetUrl;
      if (page === 'emotion') {
        targetUrl = '/pages/dairy/calendar/calendar';
      } else {
        targetUrl = `/pages/${page}/${page}`;
      }
      
      // 跳转到对应页面
      wx.switchTab({
        url: targetUrl,
        fail: () => {
          // 如果不是tabBar页面，使用navigateTo
          wx.navigateTo({
            url: targetUrl
          });
        }
      });
    },

    // 显示设置
    showSettings() {
      this.closeSidebar();
      wx.showToast({
        title: '设置功能开发中',
        icon: 'none'
      });
    }
  }
});