# 解忧百宝箱 (JieYou)

## 📖 项目描述
“解忧百宝箱”是一个基于微信小程序的心理健康服务平台，旨在为用户提供便捷、专业的心理健康支持。平台集成了多种心理工具、专业心理健康咨询服务、科学心理测评、个人情感管理和匿名社区交流功能，更独具匠心地提供了\*\*“时光邮箱”\*\*功能，让用户可以将此刻的感悟与期许寄送给未来的自己或他人。


## ✨ 核心功能
  - **心理工具**: 集成8+专业心理工具，包括冥想、呼吸训练、情绪管理等。
  - **心理咨询**: 专业心理咨询师在线服务，支持预约和实时咨询。
  - **心理测评**: PHQ-9、GAD-7等标准化心理测评量表。
  - **情感日记**: 个人情感记录与分析，支持心情追踪和趋势分析。
  - **社区交流**: 提供一个安全的匿名环境，让用户可以分享心情、交流经验、互相支持。
  - **时光信件**: 用户可以撰写信件，设定一个特定日期，届时系统会自动将信件发送到指定邮箱（可以是自己或任何人），作为一种情感的沉淀与未来的约定。 
  - **安全保障**: 企业级安全认证，保护用户隐私数据。   



## 🛠️ 技术架构

### 前端 (Frontend)
  - **微信小程序 (WeChat Miniprogram)**  
        - **框架**: 微信小程序原生开发 
        - **UI组件**: 自定义组件库
        - **状态管理**: 本地存储 + 全局状态 
        - **网络请求**: 封装的API管理器
            
  - **管理后台 (Admin Panel)**
        - **框架**: Vue.js + TypeScript
        - **构建工具**: Vite
        - **UI组件库**: Element Plus
        - **状态管理**: Pinia
        - **路由**: Vue Router 
        - **HTTP客户端**: Axios
        - **图表**: ECharts
            

### 后端 (Backend)
  - **框架**: Spring Boot   
  - **数据库**: MySQL  + Redis
  - **安全**: Spring Security + JWT
  - **实时通信**: WebSocket
  - **邮件服务**: Spring Mail
  - **API文档**: OpenAPI (Swagger)
  - **消息队列**: RabbitMQ
  - **文件存储**: 阿里云 OSS
  - **应用监控**: Spring Boot Actuator + Micrometer

### 基础设施 (Infrastructure)
  - **容器化**: Docker + Docker Compose
  - **CI/CD**: GitHub Actions
  - **反向代理**: Nginx
  - **监控**: Prometheus + Grafana
  - **日志**: ELK Stack (Elasticsearch, Logstash, Kibana)
        
## 📊 系统整体架构图
```mermaid
graph TD
  subgraph 用户端
    A[微信小程序] -->|HTTPS| B[Nginx Ingress]
    A -->|WSS-实时消息| B
  end

  subgraph 管理端
    C[Web管理后台 Vue] -->|HTTPS| B
    C1[权限管理模块] --> C
    C2[审计日志模块] --> C
    C3[统计分析模块] --> C
    C4[系统监控模块] --> C
    C5[工具管理模块] --> C
  end

  subgraph 服务器集群
    B --> D[Spring Boot 后端服务]
    
    subgraph 核心服务层
      D1[用户服务]
      D2[心理工具服务]
      D3[咨询服务]
      D4[社区服务]
      D5[管理服务]
      D6[统计服务]
      D7[安全服务]
    end
    
    D --> D1
    D --> D2
    D --> D3
    D --> D4
    D --> D5
    D --> D6
    D --> D7
    
    D1 -->|JDBC| E[MySQL 数据库]
    D2 -->|JDBC| E
    D3 -->|JDBC| E
    D4 -->|JDBC| E
    D5 -->|JDBC| E
    D6 -->|JDBC| E
    D7 -->|JDBC| E
    
    D -->|Cache/Session| F[Redis 缓存]
    D -->|AMQP| G[RabbitMQ 消息队列]
    D -->|Storage| H[阿里云 OSS]
    D -->|API 调用| I[第三方心理服务 API]
    D -->|SMTP| M[邮件服务]
    D -->|Metrics| J[Prometheus 监控]
    J --> K[Grafana 可视化]
    D -->|Logs| L[ELK 日志中心]
    
    subgraph 数据存储层
      E
      E1[用户数据表]
      E2[业务数据表]
      E3[管理数据表]
      E4[统计数据表]
      E5[日志数据表]
      
      E --> E1
      E --> E2
      E --> E3
      E --> E4
      E --> E5
    end
  end

  subgraph 开发者
    N[开发者] --> O[GitHub 仓库]
  end

  subgraph CI/CD
    O -->|Webhook| P[GitHub Actions]
    P --> Q[部署新版本容器]
  end

  Q --> D
```

## 🤝 外部接口集成 (Third-party API Integration)

本项目在设计上考虑了与第三方服务的集成，以扩展核心功能。

### 集成策略

1.  **封装隔离**: 所有与第三方API的交互都将被封装在 `JieYou-server` 模块的 `adapter` 或 `thirdparty` 包下。这确保了第三方服务的变化不会直接影响核心业务逻辑。
2.  **统一配置**: 第三方服务的配置信息（如API密钥、URL等）将统一在 `application.yml` 中管理，并根据不同环境（开发/生产）进行区分。
3.  **异步处理**: 对于非核心、耗时较长的第三方调用（如发送邮件），将采用异步方式处理（例如通过消息队列），避免阻塞主流程，提升用户体验。
4.  **熔断与降级**: 对于关键的第三方依赖，会考虑使用 `Sentinel` 或 `Hystrix` 等工具实现熔断和降级策略，保证在第三方服务异常时，系统核心功能依然可用。

### 具体集成点

