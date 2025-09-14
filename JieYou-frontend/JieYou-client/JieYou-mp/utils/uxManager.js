/**
 * ============================================================================
 * 用户体验管理器
 * 解忧百宝箱小程序 - 统一用户交互和体验管理
 * 
 * 功能模块：
 * 1. 加载管理 - 统一的加载状态控制
 * 2. 消息提示 - Toast、Modal、ActionSheet管理
 * 3. 错误处理 - 统一错误处理和用户反馈
 * 4. 网络监控 - 网络状态检测和处理
 * 5. 性能监控 - 页面性能和用户行为监控
 * 6. 工具函数 - 防抖、节流等实用工具
 * 
 * 核心特性：
 * - 智能加载状态管理
 * - 队列化消息提示
 * - 统一错误处理机制
 * - 网络状态自动检测
 * - 性能数据收集
 * 
 * 设计模式：
 * - 单例模式管理全局状态
 * - 队列模式处理并发消息
 * - 观察者模式监控状态变化
 * - 策略模式处理不同错误类型
 * 
 * @author Zhang Jingdian
 * @date 2025-01-17
 * @version 1.0.0
 * ============================================================================
 */

class UXManager {
  constructor() {
    this.loadingCount = 0;
    this.toastQueue = [];
    this.isToastShowing = false;
    this.currentPage = null;
  }

  /**
   * 初始化UX管理器
   * @param {Object} page 当前页面实例
   */
  init(page) {
    this.currentPage = page;
    // UXManager 已初始化
  }

  /**
   * 显示加载状态
   * @param {string} title 加载文本
   * @param {boolean} mask 是否显示遮罩
   */
  showLoading(title = '加载中...', mask = true) {
    this.loadingCount++;
    wx.showLoading({
      title,
      mask
    });
  }

  /**
   * 隐藏加载状态
   */
  hideLoading() {
    this.loadingCount--;
    if (this.loadingCount <= 0) {
      this.loadingCount = 0;
      wx.hideLoading();
    }
  }

  /**
   * 强制隐藏加载状态
   */
  forceHideLoading() {
    this.loadingCount = 0;
    wx.hideLoading();
  }

  /**
   * 显示消息提示
   * @param {string} title 提示文本
   * @param {string} icon 图标类型
   * @param {number} duration 显示时长
   */
  showToast(title, icon = 'none', duration = 2000) {
    const toastConfig = {
      title,
      icon,
      duration,
      mask: false
    };

    if (this.isToastShowing) {
      this.toastQueue.push(toastConfig);
    } else {
      this._showToastInternal(toastConfig);
    }
  }

  /**
   * 内部显示Toast方法
   */
  _showToastInternal(config) {
    this.isToastShowing = true;
    wx.showToast(config);
    
    setTimeout(() => {
      this.isToastShowing = false;
      if (this.toastQueue.length > 0) {
        const nextToast = this.toastQueue.shift();
        this._showToastInternal(nextToast);
      }
    }, config.duration);
  }

  /**
   * 显示成功提示
   */
  showSuccess(title, duration = 2000) {
    this.showToast(title, 'success', duration);
  }

  /**
   * 显示错误提示
   */
  showError(title, duration = 3000) {
    this.showToast(title, 'error', duration);
  }

  /**
   * 显示警告提示
   */
  showWarning(title, duration = 2500) {
    this.showToast(title, 'none', duration);
  }

  /**
   * 显示确认对话框
   * @param {Object} options 配置选项
   */
  showModal(options = {}) {
    const defaultOptions = {
      title: '提示',
      content: '',
      showCancel: true,
      cancelText: '取消',
      confirmText: '确定',
      cancelColor: '#000000',
      confirmColor: '#576B95'
    };

    const config = { ...defaultOptions, ...options };

    return new Promise((resolve) => {
      wx.showModal({
        ...config,
        success: (res) => {
          resolve({
            confirm: res.confirm,
            cancel: res.cancel
          });
        },
        fail: () => {
          resolve({
            confirm: false,
            cancel: true
          });
        }
      });
    });
  }

