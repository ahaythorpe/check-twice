# Tester note, 17 Dec (Chinese)

## Original, word for word
> 我用 Parcel fee 样例测试：结果直接给出 REJECT/High risk，并把“on hold”“Pay now”和可疑域名逐处标为 red flag，还给出 DO THIS NOW 与 Block sender/Copy report，慌乱时也能照着做；Calm view 也确实简化了页面。改进点：首屏圣诞装饰和入口很多，Calm view 在页脚附近不够显眼，建议放到顶部；结果里的报告复制后可再明确提示应发给哪个国家的举报渠道。

## In English
I tested the Parcel fee sample: it went straight to REJECT / High risk, red-flagged "on hold", "Pay now" and the suspicious domain, and gave DO THIS NOW with Block sender / Copy report, so you can follow it even when panicking. Calm view does simplify the page. To improve: the first screen has a lot of Christmas decoration and entry points, and Calm view near the footer is not noticeable enough, so put it at the top. After copying the report, say clearly which country's reporting channel to send it to.

## What changed
| Ask | Status |
| --- | --- |
| Calm view at the top | Live in [v3.19.3](https://github.com/ahaythorpe/check-twice/releases/tag/v3.19.3) |
| Name the country's reporting line after copying | Live since 17 Dec, commit a6b0a31 in pull request #148 |
