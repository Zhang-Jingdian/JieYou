# 解忧百宝箱 - Git 规范

## 概述

本文档定义了解忧百宝箱小程序项目的 Git 使用规范，包括分支管理、提交规范、代码审查等流程。

## 分支管理策略

### 主要分支

- **main/master**：主分支，用于生产环境部署
- **develop**：开发分支，用于集成各个功能分支
- **release**：发布分支，用于版本发布前的测试和修复
- **hotfix**：热修复分支，用于紧急修复生产环境问题

### 功能分支

- **feature/**：功能开发分支
- **bugfix/**：bug修复分支
- **docs/**：文档更新分支
- **style/**：样式调整分支
- **refactor/**：代码重构分支

### 分支命名规范

```
# 功能开发
feature/用户登录模块
feature/diary-calendar
feature/user-profile-page

# Bug修复
bugfix/登录页面样式问题
bugfix/api-timeout-error
bugfix/memory-leak-fix

# 文档更新
docs/api-documentation
docs/readme-update

# 样式调整
style/login-page-ui
style/color-scheme-update

# 代码重构
refactor/user-service
refactor/api-structure

# 热修复
hotfix/critical-login-bug
hotfix/data-loss-issue
```

## 提交信息规范

### 提交信息格式

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Type 类型

- **feat**：新功能
- **fix**：修复bug
- **docs**：文档更新
- **style**：代码格式调整（不影响功能）
- **refactor**：代码重构
- **perf**：性能优化
- **test**：测试相关
- **chore**：构建过程或辅助工具的变动
- **revert**：回滚之前的提交

### Scope 范围

- **login**：登录模块
- **diary**：日记模块
- **profile**：个人资料模块
- **api**：API接口
- **ui**：用户界面
- **config**：配置文件
- **utils**：工具函数
- **components**：组件
- **pages**：页面
- **styles**：样式

### 提交信息示例

#### 简单提交

```
feat(login): 添加微信登录功能

fix(diary): 修复日历组件显示错误

docs(readme): 更新项目说明文档

style(login): 调整登录页面按钮样式

refactor(api): 重构用户API接口结构
```

#### 详细提交

```
feat(diary): 添加日记情感分析功能

- 集成情感分析API
- 添加情感标签显示组件
- 实现情感数据统计图表
- 优化用户体验交互

Closes #123
```

```
fix(login): 修复登录状态异常问题

修复了以下问题：
- 登录后页面不跳转
- token过期未正确处理
- 用户信息缓存错误

测试环境：微信开发者工具 1.06.2307260

Fixes #456
```

### 提交信息要求

1. **使用中文**：提交信息统一使用中文描述
2. **简洁明了**：subject 不超过50个字符
3. **动词开头**：使用动词开头，如"添加"、"修复"、"更新"
4. **现在时态**：使用现在时态描述
5. **关联Issue**：如果有相关Issue，在footer中引用

## 工作流程

### 功能开发流程

1. **创建功能分支**
   ```bash
   git checkout develop
   git pull origin develop
   git checkout -b feature/新功能名称
   ```

2. **开发和提交**
   ```bash
   # 开发代码
   git add .
   git commit -m "feat(scope): 功能描述"
   ```

3. **推送分支**
   ```bash
   git push origin feature/新功能名称
   ```

4. **创建Pull Request**
   - 目标分支：develop
   - 填写详细的PR描述
   - 指定代码审查人员

5. **代码审查和合并**
   - 通过代码审查后合并到develop
   - 删除功能分支

### Bug修复流程

1. **创建修复分支**
   ```bash
   git checkout develop
   git pull origin develop
   git checkout -b bugfix/bug描述
   ```

2. **修复和测试**
   ```bash
   # 修复代码
   git add .
   git commit -m "fix(scope): 修复问题描述"
   ```

3. **合并流程**
   - 同功能开发流程

### 热修复流程

1. **从主分支创建热修复分支**
   ```bash
   git checkout main
   git pull origin main
   git checkout -b hotfix/紧急修复描述
   ```

2. **修复和测试**
   ```bash
   git add .
   git commit -m "fix(scope): 紧急修复描述"
   ```

3. **合并到主分支和开发分支**
   ```bash
   # 合并到主分支
   git checkout main
   git merge hotfix/紧急修复描述
   git push origin main
   
   # 合并到开发分支
   git checkout develop
   git merge hotfix/紧急修复描述
   git push origin develop
   
   # 删除热修复分支
   git branch -d hotfix/紧急修复描述
   ```

## 代码审查规范

### Pull Request 要求

1. **标题规范**
   ```
   [类型] 功能/修复描述
   
   示例：
   [Feature] 添加用户登录功能
   [Bugfix] 修复日历组件显示问题
   [Docs] 更新API文档
   ```

2. **描述内容**
   ```markdown
   ## 变更内容
   - 添加了什么功能
   - 修复了什么问题
   - 改进了什么逻辑
   
   ## 测试情况
   - [ ] 单元测试通过
   - [ ] 功能测试通过
   - [ ] 兼容性测试通过
   
   ## 相关Issue
   Closes #123
   Fixes #456
   
   ## 截图/录屏
   （如果有UI变更，请提供截图或录屏）
   ```

### 审查检查清单

#### 代码质量
- [ ] 代码逻辑清晰，易于理解
- [ ] 变量和函数命名规范
- [ ] 没有重复代码
- [ ] 错误处理完善
- [ ] 性能考虑合理

#### 功能实现
- [ ] 功能实现符合需求
- [ ] 边界条件处理正确
- [ ] 用户体验良好
- [ ] 兼容性考虑充分

#### 代码规范
- [ ] 符合项目编码规范
- [ ] 注释完整准确
- [ ] 文件结构合理
- [ ] 依赖管理正确

#### 测试覆盖
- [ ] 关键功能有测试覆盖
- [ ] 测试用例完整
- [ ] 测试通过率100%

## 版本管理

### 版本号规范

采用语义化版本控制（Semantic Versioning）：

```
主版本号.次版本号.修订号

示例：1.2.3
```

- **主版本号**：不兼容的API修改
- **次版本号**：向下兼容的功能性新增
- **修订号**：向下兼容的问题修正

### 标签管理

```bash
# 创建版本标签
git tag -a v1.0.0 -m "发布版本 1.0.0"
git push origin v1.0.0

# 查看标签
git tag -l

# 删除标签
git tag -d v1.0.0
git push origin :refs/tags/v1.0.0
```

### 发布流程

1. **创建发布分支**
   ```bash
   git checkout develop
   git pull origin develop
   git checkout -b release/v1.0.0
   ```

2. **版本准备**
   - 更新版本号
   - 更新CHANGELOG
   - 最后的测试和修复

3. **合并和标签**
   ```bash
   # 合并到主分支
   git checkout main
   git merge release/v1.0.0
   git tag -a v1.0.0 -m "发布版本 1.0.0"
   git push origin main --tags
   
   # 合并回开发分支
   git checkout develop
   git merge release/v1.0.0
   git push origin develop
   ```

## Git 配置建议

### 全局配置

```bash
# 用户信息
git config --global user.name "你的姓名"
git config --global user.email "your.email@example.com"

# 编辑器
git config --global core.editor "code --wait"

# 换行符处理
git config --global core.autocrlf input  # Mac/Linux
git config --global core.autocrlf true   # Windows

# 中文文件名支持
git config --global core.quotepath false
```

### 项目配置

```bash
# 设置默认分支
git config init.defaultBranch main

# 设置推送策略
git config push.default simple

# 启用颜色输出
git config --global color.ui auto
```

## 常用命令

### 日常操作

```bash
# 查看状态
git status

# 查看差异
git diff
git diff --staged

# 查看日志
git log --oneline --graph
git log --author="作者名" --since="2024-01-01"

# 撤销操作
git checkout -- 文件名     # 撤销工作区修改
git reset HEAD 文件名      # 撤销暂存区修改
git reset --soft HEAD~1    # 撤销最后一次提交
```

### 分支操作

```bash
# 查看分支
git branch -a

# 创建并切换分支
git checkout -b 新分支名

# 切换分支
git checkout 分支名

# 合并分支
git merge 分支名

# 删除分支
git branch -d 分支名
git push origin --delete 分支名
```

### 远程操作

```bash
# 查看远程仓库
git remote -v

# 拉取更新
git pull origin 分支名

# 推送分支
git push origin 分支名

# 推送标签
git push origin --tags
```

## 问题处理

### 常见问题解决

1. **合并冲突**
   ```bash
   # 查看冲突文件
   git status
   
   # 手动解决冲突后
   git add 冲突文件
   git commit -m "resolve merge conflict"
   ```

2. **误提交处理**
   ```bash
   # 修改最后一次提交信息
   git commit --amend -m "新的提交信息"
   
   # 撤销最后一次提交但保留修改
   git reset --soft HEAD~1
   
   # 完全撤销最后一次提交
   git reset --hard HEAD~1
   ```

3. **找回丢失的提交**
   ```bash
   # 查看操作历史
   git reflog
   
   # 恢复到指定提交
   git reset --hard 提交哈希
   ```

---

*本规范将根据团队实践经验持续优化和更新。*