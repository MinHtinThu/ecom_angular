import { Component, inject, signal, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService, SystemSetting } from '../services/admin.service';

@Component({
  selector: 'app-admin-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="settings">
    <h1>System Settings</h1>

    <div class="settings-section">
      <h2>General Settings</h2>
      <div class="settings-grid">
        <div class="setting-item" *ngFor="let s of settings()">
          <label>{{ formatKey(s.setting_key) }}</label>
          <div class="setting-input">
            <input [(ngModel)]="s.setting_value" (blur)="updateSetting(s)" />
            <span class="setting-desc">{{ s.description }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="settings-section">
      <h2>Add New Setting</h2>
      <form (ngSubmit)="addSetting()" class="add-form">
        <div class="form-group">
          <label>Setting Key</label>
          <input [(ngModel)]="newSetting.setting_key" name="setting_key" required placeholder="e.g., max_tables" />
        </div>
        <div class="form-group">
          <label>Setting Value</label>
          <input [(ngModel)]="newSetting.setting_value" name="setting_value" required />
        </div>
        <div class="form-group">
          <label>Description</label>
          <input [(ngModel)]="newSetting.description" name="description" placeholder="Optional description" />
        </div>
        <button type="submit" class="btn-primary">Add Setting</button>
        <p class="error" *ngIf="formError()">{{ formError() }}</p>
      </form>
    </div>

    <div class="settings-section">
      <h2>System Information</h2>
      <div class="info-grid">
        <div class="info-card">
          <div class="info-label">Database</div>
          <div class="info-value">MySQL</div>
        </div>
        <div class="info-card">
          <div class="info-label">Backend</div>
          <div class="info-value">PHP</div>
        </div>
        <div class="info-card">
          <div class="info-label">Frontend</div>
          <div class="info-value">Angular 21</div>
        </div>
        <div class="info-card">
          <div class="info-label">Version</div>
          <div class="info-value">1.0.0</div>
        </div>
      </div>
    </div>
  </div>
  `,
  styles: [`
  .settings { max-width: 1200px; }
  h1 { margin: 0 0 32px; color: #333; font-size: 32px; font-weight: 700; }
  h2 { margin: 0 0 20px; color: #333; font-size: 24px; font-weight: 600; }
  
  .settings-section { background: white; border-radius: 12px; padding: 32px; margin-bottom: 24px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
  
  .settings-grid { display: grid; gap: 24px; }
  .setting-item { display: flex; flex-direction: column; gap: 8px; }
  .setting-item label { font-weight: 600; color: #333; font-size: 15px; }
  .setting-input { display: flex; flex-direction: column; gap: 4px; }
  .setting-input input { padding: 12px 16px; border: 2px solid #e0e0e0; border-radius: 8px; font-size: 14px; transition: border-color .2s; }
  .setting-input input:focus { outline: none; border-color: #667eea; }
  .setting-desc { font-size: 13px; color: #000; }
  
  .add-form { display: grid; gap: 20px; max-width: 600px; }
  .form-group { display: flex; flex-direction: column; gap: 8px; }
  .form-group label { font-weight: 600; color: #333; }
  .form-group input { padding: 12px 16px; border: 2px solid #e0e0e0; border-radius: 8px; font-size: 14px; }
  .form-group input:focus { outline: none; border-color: #667eea; }
  .btn-primary { padding: 12px 24px; border: none; border-radius: 10px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; font-weight: 600; cursor: pointer; transition: transform .2s; }
  .btn-primary:hover { transform: translateY(-2px); }
  .error { color: #c62828; font-size: 14px; }
  
  .info-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; }
  .info-card { background: linear-gradient(135deg, #667eea, #764ba2); color: white; border-radius: 12px; padding: 24px; text-align: center; }
  .info-label { font-size: 14px; opacity: 0.9; margin-bottom: 8px; }
  .info-value { font-size: 24px; font-weight: 700; }
  `]
})
export class AdminSettingsComponent {
  private adminService = inject(AdminService);
  private cdr = inject(ChangeDetectorRef);

  settings = signal<SystemSetting[]>([]);
  formError = signal('');

  newSetting = {
    setting_key: '',
    setting_value: '',
    description: ''
  };

  ngOnInit() {
    this.loadSettings();
  }

  loadSettings() {
    this.adminService.getSettings().subscribe({
      next: (data) => {
        this.settings.set(data);
        this.cdr.detectChanges();
      }
    });
  }

  formatKey(key: string): string {
    return key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  updateSetting(setting: SystemSetting) {
    this.adminService.updateSetting(setting.setting_key, setting.setting_value).subscribe({
      next: (res) => {
        if (!res.success) alert(res.message || 'Update failed');
      },
      error: (err) => alert(err?.error?.message || 'Update failed')
    });
  }

  addSetting() {
    this.formError.set('');
    this.adminService.addSetting(this.newSetting).subscribe({
      next: (res) => {
        if (res.success) {
          this.newSetting = { setting_key: '', setting_value: '', description: '' };
          this.loadSettings();
        } else {
          this.formError.set(res.message || 'Failed to add setting');
        }
      },
      error: (err) => this.formError.set(err?.error?.message || 'Failed to add setting')
    });
  }
}
