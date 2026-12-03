import React, { useState, useMemo, useRef } from 'react';
import {
  TakoyakiCharacter,
  SpecialTray,
  SpecialTrayColorTheme,
} from '../types';
import {
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  Palette,
  Search,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  Flame,
  RefreshCw,
  Package,
  PackageOpen,
} from 'lucide-react';
import { TakoyakiBallCover } from './TakoyakiStallHero';
import { playPaperBoxOpenSound, playTakoyakiSizzle } from '../utils/sizzleSound';
import caobelFoxSpecialLocked from '../assets/images/caobel_fox_special_locked.png';

const SPECIAL_FOX_FALLBACK = `${import.meta.env.BASE_URL}assets/aistudio/6179489c-1ba7-4315-b34c-13dbe08cc563__1__b8d1ba78.png`;

// Rich organic wood-fiber & flowing grain textures for wooden showcase trays and divider planks
const WOOD_GRAIN_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='360' height='120'%3E%3Cfilter id='w'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.015 0.28' numOctaves='3' seed='11'/%3E%3CfeColorMatrix type='matrix' values='0 0 0 0 0.25  0 0 0 0 0.12  0 0 0 0 0.04  0 0 0 0.65 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23w)'/%3E%3Cg fill='none' stroke='%234A250E' stroke-opacity='0.18' stroke-width='1.1'%3E%3Cpath d='M0 12 Q90 6 180 13 T360 11'/%3E%3Cpath d='M0 29 Q110 35 210 27 T360 30'/%3E%3Cpath d='M0 48 Q80 42 190 49 T360 46'/%3E%3Cpath d='M0 67 Q120 73 240 65 T360 68'/%3E%3Cpath d='M0 86 Q95 80 205 88 T360 85'/%3E%3Cpath d='M0 105 Q105 111 225 103 T360 106'/%3E%3C/g%3E%3C/svg%3E")`;
const WOOD_GRAIN_VERTICAL_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='320'%3E%3Cfilter id='wv'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.28 0.015' numOctaves='3' seed='19'/%3E%3CfeColorMatrix type='matrix' values='0 0 0 0 0.25  0 0 0 0 0.12  0 0 0 0 0.04  0 0 0 0.6 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23wv)'/%3E%3Cg fill='none' stroke='%234A250E' stroke-opacity='0.18' stroke-width='1.1'%3E%3Cpath d='M10 0 Q4 80 12 160 T9 320'/%3E%3Cpath d='M28 0 Q34 90 26 180 T29 320'/%3E%3Cpath d='M48 0 Q42 75 50 165 T47 320'/%3E%3Cpath d='M68 0 Q74 100 66 200 T69 320'/%3E%3Cpath d='M88 0 Q82 85 90 175 T87 320'/%3E%3Cpath d='M106 0 Q112 95 104 195 T107 320'/%3E%3C/g%3E%3C/svg%3E")`;

export interface TrayThemeConfig {
  id: SpecialTrayColorTheme;
  label: string;
  swatch: string;
  // Paper Clamshell Box Palette (pastel exterior, interior, folds, and accent obi)
  lidTopStart: string;
  lidTopMid: string;
  lidTopEnd: string;
  lidInnerStart: string;
  lidInnerMid: string;
  lidInnerEnd: string;
  lidFlapLight: string;
  lidFlapDark: string;
  trayFloorStart: string;
  trayFloorMid: string;
  trayFloorEnd: string;
  trayWallLeftStart: string;
  trayWallLeftEnd: string;
  trayWallRightStart: string;
  trayWallRightEnd: string;
  trayWallFrontStart: string;
  trayWallFrontEnd: string;
  trayBackStart: string;
  trayBackEnd: string;
  paperStroke: string;
  creaseStroke: string;
  tongueFill: string;
  shadowTint: string;
  // Obi label & medallion accent on the lid
  obiFill: string;
  obiAccent: string;
  titleColor: string;
  subtitleColor: string;
  // Character name tag inside the box
  pillBg: string;
  pillText: string;
  pillBorder: string;
}

