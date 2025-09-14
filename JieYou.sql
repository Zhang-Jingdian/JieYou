-- 创建数据库（若已存在则忽略）
CREATE DATABASE IF NOT EXISTS `jieyou` DEFAULT CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci;
USE `jieyou`;

SET FOREIGN_KEY_CHECKS = 0;

-- 先删除可能已存在的表（按依赖倒序，方便重复执行）
DROP TABLE IF EXISTS user_test_record;
DROP TABLE IF EXISTS comment_like;
DROP TABLE IF EXISTS post_like;
DROP TABLE IF EXISTS post_save;
DROP TABLE IF EXISTS post_comment;
DROP TABLE IF EXISTS post;
DROP TABLE IF EXISTS diary;
DROP TABLE IF EXISTS letter;
DROP TABLE IF EXISTS consultant;
DROP TABLE IF EXISTS `user`;
DROP TABLE IF EXISTS admin;
DROP TABLE IF EXISTS `test`;

SET FOREIGN_KEY_CHECKS = 1;

-- ======================================
-- 管理员表：存储系统管理员信息
-- ======================================
CREATE TABLE IF NOT EXISTS admin (
  admin_id BIGINT NOT NULL AUTO_INCREMENT COMMENT '管理员主键ID',
  nickname VARCHAR(50) NOT NULL COMMENT '管理员昵称/显示名',
  username VARCHAR(50) NOT NULL COMMENT '登录用户名（唯一）',
  password VARCHAR(255) NOT NULL COMMENT '登录密码（已加盐哈希）',
  phone VARCHAR(20) DEFAULT NULL COMMENT '手机号（可选）',
  status ENUM('ACTIVE','INACTIVE','BANNED') NOT NULL DEFAULT 'ACTIVE' COMMENT '账号状态：ACTIVE/ INACTIVE/ BANNED',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (admin_id),
  UNIQUE KEY ux_admin_username (username),
  INDEX idx_admin_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='系统管理员表';

-- ======================================
-- 用户表：存储微信用户信息（业务用户）
-- ======================================
CREATE TABLE IF NOT EXISTS `user` (
  user_id BIGINT NOT NULL AUTO_INCREMENT COMMENT '用户主键ID',
  openid VARCHAR(128) NOT NULL COMMENT '微信 openid（每个用户在小程序内唯一）',
  nickname VARCHAR(50) NOT NULL COMMENT '昵称',
  avatar_url VARCHAR(255) DEFAULT NULL COMMENT '头像 URL',
  score INT NOT NULL DEFAULT 0 COMMENT '健康分数（0-100）',
  status ENUM('ACTIVE','INACTIVE','BANNED') NOT NULL DEFAULT 'ACTIVE' COMMENT '用户状态',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (user_id),
  UNIQUE KEY ux_user_openid (openid),
  INDEX idx_user_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='业务用户表（微信用户）';

-- ======================================
-- 咨询师表：平台上的咨询师账号
-- ======================================
CREATE TABLE IF NOT EXISTS consultant (
  consultant_id BIGINT NOT NULL AUTO_INCREMENT COMMENT '咨询师主键ID',
  nickname VARCHAR(50) NOT NULL COMMENT '咨询师昵称/显示名',
  avatar_url VARCHAR(255) DEFAULT NULL COMMENT '头像 URL',
  username VARCHAR(50) NOT NULL COMMENT '登录用户名（唯一）',
  password VARCHAR(255) NOT NULL COMMENT '登录密码（已加盐哈希）',
  phone VARCHAR(20) DEFAULT NULL COMMENT '手机号',
  status ENUM('ACTIVE','INACTIVE','BANNED') NOT NULL DEFAULT 'ACTIVE' COMMENT '账号状态',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (consultant_id),
  UNIQUE KEY ux_consultant_username (username),
  INDEX idx_consultant_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='咨询师表';

-- ======================================
-- 书信表：用户给咨询师的私信或回信（Thread 支持 parent_letter_id）
-- ======================================
CREATE TABLE IF NOT EXISTS letter (
  letter_id BIGINT NOT NULL AUTO_INCREMENT COMMENT '书信主键ID',
  sender_id BIGINT NOT NULL COMMENT '发送者用户ID（user.user_id）',
  receiver_id BIGINT DEFAULT NULL COMMENT '接收者咨询师ID（consultant.consultant_id），可为空表示未指派',
  parent_letter_id BIGINT DEFAULT NULL COMMENT '父书信ID（用于回复链）',
  content TEXT NOT NULL COMMENT '书信正文内容',
  status ENUM('SENT','PENDING_REPLY','REPLIED') NOT NULL DEFAULT 'SENT' COMMENT '信件状态',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (letter_id),
  INDEX idx_letter_sender (sender_id),
  INDEX idx_letter_receiver (receiver_id),
  INDEX idx_letter_parent (parent_letter_id),
  CONSTRAINT fk_letter_sender FOREIGN KEY (sender_id) REFERENCES `user`(user_id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_letter_receiver FOREIGN KEY (receiver_id) REFERENCES consultant(consultant_id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_letter_parent FOREIGN KEY (parent_letter_id) REFERENCES letter(letter_id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户与咨询师之间的私信/书信记录';

-- ======================================
-- 日记表：用户的日记记录
-- ======================================
CREATE TABLE IF NOT EXISTS diary (
  diary_id BIGINT NOT NULL AUTO_INCREMENT COMMENT '日记主键ID',
  user_id BIGINT NOT NULL COMMENT '所属用户ID（user.user_id）',
  mood_score TINYINT UNSIGNED NOT NULL DEFAULT 5 COMMENT '心情评分（1-10）',
  title VARCHAR(100) NOT NULL COMMENT '日记标题',
  content TEXT NOT NULL COMMENT '日记内容',
  status ENUM('SAVED','DELETED') NOT NULL DEFAULT 'SAVED' COMMENT '状态：SAVED=正常, DELETED=已删除（软删）',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (diary_id),
  INDEX idx_diary_user (user_id),
  CONSTRAINT fk_diary_user FOREIGN KEY (user_id) REFERENCES `user`(user_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户日记表';

-- ======================================
-- 社区帖子表：用户发布的帖子（可包含图片 JSON）
-- ======================================
CREATE TABLE IF NOT EXISTS post (
  post_id BIGINT NOT NULL AUTO_INCREMENT COMMENT '帖子主键ID',
  user_id BIGINT DEFAULT NULL COMMENT '发布用户ID，若用户删除则置 NULL',
  title VARCHAR(100) NOT NULL COMMENT '帖子标题',
  images_url JSON DEFAULT NULL COMMENT '图片 URL 列表（JSON 数组）',
  content TEXT NOT NULL COMMENT '帖子正文',
  like_count INT NOT NULL DEFAULT 0 COMMENT '点赞数（冗余计数，用于查询加速）',
  save_count INT NOT NULL DEFAULT 0 COMMENT '收藏数（冗余计数）',
  comment_count INT NOT NULL DEFAULT 0 COMMENT '评论数（冗余计数）',
  status ENUM('PUBLISHED','DELETED') NOT NULL DEFAULT 'PUBLISHED' COMMENT '帖子状态',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (post_id),
  INDEX idx_post_user (user_id),
  INDEX idx_post_status (status),
  CONSTRAINT fk_post_user FOREIGN KEY (user_id) REFERENCES `user`(user_id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='社区帖子表';

-- ======================================
-- 帖子评论表：支持父评论（多级回复可由 parent_comment_id 链接）
-- ======================================
CREATE TABLE IF NOT EXISTS post_comment (
  post_comment_id BIGINT NOT NULL AUTO_INCREMENT COMMENT '评论主键ID',
  post_id BIGINT NOT NULL COMMENT '所属帖子 ID',
  user_id BIGINT DEFAULT NULL COMMENT '评论者用户 ID（用户删号则置 NULL）',
  parent_comment_id BIGINT DEFAULT NULL COMMENT '父评论 ID（用于回复）',
  content TEXT NOT NULL COMMENT '评论内容',
  status ENUM('PUBLISHED','DELETED') NOT NULL DEFAULT 'PUBLISHED' COMMENT '评论状态',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (post_comment_id),
  INDEX idx_pc_post (post_id),
  INDEX idx_pc_user (user_id),
  INDEX idx_pc_parent (parent_comment_id),
  CONSTRAINT fk_pc_post FOREIGN KEY (post_id) REFERENCES post(post_id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_pc_user FOREIGN KEY (user_id) REFERENCES `user`(user_id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_pc_parent FOREIGN KEY (parent_comment_id) REFERENCES post_comment(post_comment_id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='帖子评论表';

-- ======================================
-- 帖子收藏表（用于记录用户收藏动作）
-- ======================================
CREATE TABLE IF NOT EXISTS post_save (
  post_save_id BIGINT NOT NULL AUTO_INCREMENT COMMENT '收藏记录ID',
  post_id BIGINT NOT NULL COMMENT '帖子 ID',
  user_id BIGINT NOT NULL COMMENT '收藏用户 ID',
  status ENUM('SAVED','DELETED') NOT NULL DEFAULT 'SAVED' COMMENT '收藏状态（可软删）',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '收藏创建时间',
  PRIMARY KEY (post_save_id),
  UNIQUE KEY ux_post_user_save (post_id, user_id),
  INDEX idx_ps_post (post_id),
  INDEX idx_ps_user (user_id),
  CONSTRAINT fk_ps_post FOREIGN KEY (post_id) REFERENCES post(post_id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_ps_user FOREIGN KEY (user_id) REFERENCES `user`(user_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='帖子收藏关系表';

-- ======================================
-- 帖子点赞表（记录单个点赞行为，post_like_id 可用于审计）
-- ======================================
CREATE TABLE IF NOT EXISTS post_like (
  post_like_id BIGINT NOT NULL AUTO_INCREMENT COMMENT '点赞记录ID',
  post_id BIGINT NOT NULL COMMENT '被点赞帖子 ID',
  user_id BIGINT NOT NULL COMMENT '点赞用户 ID',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '点赞时间',
  PRIMARY KEY (post_like_id),
  UNIQUE KEY ux_post_user_like (post_id, user_id),
  INDEX idx_pl_post (post_id),
  INDEX idx_pl_user (user_id),
  CONSTRAINT fk_pl_post FOREIGN KEY (post_id) REFERENCES post(post_id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_pl_user FOREIGN KEY (user_id) REFERENCES `user`(user_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='帖子点赞表';

-- ======================================
-- 评论点赞表（记录对评论的点赞）
-- ======================================
CREATE TABLE IF NOT EXISTS comment_like (
  comment_like_id BIGINT NOT NULL AUTO_INCREMENT COMMENT '评论点赞ID',
  comment_id BIGINT NOT NULL COMMENT '被点赞的评论 ID',
  user_id BIGINT NOT NULL COMMENT '点赞用户 ID',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '点赞时间',
  PRIMARY KEY (comment_like_id),
  UNIQUE KEY ux_comment_user_like (comment_id, user_id),
  INDEX idx_cl_comment (comment_id),
  INDEX idx_cl_user (user_id),
  CONSTRAINT fk_cl_comment FOREIGN KEY (comment_id) REFERENCES post_comment(post_comment_id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_cl_user FOREIGN KEY (user_id) REFERENCES `user`(user_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='评论点赞表';

-- ======================================
-- 心理测试表：存储题目与选项（JSON 格式）
-- ======================================
CREATE TABLE IF NOT EXISTS `test` (
  test_id BIGINT NOT NULL AUTO_INCREMENT COMMENT '测试主键ID',
  title VARCHAR(100) NOT NULL COMMENT '测试标题',
  questions JSON NOT NULL COMMENT '题目与选项，JSON 格式',
  status ENUM('ACTIVE','INACTIVE') NOT NULL DEFAULT 'ACTIVE' COMMENT '测试状态',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (test_id),
  INDEX idx_test_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='心理测试表';

-- ======================================
-- 用户测试记录表：保存用户作答与得分
-- ======================================
CREATE TABLE IF NOT EXISTS user_test_record (
  user_test_record_id BIGINT NOT NULL AUTO_INCREMENT COMMENT '用户测试记录ID',
  user_id BIGINT NOT NULL COMMENT '用户 ID',
  test_id BIGINT NOT NULL COMMENT '测试 ID',
  answers JSON NOT NULL COMMENT '用户答案（JSON）',
  total_score INT NOT NULL DEFAULT 0 COMMENT '总分',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '测试提交时间',
  PRIMARY KEY (user_test_record_id),
  INDEX idx_utr_user (user_id),
  INDEX idx_utr_test (test_id),
  CONSTRAINT fk_utr_user FOREIGN KEY (user_id) REFERENCES `user`(user_id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_utr_test FOREIGN KEY (test_id) REFERENCES `test`(test_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户心理测试记录表';
