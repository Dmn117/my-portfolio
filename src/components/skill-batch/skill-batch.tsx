import "./skill-batch.css";
import { propsToCssProperties } from "./skill-batch.mappers";
import type { SkillBatchProps } from "./skill-batch.interface";

function SkillBatch(props: SkillBatchProps) {
  const vars = propsToCssProperties(props);
  const classNames = ["SkillBatch", props.className].filter(Boolean).join(" ");

  return (
    <div className={classNames} style={{ ...vars, ...props.style }}>
      <span>{props.skill}</span>
    </div>
  );
}
export default SkillBatch;