export const SPECIAL_TRAY_THEMES: Record<SpecialTrayColorTheme, TrayThemeConfig> = {
  hinoki: {
    id: 'hinoki',
    label: 'Kraft Kem Pastel',
    swatch: '#E6CCA8',
    lidTopStart: '#F2E0C4',
    lidTopMid: '#E9D1AE',
    lidTopEnd: '#DCBFA0',
    lidInnerStart: '#F7ECE0',
    lidInnerMid: '#EFE0CA',
    lidInnerEnd: '#E5CEAF',
    lidFlapLight: '#EAD5B8',
    lidFlapDark: '#DEC39E',
    trayFloorStart: '#EDD9BC',
    trayFloorMid: '#F4E5CE',
    trayFloorEnd: '#F8ECDA',
    trayWallLeftStart: '#F2E4CE',
    trayWallLeftEnd: '#E2C9A7',
    trayWallRightStart: '#EAD5B6',
    trayWallRightEnd: '#DBC09B',
    trayWallFrontStart: '#ECD7B9',
    trayWallFrontEnd: '#DCBE98',
    trayBackStart: '#D8BC97',
    trayBackEnd: '#E4CAA8',
    paperStroke: '#C5A57E',
    creaseStroke: '#B5936B',
    tongueFill: '#DFC19B',
    shadowTint: '#6E492D',
    obiFill: '#FAF3E6',
    obiAccent: '#C84B31',
    titleColor: '#432314',
    subtitleColor: '#7A543E',
    pillBg: '#FFFDF9',
    pillText: '#432314',
    pillBorder: '#D4B68F',
  },
  walnut: {
    id: 'walnut',
    label: 'Nâu Trà Sữa Pastel',
    swatch: '#D8C2B3',
    lidTopStart: '#E8D6CA',
    lidTopMid: '#DEC7B8',
    lidTopEnd: '#D1B6A4',
    lidInnerStart: '#F2E6DE',
    lidInnerMid: '#E9D7CB',
    lidInnerEnd: '#DEC6B6',
    lidFlapLight: '#E3CFC2',
    lidFlapDark: '#D5BCB0',
    trayFloorStart: '#E6D3C6',
    trayFloorMid: '#EEE0D6',
    trayFloorEnd: '#F4EAE3',
    trayWallLeftStart: '#ECE0D8',
    trayWallLeftEnd: '#D9C2B3',
    trayWallRightStart: '#E2CFC2',
    trayWallRightEnd: '#D1B6A5',
    trayWallFrontStart: '#E4D1C4',
    trayWallFrontEnd: '#D2B8A7',
    trayBackStart: '#CCAFA0',
    trayBackEnd: '#DBC2B2',
    paperStroke: '#B09482',
    creaseStroke: '#9E806D',
    tongueFill: '#D4B9A8',
    shadowTint: '#543A2A',
    obiFill: '#FCF7F3',
    obiAccent: '#8C583E',
    titleColor: '#3E251A',
    subtitleColor: '#6D4B3B',
    pillBg: '#FFFDF9',
    pillText: '#3E251A',
    pillBorder: '#C7AFA0',
  },
  'urushi-red': {
    id: 'urushi-red',
    label: 'Đỏ Dâu Sữa Pastel',
    swatch: '#F2BEB8',
    lidTopStart: '#FAD5D0',
    lidTopMid: '#F4C1BB',
    lidTopEnd: '#EBACA5',
    lidInnerStart: '#FDF0EE',
    lidInnerMid: '#F9DFDC',
    lidInnerEnd: '#F2C9C4',
    lidFlapLight: '#F7CAC5',
    lidFlapDark: '#EDB5AF',
    trayFloorStart: '#F9D8D4',
    trayFloorMid: '#FCE6E3',
    trayFloorEnd: '#FEF1EF',
    trayWallLeftStart: '#FCE8E6',
    trayWallLeftEnd: '#F0C0BA',
    trayWallRightStart: '#F7CFCB',
    trayWallRightEnd: '#EBB1AA',
    trayWallFrontStart: '#F7D0CC',
    trayWallFrontEnd: '#EAB2AB',
    trayBackStart: '#E4A7A0',
    trayBackEnd: '#F0BDB7',
    paperStroke: '#CC8A82',
    creaseStroke: '#BA766E',
    tongueFill: '#EDB5AE',
    shadowTint: '#7A332C',
    obiFill: '#FFF9F8',
    obiAccent: '#C04438',
    titleColor: '#591B15',
    subtitleColor: '#823A33',
    pillBg: '#FFFDF9',
    pillText: '#591B15',
    pillBorder: '#E5A8A1',
  },
  'matcha-wood': {
    id: 'matcha-wood',
    label: 'Xanh Matcha Pastel',
    swatch: '#C5DEC0',
    lidTopStart: '#DCECD9',
    lidTopMid: '#CCE2C8',
    lidTopEnd: '#BAD4B5',
    lidInnerStart: '#EFF7EE',
    lidInnerMid: '#E1EFE0',
    lidInnerEnd: '#CEE2CB',
    lidFlapLight: '#D5E7D2',
    lidFlapDark: '#C2D9BE',
    trayFloorStart: '#D8EAD5',
    trayFloorMid: '#E6F2E4',
    trayFloorEnd: '#F1F8F0',
    trayWallLeftStart: '#E8F3E6',
    trayWallLeftEnd: '#C8DFC4',
    trayWallRightStart: '#D7E8D4',
    trayWallRightEnd: '#BCD5B7',
    trayWallFrontStart: '#D8EAD5',
    trayWallFrontEnd: '#C0D7BC',
    trayBackStart: '#B4CFAF',
    trayBackEnd: '#C7DFC3',
    paperStroke: '#91B08C',
    creaseStroke: '#7B9B76',
    tongueFill: '#C2DABF',
    shadowTint: '#365433',
    obiFill: '#F9FCF8',
    obiAccent: '#467841',
    titleColor: '#213B1E',
    subtitleColor: '#43663F',
    pillBg: '#FFFDF9',
    pillText: '#213B1E',
    pillBorder: '#A9C7A4',
  },
  'sakura-wood': {
    id: 'sakura-wood',
    label: 'Hồng Sakura Pastel',
    swatch: '#F6C6CD',
    lidTopStart: '#FDE0E4',
    lidTopMid: '#F8CCD3',
    lidTopEnd: '#F0B6C0',
    lidInnerStart: '#FFF2F4',
    lidInnerMid: '#FCE3E7',
    lidInnerEnd: '#F7CED5',
    lidFlapLight: '#FAD4DA',
    lidFlapDark: '#F2BEC6',
    trayFloorStart: '#FCDDE2',
    trayFloorMid: '#FDEAEF',
    trayFloorEnd: '#FFF4F6',
    trayWallLeftStart: '#FDECF0',
    trayWallLeftEnd: '#F5C6CE',
    trayWallRightStart: '#FAD4DA',
    trayWallRightEnd: '#EFB8C2',
    trayWallFrontStart: '#FAD5DB',
    trayWallFrontEnd: '#EFBAC3',
    trayBackStart: '#E8AEBA',
    trayBackEnd: '#F4C5CE',
    paperStroke: '#D1909B',
    creaseStroke: '#BF7A86',
    tongueFill: '#F2BFC8',
    shadowTint: '#75333E',
    obiFill: '#FFF9FA',
    obiAccent: '#BF495E',
    titleColor: '#541E28',
    subtitleColor: '#803C49',
    pillBg: '#FFFDF9',
    pillText: '#541E28',
    pillBorder: '#E8B0BA',
  },
  'ocean-indigo': {
    id: 'ocean-indigo',
    label: 'Xanh Mây Trời Pastel',
    swatch: '#C1D7EC',
    lidTopStart: '#DAE9F7',
    lidTopMid: '#C7DCF0',
    lidTopEnd: '#B3CCE6',
    lidInnerStart: '#F0F6FC',
    lidInnerMid: '#E0ECF8',
    lidInnerEnd: '#CBE0F3',
    lidFlapLight: '#D2E4F5',
    lidFlapDark: '#BDD5EC',
    trayFloorStart: '#D5E6F5',
    trayFloorMid: '#E4EFF9',
    trayFloorEnd: '#F0F6FC',
    trayWallLeftStart: '#E7F1FA',
    trayWallLeftEnd: '#C4D9EE',
    trayWallRightStart: '#D4E4F4',
    trayWallRightEnd: '#B8D0E8',
    trayWallFrontStart: '#D4E5F5',
    trayWallFrontEnd: '#B9D1E9',
    trayBackStart: '#AEC8E2',
    trayBackEnd: '#C3DAEF',
    paperStroke: '#8CA8C4',
    creaseStroke: '#7694B2',
    tongueFill: '#BDD5EC',
    shadowTint: '#2E4C6B',
    obiFill: '#F8FBFF',
    obiAccent: '#366594',
    titleColor: '#1B354F',
    subtitleColor: '#3B5C7D',
    pillBg: '#FFFDF9',
    pillText: '#1B354F',
    pillBorder: '#A6C0DA',
  },
  'charcoal-gold': {
    id: 'charcoal-gold',
    label: 'Tím Khoai Môn Pastel',
    swatch: '#D8CBE6',
    lidTopStart: '#EAE0F3',
    lidTopMid: '#DCCEEB',
    lidTopEnd: '#CCBAE0',
    lidInnerStart: '#F6F1FB',
    lidInnerMid: '#ECE3F6',
    lidInnerEnd: '#DECFEF',
    lidFlapLight: '#E3D7F0',
    lidFlapDark: '#D3C3E6',
    trayFloorStart: '#E6DCF2',
    trayFloorMid: '#EFE8F7',
    trayFloorEnd: '#F7F3FB',
    trayWallLeftStart: '#F0EAF8',
    trayWallLeftEnd: '#D8C8EA',
    trayWallRightStart: '#E4D8F1',
    trayWallRightEnd: '#CEBBE3',
    trayWallFrontStart: '#E5DAF2',
    trayWallFrontEnd: '#CFC0E4',
    trayBackStart: '#C5B4D9',
    trayBackEnd: '#D7C7EA',
    paperStroke: '#A793BE',
    creaseStroke: '#927CAB',
    tongueFill: '#D4C4E6',
    shadowTint: '#483561',
    obiFill: '#FCF9FF',
    obiAccent: '#6E4E94',
    titleColor: '#322047',
    subtitleColor: '#574173',
    pillBg: '#FFFDF9',
    pillText: '#322047',
    pillBorder: '#C0AED6',
  },
  'honey-amber': {
    id: 'honey-amber',
    label: 'Vàng Bơ Mật Ong Pastel',
    swatch: '#F6D6A2',
    lidTopStart: '#FDE7C2',
    lidTopMid: '#F8DAAB',
    lidTopEnd: '#F0CA8E',
    lidInnerStart: '#FFF6E6',
    lidInnerMid: '#FCECD1',
    lidInnerEnd: '#F7DFB6',
    lidFlapLight: '#FAE2BC',
    lidFlapDark: '#F2D09E',
    trayFloorStart: '#FCE7C7',
    trayFloorMid: '#FDF0DB',
    trayFloorEnd: '#FFF7EB',
    trayWallLeftStart: '#FDF1DD',
    trayWallLeftEnd: '#F4D5A3',
    trayWallRightStart: '#FAE3BF',
    trayWallRightEnd: '#EFC98E',
    trayWallFrontStart: '#FAE4C1',
    trayWallFrontEnd: '#F0CC92',
    trayBackStart: '#E8C082',
    trayBackEnd: '#F5D5A3',
    paperStroke: '#CC9F5D',
    creaseStroke: '#B88944',
    tongueFill: '#F2CF9B',
    shadowTint: '#784E18',
    obiFill: '#FFFDF8',
    obiAccent: '#C4771D',
    titleColor: '#4A2B0A',
    subtitleColor: '#754C1B',
    pillBg: '#FFFDF9',
    pillText: '#4A2B0A',
    pillBorder: '#E3BA7D',
  },
};

const THEME_LIST: TrayThemeConfig[] = Object.values(SPECIAL_TRAY_THEMES);

/**
 * Arrange characters into snug bento rows:
 * 1..3 -> 1 row (1, 2, or 3 cols)
 * 4+   -> 2 balanced rows (even: aligned columns; odd: top row = ceil(n/2), bottom row = floor(n/2) staggered)
 */
function splitTrayRows(items: TakoyakiCharacter[]): {
  rows: { items: TakoyakiCharacter[]; startIndex: number }[];
  cols: number;
} {
  const count = items.length;
  if (count === 0) return { rows: [], cols: 1 };
  if (count <= 3) return { rows: [{ items, startIndex: 0 }], cols: count };
  const cols = Math.ceil(count / 2);
  return {
    rows: [
      { items: items.slice(0, cols), startIndex: 0 },
      { items: items.slice(cols), startIndex: cols },
    ],
    cols,
  };
}

interface SpecialTraysSectionProps {
  trays: SpecialTray[];
  characters: TakoyakiCharacter[];
  favorites: string[];
  isCreatorMode: boolean;
  isRefreshing?: boolean;
  onSelectCharacter: (character: TakoyakiCharacter) => void;
  onSaveTray: (tray: SpecialTray) => Promise<void>;
  onDeleteTray: (trayId: string) => Promise<void>;
  onReorderTrays: (updatedTrays: SpecialTray[]) => Promise<void>;
  onRefreshTrays?: () => void;
}

