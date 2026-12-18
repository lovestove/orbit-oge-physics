const INK = '#2F264A'

export function WorldItemArt({ id, level = 1, evening = false, size = 68 }: { id: string; level?: number; evening?: boolean; size?: number }) {
  const glow = evening ? 0.85 : 0.12
  return (
    <svg width={size} height={size} viewBox="0 0 90 90" style={{ overflow: 'visible' }} aria-hidden="true">
      {id === 'house' && (
        <g>
          {/* Chimney */}
          <rect x="55" y="18" width="11" height="22" rx="2" fill="#DC9A84" stroke={INK} strokeWidth="2.3" />
          {level >= 2 && <circle cx="62" cy="11" r="4.5" fill="#FFFFFF" opacity="0.65" />}
          {level >= 3 && <circle cx="69" cy="6" r="5.5" fill="#FFFFFF" opacity="0.5" />}
          {/* Walls */}
          <rect x="20" y="42" width="50" height="36" rx="6" fill="#FBF4E9" stroke={INK} strokeWidth="2.5" />
          {/* Roof */}
          <path d="M12 45 L45 16 L78 45 Z" fill={level >= 3 ? '#9B82DA' : level >= 2 ? '#C58FAE' : '#E79E87'} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M22 41 L45 21" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.45" />
          {/* Round attic window */}
          <circle cx="45" cy="36" r="6" fill={evening ? '#FFE18B' : '#9AD0EA'} stroke={INK} strokeWidth="2" />
          {evening && <circle cx="45" cy="36" r="11" fill="#FFE082" opacity="0.35" />}
          {/* Door */}
          <path d="M38 78 V62 a7 7 0 0 1 14 0 V78 Z" fill="#9E82D2" stroke={INK} strokeWidth="2.2" />
          <circle cx="48" cy="68" r="1.7" fill="#FDE18E" />
          {/* Windows */}
          <rect x="26" y="54" width="9" height="10" rx="2" fill={evening ? '#FFE18B' : '#BFE2F5'} stroke={INK} strokeWidth="1.9" />
          <rect x="55" y="54" width="9" height="10" rx="2" fill={evening ? '#FFE18B' : '#BFE2F5'} stroke={INK} strokeWidth="1.9" />
          {level >= 2 && <path d="M18 76 h54" stroke="#9BD4B8" strokeWidth="4" strokeLinecap="round" />}
        </g>
      )}
      {id === 'telescope' && (
        <g>
          <path d="M33 78 L45 48 L57 78" fill="none" stroke="#8C7160" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="45" y1="48" x2="45" y2="79" stroke="#8C7160" strokeWidth="2.6" strokeLinecap="round" />
          <g transform="rotate(-32 45 46)">
            <rect x="19" y="39" width="52" height="14" rx="5" fill={level >= 3 ? '#F4CE79' : '#B4A1E6'} stroke={INK} strokeWidth="2.3" />
            <rect x="64" y="37" width="9" height="18" rx="3" fill="#FFF3D2" stroke={INK} strokeWidth="2.2" />
            <rect x="16" y="42" width="7" height="8" rx="2" fill="#E89E89" stroke={INK} strokeWidth="2" />
          </g>
          {level >= 2 && <path d="M74 20 L76 24 L80 26 L76 28 L74 32 L72 28 L68 26 L72 24 Z" fill="#F5C453" />}
        </g>
      )}
      {id === 'observatory' && (
        <g>
          <rect x="20" y="46" width="50" height="33" rx="6" fill="#F8F2EC" stroke={INK} strokeWidth="2.5" />
          <path d="M17 48 a28 28 0 0 1 56 0 Z" fill={level >= 3 ? '#9B89DB' : '#B8A8E8'} stroke={INK} strokeWidth="2.5" />
          <path d="M54 25 L67 16 L71 22 L58 31 Z" fill="#F7D587" stroke={INK} strokeWidth="2" />
          <path d="M39 79 V62 a6 6 0 0 1 12 0 V79 Z" fill="#7D6BBE" stroke={INK} strokeWidth="2.1" />
          <circle cx="29" cy="59" r="4.5" fill={evening ? '#FFE18B' : '#BDE3F5'} stroke={INK} strokeWidth="1.8" />
          <circle cx="61" cy="59" r="4.5" fill={evening ? '#FFE18B' : '#BDE3F5'} stroke={INK} strokeWidth="1.8" />
        </g>
      )}
      {id === 'greenhouse' && (
        <g>
          <rect x="16" y="66" width="58" height="12" rx="4" fill="#E5C0A7" stroke={INK} strokeWidth="2.3" />
          <path d="M18 67 C18 32, 72 32, 72 67 Z" fill="#D5F2EE" fillOpacity="0.88" stroke={INK} strokeWidth="2.4" />
          <path d="M45 34 V67 M28 45 C36 48 54 48 62 45" stroke="#80BBB7" strokeWidth="2" fill="none" />
          <circle cx="34" cy="58" r="6.5" fill="#78C59B" stroke={INK} strokeWidth="1.7" />
          <circle cx="52" cy="55" r="7.5" fill="#92D6AA" stroke={INK} strokeWidth="1.7" />
          <circle cx="52" cy="52" r="2.2" fill="#F59AB0" />
          <circle cx="36" cy="56" r="2" fill="#FDE08B" />
          {evening && <ellipse cx="45" cy="55" rx="22" ry="15" fill="#FFE6A3" opacity="0.28" />}
        </g>
      )}
      {id === 'lab_dome' && (
        <g>
          <rect x="18" y="62" width="54" height="16" rx="5" fill="#EDE8FA" stroke={INK} strokeWidth="2.3" />
          <path d="M22 62 C22 30, 68 30, 68 62 Z" fill="#DCECF9" stroke={INK} strokeWidth="2.4" />
          <path d="M38 62 L42 46 L48 46 L52 62 Z" fill="#F4C5A7" stroke={INK} strokeWidth="2" />
          <circle cx="45" cy="41" r="4" fill="#9BE0CA" stroke={INK} strokeWidth="1.8" />
          <circle cx="62" cy="70" r="3" fill={evening ? '#FFE18B' : '#7BC4E6'} />
        </g>
      )}
      {id === 'tree_pine' && (
        <g>
          <rect x="40" y="59" width="10" height="20" rx="3" fill="#B58467" stroke={INK} strokeWidth="2.2" />
          <path d="M18 62 L45 30 L72 62 Z" fill="#76BA9E" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M24 46 L45 20 L66 46 Z" fill="#94D3B6" stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M31 32 L45 14 L59 32 Z" fill="#B4E4CA" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          {level >= 2 && <circle cx="38" cy="42" r="2.6" fill="#FDE08B" />}
          {level >= 3 && <circle cx="54" cy="52" r="2.6" fill="#F7ABC2" />}
        </g>
      )}
      {id === 'tree_sakura' && (
        <g>
          <path d="M40 79 C42 62, 40 50, 44 42 H49 C51 52, 50 64, 52 79 Z" fill="#A97B6A" stroke={INK} strokeWidth="2.3" />
          <circle cx="45" cy="36" r="19" fill="#F7C7D8" stroke={INK} strokeWidth="2.3" />
          <circle cx="29" cy="42" r="12" fill="#FAD7E3" stroke={INK} strokeWidth="2.1" />
          <circle cx="61" cy="41" r="12" fill="#F3B8CE" stroke={INK} strokeWidth="2.1" />
          <circle cx="20" cy="60" r="2.4" fill="#F7B7CF" />
          <circle cx="71" cy="58" r="2" fill="#FAD2E1" />
        </g>
      )}
      {id === 'flower_patch' && (
        <g>
          <ellipse cx="45" cy="70" rx="28" ry="8" fill="#A4DABF" stroke={INK} strokeWidth="2" />
          {[[30, 56, '#F7ABC2'], [45, 51, '#FDE08B'], [60, 58, '#B8A2EE']].map(([x, y, c], i) => (
            <g key={i} transform={`translate(${x},${y})`}>
              <line x1="0" y1="0" x2="0" y2="14" stroke="#4D9B7B" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="0" cy="-2" r="6.5" fill={c as string} stroke={INK} strokeWidth="1.9" />
              <circle cx="0" cy="-2" r="2.3" fill="#FFF8E2" />
            </g>
          ))}
        </g>
      )}
      {id === 'lantern' && (
        <g>
          <circle cx="45" cy="34" r={evening ? 26 : 15} fill="#FFE69A" opacity={glow * 0.45} />
          <rect x="42" y="42" width="6" height="36" rx="2" fill="#6E618D" stroke={INK} strokeWidth="2" />
          <path d="M35 28 H55 L52 44 H38 Z" fill="#FFF2BA" stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M32 28 Q45 17 58 28 Z" fill="#7D6DA6" stroke={INK} strokeWidth="2.2" />
          <rect x="37" y="75" width="16" height="5" rx="2.5" fill="#6E618D" stroke={INK} strokeWidth="1.9" />
        </g>
      )}
      {id === 'stone_path' && (
        <g>
          <ellipse cx="30" cy="68" rx="12" ry="6" fill="#E6DDD2" stroke={INK} strokeWidth="2" />
          <ellipse cx="48" cy="62" rx="11" ry="5.5" fill="#F0E9E0" stroke={INK} strokeWidth="2" />
          <ellipse cx="64" cy="56" rx="9" ry="4.5" fill="#E6DDD2" stroke={INK} strokeWidth="2" />
        </g>
      )}
      {id === 'bench' && (
        <g>
          <rect x="20" y="54" width="50" height="8" rx="3" fill="#DCA982" stroke={INK} strokeWidth="2.2" />
          <rect x="20" y="42" width="50" height="9" rx="3" fill="#E8BE9A" stroke={INK} strokeWidth="2.2" />
          <rect x="25" y="62" width="5" height="16" rx="2" fill="#7D6A9B" stroke={INK} strokeWidth="2" />
          <rect x="60" y="62" width="5" height="16" rx="2" fill="#7D6A9B" stroke={INK} strokeWidth="2" />
          <rect x="34" y="48" width="14" height="6" rx="2" fill="#92C7E6" stroke={INK} strokeWidth="1.7" />
        </g>
      )}
      {id === 'rose_dome' && (
        <g>
          <ellipse cx="45" cy="72" rx="20" ry="6" fill="#CE9F7D" stroke={INK} strokeWidth="2.2" />
          <path d="M28 70 C28 24, 62 24, 62 70 Z" fill="#E3F2FA" fillOpacity="0.6" stroke={INK} strokeWidth="2.2" />
          <line x1="45" y1="68" x2="45" y2="48" stroke="#4D9C7D" strokeWidth="2.6" />
          <circle cx="45" cy="44" r="7.5" fill="#EC86A2" stroke={INK} strokeWidth="2" />
          <path d="M41 43 C44 39 48 41 46 46" fill="none" stroke="#FAD4DF" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}
      {id === 'campfire' && (
        <g>
          <circle cx="45" cy="56" r={evening ? 24 : 12} fill="#FFD68A" opacity={glow * 0.4} />
          <rect x="26" y="66" width="38" height="7" rx="3.5" transform="rotate(-10 45 69)" fill="#A9795E" stroke={INK} strokeWidth="2" />
          <rect x="26" y="66" width="38" height="7" rx="3.5" transform="rotate(10 45 69)" fill="#96684E" stroke={INK} strokeWidth="2" />
          <path d="M45 36 C56 50, 56 64, 45 66 C34 64, 34 50, 45 36 Z" fill="#F49A64" stroke={INK} strokeWidth="2.1" />
          <path d="M45 48 C50 56, 50 63, 45 64 C40 63, 40 56, 45 48 Z" fill="#FFE69A" />
        </g>
      )}
      {id === 'pond_bridge' && (
        <g>
          <ellipse cx="45" cy="66" rx="31" ry="11" fill="#8CD0DE" stroke={INK} strokeWidth="2.2" />
          <path d="M24 64 C32 48, 58 48, 66 64" fill="none" stroke="#D9A682" strokeWidth="7" strokeLinecap="round" />
          <path d="M24 64 C32 48, 58 48, 66 64" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          <path d="M26 70 h10 M52 72 h8" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
        </g>
      )}
      {id === 'crystal_cluster' && (
        <g>
          <polygon points="34,76 26,46 38,34 45,76" fill="#C7A8F0" stroke={INK} strokeWidth="2.2" />
          <polygon points="43,76 47,26 59,36 56,76" fill="#A687E0" stroke={INK} strokeWidth="2.2" />
          <polygon points="55,76 62,48 70,54 64,76" fill="#E3D2FA" stroke={INK} strokeWidth="2.1" />
          {evening && <circle cx="48" cy="48" r="20" fill="#CEB4FF" opacity="0.32" />}
        </g>
      )}
      {id === 'solar_panel' && (
        <g>
          <line x1="45" y1="54" x2="45" y2="78" stroke="#7A7696" strokeWidth="4.5" strokeLinecap="round" />
          <polygon points="18,40 66,30 74,52 26,62" fill="#6393CC" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M34 37 L42 58 M50 34 L58 55 M22 51 L70 41" stroke="#B7DCF7" strokeWidth="1.8" />
        </g>
      )}
      {id === 'antenna' && (
        <g>
          <line x1="45" y1="45" x2="45" y2="79" stroke="#787299" strokeWidth="4" strokeLinecap="round" />
          <path d="M22 44 C26 20, 62 18, 68 42 Z" fill="#EAE6F6" stroke={INK} strokeWidth="2.3" />
          <line x1="45" y1="30" x2="62" y2="18" stroke={INK} strokeWidth="2.4" />
          <circle cx="63" cy="17" r="4" fill="#F5C453" stroke={INK} strokeWidth="1.9" />
          <path d="M68 12 a8 8 0 0 1 8 8 M70 6 a14 14 0 0 1 13 13" fill="none" stroke="#8574CF" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
        </g>
      )}
      {id === 'mini_rocket' && (
        <g>
          <ellipse cx="45" cy="77" rx="18" ry="4" fill="#2F264A" opacity="0.16" />
          <path d="M32 62 L22 75 L34 71 Z" fill="#EC9A83" stroke={INK} strokeWidth="2.1" />
          <path d="M58 62 L68 75 L56 71 Z" fill="#EC9A83" stroke={INK} strokeWidth="2.1" />
          <path d="M45 14 C60 28, 60 54, 57 68 H33 C30 54, 30 28, 45 14 Z" fill="#FCF6EE" stroke={INK} strokeWidth="2.5" />
          <path d="M37 26 Q45 20 53 26" fill="none" stroke="#EC9A83" strokeWidth="5" />
          <circle cx="45" cy="44" r="7.5" fill="#90C7E6" stroke={INK} strokeWidth="2.2" />
          <circle cx="43" cy="42" r="2" fill="#FFFFFF" />
        </g>
      )}
      {id === 'satellite' && (
        <g transform="rotate(-14 45 45)">
          <rect x="8" y="36" width="24" height="18" rx="3" fill="#7FA9DF" stroke={INK} strokeWidth="2.1" />
          <rect x="58" y="36" width="24" height="18" rx="3" fill="#7FA9DF" stroke={INK} strokeWidth="2.1" />
          <line x1="16" y1="36" x2="16" y2="54" stroke="#DCECF9" strokeWidth="1.5" />
          <line x1="66" y1="36" x2="66" y2="54" stroke="#DCECF9" strokeWidth="1.5" />
          <rect x="34" y="32" width="22" height="26" rx="6" fill="#E8E1FA" stroke={INK} strokeWidth="2.3" />
          <circle cx="45" cy="45" r="5" fill="#F8D67A" stroke={INK} strokeWidth="1.9" />
          <line x1="45" y1="32" x2="45" y2="20" stroke={INK} strokeWidth="2.1" />
          <circle cx="45" cy="18" r="3" fill="#EE9E89" />
        </g>
      )}
      {id === 'mini_planet' && (
        <g>
          <ellipse cx="45" cy="45" rx="34" ry="10" transform="rotate(-18 45 45)" fill="none" stroke="#F4CE90" strokeWidth="5" opacity="0.85" />
          <circle cx="45" cy="45" r="19" fill="#BFA8EE" stroke={INK} strokeWidth="2.4" />
          <path d="M32 39 C39 36, 48 41, 56 37" stroke="#E8DDFB" strokeWidth="3" fill="none" opacity="0.7" />
          <path d="M13 51 C26 60, 62 49, 77 39" fill="none" stroke="#E8B872" strokeWidth="4.5" strokeLinecap="round" />
        </g>
      )}
      {id === 'magnetic_globe' && (
        <g>
          <rect x="28" y="69" width="34" height="8" rx="4" fill="#A999D9" stroke={INK} strokeWidth="2.1" />
          <circle cx="45" cy="43" r="16" fill="#8CD0C5" stroke={INK} strokeWidth="2.3" />
          <path d="M34 39 Q46 33 55 46" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
          <ellipse cx="45" cy="43" rx="23" ry="8" fill="none" stroke="#E598B4" strokeWidth="1.8" strokeDasharray="3 3" />
        </g>
      )}
      {id === 'prism_tower' && (
        <g>
          <path d="M10 46 L42 40" stroke="#FFF4C2" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M48 40 L80 30 M48 44 L80 42 M48 48 L80 54" stroke="#E89CB9" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M48 44 L80 42" stroke="#85C7E8" strokeWidth="2.5" strokeLinecap="round" />
          <polygon points="45,18 24,72 66,72" fill="#E3F2FA" fillOpacity="0.82" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
        </g>
      )}
      {id === 'atom_model' && (
        <g>
          <rect x="30" y="72" width="30" height="6" rx="3" fill="#B5A4E4" stroke={INK} strokeWidth="2" />
          <ellipse cx="45" cy="44" rx="27" ry="10" transform="rotate(28 45 44)" fill="none" stroke="#8B79CC" strokeWidth="2" />
          <ellipse cx="45" cy="44" rx="27" ry="10" transform="rotate(-28 45 44)" fill="none" stroke="#5CA8C9" strokeWidth="2" />
          <circle cx="45" cy="44" r="7" fill="#F09A82" stroke={INK} strokeWidth="2.1" />
          <circle cx="24" cy="34" r="3" fill="#F7D57E" stroke={INK} strokeWidth="1.5" />
          <circle cx="67" cy="54" r="3" fill="#82D1B8" stroke={INK} strokeWidth="1.5" />
        </g>
      )}
      {id === 'star_projector' && (
        <g>
          <polygon points="45,42 18,10 72,10" fill="#FFEBA3" opacity="0.28" />
          <circle cx="32" cy="18" r="2.2" fill="#F8D67A" />
          <circle cx="56" cy="15" r="2.6" fill="#B9A6EE" />
          <path d="M26 76 L32 48 H58 L64 76 Z" fill="#C9BCEB" stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
          <ellipse cx="45" cy="48" rx="14" ry="5" fill="#7566B5" stroke={INK} strokeWidth="2" />
        </g>
      )}
      {id === 'weather_vane' && (
        <g>
          <line x1="45" y1="22" x2="45" y2="79" stroke="#7E7299" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M20 34 L62 34 L72 28 L62 22 L20 22 L27 28 Z" fill="#F4A890" stroke={INK} strokeWidth="2.1" strokeLinejoin="round" />
          <line x1="30" y1="48" x2="60" y2="48" stroke="#7E7299" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}
      {id === 'bookshelf_nook' && (
        <g>
          <rect x="42" y="54" width="6" height="25" rx="2" fill="#A97B61" stroke={INK} strokeWidth="2" />
          <rect x="24" y="28" width="42" height="28" rx="4" fill="#FAF1E4" stroke={INK} strokeWidth="2.3" />
          <path d="M18 30 L45 14 L72 30 Z" fill="#8CCCB6" stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
          <rect x="30" y="36" width="6" height="16" rx="1" fill="#F29E8B" stroke={INK} strokeWidth="1.5" />
          <rect x="38" y="38" width="6" height="14" rx="1" fill="#8AC2E4" stroke={INK} strokeWidth="1.5" />
          <rect x="46" y="35" width="7" height="17" rx="1" fill="#F7D57E" stroke={INK} strokeWidth="1.5" />
        </g>
      )}
      {id === 'math_geo_garden' && (
        <g>
          <polygon points="45,22 74,45 45,74 16,45" fill="#A7F3D0" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="45,32 64,45 45,64 26,45" fill="#5EEAD4" stroke={INK} strokeWidth="1.8" />
          <circle cx="45" cy="48" r="6" fill="#FDE68A" stroke={INK} strokeWidth="1.8" />
        </g>
      )}
      {id === 'math_arch_bridge' && (
        <g>
          <path d="M12 68 Q45 24 78 68" fill="none" stroke="#0D9488" strokeWidth="6" strokeLinecap="round" />
          <path d="M12 68 Q45 24 78 68" fill="none" stroke={INK} strokeWidth="2" />
          <line x1="12" y1="68" x2="78" y2="68" stroke={INK} strokeWidth="2.6" />
          <line x1="28" y1="54" x2="28" y2="68" stroke={INK} strokeWidth="2" />
          <line x1="45" y1="46" x2="45" y2="68" stroke={INK} strokeWidth="2" />
          <line x1="62" y1="54" x2="62" y2="68" stroke={INK} strokeWidth="2" />
        </g>
      )}
      {id === 'math_geo_dome' && (
        <g>
          <path d="M16 70 A29 29 0 0 1 74 70 Z" fill="#CCFBF1" stroke={INK} strokeWidth="2.4" />
          <path d="M16 70 L32 45 L45 70 L58 45 L74 70 M32 45 L58 45 M45 41 L32 45 M45 41 L58 45" fill="none" stroke="#0D9488" strokeWidth="1.8" />
          <rect x="14" y="69" width="62" height="7" rx="3" fill="#99F6E4" stroke={INK} strokeWidth="2" />
        </g>
      )}
      {id === 'math_fractal_spire' && (
        <g>
          <line x1="45" y1="78" x2="45" y2="46" stroke="#0F766E" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="45" y1="48" x2="27" y2="30" stroke="#14B8A6" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="45" y1="48" x2="63" y2="30" stroke="#14B8A6" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="27" y1="30" x2="18" y2="18" stroke="#5EEAD4" strokeWidth="2" strokeLinecap="round" />
          <line x1="27" y1="30" x2="34" y2="16" stroke="#5EEAD4" strokeWidth="2" strokeLinecap="round" />
          <line x1="63" y1="30" x2="56" y2="16" stroke="#5EEAD4" strokeWidth="2" strokeLinecap="round" />
          <line x1="63" y1="30" x2="72" y2="18" stroke="#5EEAD4" strokeWidth="2" strokeLinecap="round" />
          <circle cx="18" cy="18" r="3" fill="#FCD34D" />
          <circle cx="72" cy="18" r="3" fill="#FCD34D" />
          <circle cx="34" cy="16" r="3" fill="#F9A8D4" />
          <circle cx="56" cy="16" r="3" fill="#F9A8D4" />
        </g>
      )}
      {id === 'math_nav_beacon' && (
        <g>
          <polygon points="34,78 45,24 56,78" fill="#E0F2FE" stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
          <circle cx="45" cy="22" r="7" fill="#FDBA74" stroke={INK} strokeWidth="2" />
          <circle cx="45" cy="22" r="14" fill="none" stroke="#14B8A6" strokeWidth="1.6" strokeDasharray="4 3" />
        </g>
      )}
      {id === 'math_pavilion' && (
        <g>
          <rect x="20" y="42" width="50" height="34" rx="4" fill="#F0FDFA" stroke={INK} strokeWidth="2.3" />
          <polygon points="14,44 45,20 76,44" fill="#2DD4BF" stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
          <line x1="30" y1="44" x2="30" y2="76" stroke={INK} strokeWidth="2" />
          <line x1="45" y1="44" x2="45" y2="76" stroke={INK} strokeWidth="2" />
          <line x1="60" y1="44" x2="60" y2="76" stroke={INK} strokeWidth="2" />
        </g>
      )}
    </svg>
  )
}

export function RegionBadgeArt({ biome, color, size = 56 }: { biome: string; color: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="36" r="22" fill={color} opacity="0.22" />
      <path d="M12 40 C16 24, 48 24, 52 40 C48 53, 16 53, 12 40 Z" fill="#FFFFFF" stroke={INK} strokeWidth="2.2" />
      {biome === 'measure' && <rect x="22" y="20" width="20" height="16" rx="3" fill={color} stroke={INK} strokeWidth="2" />}
      {biome === 'motion' && <path d="M18 36 Q32 14 48 30" fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" />}
      {biome === 'mechanics' && <polygon points="32,14 42,34 22,34" fill={color} stroke={INK} strokeWidth="2" />}
      {biome === 'pressure' && <path d="M32 15 C42 28, 42 38, 32 39 C22 38, 22 28, 32 15 Z" fill={color} stroke={INK} strokeWidth="2" />}
      {biome === 'thermal' && <path d="M32 13 C43 24, 42 37, 32 39 C22 37, 21 24, 32 13 Z" fill={color} stroke={INK} strokeWidth="2" />}
      {biome === 'electric' && <path d="M35 14 L22 31 H31 L28 45 L42 27 H33 Z" fill={color} stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />}
      {biome === 'magnet' && <path d="M22 18 v12 a10 10 0 0 0 20 0 v-12 h-6 v12 a4 4 0 0 1 -8 0 v-12 Z" fill={color} stroke={INK} strokeWidth="2" />}
      {biome === 'optics' && <polygon points="32,14 18,37 46,37" fill={color} opacity="0.8" stroke={INK} strokeWidth="2" />}
      {biome === 'atomic' && <g><ellipse cx="32" cy="28" rx="14" ry="5" transform="rotate(30 32 28)" fill="none" stroke={color} strokeWidth="2.2" /><ellipse cx="32" cy="28" rx="14" ry="5" transform="rotate(-30 32 28)" fill="none" stroke={color} strokeWidth="2.2" /><circle cx="32" cy="28" r="4.5" fill={color} stroke={INK} strokeWidth="1.8" /></g>}
      {biome === 'orbital' && <g><circle cx="32" cy="26" r="10" fill={color} stroke={INK} strokeWidth="2" /><ellipse cx="32" cy="26" rx="18" ry="5.5" transform="rotate(-18 32 26)" fill="none" stroke="#F4CA6E" strokeWidth="2.8" /></g>}
    </svg>
  )
}

export function CollectionArt({ art, color, size = 56 }: { art: string; color: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="26" fill={color} opacity="0.16" />
      {art === 'saturn' && <g><ellipse cx="32" cy="32" rx="23" ry="7" transform="rotate(-16 32 32)" fill="none" stroke={color} strokeWidth="4" /><circle cx="32" cy="32" r="13" fill={color} stroke={INK} strokeWidth="2.2" /></g>}
      {(art === 'planet' || art === 'jupiter') && <g><circle cx="32" cy="32" r="16" fill={color} stroke={INK} strokeWidth="2.2" /><path d="M19 29 Q32 25 45 31" stroke="#FFFFFF" strokeWidth="2.8" fill="none" opacity="0.65" /></g>}
      {art === 'moon' && <path d="M36 15 A17 17 0 1 0 49 41 A13 13 0 1 1 36 15 Z" fill={color} stroke={INK} strokeWidth="2.2" />}
      {art === 'star' && <path d="M32 10 L37 25 L53 26 L40 36 L44 51 L32 42 L20 51 L24 36 L11 26 L27 25 Z" fill={color} stroke={INK} strokeWidth="2.1" strokeLinejoin="round" />}
      {art === 'galaxy' && <g><ellipse cx="32" cy="32" rx="21" ry="9" transform="rotate(-24 32 32)" fill={color} opacity="0.65" stroke={INK} strokeWidth="2" /><circle cx="32" cy="32" r="6" fill="#FFF7D8" stroke={INK} strokeWidth="1.8" /></g>}
      {(art === 'satellite' || art === 'sputnik') && <g><rect x="10" y="25" width="13" height="14" rx="2" fill="#8CC1E4" stroke={INK} strokeWidth="1.9" /><rect x="41" y="25" width="13" height="14" rx="2" fill="#8CC1E4" stroke={INK} strokeWidth="1.9" /><circle cx="32" cy="32" r="9" fill={color} stroke={INK} strokeWidth="2.1" /></g>}
      {art === 'rocket' && <g transform="rotate(24 32 32)"><path d="M32 11 C42 22 42 40 39 49 H25 C22 40 22 22 32 11 Z" fill={color} stroke={INK} strokeWidth="2.1" /><circle cx="32" cy="29" r="4.5" fill="#E6F4FA" stroke={INK} strokeWidth="1.8" /></g>}
      {art === 'wave' && <path d="M10 34 Q21 16 32 34 T54 34" fill="none" stroke={color} strokeWidth="4.2" strokeLinecap="round" />}
      {art === 'rainbow' && <g fill="none" strokeWidth="3.5" strokeLinecap="round"><path d="M14 44 A18 18 0 0 1 50 44" stroke="#EA95AE" /><path d="M20 44 A12 12 0 0 1 44 44" stroke="#F6D57E" /><path d="M26 44 A6 6 0 0 1 38 44" stroke="#85CEB5" /></g>}
      {art === 'bolt' && <path d="M35 12 L20 34 H31 L27 52 L45 28 H34 Z" fill={color} stroke={INK} strokeWidth="2" strokeLinejoin="round" />}
      {(art === 'instrument' || art === 'discovery') && <g><circle cx="32" cy="32" r="14" fill={color} stroke={INK} strokeWidth="2.2" /><path d="M32 21 V32 L39 36" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" fill="none" /></g>}
    </svg>
  )
}
