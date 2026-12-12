// Types for tooth-number-converter, by Picasso Dental Clinic: https://picassodental.vn
export type System = 'fdi' | 'universal' | 'palmer' | 'haderup' | 'alphanumeric';
export type Quadrant = 1 | 2 | 3 | 4;

/** q: 1 upper right, 2 upper left, 3 lower left, 4 lower right (patient's view). p: position from the midline. */
export interface Tooth {
  primary: boolean;
  q: Quadrant;
  p: number;
}

export interface ParseOptions {
  /** How bare numbers are read. Default 'auto'. */
  numbers?: 'auto' | 'fdi' | 'universal';
  /** In auto mode, which system wins when a number is valid in both. Default 'fdi'. */
  prefer?: 'fdi' | 'universal';
}

export interface FormatOptions {
  /** 'symbol' → 6┘ (default), 'text' → UR6 */
  palmerStyle?: 'symbol' | 'text';
}

export type ParseError =
  | 'empty' | 'invalid' | 'invalid-fdi' | 'invalid-universal' | 'unrecognized' | 'range-crosses-arch';

export type ParseResult =
  | { ok: true; tooth: Tooth; system: System; ambiguous?: true; alternative?: { tooth: Tooth; system: System } }
  | { ok: false; error: ParseError };

export type ListItem =
  | { token: string; ok: true; tooth: Tooth; system: System; ambiguous?: true; range?: true }
  | { token: string; ok: false; error: ParseError };

export interface Description {
  name: string;
  nickname: string | null;
  quadrant: string;
  arch: 'upper' | 'lower';
  side: 'right' | 'left';
  dentition: string;
  type: string;
  eruption: string;
}

export const SYSTEMS: readonly System[];
export const SYSTEM_LABELS: Readonly<Record<System, string>>;

export function isValidTooth(t: unknown): t is Tooth;
export function parse(input: string, opts?: ParseOptions): ParseResult;
export function format(t: Tooth, system: System, opts?: FormatOptions): string | null;
export function formatAll(t: Tooth): Record<System, string>;
export function convert(input: string, to: System, opts?: ParseOptions & FormatOptions): string | null;
export function parseList(input: string, opts?: ParseOptions): ListItem[];
export function allTeeth(primary?: boolean): Tooth[];
export function archIndex(t: Tooth): number;
export function fromArchIndex(i: number, primary?: boolean): Tooth | null;
export function describe(t: Tooth, lang?: 'en' | 'vi'): Description;
export function toothType(t: Tooth): 'incisor' | 'canine' | 'premolar' | 'molar';
export function toFDI(t: Tooth): string;
export function toUniversal(t: Tooth): string;
export function toPalmer(t: Tooth, style?: 'symbol' | 'text'): string;
export function toHaderup(t: Tooth): string;
export function toAlphanumeric(t: Tooth): string;
