# 符嘉俊 · 个人作品集

面向视觉创意 / 3D / AIGC / 电商视觉实习岗位的个人作品集网站。单页滚动 + 作品分类弹层，七个方向：人像、风景、动物、视频、AIGC、C4D 建模、电商视觉。

## 预览

双击 `index.html` 即可在浏览器打开，无需安装、无需构建、无需启动服务器。

## 目录结构

```
index.html    整站（样式、脚本、字体全部内嵌，单文件）
resume.pdf    简历，联系区「简历」按钮指向这里
README.md     本文件
```

## 技术说明

- 原生 HTML / CSS / JavaScript，无框架、无打包工具
- 动画：GSAP + ScrollTrigger + SplitText + DrawSVG（已内联进 index.html）
- 字体已 base64 内嵌，断网也能正常显示字体
- 作品图片与视频为外链（media.doubao.com），需联网加载

## 部署到 GitHub Pages

1. 在 GitHub 新建仓库（例如 `portfolio`），不要勾选自动生成 README
2. 本地仓库已初始化并提交，执行：

```bash
git remote add origin https://github.com/<你的用户名>/portfolio.git
git push -u origin main
```

3. 仓库 Settings → Pages → Source 选 `Deploy from a branch`，Branch 选 `main`、目录选 `/ (root)`，保存
4. 等一分钟，访问 `https://<你的用户名>.github.io/portfolio/`

## 联系

- 邮箱：3334266320@qq.com
- 微信：Fu-Dec-12-Capricorn