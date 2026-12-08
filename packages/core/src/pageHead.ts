import {
  NQEZ_HEAD_ROW_H_PX,
  type PageContentBox,
} from "./pageBorder.js";

export interface NqezHeadSlots {
  showName: boolean;
  showClass: boolean;
  showDate: boolean;
  nameLabel: string;
  classLabel: string;
  dateLabel: string;
}

/** nqez `headcont` 如 `[姓名：][年月日]` 或 ensxsg `[Name：][Date：]` */
export function parseNqezHeadSlots(raw?: string): NqezHeadSlots | null {
  const s = raw?.trim();
  if (!s) return null;
  const english = /\[Name[：:]\]/i.test(s);
  const showName = s.includes("[姓名：]") || english;
  const showClass = s.includes("[班级：]") || /\[Class[：:]\]/i.test(s);
  const showDate = s.includes("[年月日]") || /\[Date[：:]\]/i.test(s);
  if (!showName && !showClass && !showDate) return null;
  if (english) {
    return {
      showName,
      showClass,
      showDate,
      nameLabel: "Name：",
      classLabel: "Class：",
      dateLabel: "Date：&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;",
    };
  }
  return {
    showName,
    showClass,
    showDate,
    nameLabel: "姓名：",
    classLabel: "班级：",
    dateLabel: "  年  月  日",
  };
}

export { NQEZ_HEAD_ROW_H_PX };

/** 有 `headcont` 时首行字带顶边：marginT + 此值（ego：dyzszt / sxydszt） */
export const NQEZ_HEAD_TO_BAND_PX = 38;

function headEscape(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** 页眉与字带左右对齐（dyzszt：与田字格右缘对齐） */
export interface PageHeadAlignBox {
  leftPx: number;
  widthPx: number;
}

/**
 * 对标 nqez `div.headcont.movebox.bc`：页顶边距 HTML，边框外侧。
 */
export function renderNqezPageHeadHtml(
  box: PageContentBox,
  pageWidth: number,
  color: string,
  slots: NqezHeadSlots,
  align?: PageHeadAlignBox
): string {
  const left = align?.leftPx ?? box.marginL;
  const w = Math.max(
    0,
    align?.widthPx ?? pageWidth - box.marginL - box.marginR
  );
  const col = (on: boolean, label: string, allowHtml = false) => {
    if (!on) return `<div></div>`;
    return `<div>${allowHtml ? label : headEscape(label)}</div>`;
  };

  const inner = [
    col(slots.showName, slots.nameLabel),
    col(slots.showClass, slots.classLabel),
    col(slots.showDate, slots.dateLabel, slots.dateLabel.includes("&nbsp;")),
  ].join("");

  const style = [
    "position:absolute",
    `left:${left}px`,
    `top:${box.marginT}px`,
    `width:${w}px`,
    `height:${NQEZ_HEAD_ROW_H_PX}px`,
    "z-index:4",
    "display:flex",
    "justify-content:space-between",
    "align-items:center",
    "box-sizing:border-box",
    "margin:0",
    "padding:0",
    "font-size:14px",
    `color:${color}`,
    "font-family:KaiTi,serif",
    "line-height:22px",
    "white-space:nowrap",
  ].join(";");

  return `<div class="headcont movebox bc" style="${style}">${inner}</div>`;
}

/** @deprecated 使用 {@link renderNqezPageHeadHtml} */
export function renderNqezPageHead(
  box: PageContentBox,
  pageWidth: number,
  color: string,
  slots: { showName: boolean; showClass: boolean; showDate: boolean }
): string {
  const full: NqezHeadSlots = {
    ...slots,
    nameLabel: "姓名：",
    classLabel: "班级：",
    dateLabel: "  年  月  日",
  };
  return renderNqezPageHeadHtml(box, pageWidth, color, full);
}