- **邮件服务 (Email Service)**: 用于实现“时光信件”功能，在指定时间发送邮件。可能会集成 `SendGrid`、`Mailgun` 或企业自建的邮件服务。
- **对象存储 (OSS)**: 用于存储用户头像、日记图片等静态资源，已计划集成阿里云OSS。
- **支付服务 (Payment Gateway)**: (未来扩展) 如果引入付费咨询，需要集成微信支付或支付宝。

## 📁 项目目录结构

```
JieYou/
├─ JieYou-backend/
│   ├─ pom.xml — 父工程聚合/依赖管理
│   ├─ JieYou-common/ — 通用基础模块（常量/工具类/统一返回/配置属性等）
│   │  ├─ pom.xml
│   │  └─ src/main/java/com/JieYou/
│   │     ├─ constant/ — 各类常量（JWT、状态码、默认密码等）
│   │     ├─ context/ — 上下文（如当前用户信息）
│   │     ├─ enumeration/ — 枚举（如通用操作类型）
│   │     ├─ exception/ — 业务异常定义
│   │     ├─ json/ — Jackson 统一配置
│   │     ├─ properties/ — 配置属性（OSS、地图、JWT、微信等）
│   │     ├─ result/ — 统一返回实体（Result、PageResult）
│   │     └─ utils/ — 工具类（Jwt/Oss/Http等）
│   ├─ JieYou-pojo/ — 领域模型模块（DTO/Entity/VO）
│   │  ├─ pom.xml
│   │  └─ src/main/java/com/JieYou/
│   │     ├─ dto/ — 入参与查询对象
│   │     ├─ entity/ — 实体对象（表结构映射）
│   │     └─ vo/ — 出参与展示对象（报表/登录/下单返回等）
│   └─ JieYou-server/ — 业务服务模块（Web、Service、Mapper、任务等）
│       ├─ pom.xml
│       └─ src/main/
│          ├─ java/com/JieYou/
│          │  ├─ SkyApplication.java — Spring Boot 启动类
│          │  ├─ annotation/ — 自定义注解（如通用填充）
│          │  ├─ aspect/ — AOP 切面（如自动填充切面）
│          │  ├─ config/ — 框架与组件配置
│          │  │  ├─ WebMvcConfiguration.java — MVC 配置（拦截器、消息转换器等）
│          │  │  ├─ RedisConfiguration.java — Redis 配置
│          │  │  ├─ OssConfiguration.java — 阿里云 OSS
│          │  │  ├─ WebSocketConfiguration.java — WebSocket
│          │  │  └─ TaskConfiguration.java — 任务线程池等
│          │  ├─ controller/ — 控制器（按端拆分）
│          │  │  ├─ admin/ — 管理端接口
│          │  │  └─ user/ — C 端用户接口
│          │  ├─ handler/ — 全局异常处理
│          │  ├─ interceptor/ — JWT 鉴权拦截器（Admin/User）
│          │  ├─ mapper/ — MyBatis Mapper 接口
│          │  ├─ service/ — 业务接口与实现
│          │  │  └─ impl/ — 业务实现
│          │  └─ task/ — 定时/延时任务
│          └─ resources/
│             ├─ application.yml — 通用配置
│             ├─ application-dev.yml — 开发环境配置
│             ├─ api-json/ — 接口文档（用户端/管理端）
│             ├─ mapper/ — MyBatis XML（与 java 中 mapper 对应）
│             └─ template/ — 模板（预留扩展）
│
├── JieYou-frontend/                  # 前端项目
│   ├── JieYou-admin/                 # 管理端前端
│   │   └── JieYou-web/               # Vue3管理后台
│   │       ├── src/
│   │       │   ├── views/            # 页面组件
│   │       │   │   ├── dashboard/    # 仪表盘
│   │       │   │   ├── system/       # 系统管理
│   │       │   │   ├── content/      # 内容管理
│   │       │   │   ├── statistics/   # 数据统计
│   │       │   │   └── monitor/      # 系统监控
│   │       │   ├── components/       # 公共组件
│   │       │   ├── router/           # 路由配置
│   │       │   ├── store/            # 状态管理
│   │       │   ├── api/              # API接口
│   │       │   ├── utils/            # 工具函数
│   │       │   └── assets/           # 静态资源
│   │       ├── public/               # 公共资源
│   │       ├── package.json          # 依赖配置
│   │       └── vite.config.ts        # 构建配置
│   └── JieYou-client/                # 客户端前端
│       └── JieYou-mp/JiYou-wxmp      # 微信小程序
│           ├── pages/                # 页面文件
│           │   ├── home/             # 首页
│           │   ├── tools/            # 心理工具
│           │   ├── consults/         # 心理咨询
│           │   ├── tests/            # 心理测评
│           │   └── diary/            # 情感日记
│           ├── components/           # 组件库
│           ├── utils/                # 工具函数
│           ├── assets/               # 静态资源
│           ├── app.js                # 应用入口
│           └── project.config.json   # 项目配置
│
├── JieYou.sql                        # 数据库初始化脚本
├── JieYou.openapi.json               # API文档
└── README.md                         # 项目说明
```


## 🗄️ 数据库设计

### 核心数据表

1.  **用户表 (user_info)**

    描述: 存储用户信息

    | 字段名 | 类型 | 描述 |
    | :--- | :--- | :--- |
    | id | BIGINT | 主键, 自增 |
    | openid | VARCHAR(128) | 微信用户唯一标识 |
    | email | VARCHAR(255) | 用户邮箱, 唯一 |
    | nickname | VARCHAR(255) | 用户昵称 |
    | avatar_url | VARCHAR(512) | 用户头像URL |
    | created_at | DATETIME | 创建时间 |

