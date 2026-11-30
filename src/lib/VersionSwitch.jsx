import { APP_VERSION, VERSIONS } from '../version.js';

/** Floating v1 / v2 switch. Keeps you in the same app (Explore or Resident) when switching. */
export default function VersionSwitch() {
  if (VERSIONS.length < 2) return null;
  const page = location.pathname.endsWith('resident.html') ? 'resident.html' : '';
  return (
    <div className="vswitch" role="group" aria-label="App version">
      {VERSIONS.map(v => (
        <a key={v.id} href={v.base + page} className={v.id === APP_VERSION ? 'on' : ''} title={`${v.label} · ${v.note}`}>
          {v.label}<small>{v.note}</small>
        </a>
      ))}
    </div>
  );
}
