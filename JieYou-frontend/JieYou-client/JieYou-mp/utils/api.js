/**
 * ============================================================================
 * API 请求工具函数
 * 解忧百宝箱小程序 - 网络请求封装和管理
 * 
 * 功能模块：
 * 1. 请求封装 - 统一的HTTP请求接口
 * 2. 错误处理 - 网络错误和业务错误处理
 * 3. 拦截器 - 请求和响应拦截处理
 * 4. Mock支持 - 本地数据模拟
 * 5. 文件上传 - 图片和文件上传功能
 * 6. 状态管理 - 加载状态和错误状态
 * 
 * 设计模式：
 * - Promise封装异步请求
 * - 统一错误处理机制
 * - 可配置的请求参数
 * - 支持请求和响应拦截
 * 
 * @author Zhang Jingdian
 * @date 2025-09-14
 * @version 1.0.0
 * ============================================================================
 */
const config = {
  baseUrl: 'http://127.0.0.1:8080/user',
  timeout: 10000, // 请求超时时间
  useMock: false, // 关闭mock模式，使用真实API
  header: {
    'Content-Type': 'application/json'
  }
};

// 引入mock API服务
const mockApi = require('./mockApi');

/**
 * 封装微信小程序请求
 * @param {Object} options 请求配置
 * @returns {Promise}
 */
function request(options) {
  // 如果启用mock模式，使用本地mock数据
  if (config.useMock) {
    // 显示加载提示
    if (options.loading !== false) {
      wx.showLoading({
        title: options.loadingText || '请求中...',
        mask: true
      });
    }
    
    return mockApi.request(options).then(result => {
      // 隐藏加载提示
      if (options.loading !== false) {
        wx.hideLoading();
      }
      
      // Mock API请求成功
      return result;
    }).catch(err => {
      // 隐藏加载提示
      if (options.loading !== false) {
        wx.hideLoading();
      }
      
      console.error('Mock API请求失败:', err);
      throw err;
    });
  }
  
  // 原有的网络请求逻辑
  return new Promise((resolve, reject) => {
    // 显示加载提示
    if (options.loading !== false) {
      wx.showLoading({
        title: options.loadingText || '请求中...',
        mask: true
      });
    }

    // 获取用户token
    const token = wx.getStorageSync('token');
    console.log('API请求token检查:', {
      hasToken: !!token,
      tokenLength: token ? token.length : 0,
      url: options.url
    });
    
    // 构建请求头
    const header = {
      ...config.header,
      ...options.header
    };
    
    if (token) {
      header.Authorization = `Bearer ${token}`;
      console.log('已添加Authorization头:', header.Authorization.substring(0, 20) + '...');
    } else {
      console.warn('未找到token，API请求可能失败');
    }

    wx.request({
      url: `${config.baseUrl}${options.url}`,
      method: options.method || 'GET',
      data: options.data || {},
      header,
      timeout: options.timeout || config.timeout,
      success: (res) => {
        // 隐藏加载提示
        if (options.loading !== false) {
          wx.hideLoading();
        }

        // 处理响应
        if (res.statusCode === 200) {
          console.log('前端收到的响应数据:', res.data);
          const { code, data, message } = res.data;
          console.log('解析出的code值:', code, '类型:', typeof code);
          
          if (code === 'SUCCESS') {
            // 对于登录接口，返回完整的响应数据
            if (options.url && options.url.includes('/login')) {
              resolve(res.data);
            } else {
              resolve(data);
            }
          } else if (code === 'UNAUTHORIZED') {
            // token过期，跳转登录
            handleTokenExpired();
            reject(new Error(message || '登录已过期'));
          } else {
            // 业务错误
            if (options.showError !== false) {
              wx.showToast({
                title: message || '请求失败',
                icon: 'none'
              });
            }
            reject(new Error(message || '请求失败'));
          }
        } else {
          // HTTP错误
          const errorMsg = getHttpErrorMessage(res.statusCode);
          if (options.showError !== false) {
            wx.showToast({
              title: errorMsg,
              icon: 'none'
            });
          }
          reject(new Error(errorMsg));
        }
      },
      fail: (err) => {
        // 隐藏加载提示
        if (options.loading !== false) {
          wx.hideLoading();
        }

        // 网络错误
        const errorMsg = '网络连接失败，请检查网络设置';
        if (options.showError !== false) {
          wx.showToast({
            title: errorMsg,
            icon: 'none'
          });
        }
        reject(new Error(errorMsg));
      }
    });
  });
}

