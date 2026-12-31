/** The register: an exhibit is a folder and a line here. */
import { type ComponentType, lazy, type LazyExoticComponent } from 'react';
import type { Settings } from '../shell/address';

export interface ExhibitProps {
  settings: Settings;
  /** Records in the address what differs from the start. */
  onSettings(settings: Settings): void;
}

export interface Exhibit {
  id: string;
  title: string;
  View: LazyExoticComponent<ComponentType<ExhibitProps>>;
}

export const EXHIBITS: Exhibit[] = [
  { id: 'universe', title: 'A closed universe', View: lazy(() => import('./universe/Universe')) },
];
