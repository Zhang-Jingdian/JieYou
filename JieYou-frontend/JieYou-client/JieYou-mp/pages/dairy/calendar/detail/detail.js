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

// 引入API服务
const { diaryApi } = require('../../../../utils/apiService.js');

// iOS兼容的日期解析函数
function parseDate(dateString) {
  if (!dateString) return new Date();
  
  if (typeof dateString === 'string' && dateString.includes(' ')) {
    // 将 "YYYY-MM-DD HH:mm" 格式转换为 "YYYY/MM/DD HH:mm:ss"
    const formattedDate = dateString.replace(/-/g, '/') + ':00';
    return new Date(formattedDate);
  }
  
  return new Date(dateString);
}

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
      { score: 2, emoji: '😞', label: '难过' },
      { score: 3, emoji: '😐', label: '一般' },
      { score: 4, emoji: '🙂', label: '还好' },
      { score: 5, emoji: '😊', label: '开心' },
      { score: 6, emoji: '😄', label: '很开心' },
      { score: 7, emoji: '😆', label: '非常开心' },
      { score: 8, emoji: '😍', label: '兴奋' },
      { score: 9, emoji: '🤩', label: '超级开心' },
      { score: 10, emoji: '🥳', label: '狂欢' }
    ]
  },

  /**
   * 页面加载
   */
  onLoad(options) {
    const diaryId = options.diaryId;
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
  async loadDiaryDetail(diaryId) {
    try {
      console.log('详情页面 - 接收到的diaryId:', diaryId);
      
      // 使用API获取日记详情
      const diary = await diaryApi.getDiaryDetail(diaryId);
      console.log('详情页面 - API返回的日记:', diary);
      
      if (diary) {
        // 处理心情数据，使用驼峰命名
        const moodOption = this.data.moodOptions.find(option => option.score === diary.moodScore) || this.data.moodOptions[4];
        
        // 格式化时间，使用驼峰命名
        const createdDate = parseDate(diary.createdAt);
        const updatedDate = parseDate(diary.updatedAt);
        
        const formattedDiary = {
          ...diary,
          moodEmoji: moodOption.emoji,
          moodText: moodOption.label,
          createdTime: this.formatDateTime(createdDate),
          updatedTime: this.formatDateTime(updatedDate),
          isEdited: diary.createdAt !== diary.updatedAt
        };
        
        this.setData({
          diary: formattedDiary,
          loading: false,
          editContent: diary.content,
          originalContent: diary.content
        });
      } else {
        throw new Error('日记不存在');
      }
    } catch (error) {
      console.error('加载日记详情失败:', error);
      wx.showToast({
        title: '加载日记失败',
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
  async saveEdit() {
    try {
      // 使用API更新日记内容
      const updateData = {
        content: this.data.editContent
      };
      
      await diaryApi.updateDiary(this.data.diary.diaryId, updateData);
      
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
    } catch (error) {
      console.error('保存日记失败:', error);
      wx.showToast({
        title: '保存失败',
        icon: 'error'
      });
    }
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
      // 调用上一页的编辑方法，使用正确的字段名
      prevPage.editDiary({
        currentTarget: {
          dataset: {
            diaryId: this.data.diary.diaryId
          }
        }
      });
      wx.navigateBack();
    }
  },

  /**
   * 删除日记
   */
  async deleteDiary() {
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这篇日记吗？删除后无法恢复。',
      confirmColor: '#ff4757',
      success: async (res) => {
        if (res.confirm) {
          try {
            // 使用API删除日记，使用正确的字段名
            await diaryApi.deleteDiary(this.data.diary.diaryId);
            
            // 清除缓存，确保获取最新数据
            const { dataService } = require('../../../../utils/apiService.js');
            dataService.clearAllCache();
            
            wx.showToast({
              title: '删除成功',
              icon: 'success'
            });
            
            // 通知上一页刷新数据
            const pages = getCurrentPages();
            const prevPage = pages[pages.length - 2];
            if (prevPage) {
              // 检查上一页是否有loadDiaryData方法（日历页面）
              if (prevPage.loadDiaryData) {
                // 立即从上一页数据中移除已删除的日记
                if (prevPage.data && prevPage.data.diaryData) {
                  const updatedDiaryData = prevPage.data.diaryData.filter(item => item.diaryId !== this.data.diary.diaryId);
                  prevPage.setData({ diaryData: updatedDiaryData });
                  // 更新日历和过滤后的日记列表
                  if (prevPage.updateCalendarWithDiaries) prevPage.updateCalendarWithDiaries();
                  if (prevPage.filterDiaries) prevPage.filterDiaries();
                }
                // 异步刷新完整数据，不使用缓存
                 prevPage.loadDiaryData(false);
              }
              // 检查是否有loadDiaries方法（其他页面）
              else if (prevPage.loadDiaries) {
                prevPage.loadDiaries(false); // 强制刷新，不使用缓存
              }
            }
            
            setTimeout(() => {
              wx.navigateBack();
            }, 500); // 缩短延迟时间，让用户更快看到删除效果
          } catch (error) {
            console.error('删除日记失败:', error);
            wx.showToast({
              title: '删除失败',
              icon: 'error'
            });
          }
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