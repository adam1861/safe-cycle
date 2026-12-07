import { useEffect, useRef, useState } from 'react';
import { LANGS, useI18n } from './i18n/index.jsx';
import SettingsPanel, { GearButton } from './components/SettingsPanel.jsx';
import { ApiError, USE_MOCK, getFeatures, getStrategies } from './api.js';
import { DEFAULT_POINT, buildFieldRequest } from './constants.js';
import Results from './components/Results.jsx';
import OptimiserFlow from './components/OptimiserFlow.jsx';
import Landing from './components/Landing.jsx';
import FarmSetup from './components/FarmSetup.jsx';
import Dashboard from './components/Dashboard.jsx';
import OptimiseTab from './components/OptimiseTab.jsx';
import { BrandMark } from './components/icons.jsx';

const BALANCED = { save_water: 3, improve_soil: 3, extra_income: 3, reduce_erosion: 3, forage: 3 };

// One field's answers in the optimisation tab, starting from what is saved on the field.
const fieldStart = (p, farm) => ({
  current: p?.current_crop || '',
  soil: p?.soil_type || farm?.soil_type || 'unknown',
  crops: p?.crops?.length ? p.crops : (farm?.crops ?? []),
  priorities: { ...BALANCED },
});

const VIEWS = ['farm', 'optimise'];

// Illustrative inputs only: no real farmer or saved account data.
const sampleFarm = () => ({
  latitude: DEFAULT_POINT.lat, longitude: DEFAULT_POINT.lon, soil_type: 'unknown', crops: [],
  parcels: [
    { id: 'demo-1', area_ha: 2, current_crop: 'wheat', crops: [] },
    { id: 'demo-2', area_ha: 3, current_crop: 'barley', crops: [] },
  ],
});

