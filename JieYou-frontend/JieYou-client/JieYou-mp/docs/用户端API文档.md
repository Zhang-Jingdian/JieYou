# 解忧百宝箱 - 用户端API文档

## 概述

本文档定义了解忧百宝箱小程序用户端的API接口规范，包括请求格式、响应格式、错误处理等。

## 基础信息

- **Base URL**: `https://your-api-domain.com/api/user`
- **Content-Type**: `application/json`
- **字符编码**: `UTF-8`

## 通用响应格式

### 成功响应
```json
{
  "code": "SUCCESS",
  "message": "操作成功",
  "data": {}
}
```

### 错误响应
```json
{
  "code": "ERROR_CODE",
  "message": "错误描述",
  "data": null
}
```

## 通用错误码

| 错误码 | 描述 | HTTP状态码 |
|--------|------|------------|
| SUCCESS | 操作成功 | 200 |
| INVALID_PARAMS | 参数错误 | 400 |
| UNAUTHORIZED | 未授权 | 401 |
| FORBIDDEN | 禁止访问 | 403 |
| NOT_FOUND | 资源不存在 | 404 |
| SERVER_ERROR | 服务器内部错误 | 500 |
| NETWORK_ERROR | 网络错误 | - |

---

# 用户认证模块

## 1. 微信登录

### 接口信息
- **URL**: `/login`
- **Method**: `POST`
- **描述**: 使用微信授权码进行登录

### 请求参数
```json
{
  "code": "微信授权码",
  "userInfo": {
    "nickname": "用户昵称",
    "avatarUrl": "用户头像URL"
  }
}
```

### 参数说明
| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| code | string | ✓ | 微信授权码，通过wx.login()获取 |
| userInfo | object | ✓ | 用户信息对象 |
| userInfo.nickname | string | ✓ | 用户昵称，最大50字符 |
| userInfo.avatarUrl | string | ✓ | 用户头像URL，最大255字符 |

### 响应数据
```json
{
  "code": "SUCCESS",
  "message": "登录成功",
  "data": {
    "token": "JWT令牌",
    "user": {
      "userId": 123456,
      "openid": "微信唯一标识",
      "nickname": "用户昵称",
      "avatarUrl": "用户头像URL",
      "score": 85,
      "status": "active",
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  }
}
```

### 错误码
| 错误码 | 描述 |
|--------|------|
| INVALID_CODE | 微信授权码无效 |
| USER_BLOCKED | 用户已被封禁 |
| SERVER_ERROR | 服务器繁忙 |

---

## 2. 获取用户信息

### 接口信息
- **URL**: `/info`
- **Method**: `GET`
- **描述**: 获取当前登录用户的详细信息
- **认证**: 需要Bearer Token

### 请求头
```
Authorization: Bearer {token}
```

### 响应数据
```json
{
  "code": "SUCCESS",
  "message": "获取成功",
  "data": {
    "userId": 123456,
    "openid": "微信唯一标识",
    "nickname": "用户昵称",
    "avatarUrl": "用户头像URL",
    "score": 85,
    "status": "active",
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```

### 错误码
| 错误码 | 描述 |
|--------|------|
| UNAUTHORIZED | Token无效或已过期 |
| USER_NOT_FOUND | 用户不存在 |
| USER_BLOCKED | 用户已被封禁 |

---

## 3. 更新用户信息

### 接口信息
- **URL**: `/info`
- **Method**: `PUT`
- **描述**: 更新用户个人信息
- **认证**: 需要Bearer Token

### 请求头
```
Authorization: Bearer {token}
```

### 请求参数
```json
{
  "nickname": "新昵称",
  "avatarUrl": "新头像URL"
}
```

### 参数说明
| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| nickname | string | ✗ | 用户昵称，最大50字符 |
| avatarUrl | string | ✗ | 用户头像URL，最大255字符 |

