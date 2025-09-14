/**
 * ============================================================================
 * 日记详情页面逻辑控制文件
 * 解忧百宝箱小程序 - 日记详情查看页面
 * 
 * 主要功能：
 * 1. 显示完整的日记内容
 * 2. 展示日记标题、时间、心情等信息
 * 3. 提供编辑和删除操作
 * 4. 支持返回上一页
 * 
 * @author Zhang Jingdian
 * @date 2025-09-13
 * @version 1.0.0
 * ============================================================================
 */

Page({
  /**
   * 页面数据
   */
  data: {
    diary: null, // 日记详情数据
    loading: true, // 加载状态
    isEditing: false, // 是否处于编辑状态
    editContent: '', // 编辑中的内容
    originalContent: '', // 原始内容，用于比较是否有修改
    hasChanges: false, // 是否有未保存的修改
    isDirty: false, // 是否有脏数据
    moodOptions: [
      { score: 1, emoji: '😢', label: '很难过' },
      { score: 2, emoji: '😔', label: '难过' },
      { score: 3, emoji: '😕', label: '有点难过' },
      { score: 4, emoji: '😐', label: '一般' },
      { score: 5, emoji: '🙂', label: '还好' },
      { score: 6, emoji: '😊', label: '开心' },
      { score: 7, emoji: '😄', label: '很开心' },
      { score: 8, emoji: '😆', label: '超开心' },
      { score: 9, emoji: '🤩', label: '兴奋' },
      { score: 10, emoji: '🥳', label: '狂欢' }
    ]
  },

  /**
   * 页面加载
   */
  onLoad(options) {
    const diaryId = options.id;
    if (diaryId) {
      this.loadDiaryDetail(diaryId);
    } else {
      wx.showToast({
        title: '日记不存在',
        icon: 'error'
      });
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    }
  },

  /**
   * 页面隐藏
   */
  onHide() {
    // 检测页面隐藏时是否有未保存的修改，直接自动保存
    if (this.data.isDirty) {
      this.saveEdit();
    }
  },

  /**
   * 页面卸载
   */
  onUnload() {
    // 守门员：当页面卸载时做自动保存（可选）
    if (this.data.isDirty) {
      // 快速缓存/后台保存，不阻塞卸载
      try {
        wx.setStorageSync(`diary_draft_${this.data.diaryId}`, {
          content: this.data.editContent,
          timestamp: Date.now()
        });
      } catch (e) {
        console.error('保存草稿失败:', e);
      }
    }
  },

  /**
   * 加载日记详情
   */
  loadDiaryDetail(diaryId) {
    const diaryData = wx.getStorageSync('diaryData') || [];
    const diary = diaryData.find(item => item.diary_id === parseInt(diaryId));
    
    if (diary) {
      // 处理心情数据
      const moodOption = this.data.moodOptions.find(option => option.score === diary.mood_score) || this.data.moodOptions[4];
      
      // 格式化时间
      const createdDate = new Date(diary.created_at);
      const updatedDate = new Date(diary.updated_at);
      
      const formattedDiary = {
        ...diary,
        moodEmoji: moodOption.emoji,
        moodText: moodOption.label,
        createdTime: this.formatDateTime(createdDate),
        updatedTime: this.formatDateTime(updatedDate),
        isEdited: diary.created_at !== diary.updated_at
      };
      
      this.setData({
        diary: formattedDiary,
        loading: false,
        editContent: diary.content,
        originalContent: diary.content
      });
    } else {
      wx.showToast({
        title: '日记不存在',
        icon: 'error'
      });
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    }
  },

  /**
   * 格式化日期时间
   */
  formatDateTime(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    
    return `${year}-${month}-${day}`;
  },

  /**
   * 开始编辑
   */
  startEditing() {
    this.setData({
      isEditing: true,
      editContent: this.data.diary.content,
      originalContent: this.data.diary.content,
      hasChanges: false,
      isDirty: false
    });
  },

  /**
   * 内容输入事件
   */
  onContentInput(e) {
    const newContent = e.detail.value;
    this.setData({
      editContent: newContent,
      hasChanges: newContent !== this.data.originalContent,
      isDirty: newContent !== this.data.originalContent
    });
  },

  /**
   * 保存编辑
   */
  saveEdit() {
    // 这里可以添加保存到服务器的逻辑
    this.setData({
      'diary.content': this.data.editContent,
      originalContent: this.data.editContent,
      isEditing: false,
      hasChanges: false,
      isDirty: false
    });
    wx.showToast({
      title: '保存成功',
      icon: 'success'
    });
  },

  /**
   * 取消编辑
   */
  cancelEdit() {
    this.setData({
      editContent: this.data.originalContent,
      isEditing: false,
      hasChanges: false,
      isDirty: false
    });
  },

  /**
   * 编辑日记
   */
  editDiary() {
    const pages = getCurrentPages();
    const prevPage = pages[pages.length - 2];
    
    if (prevPage) {
      // 调用上一页的编辑方法
      prevPage.editDiary({
        currentTarget: {
          dataset: {
            id: this.data.diary.diary_id
          }
        }
      });
      wx.navigateBack();
    }
  },

  /**
   * 删除日记
   */
  deleteDiary() {
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这篇日记吗？删除后无法恢复。',
      confirmColor: '#ff4757',
      success: (res) => {
        if (res.confirm) {
          const diaryData = wx.getStorageSync('diaryData') || [];
          const filteredData = diaryData.filter(diary => diary.diary_id !== this.data.diary.diary_id);
          
          wx.setStorageSync('diaryData', filteredData);
          
          wx.showToast({
            title: '删除成功',
            icon: 'success'
          });
          
          // 通知上一页刷新数据
          const pages = getCurrentPages();
          const prevPage = pages[pages.length - 2];
          if (prevPage && prevPage.loadDiaryData) {
            prevPage.loadDiaryData();
          }
          
          setTimeout(() => {
            wx.navigateBack();
          }, 1000);
        }
      }
    });
  },

  /**
   * 返回上一页
   */
  goBack() {
    // 如果有未保存的修改，显示确认弹窗
    if (this.data.hasChanges) {
      wx.showModal({
        title: '提示',
        content: '您有未保存的修改，是否保存？',
        confirmText: '保存',
        cancelText: '不保存',
        success: (res) => {
          if (res.confirm) {
            // 用户选择保存
            this.saveEdit();
            setTimeout(() => {
              wx.navigateBack();
            }, 500);
          } else {
            // 用户选择不保存，直接返回
            wx.navigateBack();
          }
        }
      });
    } else {
      // 没有修改，直接返回
      wx.navigateBack();
    }
  }
});