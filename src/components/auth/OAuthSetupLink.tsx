import React from 'react';
import { Settings, ExternalLink } from 'lucide-react';

export default function OAuthSetupLink() {
  return (
    <div className="mt-6 text-center">
      <div className="text-sm text-warm-neutral mb-2">
        OAuth providers not working?
      </div>
      <a
        href="/oauth-setup"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 text-sage hover:text-sage/80 text-sm font-medium transition-colors"
      >
        <Settings className="w-4 h-4" />
        OAuth Setup Assistant
        <ExternalLink className="w-3 h-3" />
      </a>
    </div>
  );
}