/**
 * 处理token过期
 */
function handleTokenExpired() {
  // 清除本地存储的用户信息
  wx.removeStorageSync('token');
  wx.removeStorageSync('userInfo');
  
  // 跳转到登录页面
  wx.reLaunch({
    url: '/pages/login/login'
  });
}

/**
 * 获取HTTP错误信息
 * @param {Number} statusCode HTTP状态码
 * @returns {String} 错误信息
 */
function getHttpErrorMessage(statusCode) {
  const errorMap = {
    400: '请求参数错误',
    401: '未授权访问',
    403: '禁止访问',
    404: '请求资源不存在',
    405: '请求方法不允许',
    408: '请求超时',
    500: '服务器内部错误',
    502: '网关错误',
    503: '服务不可用',
    504: '网关超时'
  };
  
  return errorMap[statusCode] || `请求失败 (${statusCode})`;
}

/**
 * GET请求
 * @param {String} url 请求地址
 * @param {Object} data 请求参数
 * @param {Object} options 其他配置
 * @returns {Promise}
 */
function get(url, data = {}, options = {}) {
  return request({
    url,
    method: 'GET',
    data,
    ...options
  });
}

/**
 * POST请求
 * @param {String} url 请求地址
 * @param {Object} data 请求数据
 * @param {Object} options 其他配置
 * @returns {Promise}
 */
function post(url, data = {}, options = {}) {
  return request({
    url,
    method: 'POST',
    data,
    ...options
  });
}

/**
 * PUT请求
 * @param {String} url 请求地址
 * @param {Object} data 请求数据
 * @param {Object} options 其他配置
 * @returns {Promise}
 */
function put(url, data = {}, options = {}) {
  return request({
    url,
    method: 'PUT',
    data,
    ...options
  });
}

/**
 * DELETE请求
 * @param {String} url 请求地址
 * @param {Object} data 请求参数
 * @param {Object} options 其他配置
 * @returns {Promise}
 */
function del(url, data = {}, options = {}) {
  return request({
    url,
    method: 'DELETE',
    data,
    ...options
  });
}

/**
 * 上传文件
 * @param {String} url 上传地址
 * @param {String} filePath 文件路径
 * @param {Object} formData 额外表单数据
 * @param {Object} options 其他配置
 * @returns {Promise}
 */
function upload(url, filePath, formData = {}, options = {}) {
  return new Promise((resolve, reject) => {
    // 显示上传进度
    if (options.loading !== false) {
      wx.showLoading({
        title: '上传中...',
        mask: true
      });
    }

    // 获取用户token
    const token = wx.getStorageSync('token');
    const header = {
      ...options.header
    };
    
    if (token) {
      header.Authorization = `Bearer ${token}`;
    }

    const uploadTask = wx.uploadFile({
      url: `${config.baseUrl}${url}`,
      filePath,
      name: options.name || 'file',
      formData,
      header,
      success: (res) => {
        if (options.loading !== false) {
          wx.hideLoading();
        }

        try {
          const data = JSON.parse(res.data);
          if (data.code === 'SUCCESS') {
            resolve(data.data);
          } else {
            reject(new Error(data.message || '上传失败'));
          }
        } catch (e) {
          reject(new Error('响应数据格式错误'));
        }
      },
      fail: (err) => {
        if (options.loading !== false) {
          wx.hideLoading();
        }
        reject(new Error('上传失败'));
      }
    });

    // 监听上传进度
    if (options.onProgress) {
      uploadTask.onProgressUpdate(options.onProgress);
    }
  });
}

module.exports = {
  request,
  get,
  post,
  put,
  del,
  upload,
  config
};