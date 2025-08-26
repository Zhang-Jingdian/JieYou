-- 解忧百宝箱数据库初始化脚本
-- Database: JieYou
-- Version: 1.0
-- Created: 2025

-- 创建数据库
CREATE DATABASE IF NOT EXISTS jieyou DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE jieyou;

-- 1. 用户表 (user_info)
CREATE TABLE user_info (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键，自增',
    openid VARCHAR(128) UNIQUE COMMENT '微信用户唯一标识',
    email VARCHAR(255) UNIQUE COMMENT '用户邮箱，唯一',
    nickname VARCHAR(255) NOT NULL COMMENT '用户昵称',
    avatar_url VARCHAR(512) COMMENT '用户头像URL',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_openid (openid),
    INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户信息表';

-- 2. 角色表 (role)
CREATE TABLE role (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键，自增',
    role_name VARCHAR(100) UNIQUE NOT NULL COMMENT '角色名称，唯一',
    role_key VARCHAR(100) UNIQUE NOT NULL COMMENT '角色权限字符串，唯一',
    description VARCHAR(512) COMMENT '角色描述',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='角色表';

-- 3. 管理员表 (admin)
CREATE TABLE admin (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键，自增',
    username VARCHAR(100) UNIQUE NOT NULL COMMENT '管理员用户名，唯一',
    password_hash VARCHAR(255) NOT NULL COMMENT '加密后的密码',
    role_id BIGINT NOT NULL COMMENT '角色ID，外键',
    email VARCHAR(255) UNIQUE DEFAULT NULL COMMENT '管理员邮箱，唯一',
    avatar_url VARCHAR(512) DEFAULT NULL COMMENT '管理员头像URL',
    is_active BOOLEAN DEFAULT TRUE COMMENT '是否激活',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    FOREIGN KEY (role_id) REFERENCES role(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    INDEX idx_username (username),
    INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='管理员表';

-- 4. 咨询师表 (consultant)
CREATE TABLE consultant (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键，自增',
    user_id BIGINT UNIQUE COMMENT '关联的用户ID，外键',
    name VARCHAR(255) NOT NULL COMMENT '咨询师真实姓名',
    title VARCHAR(255) COMMENT '职称/头衔',
    specialization TEXT COMMENT '擅长领域',
    bio TEXT COMMENT '个人简介',
    profile_picture_url VARCHAR(512) COMMENT '形象照片URL',
    is_active BOOLEAN DEFAULT TRUE COMMENT '是否可预约',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    FOREIGN KEY (user_id) REFERENCES user_info(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='咨询师表';

-- 5. 日记表 (diary)
CREATE TABLE diary (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键，自增',
    user_id BIGINT NOT NULL COMMENT '用户ID，外键',
    title VARCHAR(255) NOT NULL COMMENT '日记标题',
    content TEXT NOT NULL COMMENT '日记内容',
    mood_score INT CHECK (mood_score >= 1 AND mood_score <= 5) COMMENT '心情评分 (1-5)',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (user_id) REFERENCES user_info(id) ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX idx_user_created (user_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='日记表';

-- 6. 心理工具表 (psychological_tool)
CREATE TABLE psychological_tool (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键，自增',
    title VARCHAR(255) NOT NULL COMMENT '工具标题',
    description TEXT COMMENT '工具描述',
    category VARCHAR(100) NOT NULL COMMENT '工具分类',
    cover_image_url VARCHAR(512) COMMENT '封面图URL',
    content_url VARCHAR(512) COMMENT '内容链接 (音频/视频/页面)',
    is_enabled BOOLEAN DEFAULT TRUE COMMENT '是否启用',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_category_enabled (category, is_enabled)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='心理工具表';

-- 7. 心理测评表 (psychological_test)
CREATE TABLE psychological_test (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键，自增',
    title VARCHAR(255) NOT NULL COMMENT '测评标题 (如 PHQ-9)',
    description TEXT COMMENT '测评描述',
    category VARCHAR(100) NOT NULL COMMENT '测评分类',
    is_enabled BOOLEAN DEFAULT TRUE COMMENT '是否启用',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_category_enabled (category, is_enabled)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='心理测评表';

-- 8. 测评结果表 (test_result)
CREATE TABLE test_result (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键，自增',
    user_id BIGINT NOT NULL COMMENT '用户ID，外键',
    test_id BIGINT NOT NULL COMMENT '测评ID，外键',
    score INT NOT NULL COMMENT '总得分',
    result_interpretation TEXT COMMENT '结果解读',
    completed_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '完成时间',
    FOREIGN KEY (user_id) REFERENCES user_info(id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (test_id) REFERENCES psychological_test(id) ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX idx_user_completed (user_id, completed_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='测评结果表';

-- 9. 咨询预约表 (consultation_appointment)
CREATE TABLE consultation_appointment (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键，自增',
    user_id BIGINT NOT NULL COMMENT '用户ID，外键',
    consultant_id BIGINT NOT NULL COMMENT '咨询师ID，外键',
    appointment_time DATETIME NOT NULL COMMENT '预约时间',
    status VARCHAR(50) DEFAULT 'PENDING' COMMENT '预约状态 (PENDING, CONFIRMED, CANCELED, COMPLETED)',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (user_id) REFERENCES user_info(id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (consultant_id) REFERENCES consultant(id) ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX idx_user_status (user_id, status),
    INDEX idx_consultant_time (consultant_id, appointment_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='咨询预约表';

-- 10. 社区帖子表 (community_post)
CREATE TABLE community_post (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键，自增',
    user_id BIGINT NOT NULL COMMENT '发帖用户ID，外键',
    title VARCHAR(255) NOT NULL COMMENT '帖子标题',
    content TEXT NOT NULL COMMENT '帖子内容',
    is_anonymous BOOLEAN DEFAULT FALSE COMMENT '是否匿名',
    like_count INT DEFAULT 0 COMMENT '点赞数',
    comment_count INT DEFAULT 0 COMMENT '评论数',
    status VARCHAR(50) DEFAULT 'NORMAL' COMMENT '状态 (NORMAL, DELETED, HIDDEN)',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (user_id) REFERENCES user_info(id) ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX idx_status_created (status, created_at),
    INDEX idx_user_created (user_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='社区帖子表';

-- 11. 帖子评论表 (post_comment)
CREATE TABLE post_comment (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键，自增',
    post_id BIGINT NOT NULL COMMENT '帖子ID，外键',
    user_id BIGINT NOT NULL COMMENT '评论用户ID，外键',
    parent_comment_id BIGINT COMMENT '回复的父评论ID (用于楼中楼)',
    content TEXT NOT NULL COMMENT '评论内容',
    like_count INT DEFAULT 0 COMMENT '点赞数',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    FOREIGN KEY (post_id) REFERENCES community_post(id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (user_id) REFERENCES user_info(id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (parent_comment_id) REFERENCES post_comment(id) ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX idx_post_created (post_id, created_at),
    INDEX idx_parent_comment (parent_comment_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='帖子评论表';

-- 12. 帖子点赞表 (post_like)
CREATE TABLE post_like (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键，自增',
    post_id BIGINT NOT NULL COMMENT '帖子ID，外键',
    user_id BIGINT NOT NULL COMMENT '点赞用户ID，外键',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '点赞时间',
    FOREIGN KEY (post_id) REFERENCES community_post(id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (user_id) REFERENCES user_info(id) ON DELETE CASCADE ON UPDATE CASCADE,
    UNIQUE KEY uk_post_user (post_id, user_id) COMMENT '同一用户对同一帖子只能点赞一次'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='帖子点赞表';

-- 13. 评论点赞表 (comment_like)
CREATE TABLE comment_like (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键，自增',
    comment_id BIGINT NOT NULL COMMENT '评论ID，外键',
    user_id BIGINT NOT NULL COMMENT '点赞用户ID，外键',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '点赞时间',
    FOREIGN KEY (comment_id) REFERENCES post_comment(id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (user_id) REFERENCES user_info(id) ON DELETE CASCADE ON UPDATE CASCADE,
    UNIQUE KEY uk_comment_user (comment_id, user_id) COMMENT '同一用户对同一评论只能点赞一次'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='评论点赞表';

-- 14. 时光信件表 (letter)
CREATE TABLE letter (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键，自增',
    user_id BIGINT NOT NULL COMMENT '创建用户ID，外键',
    recipient_email VARCHAR(255) NOT NULL COMMENT '收件人邮箱地址',
    subject VARCHAR(255) NOT NULL COMMENT '邮件主题',
    content TEXT NOT NULL COMMENT '邮件正文内容',
    send_at DATETIME NOT NULL COMMENT '预定的发送时间',
    status VARCHAR(50) DEFAULT 'PENDING' COMMENT '状态 (PENDING, SENT, FAILED)',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (user_id) REFERENCES user_info(id) ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX idx_status_send_time (status, send_at),
    INDEX idx_user_created (user_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='时光信件表';

-- 15. 用户收藏表 (user_favorite)
CREATE TABLE user_favorite (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键，自增',
    user_id BIGINT NOT NULL COMMENT '用户ID，外键',
    favorable_id BIGINT NOT NULL COMMENT '收藏对象的ID',
    favorable_type VARCHAR(50) NOT NULL COMMENT '收藏对象的类型 (如 post, tool)',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '收藏时间',
    FOREIGN KEY (user_id) REFERENCES user_info(id) ON DELETE CASCADE ON UPDATE CASCADE,
    UNIQUE KEY uk_user_favorable (user_id, favorable_id, favorable_type) COMMENT '同一用户对同一对象只能收藏一次',
    INDEX idx_user_type (user_id, favorable_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户收藏表';

-- 插入初始数据

-- 插入默认角色
INSERT INTO role (role_name, role_key, description) VALUES
('超级管理员', 'SUPER_ADMIN', '拥有系统所有权限'),
('普通管理员', 'ADMIN', '拥有基本管理权限'),
('内容审核员', 'MODERATOR', '负责内容审核和管理');

-- 插入默认管理员账户 (账号: admin, 密码: admin123，实际使用时应该加密)
INSERT INTO admin (username, password_hash, role_id) VALUES
('admin', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iKXIp0p8Lbq1.qPKTKNZsIgzJHka', 1);

-- 插入示例心理工具
INSERT INTO psychological_tool (title, description, category, is_enabled) VALUES
('深呼吸练习', '通过深呼吸来缓解焦虑和压力', '放松训练', TRUE),
('正念冥想', '专注当下，减少杂念，提升内心平静', '冥想练习', TRUE),
('情绪日记', '记录每日情绪变化，帮助自我觉察', '情绪管理', TRUE);

-- 插入示例心理测评
INSERT INTO psychological_test (title, description, category, is_enabled) VALUES
('PHQ-9抑郁量表', '评估抑郁症状的严重程度', '抑郁测评', TRUE),
('GAD-7焦虑量表', '评估广泛性焦虑障碍症状', '焦虑测评', TRUE),
('压力感知量表', '评估个体对压力的感知程度', '压力测评', TRUE);

-- 创建触发器：更新帖子点赞数
DELIMITER //
CREATE TRIGGER update_post_like_count_insert
AFTER INSERT ON post_like
FOR EACH ROW
BEGIN
    UPDATE community_post SET like_count = like_count + 1 WHERE id = NEW.post_id;
END//

CREATE TRIGGER update_post_like_count_delete
AFTER DELETE ON post_like
FOR EACH ROW
BEGIN
    UPDATE community_post SET like_count = like_count - 1 WHERE id = OLD.post_id;
END//

-- 创建触发器：更新帖子评论数
CREATE TRIGGER update_post_comment_count_insert
AFTER INSERT ON post_comment
FOR EACH ROW
BEGIN
    UPDATE community_post SET comment_count = comment_count + 1 WHERE id = NEW.post_id;
END//

CREATE TRIGGER update_post_comment_count_delete
AFTER DELETE ON post_comment
FOR EACH ROW
BEGIN
    UPDATE community_post SET comment_count = comment_count - 1 WHERE id = OLD.post_id;
END//

-- 创建触发器：更新评论点赞数
CREATE TRIGGER update_comment_like_count_insert
AFTER INSERT ON comment_like
FOR EACH ROW
BEGIN
    UPDATE post_comment SET like_count = like_count + 1 WHERE id = NEW.comment_id;
END//

CREATE TRIGGER update_comment_like_count_delete
AFTER DELETE ON comment_like
FOR EACH ROW
BEGIN
    UPDATE post_comment SET like_count = like_count - 1 WHERE id = OLD.comment_id;
END//

DELIMITER ;

-- =============================================
-- 系统监控和管理功能相关表
-- =============================================

-- 权限表
CREATE TABLE `permission` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '权限ID',
  `permission_name` varchar(100) NOT NULL COMMENT '权限名称',
  `permission_code` varchar(100) NOT NULL COMMENT '权限代码',
  `resource_type` varchar(50) COMMENT '资源类型',
  `resource_path` varchar(200) COMMENT '资源路径',
  `description` text COMMENT '权限描述',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_permission_code` (`permission_code`),
  KEY `idx_resource_type` (`resource_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='权限表';

-- 角色权限关联表
CREATE TABLE `role_permission` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `role_id` bigint NOT NULL COMMENT '角色ID',
  `permission_id` bigint NOT NULL COMMENT '权限ID',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_role_permission` (`role_id`, `permission_id`),
  KEY `idx_role_id` (`role_id`),
  KEY `idx_permission_id` (`permission_id`),
  CONSTRAINT `fk_role_permission_role` FOREIGN KEY (`role_id`) REFERENCES `role` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_role_permission_permission` FOREIGN KEY (`permission_id`) REFERENCES `permission` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='角色权限关联表';

-- 用户会话表
CREATE TABLE `user_session` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `session_id` varchar(128) NOT NULL COMMENT '会话ID',
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `ip_address` varchar(45) COMMENT 'IP地址',
  `user_agent` text COMMENT '用户代理',
  `device_id` varchar(100) COMMENT '设备ID',
  `device_type` varchar(20) COMMENT '设备类型（PC, MOBILE, TABLET）',
  `operating_system` varchar(50) COMMENT '操作系统',
  `browser` varchar(50) COMMENT '浏览器',
  `login_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '登录时间',
  `last_activity_time` datetime COMMENT '最后活动时间',
  `logout_time` datetime COMMENT '登出时间',
  `status` varchar(20) DEFAULT 'ACTIVE' COMMENT '会话状态（ACTIVE, EXPIRED, LOGOUT, FORCED_LOGOUT）',
  `location` varchar(200) COMMENT '地理位置信息',
  `suspicious` tinyint(1) DEFAULT 0 COMMENT '是否可疑会话',
  `remarks` text COMMENT '备注信息',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_session_id` (`session_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_status` (`status`),
  KEY `idx_login_time` (`login_time`),
  CONSTRAINT `fk_user_session_user` FOREIGN KEY (`user_id`) REFERENCES `user_info` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户会话表';

-- 审计日志表
CREATE TABLE `audit_log` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '日志ID',
  `user_id` bigint COMMENT '操作用户ID',
  `user_name` varchar(50) COMMENT '操作用户名',
  `operation` varchar(100) NOT NULL COMMENT '操作类型',
  `resource_type` varchar(50) COMMENT '资源类型',
  `resource_id` varchar(100) COMMENT '资源ID',
  `details` json COMMENT '操作详情',
  `ip_address` varchar(45) COMMENT 'IP地址',
  `user_agent` text COMMENT '用户代理',
  `request_method` varchar(10) COMMENT '请求方法',
  `request_url` varchar(500) COMMENT '请求URL',
  `response_status` int COMMENT '响应状态码',
  `execution_time` int COMMENT '执行时间(ms)',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '操作时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_operation` (`operation`),
  KEY `idx_resource_type` (`resource_type`),
  KEY `idx_create_time` (`create_time`),
  KEY `idx_ip_address` (`ip_address`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='审计日志表';

-- 用户行为统计表
CREATE TABLE `user_behavior_stat` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `date` date NOT NULL COMMENT '统计日期',
  `behavior_type` varchar(50) NOT NULL COMMENT '行为类型',
  `count` int DEFAULT 0 COMMENT '行为次数',
  `unique_users` int DEFAULT 0 COMMENT '独立用户数',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_date_behavior` (`date`, `behavior_type`),
  KEY `idx_date` (`date`),
  KEY `idx_behavior_type` (`behavior_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户行为统计表';

-- API调用统计表
CREATE TABLE `api_call_stat` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `date` date NOT NULL COMMENT '统计日期',
  `endpoint` varchar(200) NOT NULL COMMENT '接口路径',
  `method` varchar(10) NOT NULL COMMENT 'HTTP方法',
  `total_calls` int DEFAULT 0 COMMENT '总调用次数',
  `success_calls` int DEFAULT 0 COMMENT '成功调用次数',
  `error_calls` int DEFAULT 0 COMMENT '错误调用次数',
  `avg_response_time` decimal(10,2) DEFAULT 0.00 COMMENT '平均响应时间(ms)',
  `max_response_time` int DEFAULT 0 COMMENT '最大响应时间(ms)',
  `min_response_time` int DEFAULT 0 COMMENT '最小响应时间(ms)',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_date_endpoint_method` (`date`, `endpoint`, `method`),
  KEY `idx_date` (`date`),
  KEY `idx_endpoint` (`endpoint`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='API调用统计表';

-- 系统性能指标表
CREATE TABLE `system_metrics` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `metric_time` datetime NOT NULL COMMENT '指标采集时间',
  `cpu_usage` decimal(5,2) COMMENT 'CPU使用率(%)',
  `memory_usage` decimal(5,2) COMMENT '内存使用率(%)',
  `disk_usage` decimal(5,2) COMMENT '磁盘使用率(%)',
  `network_in` decimal(10,2) COMMENT '网络入流量(MB/s)',
  `network_out` decimal(10,2) COMMENT '网络出流量(MB/s)',
  `active_connections` int COMMENT '活跃连接数',
  `database_connections` int COMMENT '数据库连接数',
  `redis_memory_usage` decimal(10,2) COMMENT 'Redis内存使用量(MB)',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_metric_time` (`metric_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='系统性能指标表';

-- 增强心理工具表，添加配置管理字段
ALTER TABLE `psychological_tool` 
ADD COLUMN `api_endpoint` varchar(200) COMMENT 'API端点',
ADD COLUMN `api_version` varchar(20) COMMENT 'API版本',
ADD COLUMN `auth_type` varchar(50) COMMENT '认证类型',
ADD COLUMN `rate_limit_per_hour` int COMMENT '每小时速率限制',
ADD COLUMN `timeout_seconds` int COMMENT '超时时间（秒）',
ADD COLUMN `health_endpoint` varchar(200) COMMENT '健康检查端点',
ADD COLUMN `config` json COMMENT '工具配置',
ADD COLUMN `instructions` json COMMENT '使用说明',
ADD COLUMN `benefits` json COMMENT '工具益处',
ADD COLUMN `sort_order` int DEFAULT 0 COMMENT '排序顺序',
ADD COLUMN `is_active` tinyint(1) DEFAULT 1 COMMENT '是否激活';

-- 插入基础权限数据
INSERT INTO `permission` (`permission_name`, `permission_code`, `resource_type`, `resource_path`, `description`) VALUES
('用户管理', 'user:manage', 'user', '/admin/users', '管理用户信息'),
('角色管理', 'role:manage', 'role', '/admin/roles', '管理角色信息'),
('权限管理', 'permission:manage', 'permission', '/admin/permissions', '管理权限信息'),
('咨询师管理', 'consultant:manage', 'consultant', '/admin/consultants', '管理咨询师信息'),
('工具管理', 'tool:manage', 'tool', '/admin/tools', '管理心理工具'),
('测评管理', 'test:manage', 'test', '/admin/tests', '管理心理测评'),
('帖子管理', 'post:manage', 'post', '/admin/posts', '管理社区帖子'),
('评论管理', 'comment:manage', 'comment', '/admin/comments', '管理评论'),
('系统监控', 'system:monitor', 'system', '/admin/system', '系统监控权限'),
('审计日志', 'audit:view', 'audit', '/admin/audit-logs', '查看审计日志'),
('统计分析', 'statistics:view', 'statistics', '/admin/statistics', '查看统计数据');

-- 为超级管理员角色分配所有权限（假设超级管理员角色ID为1）
INSERT INTO `role_permission` (`role_id`, `permission_id`)
SELECT 1, `id` FROM `permission`;

-- 通知表 (notification)
CREATE TABLE `notification` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `user_id` bigint NOT NULL COMMENT '接收用户ID',
  `type` varchar(50) NOT NULL COMMENT '通知类型：consultation-咨询相关，community-社区相关，system-系统通知，appointment-预约相关',
  `title` varchar(255) NOT NULL COMMENT '通知标题',
  `content` text NOT NULL COMMENT '通知内容',
  `is_read` tinyint(1) DEFAULT 0 COMMENT '是否已读：0-未读，1-已读',
  `related_id` bigint COMMENT '关联对象ID（如帖子ID、预约ID等）',
  `related_type` varchar(50) COMMENT '关联对象类型（如post、appointment、comment等）',
  `sender_id` bigint COMMENT '发送者ID（系统通知时为NULL）',
  `sender_name` varchar(255) COMMENT '发送者姓名',
  `sender_avatar` varchar(512) COMMENT '发送者头像',
  `action_url` varchar(500) COMMENT '点击通知后的跳转链接',
  `priority` tinyint DEFAULT 1 COMMENT '优先级：1-普通，2-重要，3-紧急',
  `expire_time` datetime COMMENT '过期时间（可选）',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `read_time` datetime COMMENT '阅读时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_type_read` (`user_id`, `type`, `is_read`),
  KEY `idx_create_time` (`create_time`),
  KEY `idx_related` (`related_type`, `related_id`),
  FOREIGN KEY (`user_id`) REFERENCES `user_info`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='通知表';

-- WebSocket会话表 (websocket_session)
CREATE TABLE `websocket_session` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `session_id` varchar(128) NOT NULL COMMENT 'WebSocket会话ID',
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `user_type` varchar(20) NOT NULL COMMENT '用户类型：user-普通用户，admin-管理员',
  `ip_address` varchar(45) COMMENT 'IP地址',
  `user_agent` text COMMENT '用户代理',
  `connect_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '连接时间',
  `last_heartbeat` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '最后心跳时间',
  `disconnect_time` datetime COMMENT '断开连接时间',
  `status` varchar(20) DEFAULT 'connected' COMMENT '连接状态：connected-已连接，disconnected-已断开',
  `device_info` json COMMENT '设备信息',
  `location` varchar(200) COMMENT '地理位置',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_session_id` (`session_id`),
  KEY `idx_user_status` (`user_id`, `status`),
  KEY `idx_connect_time` (`connect_time`),
  FOREIGN KEY (`user_id`) REFERENCES `user_info`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='WebSocket会话表';

-- 通知模板表 (notification_template)
CREATE TABLE `notification_template` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `template_code` varchar(100) NOT NULL COMMENT '模板代码',
  `template_name` varchar(255) NOT NULL COMMENT '模板名称',
  `type` varchar(50) NOT NULL COMMENT '通知类型',
  `title_template` varchar(500) NOT NULL COMMENT '标题模板（支持变量替换）',
  `content_template` text NOT NULL COMMENT '内容模板（支持变量替换）',
  `variables` json COMMENT '模板变量说明',
  `is_enabled` tinyint(1) DEFAULT 1 COMMENT '是否启用',
  `priority` tinyint DEFAULT 1 COMMENT '默认优先级',
  `expire_hours` int COMMENT '默认过期时间（小时）',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_template_code` (`template_code`),
  KEY `idx_type_enabled` (`type`, `is_enabled`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='通知模板表';

-- 插入默认通知模板
INSERT INTO `notification_template` (`template_code`, `template_name`, `type`, `title_template`, `content_template`, `variables`, `priority`) VALUES
('POST_LIKED', '帖子被点赞', 'community', '{senderName}赞了你的帖子', '{senderName}觉得你的帖子《{postTitle}》很棒！', '{"senderName": "点赞者姓名", "postTitle": "帖子标题"}', 1),
('POST_COMMENTED', '帖子被评论', 'community', '{senderName}评论了你的帖子', '{senderName}在你的帖子《{postTitle}》下发表了评论：{commentContent}', '{"senderName": "评论者姓名", "postTitle": "帖子标题", "commentContent": "评论内容"}', 2),
('COMMENT_LIKED', '评论被点赞', 'community', '{senderName}赞了你的评论', '{senderName}觉得你在《{postTitle}》下的评论很有道理！', '{"senderName": "点赞者姓名", "postTitle": "帖子标题"}', 1),
('APPOINTMENT_CONFIRMED', '咨询预约确认', 'appointment', '咨询预约已确认', '你与咨询师{consultantName}的预约已确认，时间：{appointmentTime}', '{"consultantName": "咨询师姓名", "appointmentTime": "预约时间"}', 3),
('APPOINTMENT_CANCELLED', '咨询预约取消', 'appointment', '咨询预约已取消', '你与咨询师{consultantName}的预约已取消，如有疑问请联系客服', '{"consultantName": "咨询师姓名"}', 2),
('APPOINTMENT_REMINDER', '咨询预约提醒', 'appointment', '咨询预约提醒', '你与咨询师{consultantName}的咨询将在{remainingTime}后开始，请提前准备', '{"consultantName": "咨询师姓名", "remainingTime": "剩余时间"}', 3),
('LETTER_DELIVERED', '时光信件送达', 'system', '你的时光信件已送达', '你在{sendDate}写给未来自己的信件已经送达，快来查看吧！', '{"sendDate": "发送日期"}', 2),
('SYSTEM_MAINTENANCE', '系统维护通知', 'system', '系统维护通知', '系统将于{maintenanceTime}进行维护，预计耗时{duration}，期间服务可能中断', '{"maintenanceTime": "维护时间", "duration": "维护时长"}', 3),
('WELCOME_NEW_USER', '欢迎新用户', 'system', '欢迎来到解忧百宝箱', '欢迎{userName}加入解忧百宝箱！这里有丰富的心理健康工具和温暖的社区等着你', '{"userName": "用户姓名"}', 1);

-- 创建通知相关触发器
DELIMITER //

-- 帖子点赞时自动创建通知
CREATE TRIGGER `tr_post_like_notification` 
AFTER INSERT ON `post_like` 
FOR EACH ROW 
BEGIN
    DECLARE post_author_id BIGINT;
    DECLARE post_title VARCHAR(255);
    DECLARE liker_name VARCHAR(255);
    
    -- 获取帖子作者ID和标题
    SELECT user_id, title INTO post_author_id, post_title 
    FROM community_post WHERE id = NEW.post_id;
    
    -- 获取点赞者姓名
    SELECT nickname INTO liker_name 
    FROM user_info WHERE id = NEW.user_id;
    
    -- 如果不是自己给自己点赞，则创建通知
    IF post_author_id != NEW.user_id THEN
        INSERT INTO notification (
            user_id, type, title, content, 
            related_id, related_type, sender_id, sender_name,
            action_url
        ) VALUES (
            post_author_id, 'community', 
            CONCAT(liker_name, '赞了你的帖子'),
            CONCAT(liker_name, '觉得你的帖子《', post_title, '》很棒！'),
            NEW.post_id, 'post', NEW.user_id, liker_name,
            CONCAT('/posts/', NEW.post_id)
        );
    END IF;
END//

-- 帖子评论时自动创建通知
CREATE TRIGGER `tr_post_comment_notification` 
AFTER INSERT ON `post_comment` 
FOR EACH ROW 
BEGIN
    DECLARE post_author_id BIGINT;
    DECLARE post_title VARCHAR(255);
    DECLARE commenter_name VARCHAR(255);
    
    -- 获取帖子作者ID和标题
    SELECT user_id, title INTO post_author_id, post_title 
    FROM community_post WHERE id = NEW.post_id;
    
    -- 获取评论者姓名
    SELECT nickname INTO commenter_name 
    FROM user_info WHERE id = NEW.user_id;
    
    -- 如果不是自己给自己评论，则创建通知
    IF post_author_id != NEW.user_id THEN
        INSERT INTO notification (
            user_id, type, title, content, 
            related_id, related_type, sender_id, sender_name,
            action_url
        ) VALUES (
            post_author_id, 'community', 
            CONCAT(commenter_name, '评论了你的帖子'),
            CONCAT(commenter_name, '在你的帖子《', post_title, '》下发表了评论：', LEFT(NEW.content, 50), '...'),
            NEW.post_id, 'post', NEW.user_id, commenter_name,
            CONCAT('/posts/', NEW.post_id, '#comment-', NEW.id)
        );
    END IF;
END//

DELIMITER ;

-- =============================================
-- 数据库索引优化
-- 针对高频查询字段添加合适的索引
-- =============================================

-- 用户相关表索引优化
-- user_info表优化
-- 已有索引：idx_openid, idx_email
-- 新增索引：创建时间范围查询、昵称搜索
ALTER TABLE user_info 
ADD INDEX idx_created_at (created_at),
ADD INDEX idx_nickname (nickname);

-- 社区功能表索引优化
-- community_post表优化
-- 已有索引：idx_status_created, idx_user_created
-- 新增索引：热门帖子排序、匿名帖子筛选、全文搜索
ALTER TABLE community_post 
ADD INDEX idx_like_count_desc (like_count DESC, created_at DESC),
ADD INDEX idx_comment_count_desc (comment_count DESC, created_at DESC),
ADD INDEX idx_anonymous_status (is_anonymous, status, created_at),
ADD INDEX idx_updated_at (updated_at),
ADD FULLTEXT INDEX ft_title_content (title, content);

-- post_comment表优化
-- 已有索引：idx_post_created, idx_parent_comment
-- 新增索引：用户评论历史、热门评论排序
ALTER TABLE post_comment 
ADD INDEX idx_user_created (user_id, created_at),
ADD INDEX idx_like_count_desc (like_count DESC, created_at DESC);

-- post_like表优化
-- 已有索引：uk_post_user (唯一约束)
-- 新增索引：用户点赞历史、帖子点赞时间排序
ALTER TABLE post_like 
ADD INDEX idx_user_created (user_id, created_at),
ADD INDEX idx_post_created (post_id, created_at);

-- comment_like表优化
-- 已有索引：uk_comment_user (唯一约束)
-- 新增索引：用户点赞评论历史
ALTER TABLE comment_like 
ADD INDEX idx_user_created (user_id, created_at);

-- 心理健康功能表索引优化
-- diary表优化
-- 已有索引：idx_user_created
-- 新增索引：心情评分查询、标题搜索、更新时间排序
ALTER TABLE diary 
ADD INDEX idx_mood_score (mood_score, created_at),
ADD INDEX idx_user_mood (user_id, mood_score, created_at),
ADD INDEX idx_updated_at (updated_at),
ADD FULLTEXT INDEX ft_title_content (title, content);

-- psychological_tool表优化
-- 已有索引：idx_category_enabled
-- 新增索引：排序字段、活跃状态
ALTER TABLE psychological_tool 
ADD INDEX idx_sort_order (sort_order, created_at),
ADD INDEX idx_active_category (is_active, category, sort_order);

-- psychological_test表优化
-- 已有索引：idx_category_enabled
-- 新增索引：创建时间排序
ALTER TABLE psychological_test 
ADD INDEX idx_created_at (created_at);

-- test_result表优化
-- 已有索引：idx_user_completed
-- 新增索引：测评结果分析、分数范围查询
ALTER TABLE test_result 
ADD INDEX idx_test_completed (test_id, completed_at),
ADD INDEX idx_score_range (test_id, score, completed_at),
ADD INDEX idx_user_test (user_id, test_id, completed_at);

-- 咨询预约功能表索引优化
-- consultant表优化
-- 新增索引：活跃咨询师查询、创建时间排序
ALTER TABLE consultant 
ADD INDEX idx_active_created (is_active, created_at),
ADD INDEX idx_user_active (user_id, is_active);

-- consultation_appointment表优化
-- 已有索引：idx_user_status, idx_consultant_time
-- 新增索引：预约时间范围查询、状态更新时间
ALTER TABLE consultation_appointment 
ADD INDEX idx_appointment_time (appointment_time),
ADD INDEX idx_status_updated (status, updated_at),
ADD INDEX idx_consultant_status (consultant_id, status, appointment_time);

-- 时光信件功能表索引优化
-- letter表优化
-- 已有索引：idx_status_send_time, idx_user_created
-- 新增索引：发送时间范围查询、收件人邮箱
ALTER TABLE letter 
ADD INDEX idx_send_at_range (send_at, status),
ADD INDEX idx_recipient_email (recipient_email),
ADD INDEX idx_updated_at (updated_at);

-- 收藏功能表索引优化
-- user_favorite表优化
-- 已有索引：uk_user_favorable, idx_user_type
-- 新增索引：收藏时间排序、收藏对象类型统计
ALTER TABLE user_favorite 
ADD INDEX idx_type_created (favorable_type, created_at),
ADD INDEX idx_favorable_type_id (favorable_type, favorable_id);

-- 管理功能表索引优化
-- admin表优化
-- 已有索引：idx_username, idx_email
-- 新增索引：角色查询、活跃状态
ALTER TABLE admin 
ADD INDEX idx_role_active (role_id, is_active),
ADD INDEX idx_created_at (created_at);

-- role表优化
-- 新增索引：角色键查询、创建时间
ALTER TABLE role 
ADD INDEX idx_role_key (role_key),
ADD INDEX idx_created_at (created_at);

-- permission表优化
-- 已有索引：uk_permission_code, idx_resource_type
-- 新增索引：资源路径查询
ALTER TABLE permission 
ADD INDEX idx_resource_path (resource_path),
ADD INDEX idx_create_time (create_time);

-- role_permission表优化
-- 已有索引：uk_role_permission, idx_role_id, idx_permission_id
-- 新增索引：创建时间
ALTER TABLE role_permission 
ADD INDEX idx_create_time (create_time);

-- 系统监控表索引优化
-- user_session表优化
-- 已有索引：uk_session_id, idx_user_id, idx_status, idx_login_time
-- 新增索引：活跃会话查询、设备类型统计、可疑会话
ALTER TABLE user_session 
ADD INDEX idx_status_activity (status, last_activity_time),
ADD INDEX idx_device_type (device_type, login_time),
ADD INDEX idx_suspicious (suspicious, create_time),
ADD INDEX idx_ip_address_time (ip_address, login_time);

-- audit_log表优化
-- 已有索引：idx_user_id, idx_operation, idx_resource_type, idx_create_time, idx_ip_address
-- 新增索引：操作用户名查询、响应状态统计、执行时间分析
ALTER TABLE audit_log 
ADD INDEX idx_user_name (user_name, create_time),
ADD INDEX idx_response_status (response_status, create_time),
ADD INDEX idx_execution_time (execution_time DESC, create_time),
ADD INDEX idx_resource_operation (resource_type, operation, create_time);

-- user_behavior_stat表优化
-- 已有索引：uk_date_behavior, idx_date, idx_behavior_type
-- 新增索引：用户数统计、行为次数排序
ALTER TABLE user_behavior_stat 
ADD INDEX idx_unique_users_desc (unique_users DESC, date),
ADD INDEX idx_count_desc (count DESC, date);

-- api_call_stat表优化
-- 已有索引：uk_date_endpoint_method, idx_date, idx_endpoint
-- 新增索引：响应时间分析、错误率统计
ALTER TABLE api_call_stat 
ADD INDEX idx_avg_response_time (avg_response_time DESC, date),
ADD INDEX idx_error_rate (error_calls DESC, total_calls DESC, date),
ADD INDEX idx_method_date (method, date);

-- system_metrics表优化
-- 已有索引：idx_metric_time
-- 新增索引：性能指标查询
ALTER TABLE system_metrics 
ADD INDEX idx_cpu_usage (cpu_usage DESC, metric_time),
ADD INDEX idx_memory_usage (memory_usage DESC, metric_time),
ADD INDEX idx_active_connections (active_connections DESC, metric_time);

-- 通知功能表索引优化
-- notification表优化
-- 已有索引：idx_user_type_read, idx_create_time, idx_related
-- 新增索引：未读通知查询、优先级排序、过期通知清理
ALTER TABLE notification 
ADD INDEX idx_unread_priority (user_id, is_read, priority DESC, create_time DESC),
ADD INDEX idx_expire_time (expire_time),
ADD INDEX idx_sender_time (sender_id, create_time),
ADD INDEX idx_type_priority (type, priority, create_time);

-- websocket_session表优化
-- 已有索引：uk_session_id, idx_user_status, idx_connect_time
-- 新增索引：活跃连接查询、心跳时间
ALTER TABLE websocket_session 
ADD INDEX idx_status_heartbeat (status, last_heartbeat),
ADD INDEX idx_user_type_status (user_type, status, connect_time);

-- notification_template表优化
-- 已有索引：uk_template_code, idx_type_enabled
-- 新增索引：优先级排序
ALTER TABLE notification_template 
ADD INDEX idx_priority_type (priority DESC, type, is_enabled);

-- 复合索引优化（针对复杂查询场景）
-- 社区热门内容查询优化
ALTER TABLE community_post 
ADD INDEX idx_hot_posts (status, like_count DESC, comment_count DESC, created_at DESC);

-- 用户活跃度分析优化
ALTER TABLE diary 
ADD INDEX idx_user_activity (user_id, created_at DESC, mood_score);

-- 咨询师工作量统计优化
ALTER TABLE consultation_appointment 
ADD INDEX idx_consultant_workload (consultant_id, status, appointment_time DESC);

-- 系统性能趋势分析优化
ALTER TABLE system_metrics 
ADD INDEX idx_performance_trend (metric_time DESC, cpu_usage, memory_usage);

-- 用户行为分析优化
ALTER TABLE audit_log 
ADD INDEX idx_user_behavior_analysis (user_id, operation, create_time DESC);

-- =============================================
-- 性能优化视图和存储过程
-- =============================================

-- 创建视图：热门帖子（利用新建索引）
CREATE OR REPLACE VIEW v_hot_posts AS
SELECT 
    p.*,
    u.nickname,
    u.avatar_url
FROM community_post p
JOIN user_info u ON p.user_id = u.id
WHERE p.status = 'NORMAL'
ORDER BY p.like_count DESC, p.comment_count DESC, p.created_at DESC;

-- 创建视图：用户活跃度统计（利用新建索引）
CREATE OR REPLACE VIEW v_user_activity_stats AS
SELECT 
    u.id,
    u.nickname,
    COUNT(DISTINCT d.id) as diary_count,
    COUNT(DISTINCT p.id) as post_count,
    COUNT(DISTINCT c.id) as comment_count,
    AVG(d.mood_score) as avg_mood_score
FROM user_info u
LEFT JOIN diary d ON u.id = d.user_id AND d.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
LEFT JOIN community_post p ON u.id = p.user_id AND p.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
LEFT JOIN post_comment c ON u.id = c.user_id AND c.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
GROUP BY u.id, u.nickname;

-- 创建存储过程：清理过期通知（利用过期时间索引）
DELIMITER //
CREATE PROCEDURE CleanExpiredNotifications()
BEGIN
    DELETE FROM notification 
    WHERE expire_time IS NOT NULL 
    AND expire_time < NOW() 
    AND is_read = 1;
    
    SELECT ROW_COUNT() as deleted_count;
END//
DELIMITER ;

-- 数据库初始化和索引优化完成提示
SELECT 
    '数据库初始化和索引优化完成！' as message,
    '已添加监控、管理和实时通知功能' as feature1,
    '已优化高频查询字段索引' as feature2,
    '建议定期执行 ANALYZE TABLE 命令更新表统计信息' as suggestion1,
    '建议监控慢查询日志，持续优化查询性能' as suggestion2,
    '建议根据实际业务增长情况考虑分区表策略' as suggestion3;

-- 显示当前数据库索引统计
SELECT 
    TABLE_NAME,
    COUNT(*) as index_count,
    SUM(CASE WHEN NON_UNIQUE = 0 THEN 1 ELSE 0 END) as unique_indexes,
    SUM(CASE WHEN NON_UNIQUE = 1 THEN 1 ELSE 0 END) as non_unique_indexes
FROM information_schema.STATISTICS 
WHERE TABLE_SCHEMA = 'jieyou'
GROUP BY TABLE_NAME
ORDER BY index_count DESC;