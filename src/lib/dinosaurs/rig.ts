import type { Object3D, Quaternion } from "three";
import type { DinosaurConfig, DinosaurJoint } from "@/content/types";

export interface JointOffset {
  bone: Object3D;
  offset: Quaternion;
  inverse: Quaternion;
}

export function createJointOffsets(
  model: Object3D,
  names: Record<DinosaurJoint, string>,
  joints: DinosaurConfig["joints"] = {},
): JointOffset[] {
  return Object.entries(joints).map(([joint, degrees]) => {
    const bone = model.getObjectByName(names[joint as DinosaurJoint]);
    if (!bone) throw new Error(`Missing dinosaur joint: ${joint}`);
    const [x, y, z] = degrees.map((angle) => (angle * Math.PI) / 180);
    const offset = bone.quaternion
      .clone()
      .setFromEuler(bone.rotation.clone().set(x, y, z, "XYZ"));
    return { bone, offset, inverse: offset.clone().invert() };
  });
}

export function applyJointOffsets(joints: JointOffset[]) {
  for (const joint of joints)
    joint.bone.quaternion.multiply(joint.offset).normalize();
}

export function removeJointOffsets(joints: JointOffset[]) {
  // Preserve the previous animation sample, including tracks with constant values.
  for (const joint of joints)
    joint.bone.quaternion.multiply(joint.inverse).normalize();
}
