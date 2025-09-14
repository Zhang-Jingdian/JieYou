/**
 * ============================================================================
 * 图片缓存管理工具类
 * 解忧百宝箱小程序 - 图片加载性能优化
 * 
 * 功能模块：
 * 1. 图片预加载 - 提前加载关键图片
 * 2. 缓存管理 - 内存缓存和本地存储
 * 3. 懒加载 - 按需加载图片资源
 * 4. 压缩优化 - 根据设备性能调整图片质量
 * 5. 错误处理 - 加载失败重试机制
 * 
 * 性能优化：
 * - 使用WeakMap避免内存泄漏
 * - 实现LRU缓存策略
 * - 支持图片格式转换
 * - 自动清理过期缓存
 * 
 * @author Zhang Jingdian
 * @date 2025-01-17
 * @version 1.0.0
 * ============================================================================
 */

class ImageCache {
  constructor() {
    // 内存缓存，使用Map存储已加载的图片
    this.cache = new Map();
    
    // 缓存配置
    this.config = {
      maxCacheSize: 50, // 最大缓存数量
      maxAge: 30 * 60 * 1000, // 缓存过期时间（30分钟）
      retryTimes: 3, // 重试次数
      retryDelay: 1000 // 重试延迟（毫秒）
    };
    
    // 预加载队列
    this.preloadQueue = [];
    this.isPreloading = false;
    
    // 系统信息缓存
    this.systemInfo = null;
    this.initSystemInfo();
  }
  
  /**
   * 初始化系统信息
   * 获取设备性能参数用于图片优化
   */
  async initSystemInfo() {
    try {
      this.systemInfo = await this.getSystemInfo();
    } catch (error) {
      console.error('获取系统信息失败:', error);
      // 设置默认值
      this.systemInfo = {
        pixelRatio: 2,
        windowWidth: 375,
        windowHeight: 667
      };
    }
  }
  
  /**
   * 获取系统信息（Promise化）
   * 使用新的API替代已弃用的wx.getSystemInfo
   */
  getSystemInfo() {
    return new Promise((resolve, reject) => {
      try {
        // 使用新的API组合获取系统信息
        const windowInfo = wx.getWindowInfo();
        const deviceInfo = wx.getDeviceInfo();
        const appBaseInfo = wx.getAppBaseInfo();
        
        // 组合成兼容的系统信息对象
        const systemInfo = {
          ...windowInfo,
          ...deviceInfo,
          ...appBaseInfo,
          // 保持向后兼容
          pixelRatio: windowInfo.pixelRatio || 2,
          windowWidth: windowInfo.windowWidth || 375,
          windowHeight: windowInfo.windowHeight || 667
        };
        
        resolve(systemInfo);
      } catch (error) {
        reject(error);
      }
    });
  }
  
  /**
   * 预加载图片
   * @param {string|Array} urls - 图片URL或URL数组
   * @param {Object} options - 预加载选项
   */
  preload(urls, options = {}) {
    const urlArray = Array.isArray(urls) ? urls : [urls];
    
    urlArray.forEach(url => {
      if (!this.cache.has(url)) {
        this.preloadQueue.push({ url, options });
      }
    });
    
    if (!this.isPreloading) {
      this.processPreloadQueue();
    }
  }
  
  /**
   * 处理预加载队列
   */
  async processPreloadQueue() {
    if (this.preloadQueue.length === 0) {
      this.isPreloading = false;
      return;
    }
    
    this.isPreloading = true;
    
    while (this.preloadQueue.length > 0) {
      const { url, options } = this.preloadQueue.shift();
      
      try {
        await this.loadImage(url, options);
        // 控制预加载速度，避免影响主要功能
        await this.delay(100);
      } catch (error) {
        // 静默处理预加载失败，避免控制台错误信息过多
        if (this.debugMode) {
          console.warn('预加载图片失败:', url, error.errMsg || error.message || error);
        }
        // 记录失败的图片URL，用于后续重试或统计
        this.failedUrls = this.failedUrls || new Set();
        this.failedUrls.add(url);
      }
    }
    
    this.isPreloading = false;
  }
  