2.  **管理员表 (admin)**

    描述: 存储后台管理员信息

    | 字段名 | 类型 | 描述 |
    | :--- | :--- | :--- |
    | id | BIGINT | 主键, 自增 |
    | username | VARCHAR(100) | 管理员用户名, 唯一 |
    | password_hash | VARCHAR(255) | 加密后的密码 |
    | role_id | BIGINT | 角色ID (外键, 关联role表) |
    | email | VARCHAR(255) | 管理员邮箱, 唯一 (可选) |
    | avatar_url | VARCHAR(512) | 管理员头像URL (可选) |
    | is_active | BOOLEAN | 是否激活 |
    | created_at | DATETIME | 创建时间 |

3.  **角色表 (role)**

    描述: 存储管理员角色信息

    | 字段名 | 类型 | 描述 |
    | :--- | :--- | :--- |
    | id | BIGINT | 主键, 自增 |
    | role_name | VARCHAR(100) | 角色名称, 唯一 |
    | role_key | VARCHAR(100) | 角色权限字符串, 唯一 |
    | description | VARCHAR(512) | 角色描述 |
    | created_at | DATETIME | 创建时间 |

4.  **咨询师表 (consultant)**

    描述: 存储心理咨询师的专业信息

    | 字段名 | 类型 | 描述 |
    | :--- | :--- | :--- |
    | id | BIGINT | 主键, 自增 |
    | user_id | BIGINT | 关联的用户ID (外键) |
    | name | VARCHAR(255) | 咨询师真实姓名 |
    | title | VARCHAR(255) | 职称/头衔 |
    | specialization | TEXT | 擅长领域 |
    | bio | TEXT | 个人简介 |
    | profile_picture_url | VARCHAR(512) | 形象照片URL |
    | is_active | BOOLEAN | 是否可预约 |
    | created_at | DATETIME | 创建时间 |

5.  **日记表 (diary)**

    描述: 存储用户的情感日记

    | 字段名 | 类型 | 描述 |
    | :--- | :--- | :--- |
    | id | BIGINT | 主键, 自增 |
    | user_id | BIGINT | 用户ID (外键) |
    | title | VARCHAR(255) | 日记标题 |
    | content | TEXT | 日记内容 |
    | mood_score | INT | 心情评分 (例如 1-5) |
    | created_at | DATETIME | 创建时间 |

6.  **心理工具表 (psychological_tool)**

    描述: 存储平台的心理工具信息

    | 字段名 | 类型 | 描述 |
    | :--- | :--- | :--- |
    | id | BIGINT | 主键, 自增 |
    | title | VARCHAR(255) | 工具标题 |
    | description | TEXT | 工具描述 |
    | category | VARCHAR(100) | 工具分类 |
    | cover_image_url | VARCHAR(512) | 封面图URL |
    | content_url | VARCHAR(512) | 内容链接 (音频/视频/页面) |
    | is_enabled | BOOLEAN | 是否启用 |
    | created_at | DATETIME | 创建时间 |

7.  **心理测评表 (psychological_test)**

    描述: 存储心理测评问卷信息

    | 字段名 | 类型 | 描述 |
    | :--- | :--- | :--- |
    | id | BIGINT | 主键, 自增 |
    | title | VARCHAR(255) | 测评标题 (如 PHQ-9) |
    | description | TEXT | 测评描述 |
    | category | VARCHAR(100) | 测评分类 |

8.  **测评结果表 (test_result)**

    描述: 存储用户的测评结果

    | 字段名 | 类型 | 描述 |
    | :--- | :--- | :--- |
    | id | BIGINT | 主键, 自增 |
    | user_id | BIGINT | 用户ID (外键) |
    | test_id | BIGINT | 测评ID (外键) |
    | score | INT | 总得分 |
    | result_interpretation| TEXT | 结果解读 |
    | completed_at | DATETIME | 完成时间 |

9.  **咨询预约表 (consultation_appointment)**

    描述: 存储心理咨询预约记录

    | 字段名 | 类型 | 描述 |
    | :--- | :--- | :--- |
    | id | BIGINT | 主键, 自增 |
    | user_id | BIGINT | 用户ID (外键) |
    | consultant_id | BIGINT | 咨询师ID (外键) |
    | appointment_time | DATETIME | 预约时间 |
    | status | VARCHAR(50) | 预约状态 (PENDING, CONFIRMED, CANCELED) |

10. **社区帖子表 (community_post)**

    描述: 存储用户在社区发布的帖子

    | 字段名 | 类型 | 描述 |
    | :--- | :--- | :--- |
    | id | BIGINT | 主键, 自增 |
    | user_id | BIGINT | 发帖用户ID (外键) |
    | title | VARCHAR(255) | 帖子标题 |
    | content | TEXT | 帖子内容 |
    | is_anonymous | BOOLEAN | 是否匿名 |
    | like_count | INT | 点赞数 |
    | comment_count | INT | 评论数 |
    | status | VARCHAR(50) | 状态 (NORMAL, DELETED, HIDDEN) |
    | created_at | DATETIME | 创建时间 |

11. **帖子评论表 (post_comment)**

    描述: 存储对社区帖子的评论

    | 字段名 | 类型 | 描述 |
    | :--- | :--- | :--- |
    | id | BIGINT | 主键, 自增 |
    | post_id | BIGINT | 帖子ID (外键) |
    | user_id | BIGINT | 评论用户ID (外键) |
    | parent_comment_id | BIGINT | 回复的父评论ID (用于楼中楼) |
    | content | TEXT | 评论内容 |
    | created_at | DATETIME | 创建时间 |

12. **帖子点赞表 (post_like)**

    描述: 记录用户对帖子的点赞行为

    | 字段名 | 类型 | 描述 |
    | :--- | :--- | :--- |
    | id | BIGINT | 主键, 自增 |
    | post_id | BIGINT | 帖子ID (外键) |
    | user_id | BIGINT | 点赞用户ID (外键) |
    | created_at | DATETIME | 点赞时间 |

