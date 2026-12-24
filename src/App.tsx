import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AspectRatio,
  CaptionSettings,
  CharacterSheet,
  ExportChecklist,
  ExportPresetId,
  Project,
  SCHEMA_VERSION,
  ScreenId,
  Scene,
  VoiceSettings,
  WorkspacePayload,
} from './types';
import {
  computeSceneSignature,
  generateCaptionsForScenes,
  makeId,
} from './utils/captions';
import { copyToClipboard } from './utils/clipboard';
import { downloadText } from './utils/exporters';
import {
  clearAppStorage,
  createBlankProject,
  createSampleProject,
  duplicateProject,
  exportBackupJson,
  loadWorkspace,
  readRawStorageValue,
  saveWorkspace,
  validateAndParseBackup,
} from './utils/storage';
import { ConfirmDialog } from './components/ConfirmDialog';
import { ManualCopyModal } from './components/ManualCopyModal';
import { StudioShell } from './components/StudioShell';
import { ToastItem, ToastStack } from './components/Toast';
import { CharacterScreen } from './screens/CharacterScreen';
import { CaptionsScreen } from './screens/CaptionsScreen';
import { ExportScreen } from './screens/ExportScreen';
import { LibraryScreen } from './screens/LibraryScreen';
import { ScenesScreen } from './screens/ScenesScreen';
import { ScriptScreen } from './screens/ScriptScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { VoiceScreen } from './screens/VoiceScreen';
import { WorkflowScreen } from './screens/WorkflowScreen';

const VALID_SCREENS: ScreenId[] = [
  'library',
  'script',
  'character',
  'scenes',
  'voice',
  'captions',
  'export',
  'workflow',
  'settings',
];

function readScreenFromHash(): ScreenId {
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  if (VALID_SCREENS.includes(hash as ScreenId)) {
    return hash as ScreenId;
  }
  return 'script';
}

interface ConfirmState {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
}