### 响应数据
```json
{
  "code": "SUCCESS",
  "message": "更新成功",
  "data": {
    "userId": 123456,
    "openid": "微信唯一标识",
    "nickname": "新昵称",
    "avatarUrl": "新头像URL",
    "score": 85,
    "status": "active",
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T12:00:00Z"
  }
}
```

### 错误码
| 错误码 | 描述 |
|--------|------|
| UNAUTHORIZED | Token无效或已过期 |
| INVALID_PARAMS | 参数格式错误 |
| NICKNAME_TOO_LONG | 昵称超过50字符限制 |
| INVALID_AVATAR_URL | 头像URL格式错误 |

---

## 4. 刷新Token

### 接口信息
- **URL**: `/refresh`
- **Method**: `POST`
- **描述**: 刷新用户的访问令牌
- **认证**: 需要Bearer Token

### 请求头
```
Authorization: Bearer {token}
```

### 响应数据
```json
{
  "code": "SUCCESS",
  "message": "刷新成功",
  "data": {
    "token": "新的JWT令牌",
    "expiresIn": 7200
  }
}
```

### 错误码
| 错误码 | 描述 |
|--------|------|
| UNAUTHORIZED | Token无效或已过期 |
| TOKEN_EXPIRED | Token已过期，需要重新登录 |

---

## 5. 登出

### 接口信息
- **URL**: `/logout`
- **Method**: `POST`
- **描述**: 用户登出，使当前Token失效
- **认证**: 需要Bearer Token

### 请求头
```
Authorization: Bearer {token}
```

### 响应数据
```json
{
  "code": "SUCCESS",
  "message": "登出成功",
  "data": null
}
```

### 错误码
| 错误码 | 描述 |
|--------|------|
| UNAUTHORIZED | Token无效或已过期 |

---

# 日记模块

## 1. 创建日记

### 接口信息
- **URL**: `/diary`
- **Method**: `POST`
- **描述**: 创建新的日记条目
- **认证**: 需要Bearer Token

### 请求头
```
Authorization: Bearer {token}
```

### 请求参数
```json
{
  "moodScore": 8,
  "title": "今天的心情",
  "content": "今天天气很好，心情也很不错..."
}
```

### 参数说明
| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| moodScore | int | ✓ | 心情评分，范围1-10 |
| title | string | ✓ | 日记标题，最大20字符 |
| content | string | ✓ | 日记内容 |

### 响应数据
```json
{
  "code": "SUCCESS",
  "message": "创建成功",
  "data": {
    "diaryId": 123456,
    "userId": 789,
    "moodScore": 8,
    "title": "今天的心情",
    "content": "今天天气很好，心情也很不错...",
    "status": "saved",
    "createdAt": "2024-01-01T12:00:00Z",
    "updatedAt": "2024-01-01T12:00:00Z"
  }
}
```

### 错误码
| 错误码 | 描述 |
|--------|------|
| UNAUTHORIZED | Token无效或已过期 |
| INVALID_PARAMS | 参数格式错误 |
| MOOD_SCORE_INVALID | 心情评分超出范围(1-10) |
| TITLE_TOO_LONG | 标题超过20字符限制 |
| CONTENT_EMPTY | 日记内容不能为空 |

---

## 2. 获取日记列表

### 接口信息
- **URL**: `/diary/list`
- **Method**: `GET`
- **描述**: 获取用户的日记列表
- **认证**: 需要Bearer Token

### 请求头
```
Authorization: Bearer {token}
```

### 查询参数
| 参数 | 类型 | 必填 | 默认值 | 描述 |
|------|------|------|--------|------|
| page | int | ✗ | 1 | 页码，从1开始 |
| size | int | ✗ | 10 | 每页数量，最大1000 |
| startDate | string | ✗ | - | 开始日期，格式：YYYY-MM-DD |
| endDate | string | ✗ | - | 结束日期，格式：YYYY-MM-DD |

