import { useEffect, useState, type ReactNode } from 'react';
import {
  calculateBuildingInventoryTotals,
  summarizeBuildingInventory,
} from '../../domain/buildings';
import type { CurrentTownMetadata, NorthDirection } from '../../domain/townState';
import { NORTH_DIRECTIONS } from '../../domain/townState';
import {
  STANDARD_TOWNSTAR_BOARD_LABEL,
  STANDARD_TOWNSTAR_TILE_COUNT,
} from '../../domain/townDefaults';
import { useCaptureGuideStore } from '../../state/captureGuideStore';
import { useInterfaceStore } from '../../state/interfaceStore';
import { useTownStore } from '../../state/townStore';
import { downloadTownFile } from '../../storage/townFile';
import { MapDimensionEditor } from '../MapDimensions';
import { referenceCountLabel, useReferenceImages } from '../ReferenceImagePanel';

export const CAPTURE_GUIDE_STEPS = [
  'Reference screenshots',
  'Map size',
  'Orientation',
  'Town information',
  'Buildings',
  'Roads and natural features',
  'Review',
  'Save',
] as const;

const orientationLabels: Record<NorthDirection, string> = {
  unassigned: 'Not assigned',
  top: 'North points up',
  right: 'North points right',
  bottom: 'North points down',
  left: 'North points left',
};

const focusPanel = (id: string) => {
  const target = document.getElementById(id);
  const panel = target?.closest<HTMLElement>('.side-panel');
  if (!target || !panel) return;
  panel.scrollTo({ top: target.offsetTop - 82, behavior: 'smooth' });
  target.focus({ preventScroll: true });
};

const optionalCount = (value: string): number | null => value === '' ? null : Number(value);

function GuideMetadataEditor() {
  const metadata = useTownStore((state) => state.town.metadata);
  const updateMetadata = useTownStore((state) => state.updateMetadata);
  const [draft, setDraft] = useState<CurrentTownMetadata>(metadata);
  useEffect(() => setDraft(metadata), [metadata]);
  const commit = () => updateMetadata(draft);
  return (
    <div className="guide-metadata metadata-grid">
      <label><span>Cash</span><input min="0" onBlur={commit} onChange={(event) => setDraft({ ...draft, cash: Number(event.target.value) })} type="number" value={draft.cash} /></label>
      {(['fuel', 'wood', 'wheat'] as const).map((key) => (
        <label key={key}><span>{key[0].toUpperCase() + key.slice(1)} <em>optional</em></span><input min="0" onBlur={commit} onChange={(event) => setDraft({ ...draft, [key]: optionalCount(event.target.value) })} placeholder="Unknown" step="1" type="number" value={draft[key] ?? ''} /></label>
      ))}
      <label className="notes-field"><span>Other inventory notes</span><textarea onBlur={commit} onChange={(event) => setDraft({ ...draft, otherInventoryNotes: event.target.value })} placeholder="Enter only directly observed information." rows={2} value={draft.otherInventoryNotes} /></label>
    </div>
  );
}

function GuideFooter({ children }: { readonly children?: ReactNode }) {
  const step = useCaptureGuideStore((state) => state.currentStep);
  const back = useCaptureGuideStore((state) => state.back);
  const next = useCaptureGuideStore((state) => state.next);
  return (
    <div className="guide-footer">
      <button disabled={step === 1} onClick={back} type="button">Back</button>
      <div>{children}</div>
      {step < 8 && <button className="primary-button" onClick={next} type="button">Next</button>}
    </div>
  );
}

function ReferenceStep() {
  const { images, openPicker, showPanel } = useReferenceImages();
  const next = useCaptureGuideStore((state) => state.next);
  return (
    <>
      <p>Add one or more screenshots of your current town. Images remain in this browser session and are not included in saves or exports.</p>
      <div className="guide-stat"><strong>{images.length}</strong><span>{referenceCountLabel(images.length)}</span></div>
      <div className="guide-action-grid">
        <button className="primary-button" onClick={openPicker} type="button">Add screenshots</button>
        <button onClick={showPanel} type="button">Open reference panel</button>
      </div>
      <GuideFooter><button className="quiet-button" onClick={next} type="button">Skip for now</button></GuideFooter>
    </>
  );
}

function MapSizeStep() {
  const view = useInterfaceStore((state) => state.preferredView);
  return (
    <>
      <p>Standard Townstar towns use a {STANDARD_TOWNSTAR_BOARD_LABEL} square board.</p>
      <p className="helper-text">Choose the standard {STANDARD_TOWNSTAR_TILE_COUNT}-tile board, or use custom dimensions only for an exceptional capture.</p>
      <p className="helper-text">Isometric and Technical Grid views edit the same underlying coordinates. Active view: {view === 'isometric' ? 'Isometric' : 'Technical Grid'}.</p>
      <div className="warning-callout"><strong>Layout reset safeguard</strong><span>Changing dimensions requires a separate confirmation because it resets the captured layout.</span></div>
      <MapDimensionEditor preferStandard />
      <GuideFooter />
    </>
  );
}

