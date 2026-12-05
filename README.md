# 张涵菲 Winnie Zhang — 个人网站（上线包）

商务版个人网站：用户运营 · 电商运营 · 数据分析 ｜ 上海大学企业管理研二（2028 届）
生成日期：2026-12-05

## 目录

```
├── index.html              # 单页：Home / About / Projects / Portfolio / Skills / Contact
├── css/style.css
├── js/main.js
└── assets/
    ├── pdf/                # 简历 PDF、Vera 商业计划书
    └── download/           # 作品集下载文件（4 PPTX + 1 PDF + 1 DOCX）
```

> 注意：本包已剔除个人照片（assets/img）与本地说明文档，可直接整体上传。

## 部署（推荐 GitHub Pages，免费）

1. 注册/登录 github.com → New repository，仓库名如 `winnie-zhang`，选 Public，不勾 README
2. 在本文件夹内打开 Git Bash：

```bash
git init
git add .
git commit -m "Personal site v2: business redesign"
git branch -M main
git remote add origin https://github.com/你的用户名/winnie-zhang.git
git push -u origin main
```

3. 仓库 Settings → Pages → Source: Deploy from a branch → main → Save
4. 1–2 分钟后访问 `https://你的用户名.github.io/winnie-zhang/`
5. 之后更新：`git add . && git commit -m "更新说明" && git push`

## 其他方案

- **Netlify Drop**：app.netlify.com/drop 拖拽本文件夹即上线，零命令
- **Gitee Pages**：国内访问快，需实名认证
- **腾讯云 COS / 阿里云 OSS 静态托管**：国内最快，绑自定义域名需 ICP 备案

## 提醒

- 页面字体来自 Google Fonts，国内访问较慢时中文自动回退苹方/微软雅黑，不影响阅读
- 简历 PDF 含手机号与邮箱，上线后全网可下载；如需脱敏版可替换 assets/pdf/张涵菲简历.pdf
