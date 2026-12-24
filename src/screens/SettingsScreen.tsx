import { useState } from 'react';
import {
  AlertTriangle,
  Download,
  Eye,
  EyeOff,
  Trash2,
} from 'lucide-react';
import { Project, STORAGE_KEY } from '../types';
import { formatBytes, getStorageStats } from '../utils/storage';
import {
  cardClass,
  Field,
  inputBaseClass,
  primaryBtnClass,
  ScreenHeader,
  secondaryBtnClass,
} from '../components/UiControls';

interface SettingsScreenProps {
  projects: Project[];
  corruptRawAvailable: boolean;
  onBackupAll: () => void;
  onDownloadRawStorage: () => void;
  onRequestClearAll: () => void;
}

export function SettingsScreen({
  projects,
  corruptRawAvailable,
  onBackupAll,
  onDownloadRawStorage,
  onRequestClearAll,
}: SettingsScreenProps) {
  // Kept strictly in component memory only. Never saved or used.
  const [futureApiKey, setFutureApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);

  const stats = getStorageStats();

  return (
    <div>
      <ScreenHeader
        title="Settings"
        subtitle="Manage local browser storage, backups, and preferences for this device."
      />

      <div className="space-y-5">
        {/* Future API key placeholder */}
        <section className={cardClass} aria-labelledby="api-key-heading">
          <h2 id="api-key-heading" className="text-base font-semibold text-[#F4F4F5]">
            API key
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#F97316]">
            Placeholder for a future version. Not used, not saved.
          </p>

          <div className="mt-4 max-w-md">
            <Field
              label="Optional API key (memory only)"
              htmlFor="settings-api-key"
              hint="Clearing or refreshing this page immediately forgets anything typed here."
            >
              <div className="flex items-center gap-2">
                <input
                  id="settings-api-key"
                  type={showKey ? 'text' : 'password'}
                  value={futureApiKey}
                  onChange={(e) => setFutureApiKey(e.target.value)}
                  autoComplete="off"
                  placeholder="Optional placeholder"
                  className={`${inputBaseClass} font-[family-name:var(--font-mono)] text-xs`}
                />
                <button
                  type="button"
                  onClick={() => setShowKey((s) => !s)}
                  aria-label={showKey ? 'Hide key' : 'Show key'}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-[#2A2A33] bg-[#1C1C22] text-[#A1A1AA] hover:text-[#F4F4F5]"
                >
                  {showKey ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </Field>
          </div>
        </section>

        {/* Storage Usage */}
        <section className={cardClass} aria-labelledby="storage-heading">
          <h2 id="storage-heading" className="text-base font-semibold text-[#F4F4F5]">
            Local storage usage
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
            Everything stays inside this browser under key{' '}
            <span className="font-[family-name:var(--font-mono)] text-[#F4F4F5]">
              {STORAGE_KEY}
            </span>
            . No data is uploaded anywhere.
          </p>

          <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3 border-t border-[#2A2A33] pt-4">
            <div>
              <dt className="text-xs text-[#A1A1AA]">Projects saved</dt>
              <dd className="mt-1 font-[family-name:var(--font-mono)] text-lg font-semibold text-[#F4F4F5] tabular-nums">
                {projects.length}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#A1A1AA]">7pvs.v1 size</dt>
              <dd className="mt-1 font-[family-name:var(--font-mono)] text-lg font-semibold text-[#F4F4F5] tabular-nums">
                {formatBytes(stats.keyBytes)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#A1A1AA]">Total browser storage</dt>
              <dd className="mt-1 font-[family-name:var(--font-mono)] text-lg font-semibold text-[#F4F4F5] tabular-nums">
                {formatBytes(stats.totalBytes)}
              </dd>
            </div>
          </dl>

          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={projects.length === 0}
              onClick={onBackupAll}
              className={secondaryBtnClass}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Backup all projects (JSON)</span>
            </button>
            {corruptRawAvailable ? (
              <button
                type="button"
                onClick={onDownloadRawStorage}
                className={secondaryBtnClass}
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download raw 7pvs.v1</span>
              </button>
            ) : null}
          </div>
        </section>

        {/* Danger Zone */}
        <section
          className="rounded-[12px] border border-[#D71920]/40 bg-[#141418] p-4 sm:p-5"
          aria-labelledby="clear-heading"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#D71920]" aria-hidden="true" />
            <div>
              <h2 id="clear-heading" className="text-base font-semibold text-[#F4F4F5]">
                Clear all local data
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-[#A1A1AA]">
                Deletes every project and reference image stored under 7pvs.v1 on this device. Download a JSON backup first if you want to keep your work.
              </p>
            </div>
          </div>
          <div className="mt-4">
            <button
              type="button"
              onClick={onRequestClearAll}
              className={primaryBtnClass}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Clear all data</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
