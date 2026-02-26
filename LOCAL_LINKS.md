# 🌐 29个网站MVP本地访问链接

> 注：04-在线视频编辑器因技术复杂度高未包含

---

## 🚀 启动前准备

在每个项目目录下运行 `npm install` 安装依赖，然后运行 `npm start` 或 `node server.js` 启动。

---

## 📋 项目链接列表

| # | 项目名称 | 本地链接 | 功能简介 |
|---|----------|----------|----------|
| 01 | AI SEO Writer | http://localhost:3456 | AI内容生成+SEO分析 |
| 02 | 关键词研究工具 | http://localhost:3502 | 搜索量+长尾词+竞品分析 |
| 03 | AI图片生成器 | http://localhost:3503 | 8种风格图片生成 |
| 05 | PDF工具套件 | http://localhost:3505 | 合并/拆分/压缩/转换 |
| 06 | 简历生成器 | http://localhost:3506 | 模板+ATS评分+AI优化 |
| 07 | 社交媒体排期 | http://localhost:3507 | 多平台+排期日历 |
| 08 | 二维码生成器 | http://localhost:3508 | URL/WiFi/名片二维码 |
| 09 | 短链接服务 | http://localhost:3509 | 短码生成+点击统计 |
| 10 | 配色方案生成器 | http://localhost:3510 | 随机配色+图片取色 |
| 11 | 网站速度测试 | http://localhost:3511 | 加载测试+优化建议 |
| 12 | 表单生成器 | http://localhost:3512 | 拖拽式表单设计 |
| 13 | 思维导图工具 | http://localhost:3513 | 节点编辑+导出 |
| 14 | 流程图工具 | http://localhost:3514 | 6种图形+连接线 |
| 15 | 在线白板 | http://localhost:3515 | 自由绘制+导出 |
| 18 | 美食食谱博客 | http://localhost:3518 | 12道精选食谱 |
| 19 | 健身计划生成器 | http://localhost:3519 | 个性化训练方案 |
| 20 | 理财计算器大全 | http://localhost:3520 | 房贷/复利/投资/税务 |
| 22 | 育儿知识库 | http://localhost:3522 | 5篇育儿文章 |
| 23 | 宠物护理指南 | http://localhost:3523 | 5篇养宠指南 |
| 25 | 在线计算器大全 | http://localhost:3525 | 5种计算器 |
| 26 | 单位换算器 | http://localhost:3526 | 7种单位换算 |
| 27 | 世界时钟 | http://localhost:3527 | 多时区+会议规划 |
| 28 | 密码生成器 | http://localhost:3528 | 密码生成+强度检测 |
| 29 | 正则表达式测试 | http://localhost:3529 | 正则测试+常用库 |
| 30 | JSON格式化工具 | http://localhost:3530 | 格式化/压缩/转CSV XML |

---

## 🖱️ 快速打开所有链接

将以下链接复制到浏览器书签或批量打开：

```
http://localhost:3456
http://localhost:3502
http://localhost:3503
http://localhost:3505
http://localhost:3506
http://localhost:3507
http://localhost:3508
http://localhost:3509
http://localhost:3510
http://localhost:3511
http://localhost:3512
http://localhost:3513
http://localhost:3514
http://localhost:3515
http://localhost:3518
http://localhost:3519
http://localhost:3520
http://localhost:3522
http://localhost:3523
http://localhost:3525
http://localhost:3526
http://localhost:3527
http://localhost:3528
http://localhost:3529
http://localhost:3530
```

---

## ⚡ 一键启动脚本

保存为 `start-all.ps1` 后运行：

```powershell
$projects = @(
    @{Name="AI SEO"; Path="D:\006Code\ai-seo-writer"; Port=3456},
    @{Name="关键词研究"; Path="D:\006Code\websites\02-keyword-research"; Port=3502},
    @{Name="AI图片生成"; Path="D:\006Code\websites\03-ai-image-gen"; Port=3503},
    @{Name="PDF工具"; Path="D:\006Code\websites\05-pdf-tools"; Port=3505},
    @{Name="简历生成器"; Path="D:\006Code\websites\06-resume-builder"; Port=3506},
    @{Name="社交排期"; Path="D:\006Code\websites\07-social-scheduler"; Port=3507},
    @{Name="二维码"; Path="D:\006Code\websites\08-qr-generator"; Port=3508},
    @{Name="短链接"; Path="D:\006Code\websites\09-url-shortener"; Port=3509},
    @{Name="配色方案"; Path="D:\006Code\websites\10-color-palette"; Port=3510},
    @{Name="速度测试"; Path="D:\006Code\websites\11-speed-test"; Port=3511},
    @{Name="表单生成器"; Path="D:\006Code\websites\12-form-builder"; Port=3512},
    @{Name="思维导图"; Path="D:\006Code\websites\13-mind-map"; Port=3513},
    @{Name="流程图"; Path="D:\006Code\websites\14-diagram-tool"; Port=3514},
    @{Name="白板"; Path="D:\006Code\websites\15-whiteboard"; Port=3515},
    @{Name="食谱博客"; Path="D:\006Code\websites\18-recipe-blog"; Port=3518},
    @{Name="健身计划"; Path="D:\006Code\websites\19-fitness-planner"; Port=3519},
    @{Name="理财计算"; Path="D:\006Code\websites\20-finance-calc"; Port=3520},
    @{Name="育儿知识"; Path="D:\006Code\websites\22-parenting-guide"; Port=3522},
    @{Name="宠物护理"; Path="D:\006Code\websites\23-pet-care"; Port=3523},
    @{Name="计算器"; Path="D:\006Code\websites\25-calculators"; Port=3525},
    @{Name="单位换算"; Path="D:\006Code\websites\26-unit-converter"; Port=3526},
    @{Name="世界时钟"; Path="D:\006Code\websites\27-world-clock"; Port=3527},
    @{Name="密码生成器"; Path="D:\006Code\websites\28-password-gen"; Port=3528},
    @{Name="正则测试"; Path="D:\006Code\websites\29-regex-tester"; Port=3529},
    @{Name="JSON工具"; Path="D:\006Code\websites\30-json-formatter"; Port=3530}
)

foreach ($project in $projects) {
    $hasPackage = Test-Path "$($project.Path)\package.json"
    if (-not $hasPackage) {
        Write-Host "跳过 $($project.Name) - 无package.json" -ForegroundColor Yellow
        continue
    }
    Write-Host "启动 $($project.Name) on port $($project.Port)..." -ForegroundColor Green
    Start-Process powershell -ArgumentList "-Command", "cd '$($project.Path)'; npm install; npm start" -WindowStyle Minimized
    Start-Sleep -Seconds 2
}

Write-Host "`n✅ 已启动所有项目！" -ForegroundColor Cyan
Write-Host "访问 http://localhost:[端口] 查看" -ForegroundColor Yellow
```

---

## 📝 项目目录

所有项目保存在：`D:\006Code\websites\`

---

**生成时间**: 2026-02-26 14:26
