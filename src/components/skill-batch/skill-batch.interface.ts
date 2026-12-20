import type { CSSProperties } from "react";

export interface SkillBatchPropsCssProperties {
  padding?: CSSProperties["padding"];
  color?: CSSProperties["color"];
  background?: CSSProperties["background"];
  borderColor?: CSSProperties["borderColor"];
  radius?: CSSProperties["borderRadius"];
}

export interface SkillBatchProps extends SkillBatchPropsCssProperties {
  skill: string;
  className?: string;
  style?: CSSProperties;
}

export const SKILL_BATCH_CSS_VAR_BY_PROP = {
  padding: "--skill-padding",
  color: "--skill-color",
  background: "--skill-bg",
  borderColor: "--skill-border-color",
  radius: "--skill-radius",
} as const satisfies Record<
  keyof SkillBatchPropsCssProperties,
  `--skill-${string}`
>;

export type SkillBatchCssVarByProp = typeof SKILL_BATCH_CSS_VAR_BY_PROP;

export type SKillBatchCssVarByPropKeys = keyof SkillBatchCssVarByProp;

export type SkillBatchCssVariables = {
  [
    K in keyof SkillBatchPropsCssProperties as SkillBatchCssVarByProp[K]
  ]?: SkillBatchPropsCssProperties[K];
};