export default function App() {
  const { t, lang, setLang } = useI18n();
  const [point, setPoint] = useState({ lat: DEFAULT_POINT.lat, lon: DEFAULT_POINT.lon });
  // Each field keeps its own answers: { [fieldId]: { current, soil, crops, priorities } }.
  const [answers, setAnswers] = useState({});
  const [features, setFeatures] = useState(null);
  const [started, setStarted] = useState(false);
  const [role, setRole] = useState('farmer');
  const [farm, setFarm] = useState(sampleFarm);
  const [view, setView] = useState('farm');
  const [fieldId, setFieldId] = useState('demo-1');
  const [allFields, setAllFields] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [status, setStatus] = useState({ state: 'idle' });
  const topRef = useRef(null);
  const runRef = useRef(0);
  const parcel = farm ? farm.parcels.find((p) => p.id === fieldId) : null;
  const st = answers[fieldId] ?? fieldStart(parcel, farm);
  const setField = (changes) => setAnswers((all) => ({ ...all, [fieldId]: { ...(all[fieldId] ?? fieldStart(parcel, farm)), ...changes } }));
  // What the results screen needs to know about the question asked (one season: this year).
  const form = { lat: point.lat, lon: point.lon, seasons: [{ crop_id: st.current || 'fallow', sow_month: '', harvest_month: '' }], priorities: st.priorities };
  const toTop = () => topRef.current?.scrollIntoView({ block: 'start' });

  // Put a loaded or new farm in place: its point, its first field, its crops.
  const applyFarm = (f) => {
    runRef.current += 1;
    setFarm(f);
    if (!f) return;
    setPoint({ lat: f.latitude, lon: f.longitude });
    setAnswers({});
    setFieldId(f.parcels?.[0]?.id ?? null);
  };

  // Climate and soil for the farm's point (dashboard indicators and result pictures).
  useEffect(() => {
    if (!farm) return undefined;
    let stale = false;
    setFeatures(null);
    getFeatures(farm.latitude, farm.longitude).then((f) => { if (!stale) setFeatures(f); }, () => {});
    return () => { stale = true; };
  }, [farm]);

  async function compare() {
    if (!st.current) { setStatus({ state: 'error', code: 'ui.optab_err_now' }); return; }
    const run = ++runRef.current;
    setStatus({ state: 'loading' });
    try {
      const request = buildFieldRequest(point, st);
      const data = await getStrategies(request);
      if (run !== runRef.current) return;
      setStatus({ state: 'done', data, features });
      setTimeout(toTop, 0);
    } catch (err) {
      if (run !== runRef.current) return;
      setStatus({ state: 'error', code: err instanceof ApiError ? err.code : 'internal_error' });
    }
  }

  const head = (
    <header className="app-head" ref={topRef}>
      <button type="button" className="brand btn-text" onClick={() => setStarted(false)}><BrandMark />{t('ui.brand')}</button>
      <div className="head-actions">
        <div className="lang" role="group" aria-label={t('ui.language')}>
          {LANGS.map((l) => (
            <button key={l.id} type="button" lang={l.id} aria-label={l.label} aria-pressed={lang === l.id} onClick={() => setLang(l.id)}>
              {l.short}
            </button>
          ))}
        </div>
        <GearButton onClick={() => setSettingsOpen(true)} />
        <label className="demo-role">
          <span>{t('ui.demo_role')}</span>
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="farmer">{t('ui.demo_farmer')}</option>
            <option value="advisor">{t('ui.demo_advisor')}</option>
          </select>
        </label>
      </div>
    </header>
  );
  const showResults = status.state === 'done';
  const displayFarm = farm && {
    ...farm, name: farm.name || t('ui.demo_farm'),
    parcels: farm.parcels.map((p, i) => ({ ...p, name: p.name || t('ui.farm_field_name', { n: i + 1 }) })),
  };

  return (
    <>
      <div className="screen-only">
        {settingsOpen && <SettingsPanel onClose={() => setSettingsOpen(false)} />}
        <aside className="demo-notice" aria-label={t('ui.demo_title')}><strong>{t('ui.demo_title')}</strong> · {t('ui.demo_notice')} {t('ui.talk_expert')}</aside>
        {(USE_MOCK || features?._mockExtras) && <div className="mock-banner" role="alert">{t('ui.mock_banner')}</div>}
        {!started ? (
          <Landing head={head} onStart={() => setStarted(true)} />
        ) : farm === null ? (
          <FarmSetup head={head} onDone={applyFarm} onCancel={() => applyFarm(sampleFarm())} />
        ) : (
        <>
        {head}
        <nav className="modes" role="tablist" aria-label={t('ui.views_label')}>
          {VIEWS.map((v) => (
            <button key={v} type="button" role="tab" aria-selected={view === v} aria-pressed={view === v} onClick={() => { setView(v); setAllFields(false); }}>{t(`ui.view_${v}`)}</button>
          ))}
        </nav>
        <main>
          <div className="demo-tools">
            <p className="help" role="status">{t(`ui.demo_${role}_help`)}</p>
            <button type="button" className="btn btn-quiet" onClick={() => { applyFarm(null); setStatus({ state: 'idle' }); setAllFields(false); setView('farm'); }}>{t('ui.demo_customize')}</button>
            <button type="button" className="btn-text" onClick={() => { applyFarm(sampleFarm()); setStatus({ state: 'idle' }); setAllFields(false); setView('farm'); }}>{t('ui.demo_reset')}</button>
          </div>
          {view === 'farm' && <Dashboard farm={displayFarm} features={features} onOptimise={() => { setView('optimise'); toTop(); }} />}
          {view === 'optimise' && allFields && (
            <>
              <button type="button" className="btn-text" onClick={() => setAllFields(false)}>{t('ui.back')}</button>
              <OptimiserFlow lat={point.lat} lon={point.lon} onLocation={(lat, lon) => setPoint({ lat, lon })} />
            </>
          )}
          {view === 'optimise' && !allFields && !showResults && (
            <OptimiseTab
              farm={displayFarm} features={features} fieldId={fieldId} st={st} set={setField}
              onField={(id) => { runRef.current += 1; setFieldId(id); setStatus({ state: 'idle' }); }}
              loading={status.state === 'loading'} error={status.state === 'error' ? status.code : null}
              onRun={compare} onAllFields={() => setAllFields(true)}
            />
          )}
          {view === 'optimise' && !allFields && showResults && (
            <section className="results-wrap" aria-labelledby="results-h">
              <div className="results-head">
                <h2 id="results-h">{t('ui.results_title')}</h2>
                <button type="button" className="btn btn-quiet" onClick={() => { setStatus({ state: 'idle' }); toTop(); }}>
                  {t('ui.change_answers')}
                </button>
              </div>
              <Results key={role} initialTab={role === 'advisor' ? 'details' : 'plan'} data={status.data} features={status.features} form={form} soil={st.soil} onPrint={() => window.print()} />
            </section>
          )}
        </main>
        <footer className="app-foot"><p>{t('ui.talk_expert')}</p></footer>
        </>
        )}
      </div>
    </>
  );
}