function OrientationStep() {
  const direction = useTownStore((state) => state.town.coordinateSettings.northDirection);
  const setDirection = useTownStore((state) => state.setNorthDirection);
  return (
    <>
      <p>The origin is the top-left tile. x increases right and y increases down. Screenshot top is not automatically north.</p>
      <div className="guide-orientation">
        <label>Orientation<select onChange={(event) => setDirection(event.target.value as NorthDirection)} value={direction}>{NORTH_DIRECTIONS.map((value) => <option key={value} value={value}>{orientationLabels[value]}</option>)}</select></label>
        <div className={'orientation-preview north-' + direction} aria-label={orientationLabels[direction]}><b>N</b><i>↑</i><span>0,0</span><small>x →<br />y ↓</small></div>
      </div>
      <p className="helper-text">Leave orientation unassigned until it is directly confirmed.</p>
      <GuideFooter />
    </>
  );
}

function InformationStep() {
  return (
    <>
      <p>Enter only information observed directly. Optional values should remain unknown when they cannot be confirmed.</p>
      <GuideMetadataEditor />
      <GuideFooter />
    </>
  );
}

function BuildingsStep() {
  const town = useTownStore((state) => state.town);
  const summary = summarizeBuildingInventory(town.expectedBuildingInventory, town.placedBuildings);
  const totals = calculateBuildingInventoryTotals(summary);
  const view = useInterfaceStore((state) => state.preferredView);
  const setView = useInterfaceStore((state) => state.setPreferredView);
  return (
    <>
      <p>Select a building, then click its {view === 'isometric' ? 'isometric tile' : 'square grid tile'} on the map. Both views edit the same authoritative town.</p>
      <div className="guide-summary-strip"><span><strong>{totals.placed}</strong> placed</span><span className={totals.missing ? 'attention' : ''}><strong>{totals.missing}</strong> missing</span></div>
      {totals.missing > 0 && <p className="inline-warning" role="status">Capture is incomplete: {totals.missing} expected building{totals.missing === 1 ? '' : 's'} still missing. You can continue and return later.</p>}
      <ul className="guide-checklist">{summary.map((item) => <li className={'status-' + item.status} key={item.definitionId}><span>{item.status === 'complete' ? '✓' : '○'}</span><strong>{item.name}</strong><small>{item.placedQuantity}/{item.expectedQuantity}</small></li>)}</ul>
      <div className="guide-action-grid"><button onClick={() => focusPanel('building-palette')} type="button">Open building palette</button><button onClick={() => setView(view === 'isometric' ? 'technical-grid' : 'isometric')} type="button">Switch to {view === 'isometric' ? 'Technical Grid' : 'Isometric'}</button></div>
      <GuideFooter />
    </>
  );
}

function FeaturesStep() {
  const view = useInterfaceStore((state) => state.preferredView);
  return (
    <>
      <p>Place Road, Tree, Rock, Pond, Mountain or cliff, Shoreline or map edge, and Empty ground annotations on the active {view === 'isometric' ? 'isometric' : 'technical grid'} view.</p>
      <div className="info-callout">These are visual reconstruction annotations only. They have no mechanics attached.</div>
      <button onClick={() => focusPanel('natural-feature-palette')} type="button">Open natural-feature palette</button>
      <GuideFooter />
    </>
  );
}

export interface GuideReview {
  readonly referenceCount: number;
  readonly placedBuildings: number;
  readonly naturalFeatures: number;
  readonly missingBuildings: number;
  readonly excessBuildings: number;
  readonly tileCount: number;
  readonly warnings: readonly string[];
}

export const buildGuideReview = (
  town: ReturnType<typeof useTownStore.getState>['town'],
  referenceCount: number,
  saveStatus: ReturnType<typeof useTownStore.getState>['saveStatus'],
): GuideReview => {
  const totals = calculateBuildingInventoryTotals(summarizeBuildingInventory(town.expectedBuildingInventory, town.placedBuildings));
  const warnings: string[] = [];
  if (town.coordinateSettings.northDirection === 'unassigned') warnings.push('Orientation is not assigned.');
  if (totals.missing > 0) warnings.push(`${totals.missing} expected building${totals.missing === 1 ? ' is' : 's are'} still missing.`);
  if (saveStatus === 'idle') warnings.push('Authoritative town changes have not been saved this session.');
  return { referenceCount, placedBuildings: town.placedBuildings.length, naturalFeatures: town.naturalFeatures.length, missingBuildings: totals.missing, excessBuildings: totals.excess, tileCount: town.map.tiles.length, warnings };
};