export const SpecialTraysSection: React.FC<SpecialTraysSectionProps> = ({
  trays,
  characters,
  favorites,
  isCreatorMode,
  isRefreshing = false,
  onSelectCharacter,
  onSaveTray,
  onDeleteTray,
  onReorderTrays,
  onRefreshTrays,
}) => {
  const [revealedKey, setRevealedKey] = useState<string | null>(null);
  const [selectedTrayFilter, setSelectedTrayFilter] = useState<string>('all');

  // Track each tray's sliding frosted glass cover position (0 = closed, 1 = fully open)
  const [slideProgressByTrayId, setSlideProgressByTrayId] = useState<Record<string, number>>({});
  const [draggingTrayId, setDraggingTrayId] = useState<string | null>(null);
  const [steamCountByTrayId, setSteamCountByTrayId] = useState<Record<string, number>>({});

  // Admin: Create New Box Form State
  const [isCreatingTray, setIsCreatingTray] = useState(false);
  const [newTrayName, setNewTrayName] = useState('');
  const [newTrayDesc, setNewTrayDesc] = useState('');
  const [newTrayTheme, setNewTrayTheme] = useState<SpecialTrayColorTheme>('hinoki');
  const [newTrayCharIds, setNewTrayCharIds] = useState<string[]>([]);
  const [isSavingNewTray, setIsSavingNewTray] = useState(false);

  // Admin: Inline Edit Box Metadata (Name, Description, Color Theme)
  const [editingTrayId, setEditingTrayId] = useState<string | null>(null);
  const [editTrayName, setEditTrayName] = useState('');
  const [editTrayDesc, setEditTrayDesc] = useState('');
  const [editTrayTheme, setEditTrayTheme] = useState<SpecialTrayColorTheme>('hinoki');
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // Admin: Character Picker Modal for a Specific Box
  const [pickerTrayId, setPickerTrayId] = useState<string | null>(null);
  const [pickerSearch, setPickerSearch] = useState('');
  const [pickerFlavorFilter, setPickerFlavorFilter] = useState<'all' | 'original' | 'spicy'>('all');

  // Admin: Confirm Delete Box ID
  const [confirmDeleteTrayId, setConfirmDeleteTrayId] = useState<string | null>(null);

  const lastPointerTypeRef = useRef<string>('mouse');
  const bayRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const wasSoundPlayedRef = useRef<Record<string, boolean>>({});
  const dragSessionRef = useRef<{
    trayId: string;
    pointerId: number;
    startX: number;
    startProgress: number;
    maxTravel: number;
    moved: boolean;
    currentProgress: number;
  } | null>(null);

  const charById = useMemo(() => {
    const map = new Map<string, TakoyakiCharacter>();
    for (const c of characters) {
      map.set(c.id, c);
    }
    return map;
  }, [characters]);

  const sortedTrays = useMemo(() => {
    return [...trays].sort((a, b) => {
      if ((a.order ?? 0) !== (b.order ?? 0)) return (a.order ?? 0) - (b.order ?? 0);
      return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
    });
  }, [trays]);

  const visibleTrays = useMemo(() => {
    if (selectedTrayFilter === 'all') return sortedTrays;
    return sortedTrays.filter((t) => t.id === selectedTrayFilter);
  }, [sortedTrays, selectedTrayFilter]);

  const pickerTray = useMemo(
    () => sortedTrays.find((t) => t.id === pickerTrayId) || null,
    [sortedTrays, pickerTrayId]
  );

  const filteredPickerCharacters = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    return characters.filter((c) => {
      if (pickerFlavorFilter === 'original' && c.is_spicy) return false;
      if (pickerFlavorFilter === 'spicy' && !c.is_spicy) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        (c.shortDescription && c.shortDescription.toLowerCase().includes(q)) ||
        c.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [characters, pickerSearch, pickerFlavorFilter]);

  const updateTraySlideProgress = (trayId: string, rawProgress: number) => {
    const clamped = Math.max(0, Math.min(1, rawProgress));
    if (clamped > 0.08 && !wasSoundPlayedRef.current[trayId]) {
      wasSoundPlayedRef.current[trayId] = true;
      playPaperBoxOpenSound();
      setSteamCountByTrayId((prev) => ({ ...prev, [trayId]: (prev[trayId] || 0) + 1 }));
    } else if (clamped <= 0.03) {
      wasSoundPlayedRef.current[trayId] = false;
    }
    setSlideProgressByTrayId((prev) => ({ ...prev, [trayId]: clamped }));
  };

  const handleOpenBox = (trayId: string) => {
    updateTraySlideProgress(trayId, 1);
  };

  const handleCloseBox = (trayId: string) => {
    updateTraySlideProgress(trayId, 0);
  };

  const handleToggleBox = (trayId: string, currentlyMostlyOpen: boolean) => {
    if (currentlyMostlyOpen) {
      handleCloseBox(trayId);
    } else {
      handleOpenBox(trayId);
    }
  };

  const handleGlassPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    trayId: string,
    currentProgress: number
  ) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const bayEl = bayRefs.current[trayId];
    const bayWidth = bayEl ? bayEl.getBoundingClientRect().width : 640;
    const maxTravel = Math.max(120, bayWidth - 26);

    dragSessionRef.current = {
      trayId,
      pointerId: e.pointerId,
      startX: e.clientX,
      startProgress: currentProgress,
      maxTravel,
      moved: false,
      currentProgress,
    };

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unsupported
    }
    setDraggingTrayId(trayId);
  };

  const handleGlassPointerMove = (e: React.PointerEvent<HTMLDivElement>, trayId: string) => {
    const session = dragSessionRef.current;
    if (!session || session.trayId !== trayId || session.pointerId !== e.pointerId) return;

    const dx = e.clientX - session.startX;
    if (Math.abs(dx) > 4) {
      session.moved = true;
    }
    const nextProgress = Math.max(
      0,
      Math.min(1, session.startProgress + dx / session.maxTravel)
    );
    session.currentProgress = nextProgress;
    updateTraySlideProgress(trayId, nextProgress);
  };

  const handleGlassPointerEnd = (e: React.PointerEvent<HTMLDivElement>, trayId: string) => {
    const session = dragSessionRef.current;
    if (!session || session.trayId !== trayId || session.pointerId !== e.pointerId) return;

    const { moved, currentProgress, startProgress } = session;
    dragSessionRef.current = null;
    setDraggingTrayId((prev) => (prev === trayId ? null : prev));

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release failure
    }

    if (!moved) {
      // Quick tap/click toggles cleanly between open and closed
      handleToggleBox(trayId, startProgress >= 0.5);
      return;
    }

    // Gently settle only at extreme ends while preserving any custom mid-position
    if (currentProgress < 0.03) {
      updateTraySlideProgress(trayId, 0);
    } else if (currentProgress > 0.96) {
      updateTraySlideProgress(trayId, 1);
    }
  };

  const handleBallClick = (trayId: string, char: TakoyakiCharacter) => {
    const key = `${trayId}:${char.id}`;
    const isTouchDevice =
      lastPointerTypeRef.current === 'touch' ||
      lastPointerTypeRef.current === 'pen' ||
      (typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches);

    if (isTouchDevice && revealedKey !== key) {
      playTakoyakiSizzle();
      setRevealedKey(key);
      return;
    }
    onSelectCharacter(char);
  };

  // Admin: Create a new special box
  const handleCreateTraySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = newTrayName.trim();
    if (!trimmedName || isSavingNewTray) return;

    setIsSavingNewTray(true);
    const now = new Date().toISOString();
    const newId = `tray_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const newTray: SpecialTray = {
      id: newId,
      name: trimmedName.slice(0, 160),
      description: newTrayDesc.trim().slice(0, 500),
      colorTheme: newTrayTheme,
      characterIds: newTrayCharIds,
      order: sortedTrays.length,
      createdAt: now,
      updatedAt: now,
    };

    try {
      await onSaveTray(newTray);
      setNewTrayName('');
      setNewTrayDesc('');
      setNewTrayTheme('hinoki');
      setNewTrayCharIds([]);
      setIsCreatingTray(false);
    } finally {
      setIsSavingNewTray(false);
    }
  };

  // Admin: Start editing an existing box's name, description, and color
  const startEditingTray = (tray: SpecialTray) => {
    setEditingTrayId(tray.id);
    setEditTrayName(tray.name);
    setEditTrayDesc(tray.description || '');
    setEditTrayTheme(tray.colorTheme || 'hinoki');
  };

  const handleSaveTrayEdit = async (tray: SpecialTray) => {
    const trimmedName = editTrayName.trim();
    if (!trimmedName || isSavingEdit) return;
    setIsSavingEdit(true);
    try {
      await onSaveTray({
        ...tray,
        name: trimmedName.slice(0, 160),
        description: editTrayDesc.trim().slice(0, 500),
        colorTheme: editTrayTheme,
        updatedAt: new Date().toISOString(),
      });
      setEditingTrayId(null);
    } finally {
      setIsSavingEdit(false);
    }
  };

  // Admin: Quick change box color theme
  const handleQuickColorChange = async (
    tray: SpecialTray,
    themeId: SpecialTrayColorTheme
  ) => {
    if (editingTrayId === tray.id) {
      setEditTrayTheme(themeId);
    }
    await onSaveTray({
      ...tray,
      colorTheme: themeId,
      updatedAt: new Date().toISOString(),
    });
  };

  // Admin: Toggle character inside a box
  const handleToggleCharacterInTray = async (tray: SpecialTray, charId: string) => {
    const exists = tray.characterIds.includes(charId);
    const nextIds = exists
      ? tray.characterIds.filter((id) => id !== charId)
      : [...tray.characterIds, charId];
    playTakoyakiSizzle();
    await onSaveTray({
      ...tray,
      characterIds: nextIds,
      updatedAt: new Date().toISOString(),
    });
  };

  // Admin: Shift character left/right inside a box
  const handleMoveCharacterInTray = async (
    tray: SpecialTray,
    charId: string,
    delta: -1 | 1
  ) => {
    const idx = tray.characterIds.indexOf(charId);
    const targetIdx = idx + delta;
    if (idx === -1 || targetIdx < 0 || targetIdx >= tray.characterIds.length) return;
    const nextIds = [...tray.characterIds];
    [nextIds[idx], nextIds[targetIdx]] = [nextIds[targetIdx], nextIds[idx]];
    playTakoyakiSizzle();
    await onSaveTray({
      ...tray,
      characterIds: nextIds,
      updatedAt: new Date().toISOString(),
    });
  };

  // Admin: Move box up/down in collection order
  const handleMoveTrayOrder = async (index: number, delta: -1 | 1) => {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= sortedTrays.length) return;
    const reordered = [...sortedTrays];
    [reordered[index], reordered[targetIdx]] = [reordered[targetIdx], reordered[index]];
    const now = new Date().toISOString();
    const withUpdatedOrder = reordered.map((t, idx) => ({
      ...t,
      order: idx,
      updatedAt: now,
    }));
    await onReorderTrays(withUpdatedOrder);
  };

  return (
    <section className="max-w-[1160px] mx-auto px-3 sm:px-6 pt-6 pb-20 space-y-6">
      {/* =================================================================== */}
      {/* TOP HEADER BANNER & SERVER-WIDE COLLECTION CONTROLS                 */}
      {/* =================================================================== */}
      <div className="rounded-[28px] bg-[#FFFDF9] border-2 border-[#E5D3B3] p-5 sm:p-7 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <img
            src={caobelFoxSpecialLocked}
            onError={(e) => {
              if (e.currentTarget.src !== SPECIAL_FOX_FALLBACK) {
                e.currentTarget.src = SPECIAL_FOX_FALLBACK;
              }
            }}
            alt="Đầu bếp Cáo Bel"
            className="w-16 h-16 sm:w-20 sm:h-20 object-contain drop-shadow-md shrink-0"
          />
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#432314] tracking-tight">
                Special Collections
              </h1>
              <span className="text-xs font-semibold text-[#8C6239]">
                · {sortedTrays.length} hộp đặc biệt
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#7A5C4F] max-w-2xl leading-relaxed">
              Nơi chủ tiệm Cáo Bel gói ghém những hộp takoyaki theo từng bộ sưu tập, vũ trụ và chủ đề đặc biệt. Chạm vào nắp hộp để mở ra thưởng thức nha!
            </p>
          </div>
        </div>

        {/* Right Actions: Refresh + Admin New Box Button */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-end">
          {onRefreshTrays && (
            <button
              type="button"
              onClick={onRefreshTrays}
              disabled={isRefreshing}
              title="Đồng bộ hộp mới nhất từ server"
              className="p-2.5 rounded-xl bg-[#F5EBD9] hover:bg-[#EADBC2] text-[#432314] border border-[#D4A373] transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#E57C29]' : ''}`} />
            </button>
          )}

          {isCreatorMode && (
            <button
              type="button"
              onClick={() => setIsCreatingTray((prev) => !prev)}
              className="px-4 py-2.5 rounded-xl bg-[#E57C29] hover:bg-[#D46B1A] text-white text-xs sm:text-sm font-bold shadow-sm transition-all cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              {isCreatingTray ? (
                <>
                  <X className="w-4 h-4" />
                  <span>Đóng khung tạo hộp</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>Thêm hộp mới</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* =================================================================== */}
      {/* ADMIN ONLY: CREATE NEW SPECIAL COLLECTION BOX PANEL                 */}
      {/* =================================================================== */}
      {isCreatorMode && isCreatingTray && (
        <form
          onSubmit={handleCreateTraySubmit}
          className="rounded-[26px] bg-[#FFFDF9] border-2 border-[#E57C29] p-5 sm:p-7 shadow-lg space-y-5"
        >
          <div className="flex items-center justify-between gap-3 border-b border-[#E5D3B3] pb-3.5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#FFF3E0] border border-[#FDBA74] flex items-center justify-center text-[#E57C29]">
                <PackageOpen className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#432314]">
                  Tạo Hộp Takoyaki Mới (Hiển thị toàn Server)
                </h2>
                <p className="text-xs text-[#846C5B]">
                  Tên bộ sưu tập sẽ được in lên nắp hộp. Chọn màu hộp pastel và gắp các viên takoyaki bạn muốn bỏ vào!
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsCreatingTray(false)}
              className="p-1.5 rounded-lg text-[#846C5B] hover:text-[#432314] hover:bg-[#F5EBD9] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#432314] mb-1.5">
                1. Tên hộp (Hiển thị trên nắp hộp) *
              </label>
              <input
                type="text"
                required
                maxLength={160}
                value={newTrayName}
                onChange={(e) => setNewTrayName(e.target.value)}
                placeholder="Ví dụ: F4 Aobane, Bộ Sưu Tập Học Đường, Cổ Trang..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF5EB] border border-[#D4A373] text-sm text-[#432314] placeholder-[#A68F80] focus:outline-none focus:ring-2 focus:ring-[#E57C29]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#432314] mb-1.5">
                2. Mô tả ngắn trên nắp (không bắt buộc)
              </label>
              <input
                type="text"
                maxLength={500}
                value={newTrayDesc}
                onChange={(e) => setNewTrayDesc(e.target.value)}
                placeholder="Ví dụ: F4 Thanh Xuân Vườn Trường..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF5EB] border border-[#D4A373] text-sm text-[#432314] placeholder-[#A68F80] focus:outline-none focus:ring-2 focus:ring-[#E57C29]"
              />
            </div>
          </div>

          {/* Step 3: Pick Pastel Box Color */}
          <div>
            <label className="block text-xs font-bold text-[#432314] mb-2">
              3. Chọn màu hộp pastel:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {THEME_LIST.map((theme) => {
                const isSelected = newTrayTheme === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setNewTrayTheme(theme.id)}
                    className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#FFF3E0] border-[#E57C29] ring-2 ring-[#E57C29]/40 font-bold'
                        : 'bg-[#FAF5EB]/70 hover:bg-[#F5EBD9] border-[#E5D3B3]'
                    }`}
                  >
                    <span
                      className="w-6 h-6 rounded-full shrink-0 border-2 shadow-inner"
                      style={{
                        backgroundColor: theme.lidTopMid,
                        borderColor: theme.paperStroke,
                      }}
                    />
                    <span className="text-xs text-[#432314] truncate">{theme.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 4: Optional immediate character selection */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <label className="text-xs font-bold text-[#432314]">
                4. Chọn nhanh viên takoyaki bỏ vào hộp ({newTrayCharIds.length} viên đã chọn):
              </label>
              {newTrayCharIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setNewTrayCharIds([])}
                  className="text-xs text-[#C84B31] hover:underline font-semibold cursor-pointer"
                >
                  Bỏ chọn tất cả
                </button>
              )}
            </div>

            {characters.length === 0 ? (
              <p className="text-xs text-[#846C5B] italic">
                Chưa có viên takoyaki nào trên quầy. Bạn vẫn có thể tạo hộp trước rồi thêm bánh sau nha!
              </p>
            ) : (
              <div className="max-h-56 overflow-y-auto p-3 rounded-2xl bg-[#FAF5EB] border border-[#E5D3B3] grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                {characters.map((char) => {
                  const selected = newTrayCharIds.includes(char.id);
                  return (
                    <button
                      key={char.id}
                      type="button"
                      onClick={() => {
                        setNewTrayCharIds((prev) =>
                          prev.includes(char.id)
                            ? prev.filter((id) => id !== char.id)
                            : [...prev, char.id]
                        );
                      }}
                      className={`p-2 rounded-xl border text-left flex items-center gap-2 transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#E57C29] text-white border-[#C84B31] shadow-2xs'
                          : 'bg-[#FFFDF9] hover:bg-[#F5EBD9] text-[#432314] border-[#E5D3B3]'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-full overflow-hidden bg-[#302119] shrink-0 border border-black/15">
                        {char.artwork ? (
                          <img
                            src={char.artwork}
                            alt={char.name}
                            referrerPolicy="no-referrer"
                            style={{ objectPosition: char.imagePosition || 'center' }}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs font-bold text-white">
                            {char.name.charAt(0)}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold truncate">{char.name}</p>
                        <p
                          className={`text-[10px] truncate ${
                            selected
                              ? 'text-[#FFF3E0]'
                              : char.is_spicy
                              ? 'text-[#C84B31] font-semibold'
                              : 'text-[#846C5B]'
                          }`}
                        >
                          {char.is_spicy ? '🌶 Vị cay tê' : 'Vị truyền thống'}
                        </p>
                      </div>
                      {selected && <Check className="w-4 h-4 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#E5D3B3]">
            <button
              type="button"
              onClick={() => setIsCreatingTray(false)}
              className="px-4 py-2.5 rounded-xl bg-[#F5EBD9] hover:bg-[#EADBC2] text-[#432314] text-xs sm:text-sm font-semibold cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSavingNewTray || !newTrayName.trim()}
              className="px-6 py-2.5 rounded-xl bg-[#E57C29] hover:bg-[#D46B1A] disabled:opacity-50 text-white text-xs sm:text-sm font-bold shadow-sm cursor-pointer inline-flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>{isSavingNewTray ? 'Đang tạo hộp...' : 'Tạo hộp trưng bày ngay'}</span>
            </button>
          </div>
        </form>
      )}

      {/* =================================================================== */}
      {/* COLLECTION FILTER BAR (WHEN MULTIPLE TRAYS EXIST)                   */}
      {/* =================================================================== */}
      {sortedTrays.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setSelectedTrayFilter('all')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
              selectedTrayFilter === 'all'
                ? 'bg-[#432314] text-[#FFFDF9] border-[#432314] shadow-2xs'
                : 'bg-[#FFFDF9] hover:bg-[#F5EBD9] text-[#6E503B] border-[#E5D3B3]'
            }`}
          >
            Tất cả khay ({sortedTrays.length})
          </button>
          {sortedTrays.map((tray) => {
            const theme = SPECIAL_TRAY_THEMES[tray.colorTheme] || SPECIAL_TRAY_THEMES.hinoki;
            const isSelected = selectedTrayFilter === tray.id;
            const validCount = tray.characterIds.filter((id) => charById.has(id)).length;
            return (
              <button
                key={tray.id}
                type="button"
                onClick={() => setSelectedTrayFilter(tray.id)}
                className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer border inline-flex items-center gap-2 ${
                  isSelected
                    ? 'bg-[#E57C29] text-white border-[#C84B31] shadow-2xs'
                    : 'bg-[#FFFDF9] hover:bg-[#F5EBD9] text-[#432314] border-[#E5D3B3]'
                }`}
              >
                <span
                  className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/25"
                  style={{ backgroundColor: theme.lidTopMid }}
                />
                <span>{tray.name}</span>
                <span
                  className={`text-[11px] ${
                    isSelected ? 'text-[#FFF3E0]' : 'text-[#846C5B]'
                  }`}
                >
                  ({validCount})
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* =================================================================== */}
      {/* EMPTY STATE WHEN NO SPECIAL TRAYS HAVE BEEN CREATED YET             */}
      {/* =================================================================== */}
      {sortedTrays.length === 0 ? (
        <div className="rounded-[32px] bg-[#FFFDF9] border-2 border-dashed border-[#D4A373] p-10 sm:p-14 text-center max-w-2xl mx-auto my-6 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-[#F5EBD9] border border-[#D4A373] flex items-center justify-center text-[#E57C29] mx-auto">
            <Package className="w-8 h-8" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#432314]">
              Quầy Khay Đặc Biệt đang chờ khay bánh đầu tiên
            </h2>
            <p className="text-xs sm:text-sm text-[#846C5B] leading-relaxed">
              {isCreatorMode
                ? 'Bạn đang là chủ tiệm Cáo Bel! Hãy bấm nút "+ Thêm hộp mới" bên trên để tạo các khay trưng bày takoyaki theo bộ sưu tập và chọn màu pastel cho toàn server cùng ngắm nhé.'
                : 'Chủ tiệm Cáo Bel đang chuẩn bị gói ghém các bộ sưu tập takoyaki đặc biệt vào khay kính. Bạn ghé lại sau một xíu nha!'}
            </p>
          </div>
          {isCreatorMode && !isCreatingTray && (
            <button
              type="button"
              onClick={() => setIsCreatingTray(true)}
              className="px-6 py-3 rounded-xl bg-[#E57C29] hover:bg-[#D46B1A] text-white text-sm font-bold shadow-sm transition-all cursor-pointer inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Tạo khay đặc biệt đầu tiên</span>
            </button>
          )}
        </div>
      ) : (
        /* =================================================================== */
        /* SLIDING FROSTED-GLASS SHOWCASE TRAY CABINETS                        */
        /* =================================================================== */
        <div className="flex flex-wrap items-start justify-center gap-6 sm:gap-7">
          {visibleTrays.map((tray) => {
            const globalIndex = sortedTrays.findIndex((t) => t.id === tray.id);
            const theme =
              SPECIAL_TRAY_THEMES[
                editingTrayId === tray.id ? editTrayTheme : tray.colorTheme
              ] || SPECIAL_TRAY_THEMES.hinoki;

            const trayCharacters = tray.characterIds
              .map((id) => charById.get(id))
              .filter((c): c is TakoyakiCharacter => Boolean(c));

            const { rows: trayRows, cols: trayCols } = splitTrayRows(trayCharacters);
            const flexGapPx = trayCols >= 5 ? 3 : 4;
            const slatWidthPx = 14;
            const cellGapPx = slatWidthPx + flexGapPx * 2;
            const trayWidthClass =
              trayCols <= 1
                ? isCreatorMode
                  ? 'w-full max-w-[330px]'
                  : 'w-full max-w-[254px]'
                : trayCols === 2
                ? 'w-full max-w-[380px] sm:max-w-[424px]'
                : trayCols === 3
                ? 'w-full max-w-[510px] sm:max-w-[576px]'
                : trayCols === 4
                ? 'w-full max-w-[640px] sm:max-w-[728px]'
                : trayCols === 5
                ? 'w-full max-w-[760px] sm:max-w-[870px]'
                : 'w-full max-w-[880px] sm:max-w-[980px]';

            const isEditingThis = editingTrayId === tray.id;
            const slideProgress = slideProgressByTrayId[tray.id] ?? 0;
            const isOpen = slideProgress > 0.03;
            const isMostlyOpen = slideProgress >= 0.5;
            const isBeingDragged = draggingTrayId === tray.id;
            const steamTriggerCount = steamCountByTrayId[tray.id] || 0;

            return (
              <article
                key={tray.id}
                className={`relative overflow-hidden rounded-[24px] sm:rounded-[28px] p-3.5 sm:p-4.5 border transition-all ${trayWidthClass}`}
                style={{
                  background: `linear-gradient(180deg, ${theme.lidTopStart} 0%, ${theme.lidTopMid} 52%, ${theme.lidTopEnd} 100%)`,
                  borderColor: theme.paperStroke,
                  boxShadow: `inset 0 2px 3px rgba(255, 255, 255, 0.55), inset 0 -8px 14px rgba(67, 35, 20, 0.12), 0 6px 0 ${theme.trayBackStart}, 0 14px 26px rgba(58, 36, 18, 0.15)`,
                }}
              >
                {/* Natural Horizontal Wood Grain & Plank Joinery Overlay */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[24px] sm:rounded-[28px] opacity-55 mix-blend-multiply"
                  style={{
                    backgroundImage: `${WOOD_GRAIN_SVG}, repeating-linear-gradient(180deg, transparent, transparent 42px, rgba(67, 35, 20, 0.08) 42px, rgba(67, 35, 20, 0.08) 43px, rgba(255, 255, 255, 0.14) 43px, rgba(255, 255, 255, 0.14) 44px)`,
                    backgroundSize: '100% 120px, 100% 100%',
                  }}
                />

                {/* ========================================================= */}
                {/* TRAY HEADER: TITLE + COUNT + GLASS TOGGLE + ADMIN BAR     */}
                {/* ========================================================= */}
                <div className="relative z-10 mb-3 sm:mb-3.5 px-0.5 space-y-2">
                  <div className="flex items-start justify-between gap-2.5">
                    {/* Left: Tray Name, Count Pill & Description */}
                    <div className="min-w-0 space-y-1">
                      <h2
                        className="font-display text-base sm:text-xl font-bold leading-snug tracking-tight break-words"
                        style={{ color: theme.titleColor }}
                      >
                        {tray.name}
                      </h2>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#FFFDF9]/92 border text-[10px] font-bold shadow-2xs"
                          style={{
                            color: theme.titleColor,
                            borderColor: theme.paperStroke,
                          }}
                        >
                          {trayCharacters.length} viên
                        </span>
                        {tray.description && (
                          <p
                            className="text-[11px] sm:text-xs font-medium leading-snug"
                            style={{ color: theme.subtitleColor }}
                          >
                            {tray.description}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Right: Slide Open / Close Glass Cover Button */}
                    <button
                      type="button"
                      onClick={() => handleToggleBox(tray.id, isMostlyOpen)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFFDF9]/95 hover:bg-white border text-[11px] font-bold shadow-2xs transition-all cursor-pointer whitespace-nowrap shrink-0 mt-0.5"
                      style={{
                        color: theme.titleColor,
                        borderColor: theme.paperStroke,
                      }}
                    >
                      {isMostlyOpen ? (
                        <>
                          <ChevronLeft className="w-3 h-3" />
                          <span>Đóng kính</span>
                        </>
                      ) : (
                        <>
                          <span>Mở kính</span>
                          <ChevronRight className="w-3 h-3" />
                        </>
                      )}
                    </button>
                  </div>

                  {/* Admin Controls Bar (Compact wrap underneath title) */}
                  {isCreatorMode && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {/* Quick Pastel Swatch Pill */}
                      <div
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#FFFDF9]/95 border shadow-2xs"
                        style={{ borderColor: theme.paperStroke }}
                      >
                        <Palette className="w-3 h-3 text-[#7A5C4F] shrink-0" />
                        <div className="flex items-center gap-1">
                          {THEME_LIST.map((tOpt) => {
                            const active = tray.colorTheme === tOpt.id;
                            return (
                              <button
                                key={tOpt.id}
                                type="button"
                                onClick={() => handleQuickColorChange(tray, tOpt.id)}
                                title={`Màu khay: ${tOpt.label}`}
                                className={`w-3.5 h-3.5 rounded-full transition-transform cursor-pointer border ${
                                  active
                                    ? 'scale-120 ring-2 ring-[#432314] border-white shadow-xs'
                                    : 'border-black/20 opacity-85 hover:opacity-100 hover:scale-110'
                                }`}
                                style={{ backgroundColor: tOpt.lidTopMid }}
                              />
                            );
                          })}
                        </div>
                      </div>

                      {/* Add / Remove Characters Button */}
                      <button
                        type="button"
                        onClick={() => {
                          if (!isOpen) handleOpenBox(tray.id);
                          setPickerTrayId(tray.id);
                          setPickerSearch('');
                          setPickerFlavorFilter('all');
                        }}
                        className="px-2.5 py-1 rounded-full bg-[#FFFDF9]/95 hover:bg-white text-[#432314] border text-[11px] font-bold shadow-2xs transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
                        style={{ borderColor: theme.paperStroke }}
                      >
                        <Plus className="w-3 h-3 text-[#E57C29] stroke-[2.5]" />
                        <span>Bỏ bánh</span>
                      </button>

                      {/* Rename Button */}
                      {!isEditingThis && (
                        <button
                          type="button"
                          onClick={() => startEditingTray(tray)}
                          className="px-2.5 py-1 rounded-full bg-[#FFFDF9]/95 hover:bg-white text-[#432314] border text-[11px] font-semibold shadow-2xs transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
                          style={{ borderColor: theme.paperStroke }}
                          title="Đổi tên khay & mô tả"
                        >
                          <Pencil className="w-3 h-3 text-[#E57C29]" />
                          <span>Đổi tên</span>
                        </button>
                      )}

                      {/* Order Up/Down Pill */}
                      {sortedTrays.length > 1 && (
                        <div
                          className="inline-flex items-center rounded-full bg-[#FFFDF9]/95 border overflow-hidden shadow-2xs shrink-0"
                          style={{ borderColor: theme.paperStroke }}
                        >
                          <button
                            type="button"
                            disabled={globalIndex <= 0}
                            onClick={() => handleMoveTrayOrder(globalIndex, -1)}
                            title="Đưa khay lên trước"
                            className="p-1 text-[#432314] hover:bg-[#F5EBD9] disabled:opacity-30 cursor-pointer"
                          >
                            <ChevronUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            disabled={globalIndex >= sortedTrays.length - 1}
                            onClick={() => handleMoveTrayOrder(globalIndex, 1)}
                            title="Đưa khay xuống sau"
                            className="p-1 text-[#432314] hover:bg-[#F5EBD9] disabled:opacity-30 cursor-pointer border-l border-[#E5D3B3]"
                          >
                            <ChevronDown className="w-3 h-3" />
                          </button>
                        </div>
                      )}

                      {/* Delete Tray */}
                      {confirmDeleteTrayId === tray.id ? (
                        <div className="inline-flex items-center gap-1 bg-[#FDECE8] border border-[#FCA5A5] px-2 py-0.5 rounded-full shrink-0">
                          <span className="text-[10px] font-bold text-[#991B1B]">
                            Xóa?
                          </span>
                          <button
                            type="button"
                            onClick={async () => {
                              await onDeleteTray(tray.id);
                              setConfirmDeleteTrayId(null);
                            }}
                            className="px-2 py-0.5 rounded-full bg-[#C84B31] text-white text-[10px] font-bold cursor-pointer"
                          >
                            Xóa
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteTrayId(null)}
                            className="px-1.5 py-0.5 rounded-full text-[#432314] text-[10px] font-semibold cursor-pointer"
                          >
                            Hủy
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteTrayId(tray.id)}
                          title="Xóa khay này"
                          className="p-1 rounded-full bg-[#FFFDF9]/95 hover:bg-[#FDECE8] text-[#C84B31] border transition-colors cursor-pointer shadow-2xs shrink-0"
                          style={{ borderColor: theme.paperStroke }}
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Inline Edit Form (When Admin clicks "Đổi tên") */}
                {isCreatorMode && isEditingThis && (
                  <div className="relative z-10 mb-3.5 bg-[#FFFDF9] p-3.5 rounded-2xl border-2 border-[#E57C29] shadow-md space-y-2.5 text-[#432314]">
                    <div className="grid grid-cols-1 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-bold text-[#6E503B] mb-1">
                          Tên khay bộ sưu tập
                        </label>
                        <input
                          type="text"
                          value={editTrayName}
                          onChange={(e) => setEditTrayName(e.target.value)}
                          maxLength={160}
                          className="w-full px-3 py-1.5 rounded-xl bg-[#FAF5EB] border border-[#D4A373] text-sm font-bold text-[#432314] focus:outline-none focus:ring-2 focus:ring-[#E57C29]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#6E503B] mb-1">
                          Mô tả ngắn (tùy chọn)
                        </label>
                        <input
                          type="text"
                          value={editTrayDesc}
                          onChange={(e) => setEditTrayDesc(e.target.value)}
                          maxLength={500}
                          placeholder="Mô tả chủ đề khay bánh..."
                          className="w-full px-3 py-1.5 rounded-xl bg-[#FAF5EB] border border-[#D4A373] text-xs text-[#432314] focus:outline-none focus:ring-2 focus:ring-[#E57C29]"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {THEME_LIST.map((tOpt) => (
                          <button
                            key={tOpt.id}
                            type="button"
                            onClick={() => setEditTrayTheme(tOpt.id)}
                            className={`px-2 py-1 rounded-lg border text-[11px] flex items-center gap-1.5 cursor-pointer transition-all ${
                              editTrayTheme === tOpt.id
                                ? 'bg-[#FFF3E0] border-[#E57C29] ring-2 ring-[#E57C29]/40 font-bold text-[#432314]'
                                : 'bg-[#FAF5EB] hover:bg-[#F5EBD9] border-[#E5D3B3] text-[#6E503B]'
                            }`}
                          >
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-black/25"
                              style={{ backgroundColor: tOpt.lidTopMid }}
                            />
                            <span>{tOpt.label}</span>
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingTrayId(null)}
                          className="px-3 py-1.5 rounded-xl bg-[#F5EBD9] hover:bg-[#EADBC2] text-xs font-semibold text-[#432314] cursor-pointer"
                        >
                          Hủy
                        </button>
                        <button
                          type="button"
                          disabled={isSavingEdit || !editTrayName.trim()}
                          onClick={() => handleSaveTrayEdit(tray)}
                          className="px-4 py-1.5 rounded-xl bg-[#E57C29] hover:bg-[#D46B1A] text-white text-xs font-bold shadow-xs cursor-pointer inline-flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{isSavingEdit ? 'Đang lưu...' : 'Lưu'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* ========================================================= */}
                {/* RECESSED BENTO DISPLAY BAY + SLIDING FROSTED GLASS COVER  */}
                {/* ========================================================= */}
                <div className="relative z-10 flex items-center gap-1.5 sm:gap-2.5">
                  {/* Left Carved Wooden Track Slot on Outer Frame */}
                  <div
                    className="hidden sm:block w-1.5 h-22 rounded-full shrink-0 opacity-65"
                    style={{
                      backgroundColor: theme.shadowTint,
                      boxShadow: 'inset 1px 1px 3px rgba(24, 10, 4, 0.55), 1px 0 0 rgba(255, 255, 255, 0.35)',
                    }}
                  />

                  {/* Main Recessed Wooden Showcase Bay */}
                  <div
                    ref={(el) => {
                      bayRefs.current[tray.id] = el;
                    }}
                    className="relative flex-1 rounded-[18px] sm:rounded-[20px] border-[1.5px] pl-3 pr-8 sm:pl-4 sm:pr-9 py-0 overflow-hidden"
                    style={{
                      background: `linear-gradient(180deg, ${theme.trayBackStart} 0%, ${theme.trayWallFrontStart} 18%, ${theme.trayFloorStart} 100%)`,
                      borderColor: theme.paperStroke,
                      boxShadow: 'inset 0 8px 18px rgba(45, 22, 10, 0.24), inset 0 -3px 10px rgba(45, 22, 10, 0.14), inset 0 1px 0 rgba(255,255,255,0.4)',
                    }}
                  >
                    {/* Joined Wooden Plank Seams & Organic Timber Grain Inside Bay */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-60 mix-blend-multiply"
                      style={{
                        backgroundImage: `${WOOD_GRAIN_VERTICAL_SVG}, repeating-linear-gradient(90deg, transparent, transparent 62px, rgba(67, 35, 20, 0.15) 62px, rgba(67, 35, 20, 0.15) 63.5px, rgba(255, 255, 255, 0.24) 63.5px, rgba(255, 255, 255, 0.24) 65px)`,
                        backgroundSize: '120px 100%, 100% 100%',
                      }}
                    />

                    {/* Rising Hot Steam Wisps when glass slides open */}
                    {isOpen && (
                      <div
                        key={`steam-${tray.id}-${steamTriggerCount}`}
                        className="pointer-events-none absolute inset-x-0 -top-4 h-20 overflow-hidden z-30 flex justify-around opacity-70"
                      >
                        <div className="w-16 h-12 rounded-full bg-[#FFFDF9] blur-md animate-steam-burst" />
                        <div
                          className="w-20 h-14 rounded-full bg-[#FFFDF9] blur-md animate-steam-burst"
                          style={{ animationDelay: '100ms' }}
                        />
                        <div
                          className="w-16 h-12 rounded-full bg-[#FFFDF9] blur-md animate-steam-burst"
                          style={{ animationDelay: '200ms' }}
                        />
                      </div>
                    )}

                    {/* Balanced Bento Rows inside Recessed Bay */}
                    {trayCharacters.length === 0 ? (
                      <div className="relative z-10 min-h-[148px] flex flex-col items-center justify-center text-center space-y-2.5 py-4">
                        <p
                          className="text-xs sm:text-sm font-bold tracking-wide uppercase opacity-75"
                          style={{ color: theme.subtitleColor }}
                        >
                          Khay trưng bày đang trống
                        </p>
                        {isCreatorMode && (
                          <button
                            type="button"
                            onClick={() => {
                              if (!isOpen) handleOpenBox(tray.id);
                              setPickerTrayId(tray.id);
                              setPickerSearch('');
                              setPickerFlavorFilter('all');
                            }}
                            className="px-3.5 py-1.5 rounded-full bg-[#FFFDF9] hover:bg-[#FFF3E0] text-[#432314] border border-dashed border-[#C84B31] text-xs font-bold shadow-xs cursor-pointer inline-flex items-center gap-1.5 transition-transform hover:scale-105"
                          >
                            <Plus className="w-3.5 h-3.5 text-[#E57C29]" />
                            <span>Bỏ bánh vào khay</span>
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="relative z-10 flex flex-col">
                        {trayRows.map((row, rowIdx) => (
                          <React.Fragment key={`row-group-${tray.id}-${rowIdx}`}>
                            {/* Horizontal Wooden Partition Plank (Thick 3D Wood Shelf) */}
                            {rowIdx > 0 && (
                              <div
                                aria-hidden="true"
                                className="relative -ml-3 -mr-8 sm:-ml-4 sm:-mr-9 h-[15px] shrink-0 overflow-hidden z-[14]"
                                style={{
                                  background: `linear-gradient(180deg, ${theme.lidTopStart} 0%, ${theme.lidTopMid} 62%, ${theme.trayBackStart} 100%)`,
                                  borderTop: `1px solid ${theme.paperStroke}`,
                                  borderBottom: `3px solid ${theme.creaseStroke}`,
                                  boxShadow:
                                    'inset 0 1.5px 0 rgba(255, 255, 255, 0.5), 0 6px 12px rgba(45, 22, 10, 0.28)',
                                }}
                              >
                                <span
                                  className="pointer-events-none absolute inset-0 opacity-75 mix-blend-multiply"
                                  style={{
                                    backgroundImage: WOOD_GRAIN_SVG,
                                    backgroundSize: '320px 80px',
                                  }}
                                />
                              </div>
                            )}

                            <div
                              className="relative flex flex-nowrap justify-center py-3 sm:py-4"
                              style={{ gap: `${flexGapPx}px` }}
                            >
                              {row.items.map((char, idxInRow) => {
                                const idx = row.startIndex + idxInRow;
                                const ballKey = `${tray.id}:${char.id}`;
                                const isFav = favorites.includes(char.id);
                                const isRevealed = isOpen && revealedKey === ballKey;

                                return (
                                  <React.Fragment key={ballKey}>
                                    {/* Vertical Wooden Partition Plank between Compartments */}
                                    {idxInRow > 0 && (
                                      <div
                                        aria-hidden="true"
                                        className="relative w-[14px] shrink-0 self-stretch -my-3 sm:-my-4 overflow-hidden z-[12]"
                                        style={{
                                          background: `linear-gradient(90deg, ${theme.lidTopStart} 0%, ${theme.lidTopMid} 62%, ${theme.trayBackStart} 100%)`,
                                          borderLeft: `1px solid ${theme.paperStroke}`,
                                          borderRight: `3px solid ${theme.creaseStroke}`,
                                          boxShadow:
                                            'inset 1.5px 0 0 rgba(255, 255, 255, 0.45), 5px 0 10px rgba(45, 22, 10, 0.24)',
                                        }}
                                      >
                                        <span
                                          className="pointer-events-none absolute inset-0 opacity-75 mix-blend-multiply"
                                          style={{
                                            backgroundImage: WOOD_GRAIN_VERTICAL_SVG,
                                            backgroundSize: '80px 260px',
                                          }}
                                        />
                                      </div>
                                    )}

                                    <div
                                      className={`group relative px-0.5 py-1 flex flex-col items-center justify-center transition-all shrink-0 ${
                                        isRevealed ? 'z-30' : 'z-10'
                                      }`}
                                      style={{
                                        width: `calc((100% - ${(trayCols - 1) * cellGapPx}px) / ${trayCols})`,
                                      }}
                                    >
                              {/* Ball Wrapper (Anchors Contact Shadow & Corner Badges Tightly) */}
                              <div className="relative w-full max-w-[78px] sm:max-w-[88px] aspect-square flex items-center justify-center">
                                {/* Soft contact shadow directly on the flat wood floor */}
                                <div
                                  className="pointer-events-none absolute -bottom-1 w-[78%] h-3 rounded-full blur-xs opacity-35"
                                  style={{ background: theme.shadowTint }}
                                />

                                {/* Creator quick reorder / remove controls (only interactive when open) */}
                                {isCreatorMode && isOpen && (
                                  <>
                                    {idx > 0 && (
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleMoveCharacterInTray(tray, char.id, -1);
                                        }}
                                        title="Dời sang trái"
                                        className="opacity-0 group-hover:opacity-100 transition-opacity absolute -left-2.5 top-1/2 -translate-y-1/2 z-40 w-5.5 h-5.5 rounded-full bg-[#FFFDF9] hover:bg-[#E57C29] text-[#432314] hover:text-white border border-[#D4A373] shadow-sm flex items-center justify-center cursor-pointer"
                                      >
                                        <ChevronLeft className="w-3 h-3" />
                                      </button>
                                    )}
                                    {idx < trayCharacters.length - 1 && (
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleMoveCharacterInTray(tray, char.id, 1);
                                        }}
                                        title="Dời sang phải"
                                        className="opacity-0 group-hover:opacity-100 transition-opacity absolute -right-2.5 top-1/2 -translate-y-1/2 z-40 w-5.5 h-5.5 rounded-full bg-[#FFFDF9] hover:bg-[#E57C29] text-[#432314] hover:text-white border border-[#D4A373] shadow-sm flex items-center justify-center cursor-pointer"
                                      >
                                        <ChevronRight className="w-3 h-3" />
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleToggleCharacterInTray(tray, char.id);
                                      }}
                                      title="Gỡ viên bánh khỏi khay"
                                      className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity absolute -top-1 -left-1 z-40 w-4.5 h-4.5 rounded-full bg-[#FFFDF9] hover:bg-[#B84A32] text-[#5C3724] hover:text-white border border-[#C5A680] flex items-center justify-center shadow-xs cursor-pointer"
                                    >
                                      <X className="w-2.5 h-2.5" />
                                    </button>
                                  </>
                                )}

                                {/* Spicy 18+ Badge */}
                                {char.is_spicy && (
                                  <span
                                    className={`pointer-events-none absolute top-0 ${
                                      isCreatorMode && isOpen ? 'left-5' : '-left-0.5'
                                    } z-30 px-1.5 py-0.5 rounded-full bg-[#7D291E] text-[#FFFDF9] text-[8px] font-bold tracking-wide shadow-2xs leading-none`}
                                  >
                                    18+
                                  </span>
                                )}

                                {/* Favorited Heart Badge */}
                                {isFav && (
                                  <span className="pointer-events-none absolute -top-0.5 -right-0.5 z-30 w-5 h-5 rounded-full bg-[#FFFDF9] text-[#C84B31] flex items-center justify-center shadow-xs">
                                    <Heart className="w-2.5 h-2.5 fill-current" />
                                  </span>
                                )}

                                {/* Takoyaki Ball */}
                                <button
                                  type="button"
                                  disabled={!isOpen}
                                  onPointerDown={(e) => {
                                    lastPointerTypeRef.current = e.pointerType;
                                  }}
                                  onMouseEnter={() => {
                                    if (isOpen) playTakoyakiSizzle();
                                  }}
                                  onClick={() => {
                                    if (!isOpen) return;
                                    handleBallClick(tray.id, char);
                                  }}
                                  className={`relative w-full h-full shrink-0 rounded-full transition-all duration-200 focus-visible:outline-none ${
                                    isOpen
                                      ? 'group-hover:-translate-y-1 cursor-pointer'
                                      : 'cursor-default'
                                  } ${isRevealed ? '-translate-y-1' : ''}`}
                                  style={{
                                    boxShadow: '0 6px 14px rgba(68, 38, 16, 0.3)',
                                  }}
                                >
                                <div className="relative w-full h-full rounded-full overflow-hidden bg-[#302119]">
                                  {char.artwork ? (
                                    <img
                                      src={
                                        char.artwork.startsWith('data:')
                                          ? char.artwork
                                          : char.artwork +
                                            (char.artwork.includes('?') ? '&' : '?') +
                                            't=' +
                                            (char.updatedAt
                                              ? new Date(char.updatedAt).getTime()
                                              : Date.now())
                                      }
                                      alt={char.name}
                                      referrerPolicy="no-referrer"
                                      style={{ objectPosition: char.imagePosition || 'center' }}
                                      className={`w-full h-full object-cover scale-95 transition-all duration-300 ${
                                        isOpen
                                          ? isRevealed
                                            ? 'opacity-100 scale-105'
                                            : 'opacity-0 group-hover:opacity-100 group-hover:scale-105 group-focus-visible:opacity-100'
                                          : 'opacity-0'
                                      }`}
                                    />
                                  ) : (
                                    <div
                                      className={`w-full h-full flex items-center justify-center font-display text-base font-bold text-[#FFFDF9] transition-opacity duration-300 ${
                                        isOpen
                                          ? isRevealed
                                            ? 'opacity-100'
                                            : 'opacity-0 group-hover:opacity-100'
                                          : 'opacity-0'
                                      }`}
                                    >
                                      {char.name.charAt(0)}
                                    </div>
                                  )}

                                  <TakoyakiBallCover
                                    isSpicy={Boolean(char.is_spicy)}
                                    seed={idx + 11 + globalIndex * 13}
                                    isRevealed={isRevealed}
                                  />
                                </div>
                                </button>
                              </div>

                              {/* Character Name Pill */}
                              <span
                                className="mt-2 rounded-full font-display font-semibold transition-colors text-center truncate max-w-full shadow-2xs leading-tight text-[11px] px-2.5 py-0.5"
                                style={{
                                  backgroundColor: isRevealed ? theme.titleColor : theme.pillBg,
                                  color: isRevealed ? '#FFFDF9' : theme.pillText,
                                  border: `1px solid ${theme.pillBorder}`,
                                }}
                              >
                                {char.name}
                              </span>
                                    </div>
                                  </React.Fragment>
                                );
                              })}
                            </div>
                          </React.Fragment>
                        ))}
                      </div>
                    )}

                    {/* ===================================================== */}
                    {/* FREE-SLIDING FROSTED GLASS COVER (DRAG TO ANY SPOT)   */}
                    {/* ===================================================== */}
                    <div
                      role="slider"
                      tabIndex={0}
                      aria-label={`Kéo trượt nắp kính khay ${tray.name}`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(slideProgress * 100)}
                      onPointerDown={(e) => handleGlassPointerDown(e, tray.id, slideProgress)}
                      onPointerMove={(e) => handleGlassPointerMove(e, tray.id)}
                      onPointerUp={(e) => handleGlassPointerEnd(e, tray.id)}
                      onPointerCancel={(e) => handleGlassPointerEnd(e, tray.id)}
                      onDragStart={(e) => e.preventDefault()}
                      onKeyDown={(e) => {
                        if (e.key === 'ArrowRight') {
                          e.preventDefault();
                          updateTraySlideProgress(tray.id, slideProgress + 0.25);
                        } else if (e.key === 'ArrowLeft') {
                          e.preventDefault();
                          updateTraySlideProgress(tray.id, slideProgress - 0.25);
                        } else if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleToggleBox(tray.id, isMostlyOpen);
                        }
                      }}
                      className={`group/glass absolute inset-0 z-20 rounded-[18px] sm:rounded-[20px] select-none focus-visible:outline-none ${
                        isBeingDragged
                          ? 'transition-none cursor-grabbing'
                          : 'transition-transform duration-300 ease-out cursor-grab'
                      }`}
                      style={{
                        touchAction: 'pan-y',
                        transform: `translateX(calc(${slideProgress * 100}% - ${slideProgress * 26}px))`,
                        backdropFilter: 'blur(3.2px)',
                        WebkitBackdropFilter: 'blur(3.2px)',
                        background:
                          'linear-gradient(128deg, rgba(255, 255, 255, 0.34) 0%, rgba(255, 253, 249, 0.16) 46%, rgba(255, 255, 255, 0.28) 100%)',
                        boxShadow:
                          'inset 0 1.5px 0 rgba(255, 255, 255, 0.78), inset 0 -2px 0 rgba(255, 255, 255, 0.4), -4px 0 14px rgba(45, 22, 10, 0.14)',
                        border: '1.5px solid rgba(255, 255, 255, 0.65)',
                      }}
                    >
                      {/* Glossy Diagonal Glass Reflection Sheen */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-[18px] sm:rounded-[20px] opacity-65 transition-opacity group-hover/glass:opacity-85"
                        style={{
                          background:
                            'linear-gradient(115deg, rgba(255,255,255,0.38) 0%, rgba(255,255,255,0.08) 26%, transparent 42%, rgba(255,255,255,0.22) 68%, transparent 82%)',
                        }}
                      />

                      {/* 4 Metallic Brass/Gold Corner Screws / Rivets */}
                      {[
                        'top-2.5 left-2.5',
                        'top-2.5 right-2.5',
                        'bottom-2.5 left-2.5',
                        'bottom-2.5 right-2.5',
                      ].map((posClass) => (
                        <span
                          key={posClass}
                          aria-hidden="true"
                          className={`pointer-events-none absolute ${posClass} w-2 h-2 rounded-full border border-[#8D6B3B]/50 shadow-2xs`}
                          style={{
                            background:
                              'radial-gradient(circle at 35% 35%, #FFF6D6 0%, #D9B467 60%, #9E7A38 100%)',
                          }}
                        />
                      ))}

                      {/* Left Carved Wooden Grab Handle Tab */}
                      <div
                        className="absolute left-1 sm:left-1.5 top-1/2 -translate-y-1/2 w-5 sm:w-5.5 h-18 sm:h-22 rounded-full border shadow-md flex flex-col items-center justify-center gap-1.5 transition-transform duration-200 group-hover/glass:scale-105 overflow-hidden"
                        style={{
                          backgroundImage: `${WOOD_GRAIN_VERTICAL_SVG}, linear-gradient(180deg, ${theme.lidTopStart} 0%, ${theme.lidTopMid} 65%, ${theme.lidTopEnd} 100%)`,
                          backgroundSize: '120px 180px, 100% 100%',
                          borderColor: theme.paperStroke,
                          color: theme.titleColor,
                          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.5), 0 2px 6px rgba(45,22,10,0.2)',
                        }}
                      >
                        <div className="flex flex-col gap-[2.5px] opacity-60">
                          <span className="w-2.5 h-[1.5px] rounded-full bg-current" />
                          <span className="w-2.5 h-[1.5px] rounded-full bg-current" />
                          <span className="w-2.5 h-[1.5px] rounded-full bg-current" />
                        </div>
                        {isMostlyOpen ? (
                          <ChevronLeft className="w-3.5 h-3.5 opacity-85" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5 opacity-85" />
                        )}
                        <div className="flex flex-col gap-[2.5px] opacity-60">
                          <span className="w-2.5 h-[1.5px] rounded-full bg-current" />
                          <span className="w-2.5 h-[1.5px] rounded-full bg-current" />
                          <span className="w-2.5 h-[1.5px] rounded-full bg-current" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Carved Wooden Track Slot on Outer Frame */}
                  <div
                    className="hidden sm:block w-1.5 h-22 rounded-full shrink-0 opacity-65"
                    style={{
                      backgroundColor: theme.shadowTint,
                      boxShadow: 'inset 1px 1px 3px rgba(24, 10, 4, 0.55), 1px 0 0 rgba(255, 255, 255, 0.35)',
                    }}
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* =================================================================== */}
      {/* ADMIN MODAL: ADD / REMOVE TAKOYAKI BALLS FOR A SPECIFIC BOX         */}
      {/* =================================================================== */}
      {isCreatorMode && pickerTray && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#3D251E]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl bg-[#FAF5EB] border-2 border-[#D4A373] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            {/* Modal Header */}
            <div className="p-4 sm:p-5 bg-[#F5EBD9] border-b border-[#E5D3B3] flex items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#432314]">
                  Bỏ bánh Takoyaki vào hộp: &ldquo;{pickerTray.name}&rdquo;
                </h3>
                <p className="text-xs text-[#846C5B] mt-0.5">
                  Chạm vào viên bánh để bỏ vào hoặc lấy ra khỏi hộp này (Hiện có{' '}
                  <strong className="text-[#C84B31]">
                    {pickerTray.characterIds.filter((id) => charById.has(id)).length} viên
                  </strong>
                  )
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPickerTrayId(null)}
                className="p-1.5 rounded-xl text-[#846C5B] hover:text-[#432314] hover:bg-[#EADBC2] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Search & Flavor Filter */}
            <div className="p-3.5 sm:px-5 bg-[#FFFDF9] border-b border-[#E5D3B3] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#FAF5EB] border border-[#D4A373] flex-1">
                <Search className="w-4 h-4 text-[#E57C29] shrink-0" />
                <input
                  type="text"
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  placeholder="Tìm tên viên takoyaki hoặc tag..."
                  className="w-full bg-transparent text-xs sm:text-sm text-[#432314] placeholder-[#846C5B] focus:outline-none"
                />
                {pickerSearch && (
                  <button
                    type="button"
                    onClick={() => setPickerSearch('')}
                    className="text-[#846C5B] hover:text-[#432314] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1 bg-[#F5EBD9] p-1 rounded-xl border border-[#E5D3B3] shrink-0">
                <button
                  type="button"
                  onClick={() => setPickerFlavorFilter('all')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                    pickerFlavorFilter === 'all'
                      ? 'bg-[#432314] text-white'
                      : 'text-[#7A5C4F] hover:text-[#432314]'
                  }`}
                >
                  Tất cả
                </button>
                <button
                  type="button"
                  onClick={() => setPickerFlavorFilter('original')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                    pickerFlavorFilter === 'original'
                      ? 'bg-[#E57C29] text-white'
                      : 'text-[#7A5C4F] hover:text-[#432314]'
                  }`}
                >
                  Truyền thống
                </button>
                <button
                  type="button"
                  onClick={() => setPickerFlavorFilter('spicy')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer inline-flex items-center gap-1 ${
                    pickerFlavorFilter === 'spicy'
                      ? 'bg-[#C84B31] text-white'
                      : 'text-[#C84B31] hover:bg-[#FDECE8]'
                  }`}
                >
                  <Flame className="w-3 h-3 fill-current" />
                  <span>Cay tê</span>
                </button>
              </div>
            </div>

            {/* Character Grid */}
            <div className="p-4 sm:p-5 overflow-y-auto flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredPickerCharacters.length === 0 ? (
                <div className="col-span-full py-10 text-center text-xs sm:text-sm text-[#846C5B]">
                  Không tìm thấy viên takoyaki nào khớp với từ khóa.
                </div>
              ) : (
                filteredPickerCharacters.map((char) => {
                  const isInTray = pickerTray.characterIds.includes(char.id);
                  return (
                    <button
                      key={char.id}
                      type="button"
                      onClick={() => handleToggleCharacterInTray(pickerTray, char.id)}
                      className={`p-3 rounded-2xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                        isInTray
                          ? 'bg-[#FFF3E0] border-[#E57C29] ring-2 ring-[#E57C29]/35 shadow-xs'
                          : 'bg-[#FFFDF9] hover:bg-[#F5EBD9] border-[#E5D3B3]'
                      }`}
                    >
                      <div className="w-12 h-12 rounded-full overflow-hidden bg-[#302119] border border-[#D4A373] shrink-0">
                        {char.artwork ? (
                          <img
                            src={char.artwork}
                            alt={char.name}
                            referrerPolicy="no-referrer"
                            style={{ objectPosition: char.imagePosition || 'center' }}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center font-display text-sm font-bold text-white">
                            {char.name.charAt(0)}
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`text-[10px] font-bold ${
                              char.is_spicy ? 'text-[#C84B31]' : 'text-[#8C6239]'
                            }`}
                          >
                            {char.is_spicy ? '🌶 Vị cay tê' : 'Vị truyền thống'}
                          </span>
                          <span className="text-[10px] text-[#A68F80]">·</span>
                          <span className="text-[10px] text-[#846C5B] truncate">
                            {char.genre}
                          </span>
                        </div>
                        <p className="font-display text-sm font-bold text-[#432314] truncate">
                          {char.name}
                        </p>
                        <p className="text-xs text-[#846C5B] truncate">
                          {char.shortDescription}
                        </p>
                      </div>

                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border ${
                          isInTray
                            ? 'bg-[#E57C29] text-white border-[#C84B31]'
                            : 'bg-[#FAF5EB] text-[#846C5B] border-[#D4A373]'
                        }`}
                      >
                        {isInTray ? (
                          <Check className="w-4 h-4 stroke-[2.5]" />
                        ) : (
                          <Plus className="w-4 h-4" />
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-[#F5EBD9] border-t border-[#E5D3B3] flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-[#6E503B]">
                Đã bỏ vào hộp:{' '}
                <strong className="text-[#432314]">
                  {pickerTray.characterIds.filter((id) => charById.has(id)).length} viên
                </strong>
              </span>
              <button
                type="button"
                onClick={() => setPickerTrayId(null)}
                className="px-5 py-2 rounded-xl bg-[#432314] hover:bg-[#5A321E] text-[#FFFDF9] text-xs sm:text-sm font-bold cursor-pointer shadow-xs"
              >
                Hoàn tất
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
