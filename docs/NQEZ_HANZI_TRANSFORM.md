# nqez 练格内字形变换（gettransform）

源站：`/class/zitie/js/gezi.js` → `gettransform(pars)`。

## 公式（与源码一致）

- `h = 0.82 * zoom * zi`（`0.82` 为字填满比；默认 `zoom = 1`；无 `height` 时 `zi = 1`）
- `l = round((size - size*h) / 2, 3)` → **translate X**
- `n = round(size / 1024 * h, 3)` → **scale**
- `o = round(900*n + l - e + (sizeh - size), 3)` → **translate Y**（Y 向下翻转前的锚点）

## 对照

| size | translate | scale |
|------|-----------|-------|
| 56 | (5.04, 45.54) | 0.045 |
| 57 | (5.13, 46.53) | 0.046 |

实现：`packages/core/src/fonts.ts` → `nqezHanziTransform()`；描红入口 `stroke.ts` 默认调用，26px 笔顺条仍用 `NQEZ_STRIP_26_TRANSFORM`。