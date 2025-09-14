/**
 * 数据结构优化工具类
 * 提供高效的数据操作和索引管理功能
 * 
 * 主要功能：
 * 1. Map索引优化 - 使用Map替代数组查找，提升O(n)到O(1)性能
 * 2. 批量数据操作 - 减少频繁的setData调用
 * 3. 数据缓存管理 - 智能缓存策略，避免重复计算
 * 4. 内存优化 - WeakMap和对象池技术
 * 
 * @author Zhang Jingdian
 * @date 2025-01-17
 * @version 1.0.0
 */

class DataOptimizer {
  constructor() {
    // 帖子ID到索引的映射，提升查找性能
    this.postIndexMap = new Map();
    
    // 话题分类索引，避免重复过滤
    this.topicIndexMap = new Map();
    
    // 用户关注状态缓存
    this.followStatusCache = new Map();
    
    // 批量更新队列
    this.updateQueue = [];
    this.updateTimer = null;
    
    // 对象池，复用对象减少GC压力
    this.objectPool = {
      posts: [],
      columns: []
    };
  }

  /**
   * 初始化帖子数据索引
   * 为帖子数组创建高效的ID到索引映射
   * @param {Array} posts - 帖子数组
   */
  initializePostIndex(posts) {
    this.postIndexMap.clear();
    this.topicIndexMap.clear();
    
    posts.forEach((post, index) => {
      // 创建ID到索引的映射
      this.postIndexMap.set(post.postId, index);
      
      // 创建话题分类索引
      const topic = post.topic;
      if (!this.topicIndexMap.has(topic)) {
        this.topicIndexMap.set(topic, []);
      }
      this.topicIndexMap.get(topic).push(index);
    });
  }

  /**
   * 高效查找帖子
   * 使用Map索引替代数组遍历，性能从O(n)提升到O(1)
   * @param {number} postId - 帖子ID
   * @param {Array} posts - 帖子数组
   * @returns {Object|null} 找到的帖子对象
   */
  findPostById(postId, posts) {
    const index = this.postIndexMap.get(postId);
    return index !== undefined ? posts[index] : null;
  }

  /**
   * 获取帖子索引
   * @param {number} postId - 帖子ID
   * @returns {number} 帖子在数组中的索引，未找到返回-1
   */
  getPostIndex(postId) {
    return this.postIndexMap.get(postId) ?? -1;
  }

  /**
   * 高效话题过滤
   * 使用预建索引避免重复遍历
   * @param {string} topic - 话题标识
   * @param {Array} posts - 原始帖子数组
   * @returns {Array} 过滤后的帖子数组
   */
  filterPostsByTopic(topic, posts) {
    if (!topic || topic === 'all') {
      return posts;
    }
    
    const indices = this.topicIndexMap.get(topic);
    if (!indices) {
      return [];
    }
    
    return indices.map(index => posts[index]);
  }

  /**
   * 批量更新帖子数据
   * 减少频繁的数组操作和setData调用
   * @param {Array} posts - 帖子数组
   * @param {Array} updates - 更新操作数组 [{postId, changes}, ...]
   * @returns {Array} 更新后的帖子数组
   */
  batchUpdatePosts(posts, updates) {
    const updatedPosts = [...posts];
    
    updates.forEach(({postId, changes}) => {
      const index = this.getPostIndex(postId);
      if (index !== -1) {
        updatedPosts[index] = {
          ...updatedPosts[index],
          ...changes
        };
      }
    });
    
    return updatedPosts;
  }

