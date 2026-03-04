# GitHub仓库创建与代码上传指南

## 一、创建GitHub账号
1. 打开浏览器访问 [GitHub.com](https://github.com)
2. 点击右上角的"Sign up"按钮
3. 输入您的邮箱地址，点击"Continue"
4. 创建一个密码（至少15个字符或包含数字和符号）
5. 输入一个用户名（这将是您的GitHub用户名）
6. 选择是否接收GitHub的邮件通知，然后点击"Continue"
7. 完成验证步骤（通常是拼图验证）
8. 点击"Create account"创建账号
9. 按照邮箱中的链接验证您的邮箱地址

## 二、创建新的GitHub仓库
1. 登录GitHub账号后，点击右上角的"+"号，选择"New repository"
2. 在"Repository name"字段中输入仓库名称，例如"word-guessing-game"
3. 在"Description"字段中可以输入简短描述，例如"朋友聚会头顶词语互猜游戏"
4. 选择仓库类型为"Public"（公开）
5. 勾选"Add a README file"选项
6. 点击"Create repository"按钮创建仓库

## 三、初始化本地Git仓库并上传代码

### 步骤1：安装Git
1. 访问 [Git官网](https://git-scm.com/downloads)
2. 下载适合您操作系统的Git安装包
3. 运行安装程序，按照默认选项完成安装
4. 安装完成后，打开命令提示符（Windows）或终端（Mac/Linux）
5. 输入 `git --version` 确认Git安装成功

### 步骤2：初始化本地仓库
1. 打开命令提示符，导航到您的项目目录：
   ```
   cd d:\newProject\trce\t2
   ```
2. 初始化Git仓库：
   ```
   git init
   ```
3. 配置Git用户名和邮箱：
   ```
   git config user.name "您的GitHub用户名"
   git config user.email "您的GitHub注册邮箱"
   ```

### 步骤3：添加文件到仓库
1. 查看当前目录的文件（Windows PowerShell）：
   ```
   dir
   ```
   或（Linux/Mac终端）：
   ```
   ls -la
   ```
2. 将所有文件添加到Git暂存区：
   ```
   git add .
   ```
3. 提交文件到本地仓库：
   ```
   git commit -m "Initial commit: 朋友聚会头顶词语互猜游戏"
   ```

### 步骤4：关联远程GitHub仓库
1. 复制您在GitHub上创建的仓库的URL（在仓库页面的"Code"按钮下复制HTTPS URL）
2. 在命令提示符中运行：
   ```
   git remote add origin https://github.com/您的用户名/word-guessing-game.git
   ```
   （将"您的用户名"替换为您的GitHub用户名）

### 步骤5：上传代码到GitHub
1. 推送代码到GitHub：
   ```
   git push -u origin main
   ```
2. 第一次推送时，会提示您输入GitHub的用户名和密码（或使用个人访问令牌）
3. 等待推送完成，您的代码就上传到GitHub仓库了

## 四、验证代码是否上传成功
1. 打开浏览器访问您的GitHub仓库页面
2. 您应该能看到您的项目文件已经显示在仓库中

现在，您可以在Render.com上使用这个GitHub仓库URL来部署您的游戏了！