import { Download, Upload } from 'lucide-react';
import ToggleSwitch from '../../components/ToggleSwitch';
import { useAppStore } from '../../stores/useAppStore';
import './style.css';

export default function Settings() {
  const settings = useAppStore(s => s.settings);
  const updateSettings = useAppStore(s => s.updateSettings);

  if (!settings) {
    return <div>加载中...</div>;
  }

  const handleChange = (key: keyof typeof settings, value: number | boolean) => {
    updateSettings({
      ...settings,
      [key]: value
    });
  };

  return (
    <div className="settings-page">
      <h1>设置</h1>

      {/* 追踪设置 */}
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
              value={settings.tickIntervalMs} 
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
            checked={settings.autoStart} 
            onChange={(c) => handleChange('autoStart', c)} 
          />
        </div>

        <div className="settings-row">
          <div>
            <div className="settings-row-label">最小化到托盘</div>
            <div className="settings-row-desc">关闭窗口时最小化到系统托盘</div>
          </div>
          <ToggleSwitch 
            checked={settings.minimizeToTray} 
            onChange={(c) => handleChange('minimizeToTray', c)} 
          />
        </div>

        <div className="settings-row">
          <div>
            <div className="settings-row-label">启动时最小化</div>
            <div className="settings-row-desc">启动后直接最小化到托盘</div>
          </div>
          <ToggleSwitch 
            checked={settings.startMinimized} 
            onChange={(c) => handleChange('startMinimized', c)} 
          />
        </div>
      </div>

      {/* 数据管理 */}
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

      {/* 关于 */}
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
