/**
 * ============================================================================
 * API服务层
 * 解忧百宝箱小程序 - 统一接口管理和数据服务
 * 
 * 功能模块：
 * 1. 用户服务 - 登录、注册、个人信息管理
 * 2. 情绪服务 - 情绪记录的增删改查和统计
 * 3. 信件服务 - 信件收发、联系人管理
 * 4. 宝藏服务 - 宝藏内容的浏览、搜索、收藏
 * 5. 测试服务 - 心理测试的执行和结果管理
 * 6. 通用服务 - 文件上传、配置获取、反馈举报
 * 7. 数据管理 - 缓存管理和数据持久化
 * 
 * 服务架构：
 * - userApi: 用户相关接口封装
 * - emotionApi: 情绪仓库接口封装
 * - letterApi: 信件功能接口封装
 * - treasureApi: 宝藏功能接口封装
 * - testApi: 心理测试接口封装
 * - commonApi: 通用功能接口封装
 * - DataManager: 数据缓存管理类
 * - dataService: 高级数据服务封装
 * 
 * 设计特色：
 * - 模块化接口管理
 * - 统一的缓存策略
 * - 智能数据预加载
 * - 错误处理和重试机制
 * 
 * @author Zhang Jingdian
 * @date 2025-09-14
 * @version 1.0.0
 * ============================================================================
 */
const { get, post, put, del, upload } = require('./api.js');

/**
 * 用户相关接口
 */
const userApi = {
  // 微信登录
  wxLogin(data) {
    return post('/login', data);
  },
  
  // 获取用户信息
  getUserInfo() {
    return get('/info');
  },
  
  // 更新用户信息
  updateUserInfo(data) {
    return put('/info', data);
  },
  
  // 刷新Token
  refreshToken() {
    return post('/refresh');
  },
  
  // 用户登出
  logout() {
    return post('/logout');
  },
  
  // 上传头像（保留原有功能）
  uploadAvatar(filePath) {
    return upload('/user/avatar', filePath);
  }
};

/**
 * 情绪仓库相关接口
 */
const emotionApi = {
  // 获取情绪记录列表
  getEmotionList(params = {}) {
    return get('/emotion/list', params);
  },
  
  // 获取情绪记录详情
  getEmotionDetail(id) {
    return get(`/emotion/${id}`);
  },
  
  // 添加情绪记录
  addEmotion(data) {
    return post('/emotion', data);
  },
  
  // 更新情绪记录
  updateEmotion(id, data) {
    return put(`/emotion/${id}`, data);
  },
  
  // 删除情绪记录
  deleteEmotion(id) {
    return del(`/emotion/${id}`);
  },
  
  // 获取情绪统计
  getEmotionStats(params = {}) {
    return get('/emotion/stats', params);
  },
  
  // 分享情绪记录
  shareEmotion(id) {
    return post(`/emotion/${id}/share`);
  }
};

/**
 * 日记模块相关接口
 */
const diaryApi = {
  // 创建日记
  createDiary(data) {
    return post('/diary', data);
  },
  
  // 获取日记列表
  getDiaryList(params = {}) {
    return get('/diary/list', params);
  },
  
  // 获取日记详情
  getDiaryDetail(diaryId) {
    return get(`/diary/${diaryId}`);
  },
  
  // 更新日记
  updateDiary(diaryId, data) {
    return put(`/diary/${diaryId}`, data);
  },
  
  // 删除日记
  deleteDiary(diaryId) {
    return del(`/diary/${diaryId}`);
  },
  
  // 获取心情统计
  getMoodStats(params = {}) {
    return get('/diary/moodStats', params);
  }
};

/**
 * 书信邮局相关接口
 */
const letterApi = {
  // 获取信件列表
  getLetterList(params = {}) {
    return get('/letter/list', params);
  },
  
  // 获取信件详情
  getLetterDetail(id) {
    return get(`/letter/${id}`);
  },
  
  // 发送信件
  sendLetter(data) {
    return post('/letter/send', data);
  },
  
  // 获取收件箱
  getInbox(params = {}) {
    return get('/letter/inbox', params);
  },
  
  // 获取发件箱
  getOutbox(params = {}) {
    return get('/letter/outbox', params);
  },
  
  // 标记信件已读
  markAsRead(id) {
    return put(`/letter/${id}/read`);
  },
  
  // 删除信件
  deleteLetter(id) {
    return del(`/letter/${id}`);
  },
  
  // 获取联系人列表
  getContacts() {
    return get('/letter/contacts');
  },
  
  // 添加联系人
  addContact(data) {
    return post('/letter/contacts', data);
  }
};

/**
 * 百宝箱相关接口
 */
const treasureApi = {
  // 获取宝藏列表
  getTreasureList(params = {}) {
    return get('/treasure/list', params);
  },
  
  // 获取宝藏详情
  getTreasureDetail(id) {
    return get(`/treasure/${id}`);
  },
  
  // 搜索宝藏
  searchTreasure(params = {}) {
    return get('/treasure/search', params);
  },
  
  // 获取宝藏分类
  getTreasureCategories() {
    return get('/treasure/categories');
  },
  
  // 收藏宝藏
  favoriteTreasure(id) {
    return post(`/treasure/${id}/favorite`);
  },
  
  // 取消收藏
  unfavoriteTreasure(id) {
    return del(`/treasure/${id}/favorite`);
  },
  
  // 获取收藏列表
  getFavoriteList(params = {}) {
    return get('/treasure/favorites', params);
  },
  
  // 分享宝藏
  shareTreasure(id) {
    return post(`/treasure/${id}/share`);
  },
  
  // 上传宝藏内容
  uploadTreasure(data) {
    return post('/treasure/upload', data);
  }
};

