import type { DinosaurPartRule } from "./wireframe";
import type {
  DinosaurJoint,
  DinosaurModel,
  DinosaurPose,
} from "@/content/types";

/** Clips the renderer can play: the configurable poses plus an optional roar. */
export type DinosaurAction = DinosaurPose | "roar";

interface DinosaurDefinition {
  url: string;
  previewUrl: string;
  museumPreviewUrl: string;
  /** Without `roar`, the roaring state reuses the attack clip. */
  clips: Record<DinosaurPose, string> & { roar?: string };
  joints: Record<DinosaurJoint, string>;
  /** Planted feet used to sync walking speed with the clip. */
  feet: string[];
  /** Tail bones from the hips outwards, for follow-through when turning. */
  tail: string[];
  /** Upper-body bone that banks into turns without lifting the feet. */
  torso: string;
  /** GLB material name → anatomical region, for its wireframe tone. */
  parts: Record<string, DinosaurPartRule>;
}

// The Quaternius pack shares one skeleton layout across species.
const sharedJoints = {
  head: "Head",
  neck: "Neck",
  tail: "Tail1",
  hips: "Hips",
  leftArm: "FrontUpLegL",
  rightArm: "FrontUpLegR",
  leftThigh: "BackUpLegL",
  rightThigh: "BackUpLegR",
  leftKnee: "BackLowLegL",
  rightKnee: "BackLowLegR",
} satisfies Record<DinosaurJoint, string>;

const sharedFeet = ["BackFootL", "BackFootR"];
const sharedTail = ["Tail1", "Tail2", "Tail3", "Tail4"];

export const dinosaurModels = {
  trex: {
    url: "/models/trex.glb?v=2",
    previewUrl: "/models/previews/trex.svg",
    museumPreviewUrl: "/models/previews/trex-museum.svg",
    clips: {
      idle: "Armature|TRex_Idle",
      attack: "Armature|TRex_Attack",
      walk: "Armature|TRex_Walk",
      run: "Armature|TRex_Run",
      jump: "Armature|TRex_Jump",
    },
    joints: sharedJoints,
    feet: sharedFeet,
    tail: sharedTail,
    torso: "Torso",
    parts: { LightYellow: "teeth", Red: "mouth", Black: "claws", LightGreen: "belly", Eye: "eye" },
  },
  velociraptor: {
    url: "/models/velociraptor.glb?v=4",
    previewUrl: "/models/previews/velociraptor.svg",
    museumPreviewUrl: "/models/previews/velociraptor-museum.svg",
    clips: {
      idle: "Velociraptor_Idle",
      attack: "Velociraptor_Attack",
      roar: "Velociraptor_Roar",
      walk: "Velociraptor_Walk",
      run: "Velociraptor_Run",
      jump: "Velociraptor_Jump",
    },
    joints: sharedJoints,
    feet: sharedFeet,
    tail: sharedTail,
    torso: "Torso",
    parts: { Black: "claws", LightBrown: "belly", Gum: "mouth", Enamel: "teeth", Eye: "eye" },
  },
  apatosaurus: {
    url: "/models/apatosaurus.glb",
    previewUrl: "/models/previews/apatosaurus.svg",
    museumPreviewUrl: "/models/previews/apatosaurus-museum.svg",
    clips: {
      idle: "Apatosaurus_Idle",
      // A 20 t sauropod cannot leave the ground, so its threat is the
      // tail-whip proposed for diplodocids, not the pack's jump clip.
      attack: "Apatosaurus_Attack",
      walk: "Apatosaurus_Walk",
      run: "Apatosaurus_Run",
      jump: "Apatosaurus_Jump",
    },
    joints: sharedJoints,
    feet: sharedFeet,
    tail: sharedTail,
    torso: "Torso",
    // The toenails share a material with the back stripe; they are the
    // small detached islands of it.
    parts: { Material: { small: "claws", large: "belly", maxVertices: 60 } },
  },
} satisfies Record<DinosaurModel, DinosaurDefinition>;
