import { DEFAULT_LAYERS, type PinLayer } from '../data/pinLayers';

/**
 * What the map screen remembers while the app is open (not saved: it is
 * interface state). Kept apart from MapView so the app shell can hold it
 * without loading the map, which arrives only when its tab is opened.
 */
export interface Camera {
  /** Centre, in world units. */
  readonly cx: number;
  readonly cy: number;
  /** 1 shows the whole world across the frame's width. */
  readonly zoom: number;
}

export interface MapUi {
  /** Null until the player moves the map: until then it follows their camp and ride. */
  readonly camera: Camera | null;
  readonly layers: readonly PinLayer[];
  /** Keys of the pins in the open drawer. Internal; never rendered. */
  readonly selected: readonly string[] | null;
  /** A spot another view asked to see. */
  readonly marker: { readonly x: number; readonly y: number } | null;
  /** Whether "your ride" is drawn on the map. */
  readonly ride: boolean;
}

export const INITIAL_MAP_UI: MapUi = { camera: null, layers: DEFAULT_LAYERS, selected: null, marker: null, ride: true };