13. **评论点赞表 (comment_like)**

    描述: 记录用户对评论的点赞行为

    | 字段名 | 类型 | 描述 |
    | :--- | :--- | :--- |
    | id | BIGINT | 主键, 自增 |
    | comment_id | BIGINT | 评论ID (外键) |
    | user_id | BIGINT | 点赞用户ID (外键) |
    | created_at | DATETIME | 点赞时间 |

14. **时光信件表 (letter)**

    描述: 存储用户设定在未来发送的信件

    | 字段名 | 类型 | 描述 |
    | :--- | :--- | :--- |
    | id | BIGINT | 主键, 自增 |
    | user_id | BIGINT | 创建用户ID (外键) |
    | recipient_email | VARCHAR(255) | 收件人邮箱地址 |
    | subject | VARCHAR(255) | 邮件主题 |
    | content | TEXT | 邮件正文内容 |
    | send_at | DATETIME | 预定的发送时间 |
    | status | VARCHAR(50) | 状态 (PENDING, SENT, FAILED) |
    | created_at | DATETIME | 创建时间 |

15. **用户收藏表 (user_favorite)**

    描述: 存储用户的收藏记录

    | 字段名 | 类型 | 描述 |
    | :--- | :--- | :--- |
    | id | BIGINT | 主键, 自增 |
    | user_id | BIGINT | 用户ID (外键) |
    | favorable_id | BIGINT | 收藏对象的ID |
    | favorable_type | VARCHAR(50) | 收藏对象的类型 (如 'post', 'tool') |
    | created_at | DATETIME | 收藏时间 |

### 管理端数据表

16. **权限表 (permission)**

    描述: 存储系统权限信息

    | 字段名 | 类型 | 描述 |
    | :--- | :--- | :--- |
    | id | BIGINT | 主键, 自增 |
    | permission_name | VARCHAR(100) | 权限名称 |
    | permission_code | VARCHAR(100) | 权限代码, 唯一 |
    | resource_type | VARCHAR(50) | 资源类型 |
    | resource_path | VARCHAR(200) | 资源路径 |
    | description | TEXT | 权限描述 |
    | create_time | DATETIME | 创建时间 |
    | update_time | DATETIME | 更新时间 |

17. **角色权限关联表 (role_permission)**

    描述: 存储角色与权限的关联关系

    | 字段名 | 类型 | 描述 |
    | :--- | :--- | :--- |
    | id | BIGINT | 主键, 自增 |
    | role_id | BIGINT | 角色ID (外键) |
    | permission_id | BIGINT | 权限ID (外键) |
    | create_time | DATETIME | 创建时间 |

18. **用户会话表 (user_session)**

    描述: 存储用户登录会话信息

    | 字段名 | 类型 | 描述 |
    | :--- | :--- | :--- |
    | id | BIGINT | 主键, 自增 |
    | session_id | VARCHAR(128) | 会话ID, 唯一 |
    | user_id | BIGINT | 用户ID (外键) |
    | ip_address | VARCHAR(45) | IP地址 |
    | user_agent | TEXT | 用户代理 |
    | device_id | VARCHAR(100) | 设备ID |
    | device_type | VARCHAR(20) | 设备类型 (PC, MOBILE, TABLET) |
    | operating_system | VARCHAR(50) | 操作系统 |
    | browser | VARCHAR(50) | 浏览器 |
    | login_time | DATETIME | 登录时间 |
    | last_activity_time | DATETIME | 最后活动时间 |
    | logout_time | DATETIME | 登出时间 |
    | status | VARCHAR(20) | 会话状态 (ACTIVE, EXPIRED, LOGOUT, FORCED_LOGOUT) |
    | location | VARCHAR(200) | 地理位置信息 |
    | suspicious | TINYINT(1) | 是否可疑会话 |
    | remarks | TEXT | 备注信息 |
    | create_time | DATETIME | 创建时间 |
    | update_time | DATETIME | 更新时间 |

19. **审计日志表 (audit_log)**

    描述: 存储系统操作审计日志

    | 字段名 | 类型 | 描述 |
    | :--- | :--- | :--- |
    | id | BIGINT | 主键, 自增 |
    | user_id | BIGINT | 操作用户ID |
    | user_name | VARCHAR(50) | 操作用户名 |
    | operation | VARCHAR(100) | 操作类型 |
    | resource_type | VARCHAR(50) | 资源类型 |
    | resource_id | VARCHAR(100) | 资源ID |
    | details | JSON | 操作详情 |
    | ip_address | VARCHAR(45) | IP地址 |
    | user_agent | TEXT | 用户代理 |
    | request_method | VARCHAR(10) | 请求方法 |
    | request_url | VARCHAR(500) | 请求URL |
    | response_status | INT | 响应状态码 |
    | execution_time | INT | 执行时间(ms) |
    | create_time | DATETIME | 操作时间 |

20. **用户行为统计表 (user_behavior_stat)**

    描述: 存储用户行为统计数据

    | 字段名 | 类型 | 描述 |
    | :--- | :--- | :--- |
    | id | BIGINT | 主键, 自增 |
    | date | DATE | 统计日期 |
    | behavior_type | VARCHAR(50) | 行为类型 |
    | count | INT | 行为次数 |
    | unique_users | INT | 独立用户数 |
    | create_time | DATETIME | 创建时间 |
    | update_time | DATETIME | 更新时间 |

21. **API调用统计表 (api_call_stat)**

    描述: 存储API接口调用统计数据

    | 字段名 | 类型 | 描述 |
    | :--- | :--- | :--- |
    | id | BIGINT | 主键, 自增 |
    | date | DATE | 统计日期 |
    | endpoint | VARCHAR(200) | 接口路径 |
    | method | VARCHAR(10) | HTTP方法 |
    | total_calls | INT | 总调用次数 |
    | success_calls | INT | 成功调用次数 |
    | error_calls | INT | 错误调用次数 |
    | avg_response_time | DECIMAL(10,2) | 平均响应时间(ms) |
    | max_response_time | INT | 最大响应时间(ms) |
    | min_response_time | INT | 最小响应时间(ms) |
    | create_time | DATETIME | 创建时间 |
    | update_time | DATETIME | 更新时间 |

