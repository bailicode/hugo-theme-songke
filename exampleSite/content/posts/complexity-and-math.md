---
title: "分片与复杂度：为什么 O(n log n) 值得敬畏"
date: 2026-11-18T16:20:00+08:00
draft: false
categories: ["算法"]
tags: ["复杂度", "数学"]
description: "包含公式块与代码示例的轻量样例文章。"
toc: true
---

归并排序的时间递推关系可以写作：

$$
T(n) = 2T\left(\frac{n}{2}\right) + O(n) = O(n \log n)
$$

工程中同样如此：将大问题对半拆解、保持边界纯净，往往比局部奇技淫巧更可靠。

```python
def merge_sort(arr):
    if len(arr) <= 1:
        return arr
    mid = len(arr) // 2
    return merge(merge_sort(arr[:mid]), merge_sort(arr[mid:]))
```
