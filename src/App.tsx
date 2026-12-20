import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Bookmark,
  Calendar,
  Check,
  ChevronDown,
  Clapperboard,
  Film,
  Globe,
  Layers,
  Menu,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Plug,
  Radar,
  Scissors,
  Send,
  Share2,
  SlidersHorizontal,
  Sparkles,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { StudioView } from './components/StudioView';
import { InfluencerView } from './components/InfluencerView';
import { CopyEngineView } from './components/CopyEngineView';
import { FactoryView } from './components/FactoryView';
import { CreatorsView } from './components/CreatorsView';
import { ResearchView } from './components/ResearchView';
import { TrackerView } from './components/TrackerView';
import { ConnectionsView } from './components/ConnectionsView';
import { ExportDrawer } from './components/ExportDrawer';
import { VideoEditorView } from './components/VideoEditorView';
import { AutoPublisherView } from './components/AutoPublisherView';
import { AdSpyView } from './components/AdSpyView';
import { apiRequest } from './lib/api';
import { BUILTIN_NIGERIAN_CREATORS } from './lib/creatorCast';
import type {
  CreatorPersona,
  EditorBrandKit,
  EditorJob,
  FormatBlueprint,
  InfraConfig,
  MediaAsset,
  PublishJob,
  ResearchAd,
  SceneItem,
  StudioDraft,
  TopAppMode,
  TrackerEntry,
  UrlCopyVariation,
  UrlScanResult,
  VideoBatch,
} from './types/ugc';

type WorkspaceTab =
  | 'create'
  | 'influencer'
  | 'website'
  | 'queue'
  | 'creators'
  | 'results'
  | 'connections';

type SpyTab = 'search' | 'library' | 'connections';
type EditorTab = 'all' | 'job' | 'brand-kit' | 'outputs' | 'connections';
type PublisherTab = 'all' | 'compose' | 'channels' | 'queue' | 'connections';

const MODE_ITEMS: Array<{
  id: TopAppMode;
  label: string;
  badge: string;
  menuTitle: string;
  icon: typeof Sparkles;
}> = [
  { id: 'spy', label: 'Ad Spy', badge: 'Stage 0', menuTitle: 'Ad Spy Menu', icon: Radar },
  {
    id: 'factory',
    label: 'AI Video Factory',
    badge: 'Mode A',
    menuTitle: 'Video Factory',
    icon: Film,
  },
  {
    id: 'editor',
    label: 'Video Editor',
    badge: 'Mode B',
    menuTitle: 'Video Editor',
    icon: Clapperboard,
  },
  {
    id: 'publisher',
    label: 'Auto-Publisher',
    badge: 'Mode C',
    menuTitle: 'Auto-Publisher',
    icon: Calendar,
  },
];

const DEFAULT_CREATOR = BUILTIN_NIGERIAN_CREATORS[0];

const INITIAL_DRAFT: StudioDraft = {
  creatorId: DEFAULT_CREATOR.id,
  avatarUrl: DEFAULT_CREATOR.avatarUrl,
  identity: DEFAULT_CREATOR.identity,
  wardrobe: DEFAULT_CREATOR.wardrobe,
  voiceStyle: DEFAULT_CREATOR.voiceStyle,
  voiceName: DEFAULT_CREATOR.voiceName,
  product: '',
  productDetails: '',
  setting: DEFAULT_CREATOR.setting,
  shotType: 'front camera selfie, arm extended out of frame',
  emotion: 'calm, trustworthy, conversational Nigerian delivery',
  adBeat: 'Doctor Authority',
  cameraTag: '/handheld',
  spokenLine: '',
  actionB: '',
  surfaceB: '',
  actionC: '',
  useVideoReadyClean: true,
  contentMode: 'branded-ad',
  visualStyle: 'photoreal-ugc',
};

const DEFAULT_INFRA: InfraConfig = {
  vastServers: 6,
  gpuModel: 'L40S 48GB',
  promptExpander: 'Qwen 4.0 / HappyWan',
  videoEngine: 'MiniMax H3 (Vast.ai GPU)',
  vpsEditor: 'VPS Qwen 4 + Faster-Whisper + FFmpeg',
  loudnormTarget: '-14 LUFS',
  cropBottom8Pct: true,
  captionStyle: 'Bold mobile-safe white + lime highlight',
  musicDuckDb: -18,
  cloudDelivery: 'Cloudflare R2',
  outputBucketPath: 'r2://adfoundry-renders/ng-ugc/',
};

