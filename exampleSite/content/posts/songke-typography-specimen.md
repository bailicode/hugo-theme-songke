---
title: "宋刻版式标本：技术长文的秩序与留白"
date: 2026-12-20T09:30:00+08:00
lastmod: 2026-12-21T14:00:00+08:00
draft: false
categories: ["设计"]
tags: ["排版", "宋刻", "Hugo"]
description: "展示 SongKe 在标题、引用、表格、代码块与可选封面装裱下的基准表现。"
cover: "/images/demo-cover.svg"
featured: true
toc: true
---

> 书贵疏朗，文贵澄明。好的技术文档应让结构一目了然，让视线在文字与代码间自由呼吸。

## 一、标题与正文节奏

长篇技术文章往往混杂中文叙述、英文术语、命令行指令与配置片段。克制的字重对比与舒展的行高，决定了读者能否沉浸阅读二十分钟而不疲惫。

## 二、代码与命令样例

```go
package main

import "fmt"

type Edition struct {
	Name    string
	Columns int
}

func main() {
	e := Edition{Name: "SongKe", Columns: 1}
	fmt.Printf("Edition %s ready (%d column)\n", e.Name, e.Columns)
}
```

```bash
hugo server --source exampleSite --disableFastRender
```

## 三、数据对照表

| 维度 | 素笺（浅色） | 松烟（深色） |
| :--- | :--- | :--- |
| 背景气质 | 宣纸微暖 | 温润炭黑 |
| 交互主色 | 汝窑天青 | 浅青釉色 |
| 印记点缀 | 朱砂印章 | 暗朱点睛 |