22. **系统性能指标表 (system_metrics)**

    描述: 存储系统性能监控指标

    | 字段名 | 类型 | 描述 |
    | :--- | :--- | :--- |
    | id | BIGINT | 主键, 自增 |
    | metric_time | DATETIME | 指标采集时间 |
    | cpu_usage | DECIMAL(5,2) | CPU使用率(%) |
    | memory_usage | DECIMAL(5,2) | 内存使用率(%) |
    | disk_usage | DECIMAL(5,2) | 磁盘使用率(%) |
    | network_in | DECIMAL(10,2) | 网络入流量(MB/s) |
    | network_out | DECIMAL(10,2) | 网络出流量(MB/s) |
    | active_connections | INT | 活跃连接数 |
    | database_connections | INT | 数据库连接数 |
    | redis_memory_usage | DECIMAL(10,2) | Redis内存使用量(MB) |
    | create_time | DATETIME | 创建时间 |

23. **通知表 (notification)**

    描述: 存储系统通知信息

    | 字段名 | 类型 | 描述 |
    | :--- | :--- | :--- |
    | id | BIGINT | 主键, 自增 |
    | user_id | BIGINT | 接收用户ID (外键) |
    | type | VARCHAR(50) | 通知类型 (consultation, community, system, appointment) |
    | title | VARCHAR(255) | 通知标题 |
    | content | TEXT | 通知内容 |
    | is_read | TINYINT(1) | 是否已读 (0-未读, 1-已读) |
    | related_id | BIGINT | 关联对象ID |
    | related_type | VARCHAR(50) | 关联对象类型 |
    | sender_id | BIGINT | 发送者ID |
    | sender_name | VARCHAR(255) | 发送者姓名 |
    | sender_avatar | VARCHAR(512) | 发送者头像 |
    | action_url | VARCHAR(500) | 点击跳转链接 |
    | priority | TINYINT | 优先级 (1-普通, 2-重要, 3-紧急) |
    | expire_time | DATETIME | 过期时间 |
    | create_time | DATETIME | 创建时间 |
    | read_time | DATETIME | 阅读时间 |

24. **WebSocket会话表 (websocket_session)**

    描述: 存储WebSocket连接会话信息

    | 字段名 | 类型 | 描述 |
    | :--- | :--- | :--- |
    | id | BIGINT | 主键, 自增 |
    | session_id | VARCHAR(128) | WebSocket会话ID, 唯一 |
    | user_id | BIGINT | 用户ID (外键) |
    | user_type | VARCHAR(20) | 用户类型 (user, admin) |
    | ip_address | VARCHAR(45) | IP地址 |
    | user_agent | TEXT | 用户代理 |
    | connect_time | DATETIME | 连接时间 |
    | last_heartbeat | DATETIME | 最后心跳时间 |
    | disconnect_time | DATETIME | 断开连接时间 |
    | status | VARCHAR(20) | 连接状态 (connected, disconnected) |
    | device_info | JSON | 设备信息 |
    | location | VARCHAR(200) | 地理位置 |

25. **通知模板表 (notification_template)**

    描述: 存储通知消息模板

    | 字段名 | 类型 | 描述 |
    | :--- | :--- | :--- |
    | id | BIGINT | 主键, 自增 |
    | template_code | VARCHAR(100) | 模板代码, 唯一 |
    | template_name | VARCHAR(255) | 模板名称 |
    | type | VARCHAR(50) | 通知类型 |
    | title_template | VARCHAR(500) | 标题模板 (支持变量替换) |
    | content_template | TEXT | 内容模板 (支持变量替换) |
    | variables | JSON | 模板变量说明 |
    | is_enabled | TINYINT(1) | 是否启用 |
    | priority | TINYINT | 默认优先级 |
    | expire_hours | INT | 默认过期时间 (小时) |
    | create_time | DATETIME | 创建时间 |
    | update_time | DATETIME | 更新时间 |

### 数据库E-R图