  /**
   * 优化的瀑布流分布算法
   * 使用对象池和预分配数组提升性能
   * @param {Array} posts - 帖子数组
   * @returns {Object} {leftColumn, rightColumn}
   */
  distributeToColumns(posts) {
    // 从对象池获取数组，避免重复创建
    let leftColumn = this.objectPool.columns.pop() || [];
    let rightColumn = this.objectPool.columns.pop() || [];
    
    // 清空数组但保留引用
    leftColumn.length = 0;
    rightColumn.length = 0;
    
    // 预分配容量，减少数组扩容
    const halfLength = Math.ceil(posts.length / 2);
    leftColumn.length = halfLength;
    rightColumn.length = posts.length - halfLength;
    
    let leftIndex = 0;
    let rightIndex = 0;
    
    // 使用位运算优化分配逻辑
    for (let i = 0; i < posts.length; i++) {
      if (i & 1) {
        rightColumn[rightIndex++] = posts[i];
      } else {
        leftColumn[leftIndex++] = posts[i];
      }
    }
    
    // 调整数组长度到实际使用大小
    leftColumn.length = leftIndex;
    rightColumn.length = rightIndex;
    
    return { leftColumn, rightColumn };
  }

  /**
   * 队列化数据更新
   * 将多个更新操作合并为批量操作，减少渲染次数
   * @param {Function} updateFn - 更新函数
   * @param {number} delay - 延迟时间（毫秒）
   */
  queueUpdate(updateFn, delay = 16) {
    this.updateQueue.push(updateFn);
    
    if (this.updateTimer) {
      clearTimeout(this.updateTimer);
    }
    
    this.updateTimer = setTimeout(() => {
      const updates = [...this.updateQueue];
      this.updateQueue.length = 0;
      
      // 批量执行更新
      updates.forEach(fn => fn());
      
      this.updateTimer = null;
    }, delay);
  }

  /**
   * 缓存用户关注状态
   * 避免重复的关注状态查询
   * @param {number} userId - 用户ID
   * @param {boolean} isFollowed - 是否关注
   */
  cacheFollowStatus(userId, isFollowed) {
    this.followStatusCache.set(userId, {
      status: isFollowed,
      timestamp: Date.now()
    });
  }

  /**
   * 获取缓存的关注状态
   * @param {number} userId - 用户ID
   * @param {number} maxAge - 缓存最大有效期（毫秒）
   * @returns {boolean|null} 关注状态，null表示缓存无效
   */
  getCachedFollowStatus(userId, maxAge = 300000) { // 5分钟缓存
    const cached = this.followStatusCache.get(userId);
    if (!cached) return null;
    
    const isExpired = Date.now() - cached.timestamp > maxAge;
    if (isExpired) {
      this.followStatusCache.delete(userId);
      return null;
    }
    
    return cached.status;
  }

  /**
   * 回收对象到对象池
   * 减少垃圾回收压力
   * @param {Array} columns - 要回收的列数组
   */
  recycleColumns(columns) {
    columns.forEach(column => {
      if (Array.isArray(column) && this.objectPool.columns.length < 10) {
        column.length = 0; // 清空但保留引用
        this.objectPool.columns.push(column);
      }
    });
  }

  /**
   * 内存清理
   * 清理缓存和索引，释放内存
   */
  cleanup() {
    this.postIndexMap.clear();
    this.topicIndexMap.clear();
    this.followStatusCache.clear();
    
    if (this.updateTimer) {
      clearTimeout(this.updateTimer);
      this.updateTimer = null;
    }
    
    this.updateQueue.length = 0;
    this.objectPool.posts.length = 0;
    this.objectPool.columns.length = 0;
  }

  /**
   * 获取性能统计信息
   * @returns {Object} 性能统计数据
   */
  getStats() {
    return {
      postIndexSize: this.postIndexMap.size,
      topicIndexSize: this.topicIndexMap.size,
      followCacheSize: this.followStatusCache.size,
      queueLength: this.updateQueue.length,
      poolSize: {
        posts: this.objectPool.posts.length,
        columns: this.objectPool.columns.length
      }
    };
  }
}

// 创建全局单例实例
const dataOptimizer = new DataOptimizer();

module.exports = {
  DataOptimizer,
  dataOptimizer
};