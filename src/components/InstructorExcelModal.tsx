import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Lock,
  X,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { LeaderboardEntry } from '../types/game';

interface InstructorExcelModalProps {
  isOpen: boolean;
  entries: LeaderboardEntry[];
  onClose: () => void;
}

const INSTRUCTOR_PIN = '1234';

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export const InstructorExcelModal: React.FC<InstructorExcelModalProps> = ({
  isOpen,
  entries,
  onClose,
}) => {
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setPin('');
      setPinError('');
      setUnlocked(false);
      setExportStatus(null);
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim()) {
      setPinError('Please enter the instructor PIN.');
      return;
    }
    if (pin.trim() !== INSTRUCTOR_PIN) {
      setPinError('Incorrect PIN. Please check with your course instructor.');
      return;
    }
    setPinError('');
    setUnlocked(true);
  };

  const handleDownloadExcel = () => {
    const dateStamp = new Date().toISOString().slice(0, 10);
    const baseFilename = `Hot_Potato_Class_Scores_${dateStamp}`;

    const rows = entries.map((entry, idx) => ({
      Rank: idx + 1,
      'Student ID': entry.studentId,
      'First Name': entry.firstName,
      'Last Name': entry.lastName,
      'Best Score': entry.bestScore,
      'Unique Potato Dishes': entry.correctCount,
      Attempts: entry.attempts,
      'Last Played': new Date(entry.updatedAt).toLocaleString('en-US'),
    }));

    try {
      const worksheet = XLSX.utils.json_to_sheet(
        rows.length > 0
          ? rows
          : [
              {
                Rank: '',
                'Student ID': '',
                'First Name': '',
                'Last Name': '',
                'Best Score': '',
                'Unique Potato Dishes': '',
                Attempts: '',
                'Last Played': '',
              },
            ]
      );
      worksheet['!cols'] = [
        { wch: 6 },
        { wch: 16 },
        { wch: 18 },
        { wch: 18 },
        { wch: 12 },
        { wch: 22 },
        { wch: 10 },
        { wch: 24 },
      ];
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Class Scores');
      XLSX.writeFile(workbook, `${baseFilename}.xlsx`);
      setExportStatus(`Downloaded ${baseFilename}.xlsx`);
    } catch {
      // CSV fallback if Excel workbook generation fails
      const headers = [
        'Rank',
        'Student ID',
        'First Name',
        'Last Name',
        'Best Score',
        'Unique Potato Dishes',
        'Attempts',
        'Last Played',
      ];
      const csvRows = entries.map((entry, idx) => [
        idx + 1,
        entry.studentId,
        entry.firstName,
        entry.lastName,
        entry.bestScore,
        entry.correctCount,
        entry.attempts,
        new Date(entry.updatedAt).toLocaleString('en-US'),
      ]);

      const csvContent =
        '\uFEFF' +
        [headers, ...csvRows]
          .map((row) => row.map((cell) => escapeCsvCell(cell)).join(','))
          .join('\r\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${baseFilename}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setExportStatus(`Downloaded ${baseFilename}.csv (CSV fallback)`);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-stone-950/55 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="instructor-modal-title"
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border border-amber-200 bg-[#FFFBF0] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-amber-200/80 bg-white px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <FileSpreadsheet className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="instructor-modal-title"
                className="font-display text-lg font-bold text-stone-900"
              >
                Instructor Excel Export
              </h2>
              <p className="text-xs text-stone-500">
                Unmasked class score report (.xlsx)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Instructor Export modal"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-stone-500 hover:bg-amber-100/70 hover:text-stone-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          {!unlocked ? (
            <form onSubmit={handleUnlock} noValidate className="space-y-4">
              <p className="text-sm text-stone-600">
                Enter the 4-digit instructor PIN to unlock unmasked Student IDs and download the Excel class report.
              </p>

              <div>
                <label
                  htmlFor="instructorPin"
                  className="block text-sm font-semibold text-stone-800 mb-1.5"
                >
                  Instructor PIN
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400"
                    aria-hidden="true"
                  />
                  <input
                    id="instructorPin"
                    type="password"
                    inputMode="numeric"
                    maxLength={8}
                    placeholder="Enter PIN (default: 1234)"
                    value={pin}
                    onChange={(e) => {
                      setPin(e.target.value);
                      if (pinError) setPinError('');
                    }}
                    aria-invalid={Boolean(pinError)}
                    className={`min-h-[48px] w-full rounded-xl border bg-white pl-10 pr-4 py-2.5 font-mono text-base text-stone-900 placeholder:font-sans placeholder:text-stone-400 focus:outline-none focus:ring-2 ${
                      pinError
                        ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                        : 'border-amber-200 focus:border-amber-500 focus:ring-amber-200'
                    }`}
                  />
                </div>
                {pinError && (
                  <p
                    role="alert"
                    className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-red-700"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0 text-red-600" aria-hidden="true" />
                    <span>{pinError}</span>
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="min-h-[48px] w-full rounded-xl bg-stone-900 px-5 py-3 text-sm font-bold text-white hover:bg-stone-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 cursor-pointer"
              >
                Unlock Excel Export
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
                <p className="text-sm font-bold text-emerald-950">
                  Export Unlocked
                </p>
                <p className="mt-1 text-sm text-emerald-900">
                  {entries.length === 0
                    ? 'No student rounds have been recorded yet. You can still download an empty Excel template.'
                    : `${entries.length} student ${entries.length === 1 ? 'record' : 'records'} ready with Rank, Student ID, Name, Best Score, Unique Potato Dishes, Attempts, and Last Played.`}
                </p>
              </div>

              {exportStatus && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
                  <span>{exportStatus}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleDownloadExcel}
                className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 cursor-pointer"
              >
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Download Excel (.xlsx)</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
