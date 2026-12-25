/** 2D vector whose units are context-dependent (metres vs grid cells; see individual properties). */
export interface Vector2 {
  readonly x: number;
  readonly y: number;
}

/** 3D vector in native Unity local space (Y-up, metres). */
export interface Vector3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

/** Unit quaternion in native Unity local space (Y-up). */
export interface Quaternion {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly w: number;
}

/** Native DSP `ColliderData` descriptor in local Unity space (Y-up, metres). */
export interface ColliderData {
  /** Packed shape, object type, and collider usage bitmask (`ColliderData.idType`). */
  readonly idType: number;
  /** Collider center offset in metres. */
  readonly pos: Vector3;
  /** Box half-extents or capsule axis half-extent in metres. */
  readonly ext: Vector3;
  /** Sphere or capsule radius in metres (`0` for box colliders). */
  readonly radius: number;
  /** Local collider orientation quaternion. */
  readonly q: Quaternion;
  /** Native collider link index (`0` when unlinked). */
  readonly link: number;
}

/** Local-space 3D pose in native Unity coordinates (Y-up, metres). */
export interface LocalPose {
  /** Local position offset in metres. */
  readonly position: Vector3;
  /** Local orientation quaternion. */
  readonly rotation: Quaternion;
}

/** Local-space conveyor port pose in native Unity coordinates (Y-up, metres). */
export interface PortPose extends LocalPose {
  /** Unit forward vector (Unity `+Z`, `rotation * (0, 0, 1)`) derived from {@link rotation}. */
  readonly forward: Vector3;
}

/** Bilingual localized display strings. */
export interface LocalizedText {
  /** Simplified Chinese display name (`zh-CN`). */
  readonly zh: string;
  /** English display name (`en-US`). */
  readonly en: string;
  /** Raw game localization lookup key (`Proto.Name`). */
  readonly key: string;
}

/** Native UI icon sprite descriptor. */
export interface IconDescriptor {
  /** Stable logical reference identifier (for example `"ldb/item/1101"`). */
  readonly reference: string;
  /** Unity `Resources` path when available, or `null` for atlas-only sprites. */
  readonly resourcesPath: string | null;
  /** Unity sprite asset name. */
  readonly spriteName: string;
  /** Sprite display width in pixels. */
  readonly width: number;
  /** Sprite display height in pixels. */
  readonly height: number;
  /** Backing texture width in pixels. */
  readonly textureWidth: number;
  /** Backing texture height in pixels. */
  readonly textureHeight: number;
}
