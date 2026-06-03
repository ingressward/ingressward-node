export interface Match {
  term: string;
  method: string;
  start: number;
  end: number;
}

export interface FilterFlags {
  evasiveSpacingDetected: boolean;
  promptInjectionDetected: boolean;
  obscenePromptingDetected: boolean;
}

export interface FilterResult {
  filteredPrompt: string;
  flags: FilterFlags;
  matches: Match[];
  isClean: boolean;
}