const NAV_ITEMS: Array<{
  id: WorkspaceTab;
  label: string;
  icon: typeof Sparkles;
}> = [
  { id: 'create', label: 'Create', icon: Sparkles },
  { id: 'influencer', label: 'Influencer', icon: UserCheck },
  { id: 'website', label: 'Website to Ads', icon: Globe },
  { id: 'queue', label: 'Video Queue', icon: Layers },
  { id: 'creators', label: 'Creators', icon: Users },
  { id: 'results', label: 'Results', icon: BarChart3 },
  { id: 'connections', label: 'Connections & API', icon: Plug },
];

const TAB_PATHS: Record<WorkspaceTab, string> = {
  create: '/create',
  influencer: '/influencer',
  website: '/website-to-ads',
  queue: '/video-queue',
  creators: '/creators',
  results: '/results',
  connections: '/connections',
};

const SPY_PATHS: Record<SpyTab, string> = {
  search: '/spy',
  library: '/spy/library',
  connections: '/spy/connections',
};

const EDITOR_PATHS: Record<EditorTab, string> = {
  all: '/editor',
  job: '/editor/job',
  'brand-kit': '/editor/brand-kit',
  outputs: '/editor/outputs',
  connections: '/editor/connections',
};

const PUBLISHER_PATHS: Record<PublisherTab, string> = {
  all: '/publisher',
  compose: '/publisher/compose',
  channels: '/publisher/channels',
  queue: '/publisher/queue',
  connections: '/publisher/connections',
};

function parseRouteFromLocation(): {
  topMode: TopAppMode;
  tab: WorkspaceTab;
  spyTab: SpyTab;
  editorTab: EditorTab;
  publisherTab: PublisherTab;
  resultsSubtab: 'tracker' | 'spy';
} {
  const path = window.location.pathname.toLowerCase().replace(/\/+$/, '') || '/';
  const base = {
    tab: 'create' as WorkspaceTab,
    spyTab: 'search' as SpyTab,
    editorTab: 'all' as EditorTab,
    publisherTab: 'all' as PublisherTab,
    resultsSubtab: 'tracker' as 'tracker' | 'spy',
  };
  if (path === '/spy/library') return { ...base, topMode: 'spy', spyTab: 'library' };
  if (path === '/spy/connections') return { ...base, topMode: 'spy', spyTab: 'connections' };
  if (path === '/spy') return { ...base, topMode: 'spy', spyTab: 'search' };
  if (path === '/editor/job') return { ...base, topMode: 'editor', editorTab: 'job' };
  if (path === '/editor/brand-kit') return { ...base, topMode: 'editor', editorTab: 'brand-kit' };
  if (path === '/editor/outputs') return { ...base, topMode: 'editor', editorTab: 'outputs' };
  if (path === '/editor/connections') return { ...base, topMode: 'editor', editorTab: 'connections' };
  if (path === '/editor') return { ...base, topMode: 'editor', editorTab: 'all' };
  if (path === '/publisher/compose') return { ...base, topMode: 'publisher', publisherTab: 'compose' };
  if (path === '/publisher/channels') return { ...base, topMode: 'publisher', publisherTab: 'channels' };
  if (path === '/publisher/queue') return { ...base, topMode: 'publisher', publisherTab: 'queue' };
  if (path === '/publisher/connections') return { ...base, topMode: 'publisher', publisherTab: 'connections' };
  if (path === '/publisher') return { ...base, topMode: 'publisher', publisherTab: 'all' };
  if (path === '/influencer') return { ...base, topMode: 'factory', tab: 'influencer' };
  if (path === '/website-to-ads') return { ...base, topMode: 'factory', tab: 'website' };
  if (path === '/video-queue') return { ...base, topMode: 'factory', tab: 'queue' };
  if (path === '/creators') return { ...base, topMode: 'factory', tab: 'creators' };
  if (path === '/results/spy') return { ...base, topMode: 'factory', tab: 'results', resultsSubtab: 'spy' };
  if (path === '/results') return { ...base, topMode: 'factory', tab: 'results' };
  if (path === '/connections') return { ...base, topMode: 'factory', tab: 'connections' };
  return { ...base, topMode: 'factory', tab: 'create' };
}

