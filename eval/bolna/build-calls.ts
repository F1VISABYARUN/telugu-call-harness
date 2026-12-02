// Types for the call catalog in calls.json (synthetic sample calls in this public copy).
export interface Turn { text: string; q?: string }
export interface Call { id: string; id8: string; agent: 'saathi' | 'checkin'; date: string; seconds: number; header: string; turns: Turn[]; audio: string }
