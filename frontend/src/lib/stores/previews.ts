// lib/stores/previews.ts

import { atom } from 'nanostores';

export interface PreviewInfo {
  port: number;
  ready: boolean;
  baseUrl: string;
  process?: string; // Optional property
  pid?: number;     // Optional property
}

export class PreviewsStore {

  previews = atom<PreviewInfo[]>([]);

 


}