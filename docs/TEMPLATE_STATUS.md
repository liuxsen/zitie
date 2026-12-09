# 模板接入进度

登记总数（`data/templates-homepage.json`）：**58**  
已接线（`packages/templates/src/registry.ts`）：**19**

## 已可用

| slug | 名称 | 版式族 |
|------|------|--------|
| bishumlianxi | 带笔顺练字帖 | gezi band |
| zdyszlx | 自定字体生字帖 | nogezi band |
| dyzszt | 汉字生字强化帖 | qianghua band |
| bihuajializi | 汉字笔画例字描字帖 | bihuajializi |
| wenzlx | 文章描字帖 | article grid |
| ciyusz | 词语生字帖 | ciyusz word band |
| jdszt | 汉字生字帖 | jdszt band |
| sxydszt | 书写要点生字帖 | sxydszt band |
| kong | 空格子纸 | grid |
| pinyin | 拼音描红字帖 | pinyin |
| shuzi | 数字字帖 | square |
| jiujiukoujue | 九九乘法口诀表 | jiujiu 单页表+口诀 |
| sjstklxt | 加减乘除填空练习题 | mathFill |
| sxlstklxt | 连数加减填空练习题 | mathFill chain |
| csfjsf | 凑十法借十法算式题 | csfjsf SVG |
| danci | 英语单词描写 | hline |
| ensxsg | 英文词句描字帖 | ensxsg 四线格 |
| pyzdyszlx | 拼音自定字体生字帖 | 词语成语 / 双行拼音 + 描红临摹 |
| ssjslxt | 随机竖式计算题 | ssjslxt 方格竖式 |

## 建议下一批（同引擎可共用）

1. **wzlz** — 横格线文章（article 变体）
4. **dzqhxl** — 单字强化（qianghua 同 dyzszt）
5. **kpyxz** — 拼音汉字描写（pinyin 扩展）

## 待接入（汉字，节选）

xingmingzdzt, xingmingmiaozi, kbxl, bihuabuqi, ybsf, wzlz, csbsqh, dzqhxl, bhlzlzt, bushoulianxi, wenzhxg, …（见 homepage JSON）

## 每完成一个

1. 原站探测 → `docs/NQEZ_PARITY_{slug}.md`
2. `registry.ts` + 必要时 `core` 版式
3. 本表与 README 计数更新