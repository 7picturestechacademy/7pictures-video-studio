import { ChangeEvent, useMemo, useRef, useState } from 'react';
import {
  Copy,
  Download,
  FolderOpen,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { AspectRatio, Project } from '../types';
import {
  cardClass,
  Field,
  inputBaseClass,
  NextStepBar,
  primaryBtnClass,
  ScreenHeader,
  secondaryBtnClass,
} from '../components/UiControls';

interface LibraryScreenProps {
  projects: Project[];
  activeProjectId: string | null;
  onOpenProject: (id: string) => void;
  onCreateProject: (title: string, niche: string, ratio: AspectRatio) => void;
  onRenameProject: (id: string, newTitle: string) => void;
  onDuplicateProject: (id: string) => void;
  onDeleteProject: (id: string) => void;
  onBackupAll: () => void;
  onRestoreJson: (raw: string) => void;
  onNext: () => void;
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return 'Unknown date';
  }
}

export function LibraryScreen({
  projects,
  activeProjectId,
  onOpenProject,
  onCreateProject,
  onRenameProject,
  onDuplicateProject,
  onDeleteProject,
  onBackupAll,
  onRestoreJson,
  onNext,
}: LibraryScreenProps) {
  const [query, setQuery] = useState('');
  const [showNewForm, setShowNewForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newNiche, setNewNiche] = useState('');
  const [newRatio, setNewRatio] = useState<AspectRatio>('9:16');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.brief.niche.toLowerCase().includes(q)
    );
  }, [projects, query]);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTitle.trim() || 'Untitled video';
    onCreateProject(title, newNiche.trim(), newRatio);
    setNewTitle('');
    setNewNiche('');
    setNewRatio('9:16');
    setShowNewForm(false);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onRestoreJson(reader.result);
      }
    };
    reader.readAsText(file);
  };

  const startRename = (project: Project) => {
    setEditingId(project.id);
    setEditingTitle(project.title);
  };

  const commitRename = (id: string) => {
    const trimmed = editingTitle.trim();
    if (trimmed) {
      onRenameProject(id, trimmed);
    }
    setEditingId(null);
    setEditingTitle('');
  };

  return (
    <div>
      <ScreenHeader
        title="Project Library"
        subtitle="Manage your video plans saved in this browser. Back up regularly so you never lose a draft."
        actions={
          <>
            <button
              type="button"
              onClick={onBackupAll}
              disabled={projects.length === 0}
              className={secondaryBtnClass}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Backup JSON</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={secondaryBtnClass}
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>Restore JSON</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              className="sr-only"
              aria-label="Restore backup JSON file"
              onChange={handleFileChange}
            />
            <button
              type="button"
              onClick={() => setShowNewForm((prev) => !prev)}
              className={primaryBtnClass}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>New project</span>
            </button>
          </>
        }
      />

      {showNewForm ? (
        <form
          onSubmit={handleCreateSubmit}
          className={`${cardClass} mb-5 grid grid-cols-1 gap-4 sm:grid-cols-12`}
        >
          <div className="sm:col-span-5">
            <Field label="Project title" htmlFor="new-project-title">
              <input
                id="new-project-title"
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. How to light phone videos"
                className={inputBaseClass}
                autoFocus
              />
            </Field>
          </div>
          <div className="sm:col-span-4">
            <Field label="Niche" htmlFor="new-project-niche">
              <input
                id="new-project-niche"
                type="text"
                value={newNiche}
                onChange={(e) => setNewNiche(e.target.value)}
                placeholder="e.g. storytelling, skincare, tech"
                className={inputBaseClass}
              />
            </Field>
          </div>
          <div className="sm:col-span-3">
            <Field label="Aspect ratio" htmlFor="new-project-ratio">
              <select
                id="new-project-ratio"
                value={newRatio}
                onChange={(e) => setNewRatio(e.target.value as AspectRatio)}
                className={inputBaseClass}
              >
                <option value="9:16">9:16 Vertical</option>
                <option value="16:9">16:9 Landscape</option>
                <option value="1:1">1:1 Square</option>
              </select>
            </Field>
          </div>
          <div className="sm:col-span-12 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className={secondaryBtnClass}
            >
              Cancel
            </button>
            <button type="submit" className={primaryBtnClass}>
              Create project
            </button>
          </div>
        </form>
      ) : null}

      {/* Search */}
      <div className="mb-5">
        <label htmlFor="library-search" className="sr-only">
          Search projects by title or niche
        </label>
        <div className="relative max-w-md">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]"
            aria-hidden="true"
          />
          <input
            id="library-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title or niche"
            className={`${inputBaseClass} pl-10`}
          />
        </div>
      </div>

      {/* Empty states */}
      {projects.length === 0 ? (
        <div className={`${cardClass} flex flex-col items-center justify-center py-12 text-center`}>
          <FolderOpen className="h-8 w-8 text-[#A1A1AA]" aria-hidden="true" />
          <h2 className="mt-3 text-base font-semibold text-[#F4F4F5]">
            No projects yet
          </h2>
          <p className="mt-1 max-w-sm text-sm text-[#A1A1AA]">
            Create your first short video plan or restore a JSON backup file.
          </p>
          <button
            type="button"
            onClick={() => setShowNewForm(true)}
            className={`${primaryBtnClass} mt-5`}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Create first project</span>
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className={`${cardClass} py-10 text-center`}>
          <p className="text-sm text-[#A1A1AA]">
            No projects match "{query}". Try a different title or niche.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((project) => {
            const isActive = project.id === activeProjectId;
            const totalDuration = project.scenes.reduce(
              (sum, s) => sum + s.durationSec,
              0
            );
            const isRenaming = editingId === project.id;

            return (
              <article
                key={project.id}
                className={`flex flex-col justify-between rounded-[12px] border p-4 sm:p-5 transition-colors ${
                  isActive
                    ? 'border-[#D71920]/70 bg-[#141418]'
                    : 'border-[#2A2A33] bg-[#141418] hover:border-[#3A3A47]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    {isRenaming ? (
                      <div className="flex w-full gap-2">
                        <label htmlFor={`rename-${project.id}`} className="sr-only">
                          New project title
                        </label>
                        <input
                          id={`rename-${project.id}`}
                          type="text"
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitRename(project.id);
                            if (e.key === 'Escape') setEditingId(null);
                          }}
                          className={inputBaseClass}
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => commitRename(project.id)}
                          className={primaryBtnClass}
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onOpenProject(project.id)}
                        className="text-left min-w-0 flex-1 group"
                      >
                        <h2 className="text-base font-semibold text-[#F4F4F5] group-hover:text-white leading-snug break-words">
                          {project.title}
                        </h2>
                      </button>
                    )}
                  </div>

                  {/* Clean unboxed metadata */}
                  <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#A1A1AA] tabular-nums">
                    <span>{project.brief.niche || 'General'}</span>
                    <span aria-hidden="true">·</span>
                    <span>{project.brief.aspectRatio}</span>
                    <span aria-hidden="true">·</span>
                    <span>{totalDuration}s ({project.scenes.length} scenes)</span>
                    <span aria-hidden="true">·</span>
                    <span>Updated {formatDate(project.updatedAt)}</span>
                  </p>

                  {project.brief.idea ? (
                    <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[#D4D4D8]">
                      {project.brief.idea}
                    </p>
                  ) : null}
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#2A2A33] pt-3">
                  <button
                    type="button"
                    onClick={() => onOpenProject(project.id)}
                    className={isActive ? primaryBtnClass : secondaryBtnClass}
                  >
                    <FolderOpen className="h-4 w-4" aria-hidden="true" />
                    <span>{isActive ? 'Open' : 'Open project'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => startRename(project)}
                    aria-label={`Rename ${project.title}`}
                    className={secondaryBtnClass}
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                    <span className="hidden sm:inline">Rename</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicateProject(project.id)}
                    aria-label={`Duplicate ${project.title}`}
                    className={secondaryBtnClass}
                  >
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span className="hidden sm:inline">Duplicate</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteProject(project.id)}
                    aria-label={`Delete ${project.title}`}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[10px] border border-[#2A2A33] bg-[#1C1C22] px-3 text-sm font-medium text-[#A1A1AA] hover:border-[#D71920]/60 hover:text-[#F4F4F5] transition-colors ml-auto"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {activeProjectId ? (
        <NextStepBar
          description="Continue to Script Studio to shape your hook, lines, and shot list."
          label="Next: Script Studio"
          onClick={onNext}
        />
      ) : null}
    </div>
  );
}
