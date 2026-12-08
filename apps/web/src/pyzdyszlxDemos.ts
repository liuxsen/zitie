/** pyzdyszlx 切换内容模式时填入的示例（与 placeholder 说明一致） */
export const PYZDYSZLX_DEMO_WORDS = {
  normal: "炸鸡翅",
  word: "#shāzǐ,shétou\n沙子，舌头",
  idiom: "#yīmǎdāngxiān,mǎdàochénggōng\n一马当先，马到成功",
} as const satisfies Record<"normal" | "word" | "idiom", string>;