// 书信详情页面
Page({
  data: {
    letter: {}, // 书信详情数据
    loading: true
  },

  onLoad: function (options) {
    const letterId = options.id;
    const letterData = options.letter;
    
    if (letterData) {
      // 从页面参数中获取书信数据
      try {
        const letter = JSON.parse(decodeURIComponent(letterData));
        this.setData({
          letter: letter,
          loading: false
        });
      } catch (e) {
        console.error('解析书信数据失败:', e);
        this.loadLetterDetail(letterId);
      }
    } else if (letterId) {
      // 通过API加载书信详情
      this.loadLetterDetail(letterId);
    } else {
      wx.showToast({
        title: '参数错误',
        icon: 'error'
      });
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    }
  },

  // 加载书信详情
  loadLetterDetail: function(letterId) {
    wx.showLoading({
      title: '加载中...'
    });

    wx.request({
      url: getApp().globalData.apiBase + '/letters/' + letterId,
      method: 'GET',
      header: {
        'Authorization': 'Bearer ' + wx.getStorageSync('token')
      },
      success: (res) => {
        if (res.statusCode === 200) {
          this.setData({
            letter: res.data.data,
            loading: false
          });
        } else {
          wx.showToast({
            title: '加载失败',
            icon: 'error'
          });
          setTimeout(() => {
            wx.navigateBack();
          }, 1500);
        }
      },
      fail: () => {
        wx.showToast({
          title: '网络错误',
          icon: 'error'
        });
        setTimeout(() => {
          wx.navigateBack();
        }, 1500);
      },
      complete: () => {
        wx.hideLoading();
      }
    });
  },

  // 返回上一页
  goBack: function() {
    wx.navigateBack();
  },

  // 回复书信
  replyLetter: function() {
    // 跳转到写信页面，并传递原书信信息
    wx.navigateTo({
      url: '/pages/letter/letter?tab=write&replyTo=' + this.data.letter.id
    });
  },

  // 保存书信
  saveLetter: function() {
    wx.showActionSheet({
      itemList: ['保存到相册', '分享给朋友', '复制内容'],
      success: (res) => {
        switch (res.tapIndex) {
          case 0:
            this.saveToAlbum();
            break;
          case 1:
            this.shareToFriend();
            break;
          case 2:
            this.copyContent();
            break;
        }
      }
    });
  },

  // 保存到相册
  saveToAlbum: function() {
    wx.showToast({
      title: '功能开发中',
      icon: 'none'
    });
  },

  // 分享给朋友
  shareToFriend: function() {
    wx.showShareMenu({
      withShareTicket: true
    });
  },

  // 复制内容
  copyContent: function() {
    const letter = this.data.letter;
    let content = `书信内容：\n${letter.user_content}`;
    
    if (letter.consultant_content) {
      content += `\n\n咨询师回复：\n${letter.consultant_content}`;
    }
    
    wx.setClipboardData({
      data: content,
      success: () => {
        wx.showToast({
          title: '已复制到剪贴板',
          icon: 'success'
        });
      }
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
      const hours = Math.floor(diff / (1000 * 60 * 60));
      if (hours === 0) {
        const minutes = Math.floor(diff / (1000 * 60));
        return minutes < 1 ? '刚刚' : `${minutes}分钟前`;
      }
      return `${hours}小时前`;
    } else if (days === 1) {
      return '昨天';
    } else if (days < 7) {
      return `${days}天前`;
    } else {
      const year = date.getFullYear();
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const day = date.getDate().toString().padStart(2, '0');
      const currentYear = now.getFullYear();
      
      if (year === currentYear) {
        return `${month}.${day}`;
      } else {
        return `${year}.${month}.${day}`;
      }
    }
  },

  // 分享配置
  onShareAppMessage: function() {
    return {
      title: '解忧邮局 - 书信详情',
      path: '/pages/letter/detail/detail?id=' + this.data.letter.id
    };
  }
});