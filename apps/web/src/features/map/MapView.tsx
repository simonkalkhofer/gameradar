import { useEffect, useRef } from 'react';
import {
  AttributionControl,
  Map as MapLibreMap,
  addProtocol,
  setWorkerUrl,
  type GeoJSONSource,
  type MapGeoJSONFeature,
} from 'maplibre-gl';
import { Protocol } from 'pmtiles';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';
import './map.css';
import { VIENNA_BOUNDS } from '@gameradar/shared';
import { isReducedMotion } from '../../lib/motion';
import type { UserPosition } from './filters';
import { badgeImageId, parseMarkerImageId, type VenueFeatureCollection } from './geojson';
import {
  PIXEL_RATIO,
  drawBadge,
  drawMarker,
  readMarkerColors,
  type MarkerColors,
} from './markerImages';

/** Imperative controls the page needs (zoom buttons, "Mein Standort"). */
export type MapApi = {
  zoomIn: () => void;
  zoomOut: () => void;
  flyTo: (position: UserPosition, zoom?: number) => void;
};

export type MapViewProps = {
  /** MapLibre style URL; comes from the configuration only. */
  styleUrl: string;
  /** Changes when the app theme changes: the style (and the marker colors) are rebuilt. */
  colorScheme: 'light' | 'dark';
  collection: VenueFeatureCollection;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  position: UserPosition | null;
  onReady: (api: MapApi | null) => void;
  /** The style could not be loaded (offline, wrong URL): the page shows a hint instead. */
  onLoadError: () => void;
};

const VENUES = 'venues';
const USER = 'user-location';
const LAYER_CLUSTERS = 'venue-clusters';
const LAYER_CLUSTER_COUNT = 'venue-cluster-count';
const LAYER_SELECTED = 'venue-selected';
const LAYER_POINTS = 'venue-points';
const LAYER_BADGES = 'venue-badges';
const LAYER_USER = 'user-location-dot';

/** Vienna city center and a start zoom that shows the whole city on a phone. */
const VIENNA_CENTER: [number, number] = [16.3738, 48.2082];
const START_ZOOM = 11;
/** A bit larger than Vienna, so panning stays near the city. */
const MAX_BOUNDS: [[number, number], [number, number]] = [
  [VIENNA_BOUNDS.lngMin - 0.12, VIENNA_BOUNDS.latMin - 0.1],
  [VIENNA_BOUNDS.lngMax + 0.12, VIENNA_BOUNDS.latMax + 0.1],
];
const ATTRIBUTION =
  '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap-Mitwirkende</a> (ODbL)';
/** Glyph font for cluster counts; exists in the OpenFreeMap styles (the style must provide it). */
const CLUSTER_FONT = ['Noto Sans Regular'];

let protocolRegistered = false;

/** Registers `pmtiles://` once, so an own tile server only needs a style/URL later. */
function registerPmtilesProtocol(): void {
  // The worker is a self-contained file; pointing MapLibre at it works in dev (pre-bundled deps)
  // and in the production build alike.
  setWorkerUrl(workerUrl);
  if (protocolRegistered) return;
  protocolRegistered = true;
  const protocol = new Protocol();
  addProtocol('pmtiles', protocol.tile as Parameters<typeof addProtocol>[1]);
}

function motionDuration(ms: number): number {
  return isReducedMotion() ? 0 : ms;
}

