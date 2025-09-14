/**
 * ============================================================================
 * 个人中心页面逻辑控制文件
 * 解忧百宝箱小程序 - 用户个人信息展示和管理功能
 * 
 * 功能模块：
 * 1. 用户信息管理 - 头像、昵称、个人资料展示
 * 2. 页面导航功能 - 我的情绪、我的信件、设置等页面跳转
 * 3. 用户登录状态 - 登录检查、登出功能
 * 4. 页面分享功能 - 微信好友、朋友圈分享
 * 5. 数据刷新机制 - 页面显示时自动刷新数据
 * 
 * 数据结构：
 * - userInfo: 用户基本信息对象
 * - isLoading: 页面加载状态
 * 
 * @author Zhang Jingdian
 * @date 2025-09-13
 * @version 1.0.0
 * ============================================================================
 */

const app = getApp()
const { uxManager } = require('../../utils/uxManager')

Page({
  /**
   * 页面数据
   * @type {Object}
   */
  data: {
    /** @type {Object} 用户信息 */
    userInfo: {},
    /** @type {number} 心理健康分数 */
    psychologyScore: 10,
    /** @type {boolean} 加载状态 */
    isLoading: false
  },

  /**
   * 页面加载时触发
   * @param {Object} options - 页面参数
   */
  onLoad(options) {
    this.initPage()
  },

  /**
   * 页面显示时触发
   */
  onShow() {
    this.refreshData()
  },

  /**
   * 初始化页面
   * @description 页面加载时初始化用户信息和统计数据
   * @returns {Promise<void>}
   */
  async initPage() {
    try {
      this.setData({ isLoading: true })
      
      // 检查登录状态
      const isLoggedIn = this.checkLoginStatus()
      if (!isLoggedIn) {
        wx.reLaunch({
          url: '/pages/login/login'
        })
        return
      }

      // 获取用户信息
      await this.getUserInfo()
      
    } catch (error) {
      console.error('初始化页面失败:', error)
      uxManager.showError('页面加载失败，请重试')
    } finally {
      this.setData({ isLoading: false })
    }
  },

  /**
   * 刷新数据
   * @description 刷新用户信息和统计数据
   * @returns {Promise<void>}
   */
  async refreshData() {
    try {
      await this.getUserInfo()
    } catch (error) {
      console.error('刷新数据失败:', error)
    }
  },

  /**
   * 检查登录状态
   * @description 验证用户登录状态，未登录则跳转登录页
   * @returns {boolean} 登录状态
   */
  checkLoginStatus() {
    // 使用与app.js一致的登录状态检查逻辑
    const isLoggedIn = app.checkLoginStatus()
    return isLoggedIn
  },

  /**
   * 获取用户信息
   * @description 从服务器获取当前用户的详细信息
   * @returns {Promise<void>}
   */
  async getUserInfo() {
    try {
      const result = await app.request({
        url: '/info',
        method: 'GET'
      })
      
      // 适配新的API响应格式，直接使用result.data
      const rawUserInfo = result.data || result
      
      // 字段映射：将后端字段转换为前端期望的字段
      const userInfo = {
        ...rawUserInfo,
        avatar: rawUserInfo.avatar_url || rawUserInfo.avatar,
        nickName: rawUserInfo.nickname || rawUserInfo.nickName,
        // 保留原始字段以备其他地方使用
        avatar_url: rawUserInfo.avatar_url,
        nickname: rawUserInfo.nickname
      }
      
      this.setData({
        userInfo: userInfo
      })
      
      // 更新全局用户信息
      app.globalData.userInfo = userInfo
      
    } catch (error) {
      console.error('获取用户信息失败:', error)
      // 使用本地缓存的用户信息或模拟数据
      const localUserInfo = wx.getStorageSync('USER_INFO')
      if (localUserInfo) {
        this.setData({ userInfo: localUserInfo })
      } else {
        // 显示模拟用户数据以便查看效果
        const mockUserInfo = {
          nickname: '演示用户',
          nickName: '演示用户', // 前端期望的字段
          avatar: '/images/default-avatar.svg',
          avatar_url: '/images/default-avatar.svg', // 后端返回的字段
          email: 'demo@jieyou.com',
          phone: '138****8888',
          joinDate: '2024-01-01'
        }
        
        this.setData({ userInfo: mockUserInfo })
      }
    }
  },



  /**
   * 编辑个人资料
   * @description 跳转到个人资料编辑页面
   */
  editProfile() {
    wx.navigateTo({
      url: '/pages/profile/edit/edit'
    })
  },

  /**
   * 导航到我的情绪
   * @description 跳转到我的情绪记录页面
   */
  navigateToMyEmotions() {
    this.showDevelopingToast()
  },

  /**
   * 导航到我的书信
   * @description 跳转到我的书信页面
   */
  navigateToMyLetters() {
    this.showDevelopingToast()
  },

  /**
   * 导航到心理测试页面
   * @description 跳转到我的心理测试页面
   */
  navigateToMyTests() {
    this.showDevelopingToast()
  },

  /**
   * 导航到我的帖子页面
   * @description 跳转到我的帖子页面
   */
  navigateToMyPosts() {
    this.showDevelopingToast()
  },

  /**
   * 导航到设置
   * @description 跳转到设置页面
   */
  navigateToSettings() {
    this.showDevelopingToast()
  },

  /**
   * 导航到帮助
   * @description 跳转到帮助页面
   */
  navigateToHelp() {
    this.showDevelopingToast()
  },

  /**
   * 导航到关于我们
   * @description 跳转到关于我们页面
   */
  navigateToAbout() {
    this.showDevelopingToast()
  },

  /**
   * 显示开发中提示
   * @description 显示功能正在开发中的toast提示
   */
  showDevelopingToast() {
    const toast = this.selectComponent('#toast')
    if (toast) {
      toast.show({
        text: '正在开发中',
        type: 'info',
        duration: 2000,
        position: 'center',
        showIcon: true
      })
    }
  },

  /**
   * 导航到性能监控
   * @description 跳转到性能监控页面
   */
  navigateToPerformance() {
    wx.navigateTo({
      url: '/pages/performance/performance'
    })
  },

  /**
   * 显示退出登录确认
   * @description 显示退出登录确认对话框
   */
  showLogoutConfirm() {
    wx.showModal({
      title: '确认退出',
      content: '确定要退出登录吗？',
      confirmText: '退出',
      confirmColor: '#ff6b6b',
      success: (res) => {
        if (res.confirm) {
          this.logout()
        }
      }
    })
  },

  /**
   * 退出登录
   * @description 执行退出登录操作，清除用户数据并跳转到登录页
   * @returns {Promise<void>}
   */
  async logout() {
    try {
      uxManager.showLoading('退出中...')
      
      // 调用退出登录接口
      await app.request({
        url: '/logout',
        method: 'POST'
      })
      
      // 清除本地存储
      wx.clearStorageSync()
      
      // 清除全局数据
      app.globalData.userInfo = null
      app.globalData.isLoggedIn = false
      
      uxManager.hideLoading()
      uxManager.showSuccess('已退出登录')
      
      // 跳转到登录页
      setTimeout(() => {
        wx.reLaunch({
          url: '/pages/login/login'
        })
      }, 1500)
      
    } catch (error) {
      console.error('退出登录失败:', error)
      uxManager.hideLoading()
      uxManager.showError('退出失败，请重试')
    }
  },

  /**
   * 页面分享配置
   * @description 配置分享给好友的内容
   * @returns {Object} 分享配置对象
   */
  onShareAppMessage() {
    return {
      title: '解忧百宝箱 - 让心灵找到温暖的港湾',
      path: '/pages/login/login',
      imageUrl: '/images/share-bg.jpg'
    }
  },

  /**
   * 分享到朋友圈配置
   * @description 配置分享到朋友圈的内容
   * @returns {Object} 分享配置对象
   */
  onShareTimeline() {
    return {
      title: '解忧百宝箱 - 让心灵找到温暖的港湾',
      imageUrl: '/images/share-bg.jpg'
    }
  }
})