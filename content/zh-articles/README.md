# 中文专业文章（/zh/articles）

每篇文章一个 `.md` 文件，文件名就是网址：`content/zh-articles/<slug>.md` → `/zh/articles/<slug>`。
网址不带日期；同一话题以后有新情况，就改同一个文件并更新 `updated`，不另开新页。

只有经 Ruby 审过的文章才放进这个文件夹。

## 文件格式

```
---
title: 文章标题（H1）
seoTitle: 搜索结果里显示的标题（可省略，默认用 title）
description: 150 字以内的摘要
keywords: 关键词一, 关键词二, 关键词三
category: 签证与移民
date: 2026-12-14
updated: 2026-12-14
author: RVL Funding 团队
---

第一段直接写结论。

## 小节标题

正文段落。支持 **加粗** 和 [链接](https://example.com)。

- 要点
- 要点

## 出处

- [美国移民局 USCIS](https://www.uscis.gov/)（核对日期 2026-12-14）
```
