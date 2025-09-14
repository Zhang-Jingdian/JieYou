/**
 * ============================================================================
 * Mock API 服务
 * 解忧百宝箱小程序 - 本地数据模拟和测试支持
 * 
 * 功能模块：
 * 1. 数据模拟 - 提供本地测试数据
 * 2. API模拟 - 模拟网络请求响应
 * 3. 延迟模拟 - 模拟真实网络延迟
 * 4. 状态模拟 - 模拟各种响应状态
 * 5. 数据管理 - 模拟数据的增删改查
 * 
 * 数据结构：
 * - userInfo: 用户基本信息
 * - userStats: 用户统计数据
 * - mockResponses: 模拟响应配置
 * 
 * 设计特色：
 * - 支持异步Promise响应
 * - 可配置的网络延迟
 * - 真实的数据结构模拟
 * - 统一的响应格式
 * 
 * @author Zhang Jingdian
 * @date 2025-01-17
 * @version 1.0.0
 * ============================================================================
 */
const mockData = {
  // 用户信息 - 符合数据结构文档标准
  userInfo: {
    userId: 1001,
    openid: 'mock_openid_12345',
    nickname: '解忧用户',
    avatarUrl: 'https://via.placeholder.com/100x100/4CAF50/FFFFFF?text=用户',
    score: 85, // 健康分数（0-100）
    status: 'active',
    createdAt: '2024-01-15T00:00:00Z',
    updatedAt: '2025-01-17T10:00:00Z',
    // 扩展字段（非数据库字段）
    phone: '138****8888',
    email: 'user@jieyou.com',
    level: 'VIP',
    points: 2580
  },
  
  // 统计数据
  userStats: {
    totalTests: 15,
    completedTests: 12,
    totalConsultations: 8,
    totalLetters: 23,
    favoriteTools: 6,
    studyDays: 45,
    lastActiveDate: '2024-01-20'
  }
};

// 模拟API响应
const mockApi = {
  // 获取用户信息
  getUserInfo() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          code: 200,
          message: '获取成功',
          data: mockData.userInfo
        });
      }, 300); // 模拟网络延迟
    });
  },
  
  // 获取用户统计数据
  getUserStats() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          code: 200,
          message: '获取成功',
          data: mockData.userStats
        });
      }, 500); // 模拟网络延迟
    });
  },
  
  // 验证用户token
  verifyAuth() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          code: 200,
          message: '验证成功',
          success: true,
          data: {
            valid: true,
            userId: 1001
          }
        });
      }, 200);
    });
  },
  
  // 通用请求处理
  request(options) {
    const { url, method = 'GET' } = options;
    
    // 根据URL路径返回对应的mock数据
    if (url.includes('/api/user/info')) {
      return this.getUserInfo();
    } else if (url.includes('/api/user/stats')) {
      return this.getUserStats();
    } else if (url.includes('/api/auth/verify')) {
      return this.verifyAuth();
    } else {
      // 默认返回成功响应
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({
            code: 200,
            message: '请求成功',
            success: true,
            data: {}
          });
        }, 200);
      });
    }
  }
};

module.exports = mockApi;