/** MapLibre map with clustered venue markers. Lazy-loaded (own chunk); not testable in jsdom. */
export default function MapView(props: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const latest = useRef(props);
  latest.current = props;
  const loadedStyle = useRef(false);
  const ensureImagesRef = useRef<((collection: VenueFeatureCollection) => Promise<void>) | null>(
    null,
  );
  const appliedStyleKey = useRef(`${props.styleUrl}|${props.colorScheme}`);

  // Create the map once.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;
    registerPmtilesProtocol();

    const map = new MapLibreMap({
      container,
      style: latest.current.styleUrl,
      center: VIENNA_CENTER,
      zoom: START_ZOOM,
      maxBounds: MAX_BOUNDS,
      minZoom: 9,
      attributionControl: false,
      dragRotate: false,
      pitchWithRotate: false,
      touchPitch: false,
    });
    mapRef.current = map;
    map.touchZoomRotate.disableRotation();
    map.addControl(
      new AttributionControl({ compact: false, customAttribution: ATTRIBUTION }),
      'top-left',
    );

    // Marker bitmaps are drawn on demand. MapLibre warns when an image is missing at render time,
    // so images for the current data are prepared BEFORE layers/data are applied.
    const pending = new Map<string, Promise<void>>();
    const ensureImage = (id: string): Promise<void> => {
      if (map.hasImage(id)) return Promise.resolve();
      const existing = pending.get(id);
      if (existing) return existing;
      const colors: MarkerColors = readMarkerColors();
      let task: Promise<void> = Promise.resolve();
      if (id.startsWith('badge|')) {
        map.addImage(id, drawBadge(Number(id.slice(6)), colors), { pixelRatio: PIXEL_RATIO });
        return task;
      }
      const spec = parseMarkerImageId(id);
      if (!spec) return task;
      task = drawMarker(spec, colors)
        .then((image) => {
          if (mapRef.current === map && !map.hasImage(id)) {
            map.addImage(id, image, { pixelRatio: PIXEL_RATIO });
          }
        })
        .catch(() => undefined)
        .finally(() => pending.delete(id));
      pending.set(id, task);
      return task;
    };
    const ensureImages = async (collection: VenueFeatureCollection): Promise<void> => {
      const ids = new Set<string>();
      for (const { properties } of collection.features) {
        ids.add(properties.iconId);
        if (properties.sportCount > 1) ids.add(badgeImageId(properties.sportCount));
      }
      await Promise.all([...ids].map(ensureImage));
    };
    ensureImagesRef.current = ensureImages;
    const onMissingImage = (event: { id: string }) => void ensureImage(event.id);
    let styleGeneration = 0;

    const installLayers = async () => {
      loadedStyle.current = true;
      const generation = ++styleGeneration;
      await ensureImages(latest.current.collection);
      // Another style was set (theme change) or the map was removed while the images were drawn.
      if (generation !== styleGeneration || mapRef.current !== map) return;
      const colors = readMarkerColors();
      map.addSource(VENUES, {
        type: 'geojson',
        data: latest.current.collection,
        cluster: true,
        clusterRadius: 48,
        clusterMaxZoom: 15,
        promoteId: 'id',
      });
      map.addLayer({
        id: LAYER_CLUSTERS,
        type: 'circle',
        source: VENUES,
        filter: ['has', 'point_count'],
        paint: {
          'circle-color': colors.accent,
          'circle-radius': ['step', ['get', 'point_count'], 18, 10, 22, 50, 27],
          'circle-stroke-color': colors.halo,
          'circle-stroke-width': 3,
        },
      });
      map.addLayer({
        id: LAYER_CLUSTER_COUNT,
        type: 'symbol',
        source: VENUES,
        filter: ['has', 'point_count'],
        layout: {
          'text-field': ['get', 'point_count_abbreviated'],
          'text-font': CLUSTER_FONT,
          'text-size': 15,
          'text-allow-overlap': true,
        },
        paint: { 'text-color': colors.onAccent },
      });
      map.addLayer({
        id: LAYER_SELECTED,
        type: 'circle',
        source: VENUES,
        filter: [
          'all',
          ['!', ['has', 'point_count']],
          ['==', ['get', 'id'], latest.current.selectedId ?? ''],
        ],
        paint: {
          'circle-radius': 30,
          'circle-color': colors.accent,
          'circle-opacity': 0.25,
          'circle-stroke-color': colors.accent,
          'circle-stroke-width': 3,
        },
      });
      map.addLayer({
        id: LAYER_POINTS,
        type: 'symbol',
        source: VENUES,
        filter: ['!', ['has', 'point_count']],
        layout: {
          'icon-image': ['get', 'iconId'],
          'icon-allow-overlap': true,
          'icon-ignore-placement': true,
        },
      });
      map.addLayer({
        id: LAYER_BADGES,
        type: 'symbol',
        source: VENUES,
        filter: ['all', ['!', ['has', 'point_count']], ['>', ['get', 'sportCount'], 1]],
        layout: {
          'icon-image': ['concat', 'badge|', ['to-string', ['min', ['get', 'sportCount'], 9]]],
          'icon-allow-overlap': true,
          'icon-ignore-placement': true,
        },
      });
      map.addSource(USER, { type: 'geojson', data: userData(latest.current.position) });
      map.addLayer({
        id: LAYER_USER,
        type: 'circle',
        source: USER,
        paint: {
          'circle-radius': 9,
          'circle-color': colors.position,
          'circle-stroke-color': colors.halo,
          'circle-stroke-width': 3,
        },
      });
    };

    map.on('style.load', () => void installLayers());
    map.on('styleimagemissing', onMissingImage);
    map.on('error', () => {
      if (!loadedStyle.current) latest.current.onLoadError();
    });

    map.on('click', LAYER_CLUSTERS, (event) => {
      const feature: MapGeoJSONFeature | undefined = event.features?.[0];
      const clusterId = feature?.properties?.cluster_id as number | undefined;
      const source = map.getSource(VENUES) as GeoJSONSource | undefined;
      if (!feature || clusterId === undefined || !source) return;
      const center = (feature.geometry as unknown as { coordinates: [number, number] }).coordinates;
      source
        .getClusterExpansionZoom(clusterId)
        .then((zoom) => map.easeTo({ center, zoom: zoom + 0.5, duration: motionDuration(350) }))
        .catch(() => undefined);
    });
    map.on('click', LAYER_POINTS, (event) => {
      const id = event.features?.[0]?.properties?.id as string | undefined;
      if (id) latest.current.onSelect(id);
    });
    map.on('click', (event) => {
      const hit = map.queryRenderedFeatures(event.point, {
        layers: [LAYER_POINTS, LAYER_CLUSTERS].filter((layer) => map.getLayer(layer)),
      });
      if (hit.length === 0) latest.current.onSelect(null);
    });
    for (const layer of [LAYER_CLUSTERS, LAYER_POINTS]) {
      map.on('mouseenter', layer, () => (map.getCanvas().style.cursor = 'pointer'));
      map.on('mouseleave', layer, () => (map.getCanvas().style.cursor = ''));
    }

    const resizeObserver = new ResizeObserver(() => map.resize());
    resizeObserver.observe(container);

    latest.current.onReady({
      zoomIn: () => void map.zoomIn({ duration: motionDuration(250) }),
      zoomOut: () => void map.zoomOut({ duration: motionDuration(250) }),
      flyTo: (position, zoom = 14) =>
        void map.easeTo({
          center: [position.lng, position.lat],
          zoom,
          duration: motionDuration(600),
        }),
    });

    return () => {
      latest.current.onReady(null);
      resizeObserver.disconnect();
      loadedStyle.current = false;
      mapRef.current = null;
      map.remove();
    };
  }, []);

  // Theme change: another style (or the same one rebuilt, so marker colors follow the tokens).
  useEffect(() => {
    const key = `${props.styleUrl}|${props.colorScheme}`;
    if (appliedStyleKey.current === key) return;
    appliedStyleKey.current = key;
    mapRef.current?.setStyle(props.styleUrl, { diff: false });
  }, [props.styleUrl, props.colorScheme]);

  // New venue data.
  useEffect(() => {
    const map = mapRef.current;
    const collection = props.collection;
    if (!map) return;
    void (ensureImagesRef.current?.(collection) ?? Promise.resolve()).then(() => {
      if (mapRef.current !== map || latest.current.collection !== collection) return;
      (map.getSource(VENUES) as GeoJSONSource | undefined)?.setData(collection);
    });
  }, [props.collection]);

  // Selection: highlight and bring it into view above the preview card.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.getLayer(LAYER_SELECTED)) return;
    map.setFilter(LAYER_SELECTED, [
      'all',
      ['!', ['has', 'point_count']],
      ['==', ['get', 'id'], props.selectedId ?? ''],
    ]);
    const feature = props.collection.features.find(
      (item) => item.properties.id === props.selectedId,
    );
    if (feature) {
      map.easeTo({
        center: feature.geometry.coordinates,
        offset: [0, -90],
        duration: motionDuration(300),
      });
    }
    // The collection is deliberately not a dependency: new data must not re-center the map.
  }, [props.selectedId]);

  // User position dot.
  useEffect(() => {
    const source = mapRef.current?.getSource(USER) as GeoJSONSource | undefined;
    source?.setData(userData(props.position));
  }, [props.position]);

  return (
    <div
      className="absolute inset-0"
      role="region"
      aria-label="Karte der Spielorte in Wien. Alle Orte gibt es auch in der Listenansicht."
    >
      {/* MapLibre's own CSS sets position on its container, so the map gets a plain sized child. */}
      <div ref={containerRef} className="size-full" />
    </div>
  );
}

function userData(position: UserPosition | null) {
  return {
    type: 'FeatureCollection',
    features: position
      ? [
          {
            type: 'Feature',
            properties: {},
            geometry: { type: 'Point', coordinates: [position.lng, position.lat] },
          },
        ]
      : [],
  };
}
