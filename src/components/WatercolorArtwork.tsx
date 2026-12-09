import React from 'react';
import type { BuiltInSceneId } from '../types';

export const WatercolorBackdrop: React.FC = () => (
  <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#EDF3F8]">
    <svg
      viewBox="0 0 1440 960"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="skyWash" x1="0" y1="0" x2="0.15" y2="1">
          <stop offset="0%" stopColor="#EDF3F8" />
          <stop offset="55%" stopColor="#F5F8FA" />
          <stop offset="100%" stopColor="#F7EFE4" />
        </linearGradient>
        <linearGradient id="mistWash" x1="0" y1="0" x2="1" y2="0.7">
          <stop offset="0%" stopColor="#CBD9E6" stopOpacity="0.8" />
          <stop offset="58%" stopColor="#D6E2ED" stopOpacity="0.58" />
          <stop offset="100%" stopColor="#E6EDF4" stopOpacity="0.25" />
        </linearGradient>
        <linearGradient id="hillApricot" x1="0.05" y1="0" x2="0.95" y2="0.75">
          <stop offset="0%" stopColor="#F3CFA4" stopOpacity="0.88" />
          <stop offset="55%" stopColor="#E9BA86" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#DFAF73" stopOpacity="0.72" />
        </linearGradient>
        <linearGradient id="hillSandBack" x1="0.15" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor="#F7DFBE" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#EBC697" stopOpacity="0.62" />
        </linearGradient>
        <linearGradient id="hillSage" x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor="#8DA489" stopOpacity="0.86" />
          <stop offset="58%" stopColor="#81997E" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#788E76" stopOpacity="0.84" />
        </linearGradient>
        <linearGradient id="hillSageDeep" x1="0" y1="0" x2="1" y2="0.8">
          <stop offset="0%" stopColor="#7D947A" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#6D846B" stopOpacity="0.65" />
        </linearGradient>
      </defs>

      <rect width="1440" height="960" fill="url(#skyWash)" />

      {/* Delicate cool lavender-blue left sky wash */}
      <ellipse cx="260" cy="240" rx="440" ry="260" fill="url(#mistWash)" />
      <circle cx="1180" cy="175" r="240" fill="#FBE9CC" fillOpacity="0.48" />

      {/* Soft sunlit misty ridge sweeping higher so hills frame center cards */}
      <path
        d="M0 370 Q 320 270 670 365 T 1440 315 L 1440 960 L 0 960 Z"
        fill="url(#mistWash)"
      />

      {/* Warm golden-apricot sand hills sweeping diagonally across the middle */}
      <path
        d="M0 445 Q 360 350 740 455 T 1440 390 L 1440 960 L 0 960 Z"
        fill="url(#hillSandBack)"
      />
      <path
        d="M0 535 Q 410 420 820 535 T 1440 480 L 1440 960 L 0 960 Z"
        fill="url(#hillApricot)"
      />

      {/* Muted sage-olive foreground hills along the bottom */}
      <path
        d="M0 685 Q 370 595 790 675 T 1440 625 L 1440 960 L 0 960 Z"
        fill="url(#hillSage)"
      />
      <path
        d="M0 805 Q 490 735 960 805 T 1440 765 L 1440 960 L 0 960 Z"
        fill="url(#hillSageDeep)"
      />
    </svg>
  </div>
);

export const BrandHeartLogo: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
    {/* Left sage leaf */}
    <path
      d="M31 53C19 44 10 34.5 10 23C10 15.5 15.8 10 22.8 10C27.2 10 30.2 12.6 31.8 16C30.4 25.5 29.8 39 31 53Z"
      fill="#7D9D82"
    />
    {/* Right ochre leaf */}
    <path
      d="M33 53C45 44 54 34.5 54 23C54 15.5 48.2 10 41.2 10C36.8 10 33.8 12.6 32.2 16C33.6 25.5 34.2 39 33 53Z"
      fill="#DFAD56"
    />
    {/* Leaf veins */}
    <path
      d="M20 20C24 26 27.5 34 30 44"
      stroke="#FAF6EE"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeOpacity="0.85"
    />
    <path
      d="M44 20C40 26 36.5 34 34 44"
      stroke="#FAF6EE"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeOpacity="0.85"
    />
  </svg>
);