```mermaid
erDiagram
    user_info {
        BIGINT id PK
        VARCHAR(128) openid
        VARCHAR(255) email
        VARCHAR(255) nickname
        VARCHAR(512) avatar_url
        DATETIME created_at
    }

    admin {
        BIGINT id PK
        VARCHAR(100) username
        VARCHAR(255) password_hash
        BIGINT role_id FK
        VARCHAR(512) avatar_url
        BOOLEAN is_active
        DATETIME created_at
    }

    role {
        BIGINT id PK
        VARCHAR(100) role_name
        VARCHAR(100) role_key
        VARCHAR(512) description
        DATETIME created_at
    }

    consultant {
        BIGINT id PK
        BIGINT user_id FK
        VARCHAR(255) name
        VARCHAR(255) title
        TEXT specialization
        TEXT bio
        VARCHAR(512) profile_picture_url
        BOOLEAN is_active
        DATETIME created_at
    }

    diary {
        BIGINT id PK
        BIGINT user_id FK
        VARCHAR(255) title
        TEXT content
        INT mood_score
        DATETIME created_at
    }

    psychological_tool {
        BIGINT id PK
        VARCHAR(255) title
        TEXT description
        VARCHAR(100) category
        VARCHAR(512) cover_image_url
        VARCHAR(512) content_url
        BOOLEAN is_enabled
        DATETIME created_at
    }

    psychological_test {
        BIGINT id PK
        VARCHAR(255) title
        TEXT description
        VARCHAR(100) category
    }

    test_result {
        BIGINT id PK
        BIGINT user_id FK
        BIGINT test_id FK
        INT score
        TEXT result_interpretation
        DATETIME completed_at
    }

    consultation_appointment {
        BIGINT id PK
        BIGINT user_id FK
        BIGINT consultant_id FK
        DATETIME appointment_time
        VARCHAR(50) status
    }

    community_post {
        BIGINT id PK
        BIGINT user_id FK
        VARCHAR(255) title
        TEXT content
        BOOLEAN is_anonymous
        INT like_count
        INT comment_count
        VARCHAR(50) status
        DATETIME created_at
    }

    post_comment {
        BIGINT id PK
        BIGINT post_id FK
        BIGINT user_id FK
        BIGINT parent_comment_id FK
        TEXT content
        DATETIME created_at
    }

    post_like {
        BIGINT id PK
        BIGINT post_id FK
        BIGINT user_id FK
        DATETIME created_at
    }

    comment_like {
        BIGINT id PK
        BIGINT comment_id FK
        BIGINT user_id FK
        DATETIME created_at
    }

    letter {
        BIGINT id PK
        BIGINT user_id FK
        VARCHAR(255) recipient_email
        VARCHAR(255) subject
        TEXT content
        DATETIME send_at
        VARCHAR(50) status
        DATETIME created_at
    }

    user_favorite {
        BIGINT id PK
        BIGINT user_id FK
        BIGINT favorable_id
        VARCHAR(50) favorable_type
        DATETIME created_at
    }

    permission {
        BIGINT id PK
        VARCHAR(100) permission_name
        VARCHAR(100) permission_code
        VARCHAR(50) resource_type
        VARCHAR(200) resource_path
        TEXT description
        DATETIME create_time
        DATETIME update_time
    }

    role_permission {
        BIGINT id PK
        BIGINT role_id FK
        BIGINT permission_id FK
        DATETIME create_time
    }

    user_session {
        BIGINT id PK
        VARCHAR(128) session_id
        BIGINT user_id FK
        VARCHAR(45) ip_address
        TEXT user_agent
        VARCHAR(100) device_id
        VARCHAR(20) device_type
        VARCHAR(50) operating_system
        VARCHAR(50) browser
        DATETIME login_time
        DATETIME last_activity_time
        DATETIME logout_time
        VARCHAR(20) status
        VARCHAR(200) location
        TINYINT suspicious
        TEXT remarks
        DATETIME create_time
        DATETIME update_time
    }

    audit_log {
        BIGINT id PK
        BIGINT user_id
        VARCHAR(50) user_name
        VARCHAR(100) operation
        VARCHAR(50) resource_type
        VARCHAR(100) resource_id
        JSON details
        VARCHAR(45) ip_address
        TEXT user_agent
        VARCHAR(10) request_method
        VARCHAR(500) request_url
        INT response_status
        INT execution_time
        DATETIME create_time
    }

    user_behavior_stat {
        BIGINT id PK
        DATE date
        VARCHAR(50) behavior_type
        INT count
        INT unique_users
        DATETIME create_time
        DATETIME update_time
    }

    api_call_stat {
        BIGINT id PK
        DATE date
        VARCHAR(200) endpoint
        VARCHAR(10) method
        INT total_calls
        INT success_calls
        INT error_calls
        DECIMAL avg_response_time
        INT max_response_time
        INT min_response_time
        DATETIME create_time
        DATETIME update_time
    }

    system_metrics {
        BIGINT id PK
        DATETIME metric_time
        DECIMAL cpu_usage
        DECIMAL memory_usage
        DECIMAL disk_usage
        DECIMAL network_in
        DECIMAL network_out
        INT active_connections
        INT database_connections
        DECIMAL redis_memory_usage
        DATETIME create_time
    }

    notification {
        BIGINT id PK
        BIGINT user_id FK
        VARCHAR(50) type
        VARCHAR(255) title
        TEXT content
        TINYINT is_read
        BIGINT related_id
        VARCHAR(50) related_type
        BIGINT sender_id FK
        VARCHAR(255) sender_name
        VARCHAR(512) sender_avatar
        VARCHAR(500) action_url
        TINYINT priority
        DATETIME expire_time
        DATETIME create_time
        DATETIME read_time
    }

    websocket_session {
        BIGINT id PK
        VARCHAR(128) session_id
        BIGINT user_id FK
        VARCHAR(20) user_type
        VARCHAR(45) ip_address
        TEXT user_agent
        DATETIME connect_time
        DATETIME last_heartbeat
        DATETIME disconnect_time
        VARCHAR(20) status
        JSON device_info
        VARCHAR(200) location
    }

    notification_template {
        BIGINT id PK
        VARCHAR(100) template_code
        VARCHAR(255) template_name
        VARCHAR(50) type
        VARCHAR(500) title_template
        TEXT content_template
        JSON variables
        TINYINT is_enabled
        TINYINT priority
        INT expire_hours
        DATETIME create_time
        DATETIME update_time
    }

    user_info ||--o{ consultant : "一对一"
    user_info ||--o{ diary : "一对多"
    user_info ||--o{ test_result : "一对多"
    user_info ||--o{ consultation_appointment : "一对多"
    user_info ||--o{ community_post : "一对多"
    user_info ||--o{ post_comment : "一对多"
    user_info ||--o{ post_like : "一对多"
    user_info ||--o{ letter : "一对多"
    user_info ||--o{ user_favorite : "一对多"
    user_info ||--o{ user_session : "一对多"
    user_info ||--o{ notification : "一对多"
    user_info ||--o{ websocket_session : "一对多"
    role ||--|{ admin : "一对多"
    role ||--o{ role_permission : "一对多"
    permission ||--o{ role_permission : "一对多"
    consultant ||--o{ consultation_appointment : "一对多"
    psychological_test ||--o{ test_result : "一对多"
    community_post ||--o{ post_comment : "一对多"
    community_post ||--o{ post_like : "一对多"
    post_comment ||--|{ comment_like : "一对多"
    user_info ||--o{ comment_like : "一对多"
```

