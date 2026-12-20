import { SKILL_BATCH_CSS_VAR_BY_PROP } from "./skill-batch.interface";
import type {
  SKillBatchCssVarByPropKeys,
  SkillBatchCssVariables,
  SkillBatchProps,
} from "./skill-batch.interface";

export const propsToCssProperties = (
  props: SkillBatchProps,
): SkillBatchCssVariables => {
  const entries = (
    Object.keys(SKILL_BATCH_CSS_VAR_BY_PROP) as SKillBatchCssVarByPropKeys[]
  )
    .map((key) => {
      const variable = SKILL_BATCH_CSS_VAR_BY_PROP[key];
      const value = props[key];

      return value === undefined ? null : ([variable, value] as const);
    })
    .filter((entry) => entry !== null);

  return Object.fromEntries(entries);
};
