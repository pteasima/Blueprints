/** Type declarations for the hand-written HomeCore.mjs loader. */

export const INPUT: Readonly<{
  UP_PRESS: 0;
  UP_RELEASE: 1;
  DOWN_PRESS: 2;
  DOWN_RELEASE: 3;
  TICK: 4;
}>;

export const PROFILE: Readonly<{ full: 0; lamp: 1 }>;

export const ACTION_NAMES: readonly string[];

export const DEFAULT_CT: Readonly<{ minMireds: number; maxMireds: number }>;

export interface HomeCoreAction {
  kind: number;
  name: string;
  t_ms: number;
  level_pct: number;
  warm_pct: number;
  cool_pct: number;
}

export interface HomeCoreOutput {
  light_on: boolean;
  level_pct: number;
  warm_pct: number;
  cool_pct: number;
  blind_motion: number;
  blind_pos_pct: number;
  blind_pos_estimated: boolean;
}

export interface HomeCoreHandleResult {
  actions: HomeCoreAction[];
  state: string;
  stateId: number;
  lastTransition: number;
  output?: HomeCoreOutput;
}

export interface HomeCoreFsm {
  ptr: number;
  alive: boolean;
  handle(input: string | number, now_ms: number): HomeCoreHandleResult;
  state(): string;
  nextDeadline(): number | null;
  destroy(): void;
}

export interface HomeCoreSyncState {
  light?: {
    on: boolean;
    level_pct: number;
    warm_pct: number;
    cool_pct: number;
  };
  blind?: {
    motion: number;
    pos_pct: number;
    estimated?: boolean;
  };
}

export interface HomeCoreNode {
  ptr: number;
  alive: boolean;
  handle(input: string | number, now_ms: number): HomeCoreHandleResult & { output: HomeCoreOutput };
  output(): HomeCoreOutput;
  nextDeadline(): number | null;
  dimActive(): boolean;
  sync(state: HomeCoreSyncState, now_ms?: number): HomeCoreOutput;
  peekOutbox(): {
    seq: number;
    key: number;
    is_event: boolean;
    value: number;
    t_ms: number;
  } | null;
  ackOutbox(seq: number): void;
  destroy(): void;
}

export interface HomeCoreGraph {
  profiles?: string[];
  profile?: string;
  states: object[];
  transitions: object[];
}

export interface HomeCoreCtRange {
  minMireds: number;
  maxMireds: number;
}

export interface HomeCore {
  memory: WebAssembly.Memory;
  exports: WebAssembly.Exports;
  INPUT: typeof INPUT;
  PROFILE: typeof PROFILE;
  ACTION_NAMES: typeof ACTION_NAMES;
  DEFAULT_CT: typeof DEFAULT_CT;
  reset(): void;
  createFsm(opts?: {
    profile?: string;
    debounce_ms?: number;
    long_press_ms?: number;
    blind_mode_idle_ms?: number;
    blind_travel_ms?: number;
    now_ms?: number;
  }): HomeCoreFsm;
  createNode(opts?: {
    profile?: string;
    debounce_ms?: number;
    long_press_ms?: number;
    blind_mode_idle_ms?: number;
    blind_travel_ms?: number;
    now_ms?: number;
  }): HomeCoreNode;
  graph(profileName?: string | null): HomeCoreGraph;
  channelsFromMatter(
    s: { onOff: boolean; level: number; mireds: number },
    range?: HomeCoreCtRange,
  ): { warm: number; cool: number };
  matterFromChannels(
    ch: { warm: number; cool: number },
    range?: HomeCoreCtRange,
  ): { onOff: boolean; level: number; mireds: number };
  midMireds(range?: HomeCoreCtRange): number;
  blindInterlockStep(
    dead_time_ms: number,
    commands: ReadonlyArray<{ t_ms: number; cmd: 0 | 1 | 2 }>,
  ): Array<{
    t_ms: number;
    up: boolean;
    down: boolean;
    move: boolean;
    dir: boolean;
    ok: boolean;
  }>;
  imports: WebAssembly.ModuleImportDescriptor[];
  module: WebAssembly.Module;
}

export function loadHomeCore(wasmBytes: Uint8Array | ArrayBuffer): Promise<HomeCore>;
export function graphForProfile(core: HomeCore, profile: string): HomeCoreGraph;