export default function App() {
  const initialRoute = useMemo(() => parseRouteFromLocation(), []);
  const [topMode, setTopMode] = useState<TopAppMode>(initialRoute.topMode);
  const [tab, setTab] = useState<WorkspaceTab>(initialRoute.tab);
  const [spyTab, setSpyTab] = useState<SpyTab>(initialRoute.spyTab);
  const [editorTab, setEditorTab] = useState<EditorTab>(initialRoute.editorTab);
  const [publisherTab, setPublisherTab] = useState<PublisherTab>(initialRoute.publisherTab);
  const [resultsSubtab, setResultsSubtab] = useState<'tracker' | 'spy'>(
    initialRoute.resultsSubtab
  );
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [modeMenuOpen, setModeMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<string | null>(null);

  const [ads, setAds] = useState<ResearchAd[]>([]);
  const [savedCreators, setSavedCreators] = useState<CreatorPersona[]>([]);
  const [batches, setBatches] = useState<VideoBatch[]>([]);
  const [urlScans, setUrlScans] = useState<UrlScanResult[]>([]);
  const [infra, setInfra] = useState<InfraConfig>(DEFAULT_INFRA);
  const [lastWatchdogAt, setLastWatchdogAt] = useState<string | null>(null);
  const [tracker, setTracker] = useState<TrackerEntry[]>([]);
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);
  const [editorJobs, setEditorJobs] = useState<EditorJob[]>([]);
  const [brandKits, setBrandKits] = useState<EditorBrandKit[]>([]);
  const [publishJobs, setPublishJobs] = useState<PublishJob[]>([]);
  const [prefillPublishAsset, setPrefillPublishAsset] = useState<{
    videoUrl: string;
    thumbUrl?: string;
    title?: string;
  } | null>(null);
  const [draft, setDraft] = useState<StudioDraft>(INITIAL_DRAFT);
  const [focusBatchId, setFocusBatchId] = useState<string | undefined>(undefined);
  const [prefillScanUrl, setPrefillScanUrl] = useState<string | undefined>(undefined);

  const creators = useMemo(
    () => [...BUILTIN_NIGERIAN_CREATORS, ...savedCreators],
    [savedCreators]
  );

  const activeQueueCount = useMemo(
    () =>
      batches.reduce(
        (sum, b) => sum + b.scenes.filter((s) => s.stage !== 'READY' && s.stage !== 'DLQ').length,
        0
      ),
    [batches]
  );

  const loadAll = useCallback(async () => {
    try {
      const [
        resAds,
        resCreators,
        resBatches,
        resTracker,
        resScans,
        resInfra,
        resMedia,
        resEditorJobs,
        resBrandKits,
        resPublishJobs,
      ] = await Promise.all([
        apiRequest<{ items: ResearchAd[] }>('/api/research'),
        apiRequest<{ items: CreatorPersona[] }>('/api/creators'),
        apiRequest<{ items: VideoBatch[]; lastWatchdogAt: string | null }>('/api/batches'),
        apiRequest<{ items: TrackerEntry[] }>('/api/tracker'),
        apiRequest<{ items: UrlScanResult[] }>('/api/url-scans'),
        apiRequest<{ infra: InfraConfig }>('/api/infra'),
        apiRequest<{ items: MediaAsset[] }>('/api/media').catch(() => ({
          items: [] as MediaAsset[],
        })),
        apiRequest<{ items: EditorJob[] }>('/api/editor/jobs').catch(() => ({
          items: [] as EditorJob[],
        })),
        apiRequest<{ items: EditorBrandKit[] }>('/api/editor/brand-kits').catch(() => ({
          items: [] as EditorBrandKit[],
        })),
        apiRequest<{ items: PublishJob[] }>('/api/publish/jobs').catch(() => ({
          items: [] as PublishJob[],
        })),
      ]);
      setAds(resAds.items);
      setSavedCreators(resCreators.items);
      setBatches(resBatches.items);
      setLastWatchdogAt(resBatches.lastWatchdogAt);
      setTracker(resTracker.items);
      setUrlScans(resScans.items);
      setMediaAssets(resMedia.items || []);
      setEditorJobs(resEditorJobs.items || []);
      setBrandKits(resBrandKits.items || []);
      setPublishJobs(resPublishJobs.items || []);
      if (resInfra.infra) setInfra(resInfra.infra);
    } catch (err) {
      setBanner(err instanceof Error ? err.message : 'Unable to reach server');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    const onPopState = () => {
      const next = parseRouteFromLocation();
      setTopMode(next.topMode);
      setTab(next.tab);
      setSpyTab(next.spyTab);
      setEditorTab(next.editorTab);
      setPublisherTab(next.publisherTab);
      setResultsSubtab(next.resultsSubtab);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  function navigateMode(nextMode: TopAppMode) {
    setTopMode(nextMode);
    setMobileMenuOpen(false);
    const targetPath =
      nextMode === 'spy'
        ? SPY_PATHS[spyTab]
        : nextMode === 'editor'
          ? EDITOR_PATHS[editorTab]
          : nextMode === 'publisher'
            ? PUBLISHER_PATHS[publisherTab]
            : tab === 'results' && resultsSubtab === 'spy'
              ? '/results/spy'
              : TAB_PATHS[tab];
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
  }

  function navigateSpyTab(next: SpyTab) {
    setTopMode('spy');
    setSpyTab(next);
    setMobileMenuOpen(false);
    const targetPath = SPY_PATHS[next];
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
  }

  function navigateEditorTab(next: EditorTab) {
    setTopMode('editor');
    setEditorTab(next);
    setMobileMenuOpen(false);
    const targetPath = EDITOR_PATHS[next];
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
  }

  function navigatePublisherTab(next: PublisherTab) {
    setTopMode('publisher');
    setPublisherTab(next);
    setMobileMenuOpen(false);
    const targetPath = PUBLISHER_PATHS[next];
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
  }

  function navigateTo(next: WorkspaceTab, subtab?: 'tracker' | 'spy') {
    setTopMode('factory');
    setTab(next);
    if (subtab) setResultsSubtab(subtab);
    setMobileMenuOpen(false);
    const targetPath =
      next === 'results' && (subtab ?? resultsSubtab) === 'spy'
        ? '/results/spy'
        : TAB_PATHS[next];
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
  }

  function applyCreatorToDraft(creator: CreatorPersona) {
    const activeWardrobe = creator.activeWardrobeId
      ? creator.wardrobeCloset?.find((w) => w.id === creator.activeWardrobeId)
      : undefined;
    setDraft((prev) => ({
      ...prev,
      creatorId: creator.id,
      avatarUrl: creator.avatarUrl,
      identity: creator.identity,
      wardrobe: activeWardrobe?.description || creator.wardrobe,
      setting: creator.setting,
      voiceStyle: creator.voiceStyle,
      voiceName: creator.voiceName,
    }));
  }

  function handleCloneToStudio(ad: ResearchAd) {
    setDraft((prev) => ({
      ...prev,
      product: prev.product || ad.brand,
      spokenLine: ad.hook,
      adBeat: ad.format,
    }));
    navigateTo('create');
  }

  function handleCloneBlueprintToFactory(ad: ResearchAd, blueprint?: FormatBlueprint) {
    const blueprintPrompt = blueprint
      ? [
          `Hook Device: ${blueprint.hookDevice}`,
          `Scene Durations: ${blueprint.sceneDurations.join(', ')}`,
          `Camera Angles: ${blueprint.cameraAngles.join(', ')}`,
          `Visual Proof: ${blueprint.visualProofStyle}`,
          `CTA Timing: ${blueprint.ctaTiming}`,
          `Pacing: ${blueprint.pacingNotes}`,
        ].join(' | ')
      : undefined;

    const firstCam = blueprint?.cameraAngles?.[0];
    setDraft((prev) => ({
      ...prev,
      product: prev.product || ad.brand,
      spokenLine: ad.hook || ad.transcript || prev.spokenLine,
      adBeat: ad.format || prev.adBeat,
      cameraTag: firstCam && firstCam.startsWith('/') ? firstCam : prev.cameraTag,
      customStylePrompt: blueprintPrompt || prev.customStylePrompt,
    }));
    navigateTo('create');
  }

  function handleOpenCopyInStudio(copy: UrlCopyVariation, productTitle: string) {
    setDraft((prev) => ({
      ...prev,
      product: productTitle || prev.product,
      spokenLine: copy.script || copy.hook,
      adBeat: copy.format,
      cameraTag: copy.cameraAngle.startsWith('/') ? copy.cameraAngle : prev.cameraTag,
    }));
    navigateTo('create');
  }

  function handleBatchCreated(batch: VideoBatch) {
    setFocusBatchId(batch.id);
    loadAll();
    navigateTo('queue');
  }

  async function handleLogSceneToTracker(scene: SceneItem) {
    try {
      await apiRequest('/api/tracker', {
        method: 'POST',
        body: JSON.stringify({
          date: new Date().toISOString().slice(0, 10),
          hook: scene.hookLine,
          format: scene.videoStyle || 'Talking Head',
          platform: 'TikTok',
          views: 0,
          status: 'Testing',
        }),
      });
      await loadAll();
      setResultsSubtab('tracker');
      navigateTo('results');
    } catch (err) {
      setBanner(err instanceof Error ? err.message : 'Could not log video to results');
    }
  }

  function handleRemakeWinner(entry: TrackerEntry) {
    setDraft((prev) => ({
      ...prev,
      spokenLine: entry.hook,
      adBeat: entry.format,
    }));
    navigateTo('create');
  }

  function renderSidebarContent(isMobile = false) {
    const collapsed = !isMobile && sidebarCollapsed;
    return (
      <div className="flex h-full flex-col justify-between bg-[#101311] border-r border-white/[0.08]">
        <div>
          {/* Brand + Collapse Toggle */}
          <div
            className={`flex h-14 items-center border-b border-white/[0.08] px-4 ${
              collapsed ? 'justify-center' : 'justify-between'
            }`}
          >
            {!collapsed && (
              <button
                type="button"
                onClick={() => navigateTo('create')}
                className="flex items-center gap-2 font-display text-base font-bold tracking-tight text-[#F4F3ED]"
              >
                <span className="h-2.5 w-2.5 rounded-sm bg-[#DFFF00]" />
                AdFoundry
              </button>
            )}

            {isMobile ? (
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-[#949C97] hover:bg-white/[0.06] hover:text-[#F4F3ED]"
                aria-label="Close navigation menu"
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setSidebarCollapsed((v) => !v)}
                className="rounded-lg p-1.5 text-[#949C97] hover:bg-white/[0.06] hover:text-[#F4F3ED]"
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                {collapsed ? (
                  <PanelLeftOpen className="h-4 w-4" />
                ) : (
                  <PanelLeftClose className="h-4 w-4" />
                )}
              </button>
            )}
          </div>

          {/* Mode Switcher Dropdown at Top of Side Navigation */}
          <div className="relative border-b border-white/[0.08] p-2.5">
            {!collapsed && (
              <div className="mb-1.5 px-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#949C97]">
                Workspace Mode
              </div>
            )}
            {(() => {
              const activeMode = MODE_ITEMS.find((m) => m.id === topMode) ?? MODE_ITEMS[1];
              const ActiveIcon = activeMode.icon;
              return (
                <>
                  <button
                    type="button"
                    aria-haspopup="listbox"
                    aria-expanded={modeMenuOpen}
                    onClick={() => setModeMenuOpen((v) => !v)}
                    title={collapsed ? `${activeMode.label} (${activeMode.badge})` : undefined}
                    className={`flex w-full items-center rounded-xl bg-[#DFFF00] text-xs font-semibold text-[#090B0A] shadow-sm transition-all hover:bg-[#d2f200] ${
                      collapsed ? 'justify-center px-2 py-2.5' : 'justify-between px-2.5 py-2'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <ActiveIcon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span className="truncate">{activeMode.label}</span>}
                    </span>
                    {!collapsed && (
                      <span className="flex items-center gap-1.5 shrink-0">
                        <span className="rounded-md bg-[#090B0A]/15 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-[#090B0A]">
                          {activeMode.badge}
                        </span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform duration-150 ${
                            modeMenuOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </span>
                    )}
                  </button>

                  {modeMenuOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-30"
                        onClick={() => setModeMenuOpen(false)}
                      />
                      <div
                        role="listbox"
                        aria-label="Select workspace mode"
                        className={`absolute z-40 mt-1.5 rounded-xl border border-white/[0.12] bg-[#151917] p-1.5 shadow-2xl space-y-1 ${
                          collapsed ? 'left-2.5 w-56' : 'left-2.5 right-2.5'
                        }`}
                      >
                        {MODE_ITEMS.map((mode) => {
                          const ModeIcon = mode.icon;
                          const isSelected = topMode === mode.id;
                          return (
                            <button
                              key={mode.id}
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              onClick={() => {
                                setModeMenuOpen(false);
                                navigateMode(mode.id);
                              }}
                              className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors ${
                                isSelected
                                  ? 'bg-[#DFFF00]/15 text-[#DFFF00]'
                                  : 'text-[#949C97] hover:bg-white/[0.06] hover:text-[#F4F3ED]'
                              }`}
                            >
                              <span className="flex items-center gap-2.5 min-w-0">
                                <ModeIcon className="h-4 w-4 shrink-0" />
                                <span className="truncate">{mode.label}</span>
                              </span>
                              <span className="flex items-center gap-1.5 shrink-0">
                                <span className="rounded-md bg-white/[0.06] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-[#949C97]">
                                  {mode.badge}
                                </span>
                                {isSelected && <Check className="h-3.5 w-3.5 text-[#DFFF00]" />}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                </>
              );
            })()}
          </div>

          {/* Contextual Navigation (Changes Per Active Mode) */}
          <nav className="space-y-1 p-2.5" aria-label="Mode navigation">
            {!collapsed && (
              <div className="mb-1.5 px-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#949C97]">
                {MODE_ITEMS.find((m) => m.id === topMode)?.menuTitle ?? 'Navigation'}
              </div>
            )}

            {topMode === 'spy' &&
              (
                [
                  { id: 'search' as SpyTab, label: 'Competitor Search', icon: Radar },
                  {
                    id: 'library' as SpyTab,
                    label: 'Saved Ad Library',
                    icon: Bookmark,
                    badge: ads.length,
                  },
                  { id: 'connections' as SpyTab, label: 'Connections & API', icon: Plug },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = spyTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateSpyTab(item.id)}
                    title={collapsed ? item.label : undefined}
                    className={`group flex w-full items-center rounded-xl text-sm font-medium transition-colors ${
                      collapsed ? 'justify-center px-2 py-2.5' : 'justify-between px-3 py-2.5'
                    } ${
                      active
                        ? 'bg-white/[0.1] text-[#F4F3ED] font-semibold'
                        : 'text-[#949C97] hover:bg-white/[0.05] hover:text-[#F4F3ED]'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#DFFF00]' : ''}`} />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </span>
                    {!collapsed && 'badge' in item && item.badge > 0 && (
                      <span className="font-mono text-[11px] tabular-nums text-[#DFFF00]">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}

            {topMode === 'factory' &&
              NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    title={collapsed ? item.label : undefined}
                    className={`group flex w-full items-center rounded-xl text-sm font-medium transition-colors ${
                      collapsed ? 'justify-center px-2 py-2.5' : 'justify-between px-3 py-2.5'
                    } ${
                      active
                        ? 'bg-white/[0.1] text-[#F4F3ED] font-semibold'
                        : 'text-[#949C97] hover:bg-white/[0.05] hover:text-[#F4F3ED]'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#DFFF00]' : ''}`} />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </span>

                    {!collapsed && item.id === 'queue' && activeQueueCount > 0 && (
                      <span className="font-mono text-[11px] tabular-nums text-[#DFFF00]">
                        {activeQueueCount}
                      </span>
                    )}
                  </button>
                );
              })}

            {topMode === 'editor' &&
              (
                [
                  { id: 'all' as EditorTab, label: 'Editor Workspace', icon: Clapperboard },
                  { id: 'job' as EditorTab, label: 'New Edit Job', icon: Scissors },
                  { id: 'brand-kit' as EditorTab, label: 'Brand Kit & Captions', icon: Palette },
                  {
                    id: 'outputs' as EditorTab,
                    label: 'Clips & Thumbnails',
                    icon: Film,
                    badge: editorJobs.length,
                  },
                  { id: 'connections' as EditorTab, label: 'Connections & API', icon: Plug },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = editorTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateEditorTab(item.id)}
                    title={collapsed ? item.label : undefined}
                    className={`group flex w-full items-center rounded-xl text-sm font-medium transition-colors ${
                      collapsed ? 'justify-center px-2 py-2.5' : 'justify-between px-3 py-2.5'
                    } ${
                      active
                        ? 'bg-white/[0.1] text-[#F4F3ED] font-semibold'
                        : 'text-[#949C97] hover:bg-white/[0.05] hover:text-[#F4F3ED]'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#DFFF00]' : ''}`} />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </span>
                    {!collapsed && 'badge' in item && item.badge > 0 && (
                      <span className="font-mono text-[11px] tabular-nums text-[#DFFF00]">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}

            {topMode === 'publisher' &&
              (
                [
                  { id: 'all' as PublisherTab, label: 'Publisher Overview', icon: Share2 },
                  { id: 'compose' as PublisherTab, label: 'Schedule & Publish', icon: Send },
                  { id: 'channels' as PublisherTab, label: 'Connected Channels', icon: Plug },
                  {
                    id: 'queue' as PublisherTab,
                    label: 'Publish Queue',
                    icon: Calendar,
                    badge: publishJobs.length,
                  },
                  {
                    id: 'connections' as PublisherTab,
                    label: 'Connections & API',
                    icon: SlidersHorizontal,
                  },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = publisherTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigatePublisherTab(item.id)}
                    title={collapsed ? item.label : undefined}
                    className={`group flex w-full items-center rounded-xl text-sm font-medium transition-colors ${
                      collapsed ? 'justify-center px-2 py-2.5' : 'justify-between px-3 py-2.5'
                    } ${
                      active
                        ? 'bg-white/[0.1] text-[#F4F3ED] font-semibold'
                        : 'text-[#949C97] hover:bg-white/[0.05] hover:text-[#F4F3ED]'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#DFFF00]' : ''}`} />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </span>
                    {!collapsed && 'badge' in item && item.badge > 0 && (
                      <span className="font-mono text-[11px] tabular-nums text-[#DFFF00]">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
          </nav>
        </div>

        {/* Bottom Quiet Settings Button (Hides all technical config here) */}
        <div className="border-t border-white/[0.08] p-2.5">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setSettingsOpen(true);
            }}
            title={collapsed ? 'Server Settings' : undefined}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium text-[#949C97] hover:bg-white/[0.05] hover:text-[#F4F3ED] transition-colors ${
              collapsed ? 'justify-center px-2' : ''
            }`}
          >
            <SlidersHorizontal className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Server Settings</span>}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#090B0A] text-[#F4F3ED] flex flex-col md:flex-row">
      {/* Desktop Collapsible Left Sidebar (Always visible with Mode Switcher + Contextual Nav) */}
      <aside
        className={`hidden md:block shrink-0 sticky top-0 h-screen transition-[width] duration-200 ${
          sidebarCollapsed ? 'w-[68px]' : 'w-60'
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Top Bar with Hamburger */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-white/[0.08] bg-[#090B0A]/95 px-4 backdrop-blur-md md:hidden">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="rounded-lg p-1.5 text-[#F4F3ED] hover:bg-white/[0.06]"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => navigateTo('create')}
            className="flex items-center gap-2 font-display text-base font-bold tracking-tight text-[#F4F3ED]"
          >
            <span className="h-2.5 w-2.5 rounded-sm bg-[#DFFF00]" />
            AdFoundry
          </button>
        </div>

        <span className="rounded-md bg-[#DFFF00]/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#DFFF00]">
          {MODE_ITEMS.find((m) => m.id === topMode)?.label}
        </span>
      </header>

      {/* Mobile Slide-Out Sidebar Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex md:hidden bg-black/70 backdrop-blur-[2px]"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="h-full w-64 max-w-[82vw]" onClick={(e) => e.stopPropagation()}>
            {renderSidebarContent(true)}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <div className="mx-auto max-w-6xl">
          {banner && (
            <div className="mb-6 flex items-center justify-between rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-200">
              <span>{banner}</span>
              <button
                type="button"
                onClick={() => setBanner(null)}
                className="font-medium underline"
              >
                Dismiss
              </button>
            </div>
          )}

          {loading ? (
            <div className="space-y-4">
              <div className="h-8 w-48 animate-pulse rounded-lg bg-white/[0.06]" />
              <div className="h-72 w-full animate-pulse rounded-2xl border border-white/[0.08] bg-[#151917]" />
            </div>
          ) : topMode === 'spy' ? (
            spyTab === 'library' ? (
              <ResearchView
                ads={ads}
                onChange={loadAll}
                onCloneToStudio={handleCloneToStudio}
              />
            ) : spyTab === 'connections' ? (
              <ConnectionsView
                infra={infra}
                onInfraChange={loadAll}
                lastWatchdogAt={lastWatchdogAt}
              />
            ) : (
              <AdSpyView
                ads={ads}
                onAdsChange={loadAll}
                onCloneBlueprintToFactory={handleCloneBlueprintToFactory}
              />
            )
          ) : topMode === 'editor' ? (
            editorTab === 'connections' ? (
              <ConnectionsView
                infra={infra}
                onInfraChange={loadAll}
                lastWatchdogAt={lastWatchdogAt}
              />
            ) : (
              <VideoEditorView
                onCreateAd={() => navigateTo('create')}
                brandKits={brandKits}
                jobs={editorJobs}
                activeSection={editorTab}
                onRefresh={loadAll}
                onSendToPublisher={(videoUrl, thumbUrl, title) => {
                  setPrefillPublishAsset({ videoUrl, thumbUrl, title });
                  navigatePublisherTab('compose');
                }}
              />
            )
          ) : topMode === 'publisher' ? (
            publisherTab === 'connections' ? (
              <ConnectionsView
                infra={infra}
                onInfraChange={loadAll}
                lastWatchdogAt={lastWatchdogAt}
              />
            ) : (
              <AutoPublisherView
                batches={batches}
                editorJobs={editorJobs}
                activeSection={publisherTab}
                prefillAsset={prefillPublishAsset}
                publishJobs={publishJobs}
                onRefresh={loadAll}
              />
            )
          ) : (
            <>
              {tab === 'create' && (
                <StudioView
                  creators={creators}
                  draft={draft}
                  infra={infra}
                  mediaAssets={mediaAssets}
                  onDraftChange={setDraft}
                  onCreatorsChange={loadAll}
                  onMediaChange={loadAll}
                  onBatchCreated={handleBatchCreated}
                  onOpenWebsiteScanner={(url) => {
                    if (url) setPrefillScanUrl(url);
                    navigateTo('website');
                  }}
                  onOpenCreatorsGallery={() => navigateTo('creators')}
                />
              )}

              {tab === 'influencer' && (
                <InfluencerView
                  creators={creators}
                  infra={infra}
                  mediaAssets={mediaAssets}
                  onCreatorsChange={loadAll}
                  onBatchCreated={handleBatchCreated}
                />
              )}

              {tab === 'website' && (
                <CopyEngineView
                  scans={urlScans}
                  creators={creators}
                  infra={infra}
                  initialUrl={prefillScanUrl}
                  onScanSaved={loadAll}
                  onOpenCopyInStudio={handleOpenCopyInStudio}
                  onBatchCreated={handleBatchCreated}
                />
              )}

              {tab === 'queue' && (
                <FactoryView
                  batches={batches}
                  creators={creators}
                  infra={infra}
                  mediaAssets={mediaAssets}
                  lastWatchdogAt={lastWatchdogAt}
                  initialDraft={draft}
                  initialSelectedBatchId={focusBatchId}
                  onChange={loadAll}
                  onMediaChange={loadAll}
                  onLogToTracker={handleLogSceneToTracker}
                />
              )}

              {tab === 'creators' && (
                <CreatorsView
                  creators={creators}
                  activeCreatorId={draft.creatorId}
                  onSelectCreator={applyCreatorToDraft}
                  onUseInStudio={(creator) => {
                    applyCreatorToDraft(creator);
                    navigateTo('create');
                  }}
                  onCreatorsChange={loadAll}
                />
              )}

              {tab === 'results' && (
                <div className="space-y-6">
                  <div className="inline-flex items-center rounded-xl border border-white/[0.08] bg-[#151917] p-1">
                    <button
                      type="button"
                      onClick={() => navigateTo('results', 'tracker')}
                      className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                        resultsSubtab === 'tracker'
                          ? 'bg-[#DFFF00] text-[#090B0A] font-semibold'
                          : 'text-[#949C97] hover:text-[#F4F3ED]'
                      }`}
                    >
                      Ad Performance
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTo('results', 'spy')}
                      className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                        resultsSubtab === 'spy'
                          ? 'bg-[#DFFF00] text-[#090B0A] font-semibold'
                          : 'text-[#949C97] hover:text-[#F4F3ED]'
                      }`}
                    >
                      Saved Competitor Ads
                    </button>
                  </div>

                  {resultsSubtab === 'tracker' ? (
                    <TrackerView
                      entries={tracker}
                      onChange={loadAll}
                      onRemakeWinner={handleRemakeWinner}
                    />
                  ) : (
                    <ResearchView
                      ads={ads}
                      onChange={loadAll}
                      onCloneToStudio={handleCloneToStudio}
                    />
                  )}
                </div>
              )}

              {tab === 'connections' && (
                <ConnectionsView
                  infra={infra}
                  onInfraChange={loadAll}
                  lastWatchdogAt={lastWatchdogAt}
                />
              )}
            </>
          )}
        </div>
      </main>

      <ExportDrawer
        open={settingsOpen}
        infra={infra}
        onInfraSaved={(next) => setInfra(next)}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}