  /**
   * 显示操作菜单
   * @param {Array} itemList 菜单项列表
   */
  showActionSheet(itemList) {
    return new Promise((resolve) => {
      wx.showActionSheet({
        itemList,
        success: (res) => {
          resolve({
            tapIndex: res.tapIndex,
            cancel: false
          });
        },
        fail: () => {
          resolve({
            tapIndex: -1,
            cancel: true
          });
        }
      });
    });
  }

  /**
   * 处理API错误
   * @param {Error} error 错误对象
   * @param {Object} options 处理选项
   */
  handleError(error, options = {}) {
    const {
      showToast = true,
      showModal = false,
      customMessage = '',
      onRetry = null
    } = options;

    let errorMessage = customMessage || this._getErrorMessage(error);

    if (showModal) {
      this.showModal({
        title: '错误提示',
        content: errorMessage,
        showCancel: !!onRetry,
        cancelText: '取消',
        confirmText: onRetry ? '重试' : '确定'
      }).then((result) => {
        if (result.confirm && onRetry) {
          onRetry();
        }
      });
    } else if (showToast) {
      this.showError(errorMessage);
    }

    // 记录错误日志
    this._logError(error);
  }

  /**
   * 获取错误信息
   */
  _getErrorMessage(error) {
    if (typeof error === 'string') {
      return error;
    }

    if (error.message) {
      return error.message;
    }

    if (error.errMsg) {
      return error.errMsg;
    }

    // 根据错误码返回友好提示
    const errorCode = error.code || error.statusCode;
    const errorMessages = {
      400: '请求参数错误',
      401: '未授权访问',
      403: '权限不足',
      404: '请求的资源不存在',
      500: '服务器内部错误',
      502: '网关错误',
      503: '服务暂不可用',
      504: '网关超时',
      'NETWORK_ERROR': '网络连接失败',
      'TIMEOUT': '请求超时',
      'PARSE_ERROR': '数据解析失败'
    };

    return errorMessages[errorCode] || '未知错误，请稍后重试';
  }

  /**
   * 记录错误日志
   */
  _logError(error) {
    const errorInfo = {
      message: error.message || error.errMsg || '未知错误',
      stack: error.stack,
      timestamp: new Date().toISOString(),
      url: getCurrentPages().length > 0 ? getCurrentPages()[getCurrentPages().length - 1].route : '',
      userAgent: wx.getSystemInfoSync()
    };

    console.error('UX Manager Error:', errorInfo);
  }

  /**
   * 网络状态检查
   */
  checkNetworkStatus() {
    return new Promise((resolve) => {
      wx.getNetworkType({
        success: (res) => {
          const isConnected = res.networkType !== 'none';
          resolve({
            isConnected,
            networkType: res.networkType
          });
        },
        fail: () => {
          resolve({
            isConnected: false,
            networkType: 'unknown'
          });
        }
      });
    });
  }

  /**
   * 防抖处理
   * @param {Function} func 要防抖的函数
   * @param {number} delay 延迟时间
   */
  debounce(func, delay = 300) {
    let timeoutId;
    return function (...args) {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func.apply(this, args), delay);
    };
  }

  /**
   * 节流处理
   * @param {Function} func 要节流的函数
   * @param {number} delay 间隔时间
   */
  throttle(func, delay = 300) {
    let lastTime = 0;
    return function (...args) {
      const now = Date.now();
      if (now - lastTime >= delay) {
        lastTime = now;
        func.apply(this, args);
      }
    };
  }

  /**
   * 页面性能监控
   */
  startPerformanceMonitor() {
    const startTime = Date.now();
    
    return {
      end: () => {
        const endTime = Date.now();
        const duration = endTime - startTime;
        // 页面加载完成
        return duration;
      }
    };
  }
}

// 创建全局实例
const uxManager = new UXManager();

// 导出实例和类
module.exports = {
  uxManager,
  UXManager
};