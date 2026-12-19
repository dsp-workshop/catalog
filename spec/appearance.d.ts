/** Catalog of all 24 native traffic monitor speaker tone identifiers. */
export declare const ToneId: {
  readonly Piano1: 1;
  readonly Piano2: 2;
  readonly Bass1: 3;
  readonly Bass2: 4;
  readonly Organ1: 5;
  readonly Organ2: 6;
  readonly Pad1: 7;
  readonly Pad2: 8;
  readonly Pad3: 9;
  readonly Brass: 10;
  readonly DreamBell: 11;
  readonly Glass: 12;
  readonly Guitar: 13;
  readonly MusicBox: 14;
  readonly Keyboard: 15;
  readonly Trumpet: 16;
  readonly Violin: 17;
  readonly SubBass: 18;
  readonly Drumpad: 19;
  readonly Alarm1: 20;
  readonly Alarm2: 21;
  readonly Alarm3: 22;
  readonly Alarm4: 23;
  readonly Alarm5: 24;
};

/** Union of all valid traffic monitor tone identifiers. */
export type ToneId = (typeof ToneId)[keyof typeof ToneId];

/** Native speaker tone metadata entry. */
export interface ToneProto {
  readonly id: ToneId;
  readonly symbol: string;
  readonly englishName: string;
  readonly midiName: string;
  readonly instrument: boolean;
  /** Supported pitch range `[min, max]` in native MIDI-aligned pitch steps. */
  readonly pitchRange: readonly [number, number];
}

/** Named indices of the 25 standard swatches in the 256-entry DSP indicator/beacon color palette. */
export declare const StandardPaletteColor: {
  readonly White: 2;
  readonly Red: 13;
  readonly RedOrange: 23;
  readonly Orange: 33;
  readonly Amber: 43;
  readonly Gold: 52;
  readonly Yellow: 63;
  readonly YellowGreen: 73;
  readonly Lime: 82;
  readonly Chartreuse: 91;
  readonly Green: 103;
  readonly SpringGreen: 113;
  readonly Mint: 123;
  readonly Cyan: 135;
  readonly CyanBlue: 145;
  readonly SkyBlue: 154;
  readonly Azure: 164;
  readonly RoyalBlue: 174;
  readonly Blue: 186;
  readonly Indigo: 196;
  readonly Violet: 206;
  readonly Purple: 216;
  readonly Magenta: 227;
  readonly HotPink: 237;
  readonly Rose: 247;
};

/** Union of standard palette swatch indices. */
export type StandardPaletteColor = (typeof StandardPaletteColor)[keyof typeof StandardPaletteColor];

/** Full 256-entry native DSP palette as uppercase 8-digit RGBA hex strings (for example `"FF342DFF"`). */
export declare const PALETTE_COLORS: readonly string[];

/** Ordered list of the 25 standard swatch indices in {@link PALETTE_COLORS}. */
export declare const STANDARD_PALETTE_INDICES: readonly StandardPaletteColor[];

/** Returns the native {@link ToneProto} for a known {@link ToneId}. */
export declare function getTone(id: ToneId): ToneProto;
/** Returns the native {@link ToneProto} for `id`, or `undefined` if unknown. */
export declare function getTone(id: number): ToneProto | undefined;

/** Returns all 24 native {@link ToneProto} entries ordered by ascending `id`. */
export declare function getTones(): readonly ToneProto[];

/** Returns the 8-digit RGBA hex string for a known {@link StandardPaletteColor}. */
export declare function getPaletteColor(index: StandardPaletteColor): string;
/** Returns the 8-digit RGBA hex string at palette `index` (`0..255`), or `undefined` if out of range. */
export declare function getPaletteColor(index: number): string | undefined;