## 🔌 API 文档

### 用户端 API

#### 认证 (Authentication)
- `POST /auth/login` - 用户登录
- `POST /auth/register` - 用户注册
- `GET /profile` - 获取用户信息
- `PUT /profile` - 更新用户信息

#### 心理工具 (Psychological Tools)
- `GET /tools` - 获取工具列表
- `POST /tool/usages` - 记录一次工具使用

#### 心理咨询 (Consultation)
- `GET /consultants` - 获取咨询师列表
- `POST /appointments` - 创建咨询预约
- `GET /appointments` - 获取我的预约列表

#### 心理测评 (Psychological Tests)
- `GET /tests` - 获取测评列表
- `GET /tests/{id}` - 获取测评详情
- `POST /tests/{id}/results` - 提交测评答案并获取结果

#### 日记管理 (Diary)
- `GET /diaries` - 获取日记列表
- `POST /diaries` - 创建日记
- `GET /diaries/{id}` - 获取日记详情
- `PUT /diaries/{id}` - 更新日记
- `DELETE /diaries/{id}` - 删除日记

#### 社区交流 (Community)
- **帖子 (Post)**
    - `GET /posts` - 获取帖子列表 (支持分页、排序)
    - `POST /posts` - 发布新帖子
    - `GET /posts/{id}` - 获取帖子详情
    - `DELETE /posts/{id}` - 删除自己的帖子
    - `POST /posts/{id}/like` - 点赞点赞帖子
    - `DELETE /posts/{id}/like` - 取消点赞帖子
- **评论 (Comment)**
    - `GET /posts/{id}/comments` - 获取帖子的评论
    - `POST /posts/{id}/comments` - 发表评论
    - `POST /comments/{id}/like` - 点赞评论
    - `DELETE /comments/{id}/like` - 取消点赞评论

#### 时光信件 (Letter)
- `POST /letters` - 创建并预约一封未来信件
- `GET /letters` - 获取用户已预约的信件列表
- `GET /letters/{id}` - 查看指定预约信件的详情
- `PUT /letters/{id}` - 修改尚未发送的预约信件
- `DELETE /letters/{id}` - 取消一封预约信件

#### 收藏 (Favorites)
- `GET /favorites` - 获取我的收藏列表 (支持按类型筛选)
- `POST /favorites` - 添加收藏 (需提供收藏类型和对象ID)
- `DELETE /favorites/{id}` - 取消收藏

#### 文件管理 (File Management)
- `POST /upload/avatar` - 上传用户头像
- `POST /upload/image` - 上传图片 (支持帖子、日记、评论图片)
- `POST /upload/document` - 上传文档
- `GET /files/{fileId}` - 获取文件信息
- `DELETE /files/{fileId}` - 删除文件

#### 实时通知 (Real-time Notifications)
- `GET /ws/connect` - 建立WebSocket连接
- `GET /notifications` - 获取通知列表
- `PUT /notifications/{id}/read` - 标记通知为已读
- `PUT /notifications/read-all` - 标记所有通知为已读

### 管理端 API

> **认证说明**: 管理端接口需要管理员权限，使用Bearer Token认证。

#### 认证 (Authentication)
- `POST /admin/login` - 管理员登录
- `POST /admin/logout` - 管理员登出
- `GET /admin/profile` - 获取当前管理员信息

#### 系统管理 (System Management)
- **用户管理 (Users)**
  - `GET /admin/users` - 获取用户列表
  - `GET /admin/users/{id}` - 获取用户详情
  - `PUT /admin/users/{id}` - 更新用户信息
  - `DELETE /admin/users/{id}` - 删除用户
- **管理员管理 (Admins)**
  - `GET /admin/admins` - 获取管理员列表
  - `POST /admin/admins` - 新增管理员
  - `GET /admin/admins/{id}` - 获取管理员详情
  - `PUT /admin/admins/{id}` - 更新管理员信息
  - `DELETE /admin/admins/{id}` - 删除管理员
  - `POST /admin/upload/avatar` - 上传管理员头像
- **角色管理 (Roles)**
  - `GET /admin/roles` - 获取角色列表
  - `POST /admin/roles` - 新增角色
  - `GET /admin/roles/{id}` - 获取角色详情
  - `PUT /admin/roles/{id}` - 更新角色信息
  - `DELETE /admin/roles/{id}` - 删除角色

#### 内容管理 (Content Management)
- **帖子 (Posts)**
  - `GET /admin/posts` - 获取社区帖子列表
  - `GET /admin/posts/{id}` - 获取帖子详情
  - `DELETE /admin/posts/{id}` - (管理员)删除帖子
- **评论 (Comments)**
  - `GET /admin/comments` - 获取评论列表
  - `POST /admin/comments/{id}/approve` - 批准评论
  - `POST /admin/comments/{id}/reject` - 拒绝评论
  - `DELETE /admin/comments/{id}` - (管理员)删除评论

#### 批量操作 (Batch Operations)
- **用户**
  - `DELETE /batch/users` - 批量删除用户
  - `PUT /batch/users/status` - 批量更新用户状态 (激活/禁用/封禁)
  - `POST /batch/users/import` - 批量导入用户（支持CSV/Excel文件）
- **内容**
  - `PUT /batch/posts/status` - 批量更新帖子状态 (发布/隐藏/删除)
  - `DELETE /batch/comments` - 批量删除评论
- **系统**
  - `DELETE /batch/admins` - 批量删除管理员
  - `DELETE /batch/roles` - 批量删除角色
  - `DELETE /batch/permissions` - 批量删除权限
- **运营**
  - `DELETE /batch/consultants` - 批量删除咨询师
  - `PUT /batch/tools/status` - 批量更新心理工具状态 (激活/禁用/维护)
  - `DELETE /batch/tests` - 批量删除心理测评
  - `POST /batch/roles/permissions` - 批量分配角色权限（支持添加、移除、替换操作）
