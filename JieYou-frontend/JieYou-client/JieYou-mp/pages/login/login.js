/**
 * ============================================================================
 * 登录页面
 * 解忧百宝箱小程序 - 用户登录模块
 * 
 * 功能模块：
 * 1. 微信授权登录
 * 2. 登录状态检查和自动跳转
 * 3. 用户信息存储和管理
 * 4. 隐私政策和服务条款展示
 * 
 * 数据结构：
 * - showPrivacyModal: 隐私政策弹窗显示状态
 * - showTermsModal: 服务条款弹窗显示状态
 * - isLoading: 登录加载状态
 * 
 * @author Zhang Jingdian
 * @date 2025-09-12
 * @version 1.0.0
 * ============================================================================
 */

const app = getApp()
const { uxManager } = require('../../utils/uxManager')

// 登录相关常量
const LOGIN_CONFIG = {
  EXPIRE_TIME: 7 * 24 * 60 * 60 * 1000, // 7天过期时间
  STORAGE_KEYS: {
    LOGIN_INFO: 'loginInfo',
    LOGIN_TIME: 'loginTime',
    USER_INFO: 'userInfo'
  },
  NAVIGATE_DELAY: 1500 // 登录成功后跳转延迟
}

Page({
  data: {
    showPrivacyModal: false,
    showTermsModal: false,
    isLoading: false
  },

  onLoad(options) {
    this.checkLoginStatus()
  },

  onShow() {
    this.checkLoginStatus()
  },

  /**
   * 检查登录状态
   * 业务逻辑说明：
   * 1. 从本地存储获取登录信息和登录时间
   * 2. 验证登录信息的有效性和时效性
   * 3. 如果有效则自动跳转到主页，无效则清除过期数据
   */
  checkLoginStatus() {
    try {
      const loginInfo = wx.getStorageSync(LOGIN_CONFIG.STORAGE_KEYS.LOGIN_INFO)
      const loginTime = wx.getStorageSync(LOGIN_CONFIG.STORAGE_KEYS.LOGIN_TIME)
      
      // 检查登录信息是否存在
      if (!loginInfo || !loginTime) {
        return
      }
      
      // 检查登录是否过期
      const currentTime = Date.now()
      const isExpired = (currentTime - loginTime) >= LOGIN_CONFIG.EXPIRE_TIME
      
      if (isExpired) {
        this.clearLoginData()
        return
      }
      
      // 登录有效，跳转到主页
      this.navigateToHome()
    } catch (error) {
      console.error('检查登录状态失败:', error)
      this.clearLoginData()
    }
  },

  /**
   * 微信授权登录
   */
  onGetUserInfo(e) {
    if (this.data.isLoading) return
    
    if (e.detail.errMsg === 'getUserInfo:ok') {
      this.setData({ isLoading: true })
      uxManager.showLoading('登录中...')
      
      const userInfo = e.detail.userInfo
      console.log('开始微信登录，用户信息:', userInfo)
      
      // 每次登录都重新获取code，确保code的新鲜度
      wx.login({
        success: (loginRes) => {
          console.log('wx.login成功，获取到code:', loginRes.code)
          if (loginRes.code) {
            this.performLogin(loginRes.code, userInfo)
          } else {
            console.error('wx.login未返回code:', loginRes)
            this.handleLoginError('获取登录凭证失败')
          }
        },
        fail: (error) => {
          console.error('wx.login调用失败:', error)
          this.handleLoginError('微信登录失败')
        }
      })
    } else {
      console.log('用户拒绝授权:', e.detail.errMsg)
      uxManager.showToast('需要授权才能使用完整功能', 'none')
    }
  },

  /**
   * 执行登录操作
   * 业务逻辑说明：
   * 1. 调用后端API进行用户认证
   * 2. 处理登录结果，成功则保存用户信息
   * 3. 显示相应的提示信息并跳转页面
   * 
   * @param {string} code - 微信登录凭证
   * @param {Object} userInfo - 用户信息对象
   * @param {string} userInfo.nickName - 用户昵称
   * @param {string} userInfo.avatarUrl - 用户头像URL
   * @param {boolean} isRetry - 是否为重试请求
   */
  async performLogin(code, userInfo, isRetry = false) {
    if (!code || !userInfo) {
      console.error('登录参数不完整:', { code, userInfo })
      this.handleLoginError('登录参数不完整')
      return
    }

    console.log('准备调用后端登录接口:', {
      code: code,
      nickname: userInfo.nickName,
      avatarUrl: userInfo.avatarUrl,
      isRetry: isRetry
    })

    try {
      // 使用真实的微信登录API
      const { userApi } = require('../../utils/apiService')
      const loginResult = await userApi.wxLogin({
        code: code,
        userInfo: {
          nickname: userInfo.nickName,
          avatarUrl: userInfo.avatarUrl
        }
      })
      
      console.log('后端登录接口调用成功:', loginResult)
      
      // 登录成功处理
      this.saveLoginInfo(loginResult, userInfo)
      uxManager.showToast('登录成功', 'success')
      
      setTimeout(() => {
        this.navigateToHome()
      }, LOGIN_CONFIG.NAVIGATE_DELAY)
      
    } catch (error) {
      console.error('登录操作异常:', error)
      
      // 根据不同的错误类型提供更友好的错误提示
      let errorMessage = '登录失败'
      if (error.message) {
        const message = error.message
        console.log('登录错误详情:', message)
        
        // 检查是否为微信code无效错误（通过检查"请求失败"这个通用错误）
        // 由于后端返回的是LoginFailedException，前端接收到的是"请求失败"
        if (message.includes('请求失败') && !isRetry) {
          console.log('检测到登录请求失败，可能是code无效，准备重试获取新code')
          // 第一次遇到登录失败，重新获取code并重试
          this.retryLoginWithNewCode(userInfo)
          return
        } else if (message.includes('invalid code') || message.includes('微信授权码无效')) {
          console.log('检测到code无效错误，准备重试获取新code')
          if (!isRetry) {
            // 第一次遇到code无效错误，重新获取code并重试
            this.retryLoginWithNewCode(userInfo)
            return
          } else {
            errorMessage = '微信登录验证失败，请重试'
          }
        } else if (message.includes('用户已被封禁')) {
          errorMessage = '账号已被封禁，请联系客服'
        } else if (message.includes('服务器')) {
          errorMessage = '服务器繁忙，请稍后重试'
        } else if (message.includes('网络')) {
          errorMessage = '网络连接异常，请检查网络后重试'
        } else {
          errorMessage = message
        }
      }
      
      this.handleLoginError(errorMessage)
    }
  },



  /**
   * 保存登录信息到本地存储
   * 业务逻辑说明：
   * 1. 整合登录数据和用户信息
   * 2. 分别存储到不同的storage key中
   * 3. 记录登录时间用于过期检查
   * 
   * @param {Object} loginData - 后端返回的登录数据
   * @param {Object} userInfo - 微信用户信息
   */
  saveLoginInfo(loginData, userInfo) {
    try {
      console.log('saveLoginInfo接收到的数据:', loginData)
      
      // 从后端响应中提取实际数据
      const responseData = loginData.data || loginData
      const token = responseData.token
      const user = responseData.user
      
      console.log('提取的token和用户数据:', {
        hasToken: !!token,
        tokenLength: token ? token.length : 0,
        hasUser: !!user,
        userId: user?.userId
      })
      
      // 构建符合数据结构标准的登录信息对象
      const standardLoginInfo = {
        token: token,
        user_id: user?.userId, // 修复字段映射，使用userId
        openid: user?.openid || '', // 微信唯一标识
        expiresIn: responseData.expires_in || LOGIN_CONFIG.EXPIRE_TIME,
        userProfile: {
          nickname: user?.nickname || userInfo.nickName || '微信用户', // 使用nickname字段
          avatar_url: user?.avatarUrl || userInfo.avatarUrl || '', // 修复字段映射，使用avatarUrl
          score: user?.score || 100, // 健康分数
          status: user?.status || 'active', // 用户状态
          login_time: Date.now()
        }
      }
      
      // 存储token到本地
      if (token) {
        wx.setStorageSync('token', token)
        console.log('token已保存到本地存储，长度:', token.length)
      } else {
        console.error('未找到token，无法保存')
      }
      
      // 分别存储不同类型的数据
      wx.setStorageSync(LOGIN_CONFIG.STORAGE_KEYS.LOGIN_INFO, standardLoginInfo)
      wx.setStorageSync(LOGIN_CONFIG.STORAGE_KEYS.LOGIN_TIME, Date.now())
      wx.setStorageSync(LOGIN_CONFIG.STORAGE_KEYS.USER_INFO, user || userInfo)
      
      // 更新全局数据 - 使用app.setUserInfo确保token被正确保存
      app.setUserInfo(user || userInfo, standardLoginInfo)
      app.globalData.loginInfo = standardLoginInfo
      
      console.log('登录信息保存成功:', {
        userId: standardLoginInfo.user_id,
        nickName: standardLoginInfo.userProfile.nickname,
        token: token ? '已保存' : '未获取到token',
        tokenLength: token ? token.length : 0
      })
      
      // 验证token是否真的被保存到本地存储
      const savedToken = wx.getStorageSync('token')
      console.log('验证本地存储token:', {
        saved: savedToken ? '已保存' : '未保存',
        length: savedToken ? savedToken.length : 0,
        matches: savedToken === token
      })
    } catch (error) {
      console.error('保存登录信息失败:', error)
      throw new Error('登录信息保存失败')
    }
  },

  /**
   * 当code无效时重新获取code并重试登录
   * @param {Object} userInfo - 用户信息
   */
  retryLoginWithNewCode(userInfo) {
    console.log('开始重新获取code并重试登录')
    
    wx.login({
      success: (loginRes) => {
        console.log('重试获取code成功:', loginRes.code)
        if (loginRes.code) {
          // 使用新的code重试登录，标记为重试请求
          this.performLogin(loginRes.code, userInfo, true)
        } else {
          console.error('重试获取code失败:', loginRes)
          this.handleLoginError('重新获取登录凭证失败')
        }
      },
      fail: (error) => {
        console.error('重试wx.login调用失败:', error)
        this.handleLoginError('重新获取登录凭证失败')
      }
    })
  },

  /**
   * 处理登录错误
   */
  handleLoginError(message) {
    this.setData({ isLoading: false })
    uxManager.hideLoading()
    uxManager.showToast(message, 'none')
  },

  /**
   * 清除登录数据
   * 业务逻辑说明：
   * 1. 清除本地存储中的所有登录相关数据
   * 2. 重置全局应用状态
   * 3. 确保用户完全退出登录状态
   */
  clearLoginData() {
    try {
      // 清除本地存储数据
      const storageKeys = Object.values(LOGIN_CONFIG.STORAGE_KEYS)
      storageKeys.forEach(key => {
        wx.removeStorageSync(key)
      })
      
      // 重置全局应用状态
      if (app.globalData) {
        app.globalData.userInfo = null
        app.globalData.isLoggedIn = false
      }
      
      // 重置页面数据状态
      this.setData({
        isLoading: false
      })
      
      console.log('登录数据清除完成')
    } catch (error) {
      console.error('清除登录数据失败:', error)
    }
  },

  /**
   * 跳转到主页
   */
  navigateToHome() {
    wx.switchTab({
      url: '/pages/index/index',
      fail: (error) => {
        wx.redirectTo({
          url: '/pages/index/index'
        })
      }
    })
  },

  /**
   * 显示隐私政策
   */
  showPrivacy() {
    this.setData({ showPrivacyModal: true })
  },

  /**
   * 隐藏隐私政策
   */
  hidePrivacy() {
    this.setData({ showPrivacyModal: false })
  },

  /**
   * 显示服务条款
   */
  showTerms() {
    this.setData({ showTermsModal: true })
  },

  /**
   * 隐藏服务条款
   */
  hideTerms() {
    this.setData({ showTermsModal: false })
  },

  /**
   * 页面分享配置
   */
  onShareAppMessage() {
    return {
      title: '解忧百宝箱 - 让心灵找到温暖的港湾',
      path: '/pages/login/login',
      imageUrl: '/images/share-login.jpg'
    }
  }
})