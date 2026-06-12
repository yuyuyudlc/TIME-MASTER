import { useEffect, useMemo, useState } from 'react';
import { Download, Image as ImageIcon, RotateCcw, Save, Sparkles, Upload } from 'lucide-react';
import ToggleSwitch from '../../components/ToggleSwitch';
import { useAppStore } from '../../stores/useAppStore';
import type { AppSettings, AppThemeMode } from '../../types';
import {
  applyAnimeGlassTheme,
  createThemeFromFile,
  loadAnimeGlassTheme,
  resetAnimeGlassTheme,
  saveAnimeGlassTheme,
  type AnimeGlassTheme
} from '../../utils/animeTheme';
import './style.css';

const THEME_OPTIONS: Array<{ value: AppThemeMode; label: string }> = [
  { value: 'light', label: '浅色' },
  { value: 'dark', label: '深色' },
  { value: 'system', label: '系统' }
];

export default function Settings() {
  const settings = useAppStore(s => s.settings);
  const updateSettings = useAppStore(s => s.updateSettings);
  const [draft, setDraft] = useState<AppSettings | null>(null);
  const [animeTheme, setAnimeTheme] = useState<AnimeGlassTheme>(() => loadAnimeGlassTheme());
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (settings) {
      setDraft(settings);
    }
  }, [settings]);

  useEffect(() => {
    applyAnimeGlassTheme(animeTheme);
    saveAnimeGlassTheme(animeTheme);
  }, [animeTheme]);

  const isDirty = useMemo(() => {
    if (!settings || !draft) {
      return false;
    }

    return JSON.stringify(settings) !== JSON.stringify(draft);
  }, [draft, settings]);

  if (!settings || !draft) {
    return <div>加载中...</div>;
  }

  const handleChange = (key: keyof AppSettings, value: AppSettings[keyof AppSettings]) => {
    setDraft(current => {
      if (!current) {
        return current;
      }

      return {
        ...current,
        [key]: value
      };
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateSettings(draft);
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    setDraft(settings);
  };

  const updateAnimeTheme = (updates: Partial<AnimeGlassTheme>) => {
    setAnimeTheme(current => ({
      ...current,
      ...updates
    }));
  };

  const handleAnimeImageChange = async (file: File | null) => {
    if (!file) {
      return;
    }

    const nextTheme = await createThemeFromFile(file, animeTheme);
    setAnimeTheme(nextTheme);
  };

  const handleAnimeReset = () => {
    setAnimeTheme(resetAnimeGlassTheme());
  };

  return (
    <div className="settings-page">
      <div className="settings-header">
        <div>
          <h1>设置</h1>
          <p className="settings-header-desc">修改后点击保存才会生效</p>
        </div>
        <div className="settings-header-actions">
          <button
            className="btn btn-secondary"
            onClick={handleReset}
            disabled={!isDirty || isSaving}
          >
            重置
          </button>
          <button
            className="btn btn-primary settings-save-btn"
            onClick={handleSave}
            disabled={!isDirty || isSaving}
          >
            <Save size={14} />
            {isSaving ? '保存中...' : '保存设置'}
          </button>
        </div>
      </div>

      {isDirty && (
        <div className="settings-unsaved-banner">
          当前有未保存修改
        </div>
      )}

      <div className="settings-section anime-theme-section">
        <div className="settings-section-heading">
          <div>
            <h2 className="settings-section-title">Anime Glass</h2>
            <p className="settings-section-subtitle">Image-driven glass theme with automatic palette extraction.</p>
          </div>
          <ToggleSwitch
            checked={animeTheme.enabled}
            onChange={checked => updateAnimeTheme({ enabled: checked })}
          />
        </div>

        <div className="anime-theme-panel">
          <div
            className="anime-theme-preview"
            style={{ backgroundImage: `url("${animeTheme.image}")` }}
          >
            <div className="anime-theme-preview-card">
              <Sparkles size={16} />
              <div>
                <strong>TIME MASTER</strong>
                <span>Anime Glass Preview</span>
              </div>
            </div>
          </div>

          <div className="anime-theme-controls">
            <label className="anime-upload-btn">
              <ImageIcon size={15} />
              <span>Upload anime image</span>
              <input
                type="file"
                accept="image/*"
                onChange={event => handleAnimeImageChange(event.target.files?.[0] ?? null)}
              />
            </label>

            <div className="anime-palette">
              {Object.entries(animeTheme.palette).map(([name, color]) => (
                <span
                  key={name}
                  className="anime-swatch"
                  style={{ backgroundColor: color }}
                  title={`${name}: ${color}`}
                />
              ))}
            </div>

            <div className="anime-slider-grid">
              <label>
                <span>Blur</span>
                <input
                  type="range"
                  min={0}
                  max={32}
                  value={animeTheme.blur}
                  onChange={event => updateAnimeTheme({ blur: Number(event.target.value) })}
                />
              </label>
              <label>
                <span>Dim</span>
                <input
                  type="range"
                  min={20}
                  max={82}
                  value={animeTheme.dim}
                  onChange={event => updateAnimeTheme({ dim: Number(event.target.value) })}
                />
              </label>
              <label>
                <span>Saturation</span>
                <input
                  type="range"
                  min={70}
                  max={170}
                  value={animeTheme.saturation}
                  onChange={event => updateAnimeTheme({ saturation: Number(event.target.value) })}
                />
              </label>
              <label>
                <span>Glass</span>
                <input
                  type="range"
                  min={8}
                  max={32}
                  value={animeTheme.glassOpacity}
                  onChange={event => updateAnimeTheme({ glassOpacity: Number(event.target.value) })}
                />
              </label>
              <label>
                <span>Glow</span>
                <input
                  type="range"
                  min={0}
                  max={72}
                  value={animeTheme.glow}
                  onChange={event => updateAnimeTheme({ glow: Number(event.target.value) })}
                />
              </label>
              <label>
                <span>Radius</span>
                <input
                  type="range"
                  min={8}
                  max={24}
                  value={animeTheme.radius}
                  onChange={event => updateAnimeTheme({ radius: Number(event.target.value) })}
                />
              </label>
            </div>

            <button className="btn btn-secondary anime-reset-btn" onClick={handleAnimeReset}>
              <RotateCcw size={14} />
              Reset Anime Glass
            </button>
          </div>
        </div>
      </div>

      <div className="settings-section">
        <h2 className="settings-section-title">追踪设置</h2>

        <div className="settings-row">
          <div>
            <div className="settings-row-label">检测间隔</div>
            <div className="settings-row-desc">焦点窗口检测频率</div>
          </div>
          <div className="settings-row-value">
            <input
              className="input"
              type="number"
              value={draft.tickIntervalMs}
              onChange={e => handleChange('tickIntervalMs', Number(e.target.value))}
              min={500}
              step={100}
            />
            <span className="settings-row-unit">ms</span>
          </div>
        </div>

        <div className="settings-row">
          <div>
            <div className="settings-row-label">开机自启</div>
            <div className="settings-row-desc">系统启动时自动运行</div>
          </div>
          <ToggleSwitch
            checked={draft.autoStart}
            onChange={c => handleChange('autoStart', c)}
          />
        </div>

        <div className="settings-row">
          <div>
            <div className="settings-row-label">最小化到托盘</div>
            <div className="settings-row-desc">关闭窗口时最小化到系统托盘</div>
          </div>
          <ToggleSwitch
            checked={draft.minimizeToTray}
            onChange={c => handleChange('minimizeToTray', c)}
          />
        </div>

        <div className="settings-row">
          <div>
            <div className="settings-row-label">启动时最小化</div>
            <div className="settings-row-desc">启动后直接最小化到托盘</div>
          </div>
          <ToggleSwitch
            checked={draft.startMinimized}
            onChange={c => handleChange('startMinimized', c)}
          />
        </div>

        <div className="settings-row">
          <div>
            <div className="settings-row-label">主题模式</div>
            <div className="settings-row-desc">切换浅色、深色或跟随系统，窗口边框会一起变色</div>
          </div>
          <div className="settings-theme-segment" role="tablist" aria-label="主题模式">
            {THEME_OPTIONS.map(option => (
              <button
                key={option.value}
                type="button"
                className={`settings-theme-option ${draft.themeMode === option.value ? 'active' : ''}`}
                onClick={() => handleChange('themeMode', option.value)}
                aria-pressed={draft.themeMode === option.value}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="settings-row">
          <div>
            <div className="settings-row-label">默认窗口大小</div>
            <div className="settings-row-desc">主窗口默认宽高，最低 600 × 500</div>
          </div>
          <div className="settings-row-value settings-row-size">
            <input
              className="input"
              type="number"
              value={draft.defaultWindowWidth}
              onChange={e => handleChange('defaultWindowWidth', Number(e.target.value))}
              min={600}
              step={20}
            />
            <span className="settings-row-unit">×</span>
            <input
              className="input"
              type="number"
              value={draft.defaultWindowHeight}
              onChange={e => handleChange('defaultWindowHeight', Number(e.target.value))}
              min={500}
              step={20}
            />
            <span className="settings-row-unit">px</span>
          </div>
        </div>
      </div>

      <div className="settings-section">
        <h2 className="settings-section-title">数据管理</h2>
        <div className="settings-data-actions">
          <button className="btn btn-secondary">
            <Download size={14} />
            导出数据
          </button>
          <button className="btn btn-secondary">
            <Upload size={14} />
            导入数据
          </button>
        </div>
      </div>

      <div className="settings-section">
        <h2 className="settings-section-title">关于</h2>
        <div className="settings-about">
          <p><strong>TIME MASTER</strong> v0.1.0</p>
          <p>Built with Tauri + React + TypeScript</p>
          <p style={{ marginTop: 'var(--space-2)' }}>记录你的每一刻专注时光 ⏱️</p>
        </div>
      </div>
    </div>
  );
}