### 响应数据
```json
{
  "code": "SUCCESS",
  "message": "获取成功",
  "data": {
    "list": [
      {
        "diaryId": 123456,
        "userId": 789,
        "moodScore": 8,
        "title": "今天的心情",
        "content": "今天天气很好，心情也很不错...",
        "status": "saved",
        "createdAt": "2024-01-01T12:00:00Z",
        "updatedAt": "2024-01-01T12:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "size": 10,
      "total": 25,
      "totalPages": 3
    }
  }
}
```

### 错误码
| 错误码 | 描述 |
|--------|------|
| UNAUTHORIZED | Token无效或已过期 |
| INVALID_PARAMS | 参数格式错误 |
| INVALID_DATE_FORMAT | 日期格式错误 |
| INVALID_DATE_RANGE | 日期范围错误 |
| INVALID_MOOD_RANGE | 心情评分范围错误 |

---

## 3. 获取日记详情

### 接口信息
- **URL**: `/diary/{diaryId}`
- **Method**: `GET`
- **描述**: 获取指定日记的详细信息
- **认证**: 需要Bearer Token

### 请求头
```
Authorization: Bearer {token}
```

### 路径参数
| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| diaryId | int | ✓ | 日记ID |

### 响应数据
```json
{
  "code": "SUCCESS",
  "message": "获取成功",
  "data": {
    "diaryId": 123456,
    "userId": 789,
    "moodScore": 8,
    "title": "今天的心情",
    "content": "今天天气很好，心情也很不错...",
    "status": "saved",
    "createdAt": "2024-01-01T12:00:00Z",
    "updatedAt": "2024-01-01T12:00:00Z"
  }
}
```

### 错误码
| 错误码 | 描述 |
|--------|------|
| UNAUTHORIZED | Token无效或已过期 |
| NOT_FOUND | 日记不存在 |
| FORBIDDEN | 无权访问该日记 |

---

## 4. 更新日记

### 接口信息
- **URL**: `/diary/{diaryId}`
- **Method**: `PUT`
- **描述**: 更新指定的日记内容
- **认证**: 需要Bearer Token

### 请求头
```
Authorization: Bearer {token}
```

### 路径参数
| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| diaryId | int | ✓ | 日记ID |

### 请求参数
```json
{
  "moodScore": 9,
  "title": "更新后的标题",
  "content": "更新后的内容..."
}
```

### 参数说明
| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| moodScore | int | ✗ | 心情评分，范围1-10 |
| title | string | ✗ | 日记标题，最大20字符 |
| content | string | ✗ | 日记内容 |

### 响应数据
```json
{
  "code": "SUCCESS",
  "message": "更新成功",
  "data": {
    "diaryId": 123456,
    "userId": 789,
    "moodScore": 9,
    "title": "更新后的标题",
    "content": "更新后的内容...",
    "status": "saved",
    "createdAt": "2024-01-01T12:00:00Z",
    "updatedAt": "2024-01-01T13:00:00Z"
  }
}
```

### 错误码
| 错误码 | 描述 |
|--------|------|
| UNAUTHORIZED | Token无效或已过期 |
| NOT_FOUND | 日记不存在 |
| FORBIDDEN | 无权修改该日记 |
| INVALID_PARAMS | 参数格式错误 |
| MOOD_SCORE_INVALID | 心情评分超出范围(1-10) |
| TITLE_TOO_LONG | 标题超过20字符限制 |

---

## 5. 删除日记

### 接口信息
- **URL**: `/diary/{diaryId}`
- **Method**: `DELETE`
- **描述**: 删除指定的日记（软删除）
- **认证**: 需要Bearer Token

### 请求头
```
Authorization: Bearer {token}
```

### 路径参数
| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| diaryId | int | ✓ | 日记ID |

### 响应数据
```json
{
  "code": "SUCCESS",
  "message": "删除成功",
  "data": null
}
```

### 错误码
| 错误码 | 描述 |
|--------|------|
| UNAUTHORIZED | Token无效或已过期 |
| NOT_FOUND | 日记不存在 |
| FORBIDDEN | 无权删除该日记 |

---

