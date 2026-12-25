---
title: "视频嵌入示例：B站与 YouTube 静默播放"
date: 2026-12-15T14:00:00+08:00
draft: false
categories: ["工程"]
tags: ["视频", "Bilibili", "YouTube"]
description: "演示直接粘贴 B站/YouTube 官方 iframe 代码与短代码嵌入，封面仅在列表显示、正文默认不自动播放。"
cover: "/images/demo-cover.svg"
toc: true
---

本篇同时验证两项特性：文章设置 `cover` 后仅在首页、编年归档与分类/标签列表中展示装裱封面，正文详情页保持纯阅读布局；嵌入的 B站与 YouTube 视频默认注入 `autoplay=0` 并移除 `allow="autoplay"`，打开文章绝不自动播放。

## 一、直接粘贴 B站官方 iframe

<iframe src="//player.bilibili.com/player.html?isOutside=true&bvid=BV1m19WB7EVb&p=1" scrolling="no" border="0" frameborder="no" framespacing="0" allowfullscreen="true"></iframe>

## 二、直接粘贴 YouTube 官方 iframe（含 `autoplay=1` 自动剥离）

<iframe width="560" height="315" src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>

## 三、使用 `bilibili` 短代码

{{< bilibili bvid="BV1m19WB7EVb" caption="B站短代码嵌入示例（默认不自动播放）" >}}

## 四、使用 `youtube` 短代码

{{< youtube id="dQw4w9WgXcQ" title="YouTube 短代码演示" caption="YouTube 短代码嵌入示例（默认不自动播放）" >}}
