import React, { useState } from 'react';

/**
 * Logo files live in public/tools/<slug>.svg.
 * Add an SVG there and map the tool name to its slug below.
 * Until a file exists (or if it fails to load), the name shows as text only.
 */
export const TOOL_LOGO_SLUGS: Record<string, string> = {
  'Premiere Pro': 'premiere-pro',
  'After Effects': 'after-effects',
  'Photoshop': 'photoshop',
  'Illustrator': 'illustrator',
  'Nuke': 'nuke',
  'Houdini': 'houdini',
  'Cinema 4D': 'cinema-4d',
  'Blender': 'blender',
  'Redshift': 'redshift',
  'Figma': 'figma',
  'DaVinci Resolve': 'davinci-resolve',
  'Silhouette': 'silhouette',
};

interface ToolBadgeProps {
  name: string;
  size?: 'sm' | 'md';
}

/**
 * Pill showing a software tool: its logo (when available) followed by its name.
 * The name is always rendered as text, so screen readers, search and the
 * fallback all carry the same information.
 */
export default function ToolBadge({ name, size = 'md' }: ToolBadgeProps) {
  const [logoFailed, setLogoFailed] = useState(false);
  const slug = TOOL_LOGO_SLUGS[name];
  const showLogo = Boolean(slug) && !logoFailed;
  const logoSize = size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-neutral-200 text-neutral-700 ${
        size === 'sm' ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-0.5 text-[10px]'
      }`}
    >
      {showLogo && (
        <img
          src={`/tools/${slug}.svg`}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className={`${logoSize} object-contain`}
          onError={() => setLogoFailed(true)}
        />
      )}
      {name}
    </span>
  );
}