function ReviewStep() {
  const town = useTownStore((state) => state.town);
  const saveStatus = useTownStore((state) => state.saveStatus);
  const { images } = useReferenceImages();
  const review = buildGuideReview(town, images.length, saveStatus);
  const known = [['Fuel', town.metadata.fuel], ['Wood', town.metadata.wood], ['Wheat', town.metadata.wheat]] as const;
  return (
    <>
      <div className="review-grid">
        <div><span>Map</span><strong>{town.map.width}×{town.map.height} · {review.tileCount} tiles</strong><button onClick={() => useCaptureGuideStore.getState().goToStep(2)} type="button">Edit</button></div>
        <div><span>Orientation</span><strong>{orientationLabels[town.coordinateSettings.northDirection]}</strong><button onClick={() => useCaptureGuideStore.getState().goToStep(3)} type="button">Edit</button></div>
        <div><span>References</span><strong>{review.referenceCount}</strong><button onClick={() => useCaptureGuideStore.getState().goToStep(1)} type="button">Edit</button></div>
        <div><span>Buildings</span><strong>{review.placedBuildings} placed · {review.missingBuildings} missing · {review.excessBuildings} excess</strong><button onClick={() => useCaptureGuideStore.getState().goToStep(5)} type="button">Edit</button></div>
        <div><span>Natural features</span><strong>{review.naturalFeatures}</strong><button onClick={() => useCaptureGuideStore.getState().goToStep(6)} type="button">Edit</button></div>
        <div><span>Cash</span><strong>{town.metadata.cash}</strong><button onClick={() => useCaptureGuideStore.getState().goToStep(4)} type="button">Edit</button></div>
      </div>
      <p className="known-inventory">Known inventory: {known.map(([name, value]) => `${name} ${value ?? 'unknown'}`).join(' · ')}</p>
      <p className={'save-state ' + (saveStatus === 'idle' ? 'unsaved' : '')}>Save status: {saveStatus === 'idle' ? 'Unsaved changes' : saveStatus}</p>
      <div className="validation-warnings"><strong>Validation warnings</strong>{review.warnings.length ? <ul>{review.warnings.map((warning) => <li key={warning}>{warning}</li>)}</ul> : <p>No setup warnings.</p>}</div>
      <GuideFooter />
    </>
  );
}

function SaveStep() {
  const town = useTownStore((state) => state.town);
  const saveLocal = useTownStore((state) => state.saveLocal);
  const finish = useCaptureGuideStore((state) => state.finish);
  return (
    <>
      <p><strong>Save locally</strong> stores the authoritative state in this browser. <strong>Export JSON</strong> creates a user-controlled local backup file.</p>
      <p className="privacy-note">Reference screenshots and capture-guide progress are not included.</p>
      <div className="guide-action-grid"><button className="primary-button" onClick={saveLocal} type="button">Save locally</button><button onClick={() => downloadTownFile(town)} type="button">Export JSON</button></div>
      <div className="finish-callout"><strong>Ready to leave the walkthrough?</strong><span>This does not mark the town reconstruction complete. You can resume or restart the guide later.</span></div>
      <GuideFooter><button className="primary-button" onClick={finish} type="button">Finish guided setup</button></GuideFooter>
    </>
  );
}

const stepContent = [ReferenceStep, MapSizeStep, OrientationStep, InformationStep, BuildingsStep, FeaturesStep, ReviewStep, SaveStep] as const;

export function CaptureGuide() {
  const hasStoredState = useCaptureGuideStore((state) => state.hasStoredState);
  const status = useCaptureGuideStore((state) => state.status);
  const step = useCaptureGuideStore((state) => state.currentStep);
  const start = useCaptureGuideStore((state) => state.start);
  const dismiss = useCaptureGuideStore((state) => state.dismiss);
  const restart = useCaptureGuideStore((state) => state.restart);
  const StepContent = stepContent[step - 1];
  const preferredView = useInterfaceStore((state) => state.preferredView);

  return (
    <>
      {!hasStoredState && status === 'not-started' && (
        <section className="welcome-card" aria-label="Welcome to Current Town Capture">
          <span className="eyebrow">Welcome</span>
          <h2>Reconstruct your current town</h2>
          <p>Start with the standard {STANDARD_TOWNSTAR_BOARD_LABEL} board and follow eight short steps, or use the editor directly. Nothing is uploaded.</p>
          <div className="guide-action-grid"><button className="primary-button" onClick={start} type="button">Capture My Town</button><button onClick={dismiss} type="button">Explore manually</button></div>
          <small>Town data stays in this browser. Reference screenshots stay only for this session.</small>
        </section>
      )}
      {status === 'active' && (
        <aside className="capture-guide" aria-label="Capture My Town guide">
          <div className="overlay-heading">
            <div><span className="eyebrow">Step {step} of 8 · {preferredView === 'isometric' ? 'Isometric' : 'Technical Grid'}</span><h2>{CAPTURE_GUIDE_STEPS[step - 1]}</h2></div>
            <div className="overlay-actions"><button onClick={restart} title="Restart guide without resetting the town" type="button">Restart Guide</button><button aria-label="Dismiss guide" onClick={dismiss} type="button">×</button></div>
          </div>
          <div className="guide-progress" aria-label={`Guide progress: step ${step} of 8`}>{CAPTURE_GUIDE_STEPS.map((label, index) => <button aria-label={`Go to step ${index + 1}: ${label}`} className={index + 1 === step ? 'active' : ''} key={label} onClick={() => useCaptureGuideStore.getState().goToStep(index + 1)} title={label} type="button">{index + 1}</button>)}</div>
          <div className="guide-body"><StepContent /></div>
        </aside>
      )}
    </>
  );
}
