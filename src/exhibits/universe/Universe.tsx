import { useEffect, useRef, useState } from 'react';
import { fromNumbers, toNumbers } from '../../maths/pose';
import { cell, type SpaceId, SPACES } from '../../maths/spaces';
import { Claims } from '../../shell/Claims';
import type { Settings } from '../../shell/address';
import type { ExhibitProps } from '..';
import { ABOUT, CURVATURE } from './claims';
import { CellMap, type MapHandle } from './Map';
import { lampsInSight, sizesOf } from './model';
import type { View } from './scene';
import { Canvas } from './Canvas';
import styles from './universe.module.css';

const KINDS = [
  ['Hyperbolic', -1],
  ['Flat', 0],
  ['Spherical', 1],
] as const;

const FIRST: SpaceId = 'weeks';
/** The address is written this long (ms) after the last change: browsers refuse a flood. */
const PAUSE = 400;

/** What an address asks for, or what is there without one. */
function parse(settings: Settings) {
  const id = SPACES.find((s) => s === settings.space) ?? FIRST;
  const sizes = sizesOf(cell(id));
  const sight = Number(settings.sight);
  const at = settings.at?.split(',').map(Number) ?? [];
  const view: View = {
    sight: sight > 0 ? Math.min(sight, sizes.far) : sizes.start,
    walls: settings.walls === 'on',
  };
  return { id, view, at: at.length === 6 && at.every(Number.isFinite) ? at : null };
}

export default function Universe({ settings, onSettings }: ExhibitProps) {
  const [start] = useState(() => parse(settings));
  const [id, setId] = useState(start.id);
  const [view, setView] = useState(start.view);
  const [at, setAt] = useState(start.at);
  const map = useRef<MapHandle>(null);

  const { k, inradius } = cell(id);
  const { far, start: usual } = sizesOf(cell(id));
  const about = ABOUT[id];

  useEffect(() => {
    const timer = setTimeout(() => {
      onSettings({
        space: id,
        ...(view.sight !== usual && { sight: view.sight.toFixed(2) }),
        ...(view.walls && { walls: 'on' }),
        ...(at && { at: at.map((x) => +x.toFixed(4)).join() }),
      });
    }, PAUSE);
    return () => clearTimeout(timer);
  });

  const go = (next: SpaceId) => {
    setAt(null);
    setView({ ...view, sight: sizesOf(cell(next)).start });
    setId(next);
  };
  const images = lampsInSight(k, about.volume, view.sight);

  return (
    <>
      <Canvas
        key={id}
        id={id}
        from={at && fromNumbers(k, at)}
        view={view}
        onMove={(pose, still) => {
          map.current?.show(pose);
          if (still) setAt(toNumbers(k, pose));
        }}
      />
      <section className={styles.panel} aria-label="Settings">
        {KINDS.map(([kind, curvature]) => (
          <fieldset key={kind} className={styles.spaces}>
            <legend>{kind}</legend>
            {SPACES.filter((s) => cell(s).k === curvature).map((s) => (
              <label key={s}>
                <input type="radio" name="space" checked={s === id} onChange={() => go(s)} />
                <span>{ABOUT[s].name}</span>
              </label>
            ))}
          </fieldset>
        ))}
        <CellMap id={id} ref={map} />
        <label className={styles.check}>
          <input
            type="checkbox"
            checked={view.walls}
            onChange={(e) => setView({ ...view, walls: e.target.checked })}
          />
          Show the walls. The two of a colour are one.
        </label>
        <details>
          <summary>What is true here</summary>
          <Claims claims={[...about.claims, ...CURVATURE[k]]} />
        </details>
      </section>
      <div className={styles.dial}>
        <label htmlFor="sight">How far you can see</label>
        <input
          id="sight"
          type="range"
          min={0}
          max={far}
          step={far / 400}
          value={view.sight}
          onChange={(e) => setView({ ...view, sight: Number(e.target.value) })}
        />
        <output htmlFor="sight">
          <span>
            <b>{(k ? view.sight : view.sight / (2 * inradius)).toFixed(1)}</b>{' '}
            {k ? 'radii of curvature' : 'widths of the cell'}
          </span>
          <span>
            On average {images < 10 ? images.toFixed(1) : Math.round(images).toLocaleString('en')}{' '}
            images of the lamp within this distance
          </span>
        </output>
        <p>
          Drag to look, scroll to fly. Every lamp is the same lamp, and every craft is yours. Light
          takes no time here.
        </p>
      </div>
    </>
  );
}
