import React, { useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  className?: string;
  label?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  className = '',
  label = 'Install Phone App',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) return;
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        className={`inline-flex items-center justify-center gap-2 px-4 py-2 bg-white border border-[#E4E1DA] text-xs font-medium text-zinc-800 hover:border-[#14532D] hover:text-[#14532D] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${className}`}
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>{label}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="bg-white border border-[#E4E1DA] max-w-md w-full p-6 md:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E4E1DA]">
              <h2 id="install-guide-title" className="font-serif text-xl font-semibold text-zinc-900">
                Install Victory Foundation on Your Phone
              </h2>
              <button
                type="button"
                aria-label="Close instructions"
                onClick={() => setShowGuide(false)}
                className="p-1.5 text-zinc-500 hover:text-zinc-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="py-5 space-y-3 text-sm text-zinc-700 leading-relaxed">
                <li>
                  <strong className="text-zinc-900">1.</strong> Open this published app link in <strong>Safari</strong> on your iPhone or iPad.
                </li>
                <li>
                  <strong className="text-zinc-900">2.</strong> Tap the <strong>Share</strong> icon (square with upward arrow) at the bottom of Safari.
                </li>
                <li>
                  <strong className="text-zinc-900">3.</strong> Scroll down and tap <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.
                </li>
              </ol>
            ) : (
              <div className="py-5 space-y-4 text-sm text-zinc-700 leading-relaxed">
                <div>
                  <p className="font-semibold text-zinc-900 mb-1">Android (Chrome)</p>
                  <p>
                    Open this published link in Chrome, tap the <strong>three-dot menu (⋮)</strong> in the top-right corner, and choose <strong>Add to Home screen</strong> or <strong>Install app</strong>.
                  </p>
                </div>
                <div className="pt-3 border-t border-[#E4E1DA]">
                  <p className="font-semibold text-zinc-900 mb-1">iPhone / iPad (Safari)</p>
                  <p>
                    Open this published link in Safari, tap <strong>Share</strong>, then tap <strong>Add to Home Screen</strong>.
                  </p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 bg-[#14532D] text-white text-sm font-medium hover:bg-[#0F3F22] cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
};