export default function App() {
  const initialLoad = useMemo(() => loadWorkspace(), []);
  const [workspace, setWorkspace] = useState<WorkspacePayload>(
    initialLoad.workspace
  );
  const [corruptLock, setCorruptLock] = useState<boolean>(initialLoad.corrupt);
  const [storageError, setStorageError] = useState<string | null>(
    initialLoad.error
  );
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>(
    initialLoad.corrupt ? 'error' : 'saved'
  );
  const [activeScreen, setActiveScreen] = useState<ScreenId>(() =>
    readScreenFromHash()
  );
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);
  const [manualCopy, setManualCopy] = useState<{
    title: string;
    text: string;
  } | null>(null);

  const hasMountedRef = useRef(false);

  // Sync hash navigation
  useEffect(() => {
    const onHashChange = () => {
      setActiveScreen(readScreenFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((screen: ScreenId) => {
    setActiveScreen(screen);
    if (window.location.hash !== `#${screen}`) {
      window.location.hash = `#${screen}`;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const notify = useCallback(
    (message: string, kind: 'success' | 'warning' | 'info' = 'info') => {
      const id = makeId('toast');
      setToasts((prev) => [...prev.slice(-3), { id, message, kind }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Debounced 500ms autosave; never overwrite corrupt existing storage.
  useEffect(() => {
    if (corruptLock) return;
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      // Persist initial sample project on first run so reloads keep it.
      const res = saveWorkspace(workspace);
      if (!res.ok) {
        setSaveStatus('error');
        setStorageError(res.error);
      } else {
        setSaveStatus('saved');
      }
      return;
    }

    setSaveStatus('saving');
    const timer = window.setTimeout(() => {
      const res = saveWorkspace(workspace);
      if (!res.ok) {
        setSaveStatus('error');
        setStorageError(res.error);
      } else {
        setSaveStatus('saved');
        setStorageError(null);
      }
    }, 500);

    return () => window.clearTimeout(timer);
  }, [workspace, corruptLock]);

  const activeProject = useMemo(() => {
    return (
      workspace.projects.find((p) => p.id === workspace.activeProjectId) ??
      workspace.projects[0] ??
      null
    );
  }, [workspace]);

  const updateActiveProject = useCallback(
    (updater: (project: Project) => Project) => {
      setWorkspace((prev) => {
        const targetId = prev.activeProjectId ?? prev.projects[0]?.id;
        if (!targetId) return prev;
        const now = new Date().toISOString();
        return {
          ...prev,
          projects: prev.projects.map((p) =>
            p.id === targetId ? { ...updater(p), updatedAt: now } : p
          ),
        };
      });
    },
    []
  );

  const handleCopy = useCallback(
    async (text: string, label: string) => {
      const ok = await copyToClipboard(text);
      if (ok) {
        notify(`Copied ${label}.`, 'success');
      } else {
        setManualCopy({ title: `Copy ${label}`, text });
      }
    },
    [notify]
  );

  // Project Library handlers
  const handleCreateProject = useCallback(
    (title: string, niche: string, ratio: AspectRatio) => {
      const project = createBlankProject(title);
      project.brief.niche = niche;
      project.brief.aspectRatio = ratio;
      project.exportSettings.presetId =
        ratio === '16:9' ? 'landscape' : ratio === '1:1' ? 'square' : 'tiktok';
      setCorruptLock(false);
      setWorkspace((prev) => ({
        ...prev,
        activeProjectId: project.id,
        projects: [project, ...prev.projects],
      }));
      notify(`Created "${title}".`, 'success');
      navigate('script');
    },
    [navigate, notify]
  );

  const handleOpenProject = useCallback(
    (id: string) => {
      setWorkspace((prev) => ({ ...prev, activeProjectId: id }));
      navigate('script');
    },
    [navigate]
  );

  const handleRenameProject = useCallback((id: string, newTitle: string) => {
    const now = new Date().toISOString();
    setWorkspace((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === id ? { ...p, title: newTitle, updatedAt: now } : p
      ),
    }));
  }, []);

  const handleDuplicateProject = useCallback(
    (id: string) => {
      setWorkspace((prev) => {
        const source = prev.projects.find((p) => p.id === id);
        if (!source) return prev;
        const copy = duplicateProject(source);
        return {
          ...prev,
          activeProjectId: copy.id,
          projects: [copy, ...prev.projects],
        };
      });
      notify('Project duplicated.', 'success');
    },
    [notify]
  );

  const handleDeleteProject = useCallback(
    (id: string) => {
      const target = workspace.projects.find((p) => p.id === id);
      if (!target) return;
      setConfirmState({
        title: 'Delete project?',
        message: `"${target.title}" will be permanently removed from this browser.`,
        confirmLabel: 'Delete project',
        onConfirm: () => {
          setWorkspace((prev) => {
            const nextProjects = prev.projects.filter((p) => p.id !== id);
            const nextActive =
              prev.activeProjectId === id
                ? nextProjects[0]?.id ?? null
                : prev.activeProjectId;
            return {
              ...prev,
              activeProjectId: nextActive,
              projects: nextProjects,
            };
          });
          setConfirmState(null);
          notify('Project deleted.', 'info');
        },
      });
    },
    [workspace.projects, notify]
  );

  const handleBackupAll = useCallback(() => {
    const json = exportBackupJson(workspace.projects);
    const stamp = new Date().toISOString().slice(0, 10);
    downloadText(
      json,
      `7pictures-backup-${stamp}.json`,
      'application/json;charset=utf-8'
    );
    notify('Backup JSON downloaded.', 'success');
  }, [workspace.projects, notify]);

  const handleRestoreJson = useCallback(
    (raw: string) => {
      const res = validateAndParseBackup(raw);
      if (!res.ok) {
        notify(res.error, 'warning');
        return;
      }
      setCorruptLock(false);
      setWorkspace((prev) => ({
        ...prev,
        activeProjectId: res.projects[0].id,
        projects: [...res.projects, ...prev.projects],
      }));
      notify(
        `Restored ${res.projects.length} project copy(ies) without overwriting existing work.`,
        'success'
      );
    },
    [notify]
  );

  // Script & Scene handlers
  const handleUpdateBrief = useCallback(
    (patch: Partial<Project['brief']>) => {
      updateActiveProject((p) => ({
        ...p,
        brief: { ...p.brief, ...patch },
        voice: patch.language ? { ...p.voice, language: patch.language } : p.voice,
      }));
    },
    [updateActiveProject]
  );

  const handleUpdateScript = useCallback(
    (patch: Partial<Project['script']>) => {
      updateActiveProject((p) => ({
        ...p,
        script: { ...p.script, ...patch },
      }));
    },
    [updateActiveProject]
  );

  const applyScenesAndScript = useCallback(
    (scenes: Scene[], scriptPatch: Partial<Project['script']>) => {
      updateActiveProject((p) => {
        const lines = generateCaptionsForScenes(
          scenes,
          p.captions.maxWordsPerLine
        );
        return {
          ...p,
          script: { ...p.script, ...scriptPatch },
          scenes,
          captions: {
            ...p.captions,
            lines,
            manuallyEdited: false,
            sceneSignature: computeSceneSignature(scenes),
          },
        };
      });
      notify(`Updated script and ${scenes.length} scene(s).`, 'success');
    },
    [updateActiveProject, notify]
  );

  const handleApplyScenesFromScript = useCallback(
    (
      scenes: Scene[],
      scriptPatch: Partial<Project['script']>,
      requireConfirm: boolean
    ) => {
      if (requireConfirm) {
        setConfirmState({
          title: 'Replace existing scenes?',
          message:
            'This will replace your current scenes and regenerate captions to match the new script.',
          confirmLabel: 'Replace scenes',
          onConfirm: () => {
            applyScenesAndScript(scenes, scriptPatch);
            setConfirmState(null);
          },
        });
      } else {
        applyScenesAndScript(scenes, scriptPatch);
      }
    },
    [applyScenesAndScript]
  );

  const handleUpdateCharacter = useCallback(
    (patch: Partial<CharacterSheet>) => {
      updateActiveProject((p) => ({
        ...p,
        character: { ...p.character, ...patch },
      }));
    },
    [updateActiveProject]
  );

  const handleToggleLock = useCallback(() => {
    if (!activeProject) return;
    const nextLocked = !activeProject.character.locked;
    handleUpdateCharacter({ locked: nextLocked });
    notify(
      nextLocked
        ? 'Character locked. Lock block added to every scene prompt.'
        : 'Character unlocked. Lock block removed from scene prompts.',
      'info'
    );
  }, [activeProject, handleUpdateCharacter, notify]);

  const handleUpdateScenes = useCallback(
    (scenes: Scene[]) => {
      updateActiveProject((p) => ({
        ...p,
        scenes,
      }));
    },
    [updateActiveProject]
  );

  const handleDeleteScene = useCallback(
    (sceneId: string) => {
      if (!activeProject) return;
      const target = activeProject.scenes.find((s) => s.id === sceneId);
      setConfirmState({
        title: 'Delete scene?',
        message: `Remove "${target?.title ?? 'this scene'}" from the Scenes Board?`,
        confirmLabel: 'Delete scene',
        onConfirm: () => {
          updateActiveProject((p) => {
            const nextScenes = p.scenes
              .filter((s) => s.id !== sceneId)
              .map((s, idx) => ({ ...s, order: idx }));
            return { ...p, scenes: nextScenes };
          });
          setConfirmState(null);
          notify('Scene deleted.', 'info');
        },
      });
    },
    [activeProject, updateActiveProject, notify]
  );

  // Voice & Captions handlers
  const handleUpdateVoice = useCallback(
    (patch: Partial<VoiceSettings>) => {
      updateActiveProject((p) => ({
        ...p,
        voice: { ...p.voice, ...patch },
      }));
    },
    [updateActiveProject]
  );

  const handleUpdateCaptions = useCallback(
    (patch: Partial<CaptionSettings>) => {
      updateActiveProject((p) => ({
        ...p,
        captions: { ...p.captions, ...patch },
      }));
    },
    [updateActiveProject]
  );

  const runRegenerateCaptions = useCallback(
    (maxWords: number) => {
      updateActiveProject((p) => {
        const lines = generateCaptionsForScenes(p.scenes, maxWords);
        return {
          ...p,
          captions: {
            ...p.captions,
            maxWordsPerLine: maxWords,
            lines,
            manuallyEdited: false,
            sceneSignature: computeSceneSignature(p.scenes),
          },
        };
      });
      notify('Captions regenerated from scenes.', 'success');
    },
    [updateActiveProject, notify]
  );

  const handleRequestRegenerateCaptions = useCallback(
    (maxWords: number) => {
      if (!activeProject) return;
      if (activeProject.captions.manuallyEdited && activeProject.captions.lines.length > 0) {
        setConfirmState({
          title: 'Regenerate captions?',
          message:
            'You edited caption lines manually. Regenerating from scenes will overwrite those manual edits.',
          confirmLabel: 'Regenerate',
          onConfirm: () => {
            runRegenerateCaptions(maxWords);
            setConfirmState(null);
          },
        });
      } else {
        runRegenerateCaptions(maxWords);
      }
    },
    [activeProject, runRegenerateCaptions]
  );

  // Export handlers
  const handleSelectPreset = useCallback(
    (presetId: ExportPresetId) => {
      updateActiveProject((p) => ({
        ...p,
        exportSettings: { ...p.exportSettings, presetId },
      }));
    },
    [updateActiveProject]
  );

  const handleApplyRatioToAllScenes = useCallback(
    (ratio: AspectRatio) => {
      updateActiveProject((p) => ({
        ...p,
        brief: { ...p.brief, aspectRatio: ratio },
        scenes: p.scenes.map((s) => ({ ...s, aspectRatio: ratio })),
      }));
      notify(`Applied ${ratio} ratio to all scenes.`, 'success');
    },
    [updateActiveProject, notify]
  );

  const handleToggleChecklist = useCallback(
    (key: keyof ExportChecklist) => {
      updateActiveProject((p) => ({
        ...p,
        exportSettings: {
          ...p.exportSettings,
          checklist: {
            ...p.exportSettings.checklist,
            [key]: !p.exportSettings.checklist[key],
          },
        },
      }));
    },
    [updateActiveProject]
  );

  // Settings handlers
  const handleDownloadRawStorage = useCallback(() => {
    const raw = readRawStorageValue();
    if (!raw) {
      notify('No raw data found under 7pvs.v1.', 'info');
      return;
    }
    downloadText(raw, '7pvs-raw-backup.txt', 'text/plain;charset=utf-8');
    notify('Downloaded raw 7pvs.v1 backup.', 'success');
  }, [notify]);

  const handleRequestClearAll = useCallback(() => {
    setConfirmState({
      title: 'Clear all local data?',
      message:
        'This deletes every project and saved reference image under 7pvs.v1 on this device and resets the studio with the sample project.',
      confirmLabel: 'Clear all data',
      onConfirm: () => {
        clearAppStorage();
        const sample = createSampleProject();
        const nextWorkspace: WorkspacePayload = {
          schemaVersion: SCHEMA_VERSION,
          activeProjectId: sample.id,
          projects: [sample],
        };
        setCorruptLock(false);
        setStorageError(null);
        setWorkspace(nextWorkspace);
        saveWorkspace(nextWorkspace);
        setSaveStatus('saved');
        setConfirmState(null);
        navigate('library');
        notify('All local data cleared.', 'info');
      },
    });
  }, [navigate, notify]);

  const renderScreen = () => {
    if (activeScreen === 'library' || (!activeProject && activeScreen !== 'workflow' && activeScreen !== 'settings')) {
      return (
        <LibraryScreen
          projects={workspace.projects}
          activeProjectId={workspace.activeProjectId}
          onOpenProject={handleOpenProject}
          onCreateProject={handleCreateProject}
          onRenameProject={handleRenameProject}
          onDuplicateProject={handleDuplicateProject}
          onDeleteProject={handleDeleteProject}
          onBackupAll={handleBackupAll}
          onRestoreJson={handleRestoreJson}
          onNext={() => navigate('script')}
        />
      );
    }

    if (activeScreen === 'workflow') {
      return <WorkflowScreen onNavigate={navigate} />;
    }

    if (activeScreen === 'settings') {
      return (
        <SettingsScreen
          projects={workspace.projects}
          corruptRawAvailable={corruptLock || Boolean(readRawStorageValue())}
          onBackupAll={handleBackupAll}
          onDownloadRawStorage={handleDownloadRawStorage}
          onRequestClearAll={handleRequestClearAll}
        />
      );
    }

    if (!activeProject) return null;

    switch (activeScreen) {
      case 'script':
        return (
          <ScriptScreen
            project={activeProject}
            onUpdateBrief={handleUpdateBrief}
            onUpdateScript={handleUpdateScript}
            onApplyScenesFromScript={handleApplyScenesFromScript}
            onCopy={handleCopy}
            onNotify={notify}
            onNext={() => navigate('character')}
          />
        );
      case 'character':
        return (
          <CharacterScreen
            project={activeProject}
            onUpdateCharacter={handleUpdateCharacter}
            onCopy={handleCopy}
            onNotify={notify}
            onNext={() => navigate('scenes')}
          />
        );
      case 'scenes':
        return (
          <ScenesScreen
            project={activeProject}
            onUpdateScenes={handleUpdateScenes}
            onDeleteScene={handleDeleteScene}
            onCopy={handleCopy}
            onNext={() => navigate('voice')}
          />
        );
      case 'voice':
        return (
          <VoiceScreen
            project={activeProject}
            onUpdateVoice={handleUpdateVoice}
            onCopy={handleCopy}
            onNotify={notify}
            onNext={() => navigate('captions')}
          />
        );
      case 'captions':
        return (
          <CaptionsScreen
            project={activeProject}
            onUpdateCaptions={handleUpdateCaptions}
            onRequestRegenerate={handleRequestRegenerateCaptions}
            onNotify={notify}
            onNext={() => navigate('export')}
          />
        );
      case 'export':
        return (
          <ExportScreen
            project={activeProject}
            onSelectPreset={handleSelectPreset}
            onApplyRatioToAllScenes={handleApplyRatioToAllScenes}
            onToggleChecklist={handleToggleChecklist}
            onNotify={notify}
            onNext={() => navigate('workflow')}
          />
        );
      default:
        return null;
    }
  };

  return (
    <>
      <StudioShell
        activeScreen={activeScreen}
        onNavigate={navigate}
        activeProject={activeProject}
        onRenameActiveProject={(title) => {
          if (activeProject) handleRenameProject(activeProject.id, title);
        }}
        saveStatus={saveStatus}
        storageError={storageError}
        onToggleLock={handleToggleLock}
      >
        {renderScreen()}
      </StudioShell>

      <ToastStack toasts={toasts} onDismiss={dismissToast} />

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title ?? ''}
        message={confirmState?.message ?? ''}
        confirmLabel={confirmState?.confirmLabel}
        destructive
        onConfirm={() => confirmState?.onConfirm()}
        onCancel={() => setConfirmState(null)}
      />

      <ManualCopyModal
        open={Boolean(manualCopy)}
        title={manualCopy?.title ?? 'Copy text'}
        text={manualCopy?.text ?? ''}
        onClose={() => setManualCopy(null)}
      />
    </>
  );
}