export const MandalaLotusGraphic: React.FC<{ className?: string }> = ({
  className = 'w-44 h-44',
}) => (
  <svg viewBox="0 0 200 200" className={className} fill="none" aria-hidden="true">
    {/* Outer gentle halo ring */}
    <circle cx="100" cy="100" r="88" stroke="#273A54" strokeOpacity="0.14" strokeWidth="1.2" />
    <circle
      cx="100"
      cy="100"
      r="76"
      stroke="#DFAD58"
      strokeOpacity="0.5"
      strokeWidth="1.2"
      strokeDasharray="3 5"
    />
    {/* Secondary outer crisp lotus petals */}
    {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((deg) => (
      <g key={deg} transform={`rotate(${deg} 100 100)`}>
        <path
          d="M100 28 C111 49, 111 69, 100 84 C89 69, 89 49, 100 28 Z"
          fill="#FFFFFF"
          fillOpacity="0.55"
          stroke="#273A54"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </g>
    ))}
    {/* Primary 8 open line-art lotus petals */}
    {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
      <g key={deg} transform={`rotate(${deg} 100 100)`}>
        <path
          d="M100 18 C115 44, 115 68, 100 84 C85 68, 85 44, 100 18 Z"
          fill="#FFFFFF"
          fillOpacity="0.68"
          stroke="#273A54"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M100 30 L100 76"
          stroke="#273A54"
          strokeWidth="1.2"
          strokeOpacity="0.35"
          strokeLinecap="round"
        />
      </g>
    ))}
    {/* Inner golden halo petals */}
    {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
      <g key={`inner-${deg}`} transform={`rotate(${deg} 100 100)`}>
        <path
          d="M100 54 C107 67, 107 79, 100 89 C93 79, 93 67, 100 54 Z"
          fill="#FAF6EE"
          fillOpacity="0.82"
          stroke="#DFAD58"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </g>
    ))}
    <circle cx="100" cy="100" r="20" fill="#FAF6EE" stroke="#E7BC6E" strokeWidth="2.4" />
    <circle cx="100" cy="100" r="11" fill="#E7BC6E" fillOpacity="0.45" stroke="#DFAD58" strokeWidth="1.6" />
    <circle cx="100" cy="100" r="4.5" fill="#DFAD58" />
  </svg>
);

export const LayeredHeartGraphic: React.FC<{ className?: string }> = ({
  className = 'w-28 h-28',
}) => (
  <svg viewBox="0 0 120 112" className={className} fill="none" aria-hidden="true">
    {/* Outer soft blush halo heart */}
    <path
      d="M60 102C60 102 10 72 10 37C10 20 23 8 38.5 8C48.5 8 56 13.5 60 20.5C64 13.5 71.5 8 81.5 8C97 8 110 20 110 37C110 72 60 102 60 102Z"
      fill="#F5D2CE"
      fillOpacity="0.72"
    />
    {/* Mid warm cream-peach heart */}
    <path
      d="M60 89C60 89 22 65 22 39C22 26 32 17 43.5 17C51 17 57 21.5 60 27C63 21.5 69 17 76.5 17C88 17 98 26 98 39C98 65 60 89 60 89Z"
      fill="#F7E3DA"
    />
    {/* Inner rose-coral heart with warm rose-gold border */}
    <path
      d="M60 76C60 76 34 58.5 34 41C34 32 41 26 48.5 26C54 26 58 29 60 33C62 29 66 26 71.5 26C79 26 86 32 86 41C86 58.5 60 76 60 76Z"
      fill="#F2ACA3"
      stroke="#E2AE7B"
      strokeWidth="2.5"
    />
    {/* Tiny gentle sheen */}
    <circle cx="44" cy="36" r="3.5" fill="#FFFFFF" fillOpacity="0.6" />
  </svg>
);

