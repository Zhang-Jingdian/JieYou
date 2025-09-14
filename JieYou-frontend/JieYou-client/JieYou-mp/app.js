// app.js
const api = require('./utils/api')

App({
  onLaunch() {
    // 初始化全局数据
    this.initGlobalData()
    
    // 检查登录状态
    this.checkLoginStatus()
    
    // 加载自定义字体
    this.loadCustomFonts()
  },

  onShow() {
    // 小程序显示时的处理逻辑
  },

  onHide() {
    // 小程序隐藏时的处理逻辑
  },

  /**
   * 初始化全局数据
   */
  initGlobalData() {
    // 从本地存储恢复用户信息
    const userInfo = wx.getStorageSync('userInfo')
    const loginInfo = wx.getStorageSync('loginInfo')
    
    if (userInfo && loginInfo) {
      this.globalData.userInfo = userInfo
      this.globalData.loginInfo = loginInfo
      this.globalData.isLoggedIn = true
    } else {
      this.globalData.isLoggedIn = false
    }
    
    // 全局数据初始化完成
  },

  /**
   * 检查登录状态
   */
  checkLoginStatus() {
    const token = wx.getStorageSync('token')
    const loginInfo = wx.getStorageSync('loginInfo')
    const loginTime = wx.getStorageSync('loginTime')
    
    if (token && loginInfo && loginTime) {
      const currentTime = Date.now()
      const expireTime = 7 * 24 * 60 * 60 * 1000 // 7天过期时间
      
      // 检查是否过期
      if (currentTime - loginTime < expireTime) {
        // 用户已登录，登录状态有效
        this.globalData.isLoggedIn = true
        this.globalData.loginInfo = loginInfo
        this.globalData.userInfo = wx.getStorageSync('userInfo')
        return true
      } else {
        // 登录已过期，清除登录数据
        this.clearLoginData()
      }
    }
    
    // 用户未登录
    this.globalData.isLoggedIn = false
    return false
  },

  /**
   * 清除登录数据
   */
  clearLoginData() {
    try {
      wx.removeStorageSync('token')
      wx.removeStorageSync('loginInfo')
      wx.removeStorageSync('loginTime')
      wx.removeStorageSync('userInfo')
      
      this.globalData.userInfo = null
      this.globalData.loginInfo = null
      this.globalData.isLoggedIn = false
      
      // 登录数据清除成功
    } catch (error) {
      console.error('清除登录数据失败：', error)
    }
  },

  /**
   * 设置用户登录信息
   */
  setUserInfo(userInfo, loginInfo) {
    console.log('app.setUserInfo被调用:', {
      hasUserInfo: !!userInfo,
      hasLoginInfo: !!loginInfo,
      hasToken: !!(loginInfo && loginInfo.token),
      tokenLength: (loginInfo && loginInfo.token) ? loginInfo.token.length : 0
    })
    
    // 字段映射：确保用户信息字段与前端界面期望一致
    const mappedUserInfo = userInfo ? {
      ...userInfo,
      avatar: userInfo.avatar_url || userInfo.avatar,
      nickName: userInfo.nickname || userInfo.nickName,
      // 保留原始字段
      avatar_url: userInfo.avatar_url,
      nickname: userInfo.nickname
    } : userInfo
    
    console.log('app.setUserInfo - 原始用户信息:', userInfo)
    console.log('app.setUserInfo - 映射后用户信息:', mappedUserInfo)
    
    this.globalData.userInfo = mappedUserInfo
    this.globalData.loginInfo = loginInfo
    this.globalData.isLoggedIn = true
    
    // 保存到本地存储
    try {
      wx.setStorageSync('userInfo', mappedUserInfo)
      wx.setStorageSync('loginInfo', loginInfo)
      wx.setStorageSync('loginTime', Date.now())
      // 如果loginInfo中包含token，也要保存token
      if (loginInfo && loginInfo.token) {
        wx.setStorageSync('token', loginInfo.token)
        console.log('通过app.setUserInfo保存token成功，长度:', loginInfo.token.length)
      } else {
        console.warn('app.setUserInfo: loginInfo中没有token')
      }
      // 用户信息设置成功
    } catch (error) {
      console.error('保存用户信息失败：', error)
    }
  },

  /**
   * 获取用户信息
   */
  getUserInfo() {
    return this.globalData.userInfo
  },

  /**
   * 检查是否已登录
   */
  isLoggedIn() {
    return this.globalData.isLoggedIn
  },

  /**
   * 强制跳转到登录页
   */
  navigateToLogin() {
    wx.reLaunch({
      url: '/pages/login/login'
    })
  },

  /**
   * 加载自定义字体
   */
  loadCustomFonts() {
    // 注意：由于微信小程序不支持本地字体文件，这里提供两种解决方案：
    // 方案1：使用网络字体（需要将字体文件上传到支持CORS的服务器）
    // 方案2：使用base64编码的字体（适合小字体文件）
    
    // 方案1示例（需要替换为实际的网络字体URL）：
    /*
    wx.loadFontFace({
      family: 'JiangchengYuanti',
      source: 'url("https://your-server.com/fonts/jiangcheng-yuanti.ttf")',
      global: true,
      success: (res) => {
        console.log('江城圆体字体加载成功', res)
      },
      fail: (err) => {
        console.error('江城圆体字体加载失败', err)
      }
    })
    */
    
    // 方案2示例（需要将字体转换为base64）：
    /*
    wx.loadFontFace({
      family: 'JiangchengYuanti',
      source: 'url("data:font/truetype;charset=utf-8;base64,YOUR_BASE64_STRING_HERE")',
      global: true,
      success: (res) => {
        console.log('江城圆体字体加载成功', res)
      },
      fail: (err) => {
        console.error('江城圆体字体加载失败', err)
      }
    })
    */
    
    console.log('字体加载方法已准备，请根据实际情况选择加载方案')
  },

  /**
   * 网络请求方法
   */
  request(options) {
    return api.request(options)
  },

  /**
   * 全局数据
   */
  globalData: {
    userInfo: null,
    loginInfo: null,
    isLoggedIn: false,
    version: '1.0.0',
    posts: [] // 全局帖子数据，用于同步点赞状态
  }
})