/**
 * 心理测试相关接口
 */
const testApi = {
  // 获取测试列表
  getTestList(params = {}) {
    return get('/test/list', params);
  },
  
  // 获取测试详情
  getTestDetail(id) {
    return get(`/test/${id}`);
  },
  
  // 获取测试分类
  getTestCategories() {
    return get('/test/categories');
  },
  
  // 开始测试
  startTest(id) {
    return post(`/test/${id}/start`);
  },
  
  // 提交测试答案
  submitTest(id, data) {
    return post(`/test/${id}/submit`, data);
  },
  
  // 获取测试结果
  getTestResult(id) {
    return get(`/test/result/${id}`);
  },
  
  // 获取我的测试记录
  getMyTestRecords(params = {}) {
    return get('/test/my-records', params);
  },
  
  // 收藏测试
  favoriteTest(id) {
    return post(`/test/${id}/favorite`);
  },
  
  // 取消收藏测试
  unfavoriteTest(id) {
    return del(`/test/${id}/favorite`);
  },
  
  // 分享测试
  shareTest(id) {
    return post(`/test/${id}/share`);
  },
  
  // 购买付费测试
  purchaseTest(id) {
    return post(`/test/${id}/purchase`);
  }
};

/**
 * 通用接口
 */
const commonApi = {
  // 上传文件
  uploadFile(filePath, type = 'image') {
    return upload('/common/upload', filePath, { type });
  },
  
  // 获取配置信息
  getConfig() {
    return get('/common/config');
  },
  
  // 意见反馈
  feedback(data) {
    return post('/common/feedback', data);
  },
  
  // 举报内容
  report(data) {
    return post('/common/report', data);
  },
  
  // 获取版本信息
  getVersion() {
    return get('/common/version');
  },
  
  // 检查更新
  checkUpdate() {
    return get('/common/check-update');
  }
};

/**
 * 数据管理器
 */
class DataManager {
  constructor() {
    this.cache = new Map();
    this.cacheTimeout = 5 * 60 * 1000; // 5分钟缓存
  }
  
  /**
   * 获取缓存数据
   * @param {String} key 缓存键
   * @returns {*} 缓存数据
   */
  getCache(key) {
    const item = this.cache.get(key);
    if (!item) return null;
    
    if (Date.now() > item.expiry) {
      this.cache.delete(key);
      return null;
    }
    
    return item.data;
  }
  
  /**
   * 设置缓存数据
   * @param {String} key 缓存键
   * @param {*} data 缓存数据
   * @param {Number} timeout 过期时间（毫秒）
   */
  setCache(key, data, timeout = this.cacheTimeout) {
    this.cache.set(key, {
      data,
      expiry: Date.now() + timeout
    });
  }
  
  /**
   * 清除缓存
   * @param {String} key 缓存键，不传则清除所有
   */
  clearCache(key = null) {
    if (key) {
      this.cache.delete(key);
    } else {
      this.cache.clear();
    }
  }
  
  /**
   * 带缓存的请求
   * @param {String} cacheKey 缓存键
   * @param {Function} requestFn 请求函数
   * @param {Number} timeout 缓存时间
   * @returns {Promise} 请求结果
   */
  async requestWithCache(cacheKey, requestFn, timeout = this.cacheTimeout) {
    // 先尝试从缓存获取
    const cached = this.getCache(cacheKey);
    if (cached) {
      return cached;
    }
    
    // 发起请求
    try {
      const data = await requestFn();
      this.setCache(cacheKey, data, timeout);
      return data;
    } catch (error) {
      throw error;
    }
  }
}

// 创建数据管理器实例
const dataManager = new DataManager();

/**
 * 业务数据服务
 */
const dataService = {
  // 获取用户信息（带缓存）
  async getUserInfo() {
    return dataManager.requestWithCache('userInfo', () => userApi.getUserInfo());
  },
  
  // 获取情绪记录列表（带缓存）
  async getEmotionList(params = {}, useCache = true) {
    const cacheKey = `emotionList_${JSON.stringify(params)}`;
    if (useCache) {
      return dataManager.requestWithCache(cacheKey, () => emotionApi.getEmotionList(params));
    }
    return emotionApi.getEmotionList(params);
  },
  
  // 获取宝藏分类（带缓存）
  async getTreasureCategories() {
    return dataManager.requestWithCache('treasureCategories', () => treasureApi.getTreasureCategories(), 30 * 60 * 1000); // 30分钟缓存
  },
  
  // 获取测试分类（带缓存）
  async getTestCategories() {
    return dataManager.requestWithCache('testCategories', () => testApi.getTestCategories(), 30 * 60 * 1000); // 30分钟缓存
  },
  
  // 获取日记列表（带缓存）
  async getDiaryList(params = {}, useCache = true) {
    const cacheKey = `diaryList_${JSON.stringify(params)}`;
    if (useCache) {
      return dataManager.requestWithCache(cacheKey, () => diaryApi.getDiaryList(params));
    }
    return diaryApi.getDiaryList(params);
  },
  
  // 获取心情统计（带缓存）
  async getMoodStats(params = {}) {
    const cacheKey = `moodStats_${JSON.stringify(params)}`;
    return dataManager.requestWithCache(cacheKey, () => diaryApi.getMoodStats(params), 10 * 60 * 1000); // 10分钟缓存
  },
  
  // 清除用户相关缓存
  clearUserCache() {
    dataManager.clearCache('userInfo');
  },
  
  // 清除所有缓存
  clearAllCache() {
    dataManager.clearCache();
  }
};

module.exports = {
  userApi,
  emotionApi,
  diaryApi,
  letterApi,
  treasureApi,
  testApi,
  commonApi,
  dataManager,
  dataService
};