export const SceneArtwork: React.FC<{
  sceneId: BuiltInSceneId;
  className?: string;
}> = ({ sceneId, className = 'h-full w-full' }) => {
  switch (sceneId) {
    case 'sunrise':
      return (
        <svg viewBox="0 0 400 280" className={className} preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="sunSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9EC3DF" />
              <stop offset="60%" stopColor="#F6DCAC" />
              <stop offset="100%" stopColor="#F2B880" />
            </linearGradient>
          </defs>
          <rect width="400" height="280" fill="url(#sunSky)" />
          <circle cx="205" cy="145" r="46" fill="#FFF3D2" fillOpacity="0.92" />
          <path d="M0 190 Q110 140 220 185 T400 165 L400 280 L0 280 Z" fill="#C9A86A" />
          <path d="M0 218 Q130 185 265 215 T400 202 L400 280 L0 280 Z" fill="#7D9D82" />
        </svg>
      );
    case 'forest':
      return (
        <svg viewBox="0 0 400 280" className={className} preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="280" fill="#DDEADF" />
          <circle cx="290" cy="70" r="65" fill="#F8E7B9" fillOpacity="0.85" />
          <path d="M0 210 Q140 165 290 205 T400 190 L400 280 L0 280 Z" fill="#7D9D82" />
          <path d="M90 220 L115 110 L140 220 Z" fill="#466951" />
          <path d="M165 225 L198 86 L231 225 Z" fill="#355540" />
          <path d="M250 225 L278 125 L306 225 Z" fill="#5A7E63" />
          <path d="M0 245 Q200 215 400 245 L400 280 L0 280 Z" fill="#2E4B39" />
        </svg>
      );
    case 'coast':
      return (
        <svg viewBox="0 0 400 280" className={className} preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="280" fill="#E6EFF6" />
          <rect y="110" width="400" height="80" fill="#F4DFB6" fillOpacity="0.7" />
          <circle cx="135" cy="130" r="34" fill="#DFAD56" fillOpacity="0.85" />
          <rect y="168" width="400" height="112" fill="#5C85A5" />
          <path d="M20 192 H160 M195 208 H340 M75 232 H250" stroke="#F8F5EE" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.55" />
        </svg>
      );
    case 'cat':
      return (
        <svg viewBox="0 0 400 280" className={className} preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="280" fill="#F5EADB" />
          <circle cx="200" cy="145" r="88" fill="#EBD8BD" />
          {/* Ears */}
          <path d="M148 118 L158 72 L190 100 Z" fill="#635852" />
          <path d="M252 118 L242 72 L210 100 Z" fill="#635852" />
          {/* Head & body */}
          <ellipse cx="200" cy="186" rx="64" ry="52" fill="#766A63" />
          <circle cx="200" cy="128" r="46" fill="#766A63" />
          {/* Closed happy eyes */}
          <path d="M174 126 Q182 118 190 126" stroke="#FAF4EB" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M210 126 Q218 118 226 126" stroke="#FAF4EB" strokeWidth="3" strokeLinecap="round" fill="none" />
          {/* Nose & smile */}
          <polygon points="196,136 204,136 200,141" fill="#F2AE9D" />
          <path d="M192 145 Q200 151 208 145" stroke="#FAF4EB" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'tea':
      return (
        <svg viewBox="0 0 400 280" className={className} preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="280" fill="#F2ECE0" />
          <rect y="195" width="400" height="85" fill="#DEC8A4" />
          {/* Steam */}
          <path d="M175 110 Q165 85 180 65 M202 106 Q214 82 198 58 M225 112 Q216 90 228 70" stroke="#A6957E" strokeWidth="3" strokeLinecap="round" fill="none" strokeOpacity="0.65" />
          {/* Cup & saucer */}
          <ellipse cx="200" cy="204" rx="74" ry="16" fill="#FAF6EE" stroke="#CBB79B" strokeWidth="2" />
          <path d="M150 132 H250 L238 196 Q200 212 162 196 Z" fill="#FAF6EE" stroke="#CBB79B" strokeWidth="2" />
          <path d="M248 145 C270 145, 270 176, 243 178" stroke="#CBB79B" strokeWidth="7" strokeLinecap="round" fill="none" />
          <ellipse cx="200" cy="134" rx="46" ry="10" fill="#DFAD56" fillOpacity="0.75" />
        </svg>
      );
    case 'friends':
      return (
        <svg viewBox="0 0 400 280" className={className} preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="280" fill="#F9EEDB" />
          <circle cx="315" cy="65" r="44" fill="#F4C97A" fillOpacity="0.65" />
          <path d="M0 210 Q180 175 400 205 L400 280 L0 280 Z" fill="#8AA98D" />
          {/* Two warm silhouettes */}
          <circle cx="155" cy="138" r="24" fill="#23334B" />
          <path d="M120 220 C120 178, 190 178, 190 220 Z" fill="#23334B" />
          <circle cx="235" cy="132" r="25" fill="#DFAD56" />
          <path d="M198 220 C198 174, 272 174, 272 220 Z" fill="#C28836" />
        </svg>
      );
    case 'garden':
      return (
        <svg viewBox="0 0 400 280" className={className} preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="280" fill="#E5EFE5" />
          <path d="M0 198 Q180 156 400 194 L400 280 L0 280 Z" fill="#7D9D82" />
          {[95, 165, 240, 310].map((x, idx) => (
            <g key={x}>
              <path d={`M${x} 215 L${x} 130`} stroke="#3B6347" strokeWidth="4" strokeLinecap="round" />
              <circle
                cx={x}
                cy="122"
                r="18"
                fill={['#D95B5B', '#DFAD56', '#89669E', '#E68A47'][idx]}
              />
              <circle cx={x} cy="122" r="6" fill="#FAF6EE" />
            </g>
          ))}
        </svg>
      );
    case 'lantern':
    default:
      return (
        <svg viewBox="0 0 400 280" className={className} preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="280" fill="#23334B" />
          <circle cx="200" cy="145" r="85" fill="#DFAD56" fillOpacity="0.22" />
          <circle cx="200" cy="145" r="52" fill="#F8DF9D" fillOpacity="0.32" />
          <line x1="200" y1="0" x2="200" y2="85" stroke="#DFAD56" strokeWidth="3" />
          <rect x="166" y="85" width="68" height="106" rx="22" fill="#F6D58E" stroke="#DFAD56" strokeWidth="4" />
          <rect x="178" y="75" width="44" height="14" rx="4" fill="#465973" />
          <rect x="178" y="186" width="44" height="12" rx="4" fill="#465973" />
        </svg>
      );
  }
};
