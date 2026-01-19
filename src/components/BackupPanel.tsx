import { useState, useRef } from 'react';
import { backupRepo } from '../repos/backupRepo';
import { vi } from '../shared/i18n/vi';

export function BackupPanel() {
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Clear message after 5 seconds
  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  // Handle export
  const handleExport = async () => {
    setExporting(true);
    setMessage(null);

    try {
      const payload = await backupRepo.exportData();
      backupRepo.downloadAsFile(payload);
      showMessage('success', vi.backup.exportSuccess);
    } catch (err) {
      showMessage('error', err instanceof Error ? err.message : vi.backup.invalidData);
    } finally {
      setExporting(false);
    }
  };

  // Handle import button click
  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  // Handle file selection
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset file input so same file can be selected again
    e.target.value = '';

    // Confirm before import
    const confirmed = window.confirm(vi.backup.importWarning);

    if (!confirmed) return;

    setImporting(true);
    setMessage(null);

    try {
      // Read file
      const raw = await backupRepo.readFile(file);

      // Validate payload
      const payload = backupRepo.validatePayload(raw);

      // Import data
      await backupRepo.importData(payload.data);

      showMessage('success', vi.backup.importSuccess);

      // Reload page to refresh all live queries
      setTimeout(() => window.location.reload(), 1500);
    } catch (err) {
      console.error('Import error:', err);
      if (err instanceof Error) {
        // Handle Zod validation errors
        if (err.message.includes('Expected')) {
          showMessage('error', vi.backup.invalidFormat);
        } else {
          showMessage('error', err.message);
        }
      } else {
        showMessage('error', vi.backup.invalidData);
      }
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="backup-panel">
      <button
        className="btn btn-secondary btn-sm"
        onClick={handleExport}
        disabled={exporting || importing}
      >
        {exporting ? vi.backup.exporting : vi.backup.export}
      </button>

      <button
        className="btn btn-secondary btn-sm"
        onClick={handleImportClick}
        disabled={exporting || importing}
      >
        {importing ? vi.backup.importing : vi.backup.import}
      </button>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".json"
        style={{ display: 'none' }}
      />

      {message && (
        <span className={`backup-message ${message.type}`}>
          {message.text}
        </span>
      )}
    </div>
  );
}