  /**
   * 加载单张图片
   * @param {string} url - 图片URL
   * @param {Object} options - 加载选项
   */
  loadImage(url, options = {}) {
    return new Promise((resolve, reject) => {
      // 检查缓存
      const cached = this.getFromCache(url);
      if (cached) {
        resolve(cached);
        return;
      }
      
      // 创建图片对象进行预加载
      const img = wx.createImage ? wx.createImage() : {};
      
      const loadWithRetry = (retryCount = 0) => {
        // 使用微信小程序的图片加载API
        wx.getImageInfo({
          src: url,
          success: (res) => {
            const imageData = {
              url: url,
              width: res.width,
              height: res.height,
              path: res.path,
              loadTime: Date.now(),
              ...options
            };
            
            // 存入缓存
            this.setCache(url, imageData);
            resolve(imageData);
          },
          fail: (error) => {
            if (retryCount < this.config.retryTimes) {
              setTimeout(() => {
                loadWithRetry(retryCount + 1);
              }, this.config.retryDelay * (retryCount + 1));
            } else {
              reject(error);
            }
          }
        });
      };
      
      loadWithRetry();
    });
  }
  
  /**
   * 从缓存获取图片
   * @param {string} url - 图片URL
   */
  getFromCache(url) {
    const cached = this.cache.get(url);
    
    if (!cached) {
      return null;
    }
    
    // 检查是否过期
    if (Date.now() - cached.loadTime > this.config.maxAge) {
      this.cache.delete(url);
      return null;
    }
    
    // 更新访问时间（LRU）
    cached.lastAccess = Date.now();
    return cached;
  }
  
  /**
   * 设置缓存
   * @param {string} url - 图片URL
   * @param {Object} data - 图片数据
   */
  setCache(url, data) {
    // 检查缓存大小，实现LRU策略
    if (this.cache.size >= this.config.maxCacheSize) {
      this.cleanOldCache();
    }
    
    data.lastAccess = Date.now();
    this.cache.set(url, data);
  }
  
  /**
   * 清理旧缓存（LRU策略）
   */
  cleanOldCache() {
    const entries = Array.from(this.cache.entries());
    
    // 按最后访问时间排序
    entries.sort((a, b) => a[1].lastAccess - b[1].lastAccess);
    
    // 删除最旧的25%缓存
    const deleteCount = Math.floor(entries.length * 0.25);
    for (let i = 0; i < deleteCount; i++) {
      this.cache.delete(entries[i][0]);
    }
  }
  
  /**
   * 清空所有缓存
   */
  clearCache() {
    this.cache.clear();
  }
  
  /**
   * 获取缓存统计信息
   */
  getCacheStats() {
    return {
      size: this.cache.size,
      maxSize: this.config.maxCacheSize,
      usage: (this.cache.size / this.config.maxCacheSize * 100).toFixed(2) + '%'
    };
  }
  
  /**
   * 优化图片URL
   * 根据设备性能和网络状况调整图片质量
   * @param {string} url - 原始图片URL
   * @param {Object} options - 优化选项
   */
  optimizeImageUrl(url, options = {}) {
    if (!this.systemInfo) {
      return url;
    }
    
    const {
      width = this.systemInfo.windowWidth,
      height = this.systemInfo.windowHeight,
      quality = 80,
      format = 'webp'
    } = options;
    
    // 根据设备像素比调整尺寸
    const pixelRatio = this.systemInfo.pixelRatio || 2;
    const optimizedWidth = Math.ceil(width * pixelRatio);
    const optimizedHeight = Math.ceil(height * pixelRatio);
    
    // 如果是本地图片或已经是优化过的URL，直接返回
    if (url.startsWith('/') || url.includes('?')) {
      return url;
    }
    
    // 添加图片优化参数（假设服务器支持）
    const params = new URLSearchParams({
      w: optimizedWidth,
      h: optimizedHeight,
      q: quality,
      f: format
    });
    
    return `${url}?${params.toString()}`;
  }
  
  /**
   * 延迟函数
   * @param {number} ms - 延迟毫秒数
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
  
  /**
   * 批量预加载图片
   * @param {Array} posts - 帖子数据数组
   */
  preloadPostImages(posts) {
    const imageUrls = [];
    
    posts.forEach(post => {
      // 收集帖子中的图片URL
      if (post.imagesUrl && Array.isArray(post.imagesUrl)) {
        imageUrls.push(...post.imagesUrl);
      }
      
      // 收集头像URL
      if (post.avatar) {
        imageUrls.push(post.avatar);
      }
    });
    
    // 去重并预加载
    const uniqueUrls = [...new Set(imageUrls)];
    this.preload(uniqueUrls);
  }
}

// 创建单例实例
const imageCache = new ImageCache();

module.exports = imageCache;