// 书信邮局页面
Page({
  data: {
    userInfo: {},
    activeTab: 'write', // write: 写信, mailbox: 邮筒, inbox: 信箱
    letterContent: '',
    receiverType: 'online', // online: 匿名书信咨询, appointment: 预约面谈, emergency: 紧急援助
    consultationType: 'anonymous', // anonymous: 匿名咨询, real_name: 实名咨询
    urgencyLevel: 'normal', // normal: 普通, urgent: 紧急, emergency: 危机
    inboxLetters: [], // 收到的回信
    sentLetters: [], // 已发送的书信
    currentDate: '',
    showConsultationModal: false,
    deliveryTime: 'immediate', // immediate: 立即发送, delay: 延时发送
    delayDays: 30,
    showDeliveryModal: false,
    counselorInfo: {
      name: '解忧邮局咨询师',
      title: '国家二级心理咨询师',
      experience: '8年咨询经验',
      specialties: ['情绪管理', '学习压力', '人际关系']
    }
  },

  onLoad: function (options) {
    this.getUserInfo();
    this.setCurrentDate();
    this.loadLetters();
  },

  onShow: function () {
    this.loadLetters();
  },

  // 获取用户信息
  getUserInfo: function() {
    const app = getApp();
    if (app.globalData.userInfo) {
      this.setData({
        userInfo: app.globalData.userInfo
      });
    }
  },

  // 切换标签页
  switchTab: function(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({
      activeTab: tab
    });
    
    if (tab === 'inbox' || tab === 'sent') {
      this.loadLetters();
    }
  },

  // 加载信件列表
  loadLetters: function() {
    wx.showLoading({
      title: '加载中...'
    });
    
    const endpoint = this.data.activeTab === 'inbox' ? '/letters/inbox' : '/letters/sent';
    
    wx.request({
      url: getApp().globalData.apiBase + endpoint,
      method: 'GET',
      header: {
        'Authorization': 'Bearer ' + wx.getStorageSync('token')
      },
      success: (res) => {
        if (res.statusCode === 200) {
          const updateData = {};
          if (this.data.activeTab === 'inbox') {
            updateData.inboxLetters = res.data.data || [];
          } else {
            updateData.sentLetters = res.data.data || [];
          }
          this.setData(updateData);
        } else {
          wx.showToast({
            title: '加载失败',
            icon: 'error'
          });
        }
      },
      fail: () => {
        wx.showToast({
          title: '网络错误',
          icon: 'error'
        });
      },
      complete: () => {
        wx.hideLoading();
      }
    });
  },

  // 输入信件内容
  onLetterInput: function(e) {
    this.setData({
      letterContent: e.detail.value
    });
  },

  // 选择咨询师类型
  selectReceiverType: function(e) {
    const type = e.currentTarget.dataset.type;
    this.setData({
      receiverType: type
    });
    
    // 如果选择紧急援助，显示紧急提示
    if (type === 'emergency') {
      wx.showModal({
        title: '紧急心理援助',
        content: '如果您正处于危机状态，建议您立即拨打心理援助热线：400-161-9995，或联系当地紧急服务。',
        showCancel: true,
        cancelText: '取消',
        confirmText: '继续咨询',
        success: (res) => {
          if (!res.confirm) {
            this.setData({
              receiverType: 'online'
            });
          }
        }
      });
    }
  },

  // 选择发送时间
  selectDeliveryTime: function(e) {
    const time = e.currentTarget.dataset.time;
    this.setData({
      deliveryTime: time
    });
    
    if (time === 'delay') {
      this.setData({
        showDeliveryModal: true
      });
    }
  },

  // 设置延时天数
  onDelayDaysChange: function(e) {
    this.setData({
      delayDays: parseInt(e.detail.value) || 30
    });
  },

  // 隐藏发送设置弹窗
  hideDeliveryModal: function() {
    this.setData({
      showDeliveryModal: false
    });
  },

  // 确认延时设置
  confirmDelaySettings: function() {
    this.hideDeliveryModal();
    wx.showToast({
      title: `将在${this.data.delayDays}天后发送`,
      icon: 'success'
    });
  },

  // 发送信件
  sendLetter: function() {
    if (!this.data.letterContent.trim()) {
      wx.showToast({
        title: '请输入信件内容',
        icon: 'none'
      });
      return;
    }

    wx.showModal({
      title: '确认发送',
      content: this.data.deliveryTime === 'immediate' ? 
        '确定要发送这封信吗？' : 
        `确定要在${this.data.delayDays}天后发送这封信吗？`,
      success: (res) => {
        if (res.confirm) {
          this.submitLetter();
        }
      }
    });
  },

  // 提交信件
  submitLetter: function() {
    wx.showLoading({
      title: '发送中...'
    });

    const deliveryDate = this.data.deliveryTime === 'immediate' ? 
      new Date() : 
      new Date(Date.now() + this.data.delayDays * 24 * 60 * 60 * 1000);

    wx.request({
      url: getApp().globalData.apiBase + '/letters',
      method: 'POST',
      header: {
        'Authorization': 'Bearer ' + wx.getStorageSync('token'),
        'Content-Type': 'application/json'
      },
      data: {
        content: this.data.letterContent.trim(),
        receiverType: this.data.receiverType,
        deliveryTime: this.data.deliveryTime,
        deliveryDate: deliveryDate.toISOString(),
        delayDays: this.data.delayDays
      },
      success: (res) => {
        if (res.statusCode === 200) {
          wx.showToast({
            title: '发送成功',
            icon: 'success'
          });
          this.setData({
            letterContent: '',
            receiverType: 'anonymous',
            deliveryTime: 'immediate',
            delayDays: 30
          });
        } else {
          wx.showToast({
            title: '发送失败',
            icon: 'error'
          });
        }
      },
      fail: () => {
        wx.showToast({
          title: '网络错误',
          icon: 'error'
        });
      },
      complete: () => {
        wx.hideLoading();
      }
    });
  },

  // 查看信件详情
  viewLetterDetail: function(e) {
    const letter = e.currentTarget.dataset.letter;
    const letterData = encodeURIComponent(JSON.stringify(letter));
    wx.navigateTo({
      url: '/pages/letter/detail/detail?id=' + letter.id + '&letter=' + letterData
    });
  },

  // 回复信件
  replyLetter: function(e) {
    const letterId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/letter-reply/letter-reply?id=${letterId}`
    });
  },

  // 下拉刷新
  onPullDownRefresh: function() {
    this.loadLetters();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 1000);
  },

  // 分享功能
  onShareAppMessage: function() {
    return {
      title: '解忧邮局 - 心理咨询服务',
      path: '/pages/letter/letter'
    };
  },

  // 设置当前日期
  setCurrentDate: function() {
    const now = new Date();
    const year = now.getFullYear();
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const day = now.getDate().toString().padStart(2, '0');
    this.setData({
      currentDate: `${year}.${month}.${day}`
    });
  },

  // 获取状态文本
  getStatusText: function(status) {
    const statusMap = {
      '草稿': '草稿',
      '已发': '已发送',
      '未回': '等待回复',
      '已回': '已回复'
    };
    return statusMap[status] || status;
  },

  // 获取状态对应的CSS类名
  getStatusClass: function(status) {
    const statusClassMap = {
      '草稿': 'draft',
      '已发': 'sent',
      '未回': 'pending',
      '已回': 'replied'
    };
    return statusClassMap[status] || 'draft';
  },

  // 格式化日期
  formatDate: function(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) {
      return '今天';
    } else if (days === 1) {
      return '昨天';
    } else if (days < 7) {
      return `${days}天前`;
    } else {
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const day = date.getDate().toString().padStart(2, '0');
      return `${month}.${day}`;
    }
  },

  // 隐藏发送设置弹窗
  hideDeliveryModal: function() {
    this.setData({
      showDeliveryModal: false
    });
  },

  // 确认延时设置
  confirmDelaySettings: function() {
    this.setData({
      showDeliveryModal: false
    });
    wx.showToast({
      title: `将在${this.data.delayDays}天后发送`,
      icon: 'success'
    });
  }
});