## 6. 获取心情统计

### 接口信息
- **URL**: `/diary/moodStats`
- **Method**: `GET`
- **描述**: 获取用户的心情统计数据
- **认证**: 需要Bearer Token

### 请求头
```
Authorization: Bearer {token}
```

### 查询参数
| 参数 | 类型 | 必填 | 默认值 | 描述 |
|------|------|------|--------|------|
| period | string | ✗ | month | 统计周期：week/month/year |
| startDate | string | ✗ | - | 开始日期，格式：YYYY-MM-DD |
| endDate | string | ✗ | - | 结束日期，格式：YYYY-MM-DD |

### 响应数据
```json
{
  "code": "SUCCESS",
  "message": "获取成功",
  "data": {
    "averageMood": 7.5,
    "totalEntries": 15,
    "moodDistribution": {
      "1": 0,
      "2": 1,
      "3": 2,
      "4": 1,
      "5": 3,
      "6": 2,
      "7": 3,
      "8": 2,
      "9": 1,
      "10": 0
    }
  }
}
```

### 响应字段说明
| 字段 | 类型 | 描述 |
|------|------|------|
| averageMood | double | 平均心情评分 |
| totalEntries | int | 总日记条数 |
| moodDistribution | object | 心情评分分布，key为评分(1-10)，value为该评分的日记数量 |

### 错误码
| 错误码 | 描述 |
|--------|---------|
| UNAUTHORIZED | Token无效或已过期 |
| DAYS_INVALID | 统计天数超出范围(1-365) |

---

## 错误处理和状态码

### 标准响应格式
所有API接口都遵循统一的响应格式：

**成功响应**
```json
{
  "code": "SUCCESS",
  "msg": "操作成功",
  "data": {}
}
```

**错误响应**
```json
{
  "code": "ERROR",
  "msg": "具体错误信息",
  "data": null
}
```

### HTTP状态码
| 状态码 | 描述 | 使用场景 |
|--------|------|----------|
| 200 | OK | 请求成功 |
| 400 | Bad Request | 请求参数错误 |
| 401 | Unauthorized | 未授权或Token无效 |
| 403 | Forbidden | 权限不足 |
| 404 | Not Found | 资源不存在 |
| 500 | Internal Server Error | 服务器内部错误 |

### 通用错误码
| 错误码 | 描述 | HTTP状态码 |
|--------|------|------------|
| SUCCESS | 操作成功 | 200 |
| ERROR | 通用错误 | 400/500 |
| UNAUTHORIZED | Token无效或已过期 | 401 |
| FORBIDDEN | 权限不足 | 403 |
| NOT_FOUND | 资源不存在 | 404 |
| INVALID_PARAMS | 参数格式错误 | 400 |
| PAGE_INVALID | 页码无效 | 400 |
| SIZE_INVALID | 每页数量无效 | 400 |
| DAYS_INVALID | 统计天数超出范围 | 400 |

### 业务错误码
| 错误码 | 描述 | HTTP状态码 |
|--------|------|------------|
| LOGIN_FAILED | 登录失败 | 401 |
| MOOD_SCORE_INVALID | 心情评分超出范围(1-10) | 400 |
| TITLE_TOO_LONG | 标题超过20字符限制 | 400 |
| CONTENT_EMPTY | 日记内容不能为空 | 400 |
| USER_NOT_FOUND | 用户不存在 | 404 |
| DIARY_NOT_FOUND | 日记不存在 | 404 |

---

## 认证说明

### Token使用
1. 登录成功后，服务器返回JWT Token
2. 后续请求需在请求头中携带Token：`Authorization: Bearer {token}`
3. Token有效期为7天，过期后需要重新登录或刷新Token
4. 登出后Token立即失效

### 安全建议
1. Token应安全存储在小程序的本地存储中
2. 定期检查Token有效性
3. 在Token即将过期时主动刷新
4. 用户主动登出时清除本地Token

---

*本文档将根据业务需求持续更新和完善。*