- **数据**
  - `POST /batch/data/export` - 批量导出数据（支持用户、帖子、评论、咨询师、工具、测评、审计日志等多种数据类型，支持CSV/Excel/JSON格式）

#### 运营管理 (Operations)
- **咨询师 (Consultants)**
    - `GET /admin/consultants` - 获取咨询师列表
    - `POST /admin/consultants` - 新增咨询师
    - `GET /admin/consultants/{id}` - 获取咨询师详情
    - `PUT /admin/consultants/{id}` - 更新咨询师信息
    - `DELETE /admin/consultants/{id}` - 删除咨询师
- **心理工具 (Psychological Tools)**
    - `GET /admin/tools` - 获取心理工具列表
    - `POST /admin/tools` - 新增心理工具
    - `GET /admin/tools/{id}` - 获取心理工具详情
    - `PUT /admin/tools/{id}` - 更新心理工具
    - `DELETE /admin/tools/{id}` - 删除心理工具
- **工具配置 (Tool Configuration)**
    - `GET /admin/tools/config` - 获取心理工具配置列表
    - `PUT /admin/tools/config/{id}` - 更新心理工具配置
- **系统工具 (System Tools)**
    - `GET /admin/api/endpoints` - 获取API端点列表
    - `POST /admin/system/health-check` - 手动触发系统健康检查
- **心理测评 (Psychological Tests)**
    - `GET /admin/tests` - 获取心理测评列表
    - `POST /admin/tests` - 新增心理测评
    - `GET /admin/tests/{id}` - 获取心理测评详情
    - `PUT /admin/tests/{id}` - 更新心理测评
    - `DELETE /admin/tests/{id}` - 删除心理测评

#### 系统监控 (System Monitoring)
- **系统健康检查 (Health Check)**
    - `GET /admin/system/health` - 系统健康状态检查
    - `GET /admin/system/metrics` - 系统性能指标监控
- **审计日志 (Audit Logs)**
    - `GET /admin/audit-logs` - 获取系统审计日志
    - `GET /admin/audit-logs/{id}` - 获取审计日志详情
- **用户行为分析 (User Behavior Analytics)**
    - `GET /admin/user-behaviors` - 获取用户行为统计数据
    - `GET /admin/user-behaviors/trends` - 获取用户行为趋势分析
- **API统计 (API Statistics)**
    - `GET /admin/api-statistics` - 获取API调用统计数据
    - `GET /admin/api-statistics/performance` - 获取API性能分析

#### 安全管理 (Security Management)
- **权限 (Permissions)**
    - `GET /admin/permissions` - 获取权限列表
    - `POST /admin/permissions` - 新增权限
    - `PUT /admin/permissions/{id}` - 更新权限信息
    - `DELETE /admin/permissions/{id}` - 删除权限
- **角色权限关联 (Role Permissions)**
    - `GET /admin/roles/{id}/permissions` - 获取角色权限列表
    - `POST /admin/roles/{id}/permissions` - 为角色分配权限
    - `DELETE /admin/roles/{id}/permissions/{permissionId}` - 移除角色权限
- **用户会话 (User Sessions)**
    - `GET /admin/user-sessions` - 获取用户会话列表
    - `DELETE /admin/user-sessions/{id}` - 强制结束用户会话
    - `GET /admin/user-sessions/suspicious` - 获取可疑会话列表

#### 通知管理 (Notification Management)
- **通知 (Notification)**
    - `GET /admin/notifications` - 获取所有用户通知列表
    - `POST /admin/notifications` - 发送系统通知
    - `DELETE /admin/notifications/{id}` - 删除通知
- **通知模板 (Notification Template)**
    - `GET /admin/notification-templates` - 获取通知模板列表
    - `POST /admin/notification-templates` - 创建通知模板
    - `GET /admin/notification-templates/{id}` - 获取通知模板详情
    - `PUT /admin/notification-templates/{id}` - 更新通知模板
    - `DELETE /admin/notification-templates/{id}` - 删除通知模板
- **WebSocket会话 (WebSocket Session)**
    - `GET /admin/websocket-sessions` - 获取WebSocket会话列表
    - `DELETE /admin/websocket-sessions/{sessionId}` - 断开WebSocket连接

#### 统计分析 (Statistics & Analytics)
- **综合统计 (Overview Statistics)**
    - `GET /admin/statistics` - 获取系统综合统计数据
    - `GET /admin/statistics/dashboard` - 获取管理仪表板数据
- **心理测试统计 (Test Statistics)**
    - `GET /admin/statistics/test-results` - 获取心理测试结果统计分析数据
- **用户活动统计 (User Activity Statistics)**
    - `GET /admin/statistics/user-activity` - 获取用户活动统计数据
    - `GET /admin/statistics/user-growth` - 获取用户增长趋势
- **内容统计 (Content Statistics)**
    - `GET /admin/statistics/content-analysis` - 获取社区内容、日记、咨询等内容的统计分析
    - `GET /admin/statistics/posts` - 获取帖子统计数据
    - `GET /admin/statistics/comments` - 获取评论统计数据
    - `GET /admin/statistics/tools-usage` - 获取工具使用统计

### 系统健康检查
- `GET /health` - 检查应用健康状态

### API文档

完整的API文档请参考 <mcfile name="JieYou.openapi.json" path="e:\test\JieYou\JieYou.openapi.json"></mcfile> 文件，该文档包含：

- **版本管理**: 简洁的API路径设计
- **认证机制**: Bearer Token认证，管理端需要管理员权限
- **批量操作**: 支持用户、帖子、评论的批量管理操作
- **实时通知**: WebSocket连接和通知管理功能
- **文件管理**: 头像、图片、文档的上传和管理接口
- **数据模型**: 完整的请求/响应数据结构定义
- **错误处理**: 统一的错误响应格式
        

