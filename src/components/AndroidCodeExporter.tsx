/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Code2, Copy, Check, Download, FileCode, Terminal, 
  ExternalLink, Layers, Sparkles, FolderArchive 
} from 'lucide-react';
import { ANDROID_FILES } from '../utils/androidSourceCode';

export const AndroidCodeExporter: React.FC = () => {
  const [selectedKey, setSelectedKey] = useState<keyof typeof ANDROID_FILES>('accessibilityService');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const currentFile = ANDROID_FILES[selectedKey];

  const handleCopy = (code: string, key: string) => {
    navigator.clipboard.writeText(code);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleDownloadSingle = (fileName: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadAll = () => {
    // Generate combined text bundle with headers
    const bundleText = Object.entries(ANDROID_FILES)
      .map(([_, file]) => {
        return `// ==========================================\n// FILE: ${file.filePath}\n// ==========================================\n\n${file.code}\n\n`;
      })
      .join('\n');

    handleDownloadSingle('RapidoAutoAccept_Android_Project.txt', bundleText);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Code2 className="w-5 h-5 text-emerald-400" />
            <span>Android APK Project Source Code</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Production-ready Kotlin AccessibilityService and Floating Window code
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const htmlContent = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Rapido Captain Auto-Accept Assistant APK Builder</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-slate-950 text-slate-100 p-6 font-sans">
  <div class="max-w-2xl mx-auto space-y-6">
    <div class="p-6 bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl">
      <h1 class="text-2xl font-black text-amber-400">⚡ Rapido Captain APK Builder HTML</h1>
      <p class="text-xs text-slate-400 mt-1">Standalone HTML wrapper package for Android WebView &amp; WebViewGold packaging.</p>
      <div class="mt-4 p-4 bg-slate-950 rounded-xl font-mono text-xs text-emerald-300 overflow-x-auto">
        Package: com.rapido.autoaccept<br>
        Accessibility Service: Enabled<br>
        WakeLock Screen-Wake Engine: Active
      </div>
      <button onclick="alert('Ready to wrap into Android WebView APK!')" class="mt-4 w-full py-3 bg-amber-500 text-slate-950 font-bold rounded-xl">
        Generate WebView APK Bundle
      </button>
    </div>
  </div>
</body>
</html>`;
              const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'rapido_captain_apk_builder.html';
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              URL.revokeObjectURL(url);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors shadow-lg"
          >
            <Download className="w-4 h-4" />
            <span>Download HTML APK Builder</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadAll}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs transition-colors shadow-lg shadow-emerald-500/20"
          >
            <FolderArchive className="w-4 h-4" />
            <span>Download Kotlin Bundle (.txt)</span>
          </button>
        </div>
      </div>

      {/* File selector tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar border-b border-slate-800">
        {(Object.keys(ANDROID_FILES) as Array<keyof typeof ANDROID_FILES>).map((key) => {
          const file = ANDROID_FILES[key];
          const isActive = selectedKey === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setSelectedKey(key)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-t-xl text-xs font-mono font-medium transition-colors whitespace-nowrap shrink-0 border-t border-x ${
                isActive
                  ? 'bg-slate-900 border-slate-700 text-emerald-400 border-b-slate-900 -mb-px'
                  : 'bg-slate-950/40 border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>{file.fileName}</span>
            </button>
          );
        })}
      </div>

      {/* File Code Viewer Card */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden shadow-2xl">
        {/* Card Toolbar */}
        <div className="p-3 bg-slate-950/80 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-slate-300 font-bold">
              {currentFile.filePath}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleCopy(currentFile.code, selectedKey)}
              className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors"
            >
              {copiedKey === selectedKey ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Code</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleDownloadSingle(currentFile.fileName, currentFile.code)}
              className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </button>
          </div>
        </div>

        {/* Description Banner */}
        <div className="px-4 py-2.5 bg-slate-950/40 border-b border-slate-800/80 text-xs text-slate-400 leading-relaxed">
          {currentFile.description}
        </div>

        {/* Code Content */}
        <div className="p-4 overflow-x-auto max-h-[480px]">
          <pre className="text-xs font-mono text-emerald-300/90 leading-relaxed whitespace-pre selection:bg-emerald-900 selection:text-white">
            {currentFile.code}
          </pre>
        </div>
      </div>

      {/* APK Compilation Instructions for Captains / Developers */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
        <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
          <Terminal className="w-4 h-4 text-amber-400" />
          <span>How to Compile APK in Android Studio</span>
        </h3>
        <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-300 leading-relaxed">
          <li>Install <strong>Android Studio</strong> (or use command line Gradle).</li>
          <li>Create a new project with package <code className="text-amber-400 font-mono">com.rapido.autoaccept</code>.</li>
          <li>Paste <code className="text-emerald-400 font-mono">RapidoAutoAcceptService.kt</code> into <code className="text-slate-400">src/main/java/com/rapido/autoaccept/</code>.</li>
          <li>Paste <code className="text-emerald-400 font-mono">accessibility_service_config.xml</code> into <code className="text-slate-400">src/main/res/xml/</code>.</li>
          <li>Click <strong>Build → Build Bundle(s) / APK(s) → Build APK(s)</strong>.</li>
          <li>Install the generated APK onto your Android phone and enable the 3 settings from the 3-Step Setup tab!</li>
        </ol>
      </div>
    </div>
  );
};
