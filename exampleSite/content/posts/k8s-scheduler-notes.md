---
title: "Kubernetes 调度器扩展点拆解笔记"
date: 2026-12-10T10:00:00+08:00
draft: false
categories: ["云原生"]
tags: ["kubernetes", "scheduler", "golang"]
description: "记录 Scheduling Framework 过滤与打分阶段的核心流程。"
toc: true
---

在没有封面图时，纯排版依然保持完整的宋刻秩序。

## 调度主链路

```mermaid
flowchart LR
  Q[Pending Pod] --> F[PreFilter / Filter]
  F --> S[Score]
  S --> R[Reserve]
  R --> B[Bind]
```

## 关键配置片段

```yaml
apiVersion: kubescheduler.config.k8s.io/v1
kind: KubeSchedulerConfiguration
profiles:
  - schedulerName: default-scheduler
    plugins:
      score:
        enabled:
          - name: NodeResourcesBalancedAllocation
```
