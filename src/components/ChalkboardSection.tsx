import React, { useState } from 'react';
import {
  BoardNote,
  BoardNoteCreateInput,
  BoardNotePaperStyle,
  BoardNotePinStyle,
  BoardNoteFontStyle,
} from '../types';
import {
  Plus,
  Heart,
  Trash2,
  RefreshCw,
  X,
  Sparkles,
  StickyNote,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import caobelWaxSealImg from '../assets/images/caobel_wax_seal_locked.png';
import caobelBoardFoxImg from '../assets/images/caobel_board_fox_locked.png';

const WAX_SEAL_FALLBACK_URL = `${import.meta.env.BASE_URL}assets/aistudio/image_2f24d255.png`;
const BOARD_FOX_FALLBACK_URL = `${import.meta.env.BASE_URL}assets/aistudio/image_b34dd9e2.png`;
const NOTES_PER_PAGE = 4;

interface ChalkboardSectionProps {
  notes: BoardNote[];
  isCreatorMode: boolean;
  onAddNote: (input: BoardNoteCreateInput) => Promise<void> | void;
  onHeartNote: (noteId: string) => void;
  onDeleteNote: (noteId: string) => void;
  onRefreshNotes?: () => void;
  isRefreshing?: boolean;
}

interface PaperStyleConfig {
  id: BoardNotePaperStyle;
  label: string;
  swatchBg: string;
  cardBg: string;
  borderColor: string;
  textColor: string;
  subTextColor: string;
  foldColor: string;
  patternStyle?: React.CSSProperties;
}

const PAPER_STYLES: PaperStyleConfig[] = [
  {
    id: 'kraft',
    label: 'Cá Bào',
    swatchBg: 'bg-[#E6C79C]',
    cardBg: 'bg-[#E8CCA5]',
    borderColor: 'border-[#C8A273]',
    textColor: 'text-[#3B2112]',
    subTextColor: 'text-[#6E482F]',
    foldColor: 'border-b-[#C59E6D] border-l-[#C59E6D]',
    patternStyle: {
      backgroundImage:
        'radial-gradient(rgba(94, 53, 24, 0.07) 1px, transparent 0)',
      backgroundSize: '12px 12px',
    },
  },
  {
    id: 'bonito',
    label: 'Sốt Takoyaki',
    swatchBg: 'bg-[#B9855A]',
    cardBg: 'bg-[#C49268]',
    borderColor: 'border-[#9C6B43]',
    textColor: 'text-[#2B1508]',
    subTextColor: 'text-[#59321A]',
    foldColor: 'border-b-[#9A6840] border-l-[#9A6840]',
    patternStyle: {
      backgroundImage:
        'radial-gradient(rgba(59, 30, 12, 0.09) 1px, transparent 0)',
      backgroundSize: '12px 12px',
    },
  },
  {
    id: 'cream',
    label: 'Sốt Mayo',
    swatchBg: 'bg-[#FFF9EA]',
    cardBg: 'bg-[#FFFDF5]',
    borderColor: 'border-[#E6D5B8]',
    textColor: 'text-[#3E2415]',
    subTextColor: 'text-[#8C6D58]',
    foldColor: 'border-b-[#E2CEAE] border-l-[#E2CEAE]',
    patternStyle: {
      backgroundImage:
        'repeating-linear-gradient(transparent, transparent 25px, rgba(212, 163, 115, 0.22) 25px, rgba(212, 163, 115, 0.22) 26px)',
    },
  },
  {
    id: 'yuzu',
    label: 'Phô mai',
    swatchBg: 'bg-[#FCE38A]',
    cardBg: 'bg-[#FDEBA8]',
    borderColor: 'border-[#E2C55A]',
    textColor: 'text-[#432611]',
    subTextColor: 'text-[#8A6128]',
    foldColor: 'border-b-[#DFC168] border-l-[#DFC168]',
  },
  {
    id: 'sakura',
    label: 'Bạch tuộc',
    swatchBg: 'bg-[#FFA8A8]',
    cardBg: 'bg-[#FFC4C4]',
    borderColor: 'border-[#E88E8E]',
    textColor: 'text-[#4D1414]',
    subTextColor: 'text-[#8F3434]',
    foldColor: 'border-b-[#DE8585] border-l-[#DE8585]',
  },
  {
    id: 'matcha',
    label: 'Hành lá',
    swatchBg: 'bg-[#A8E0A2]',
    cardBg: 'bg-[#C4EDC0]',
    borderColor: 'border-[#8BC985]',
    textColor: 'text-[#163818]',
    subTextColor: 'text-[#3B6E3E]',
    foldColor: 'border-b-[#88C482] border-l-[#88C482]',
  },
  {
    id: 'squid',
    label: 'Mực Ống',
    swatchBg: 'bg-[#AED9F7]',
    cardBg: 'bg-[#C7E6FC]',
    borderColor: 'border-[#8ABDE3]',
    textColor: 'text-[#132E42]',
    subTextColor: 'text-[#396280]',
    foldColor: 'border-b-[#82B6DC] border-l-[#82B6DC]',
  },
  {
    id: 'nori',
    label: 'Rong Biển',
    swatchBg: 'bg-[#2E2925]',
    cardBg: 'bg-[#302B27]',
    borderColor: 'border-[#52473F]',
    textColor: 'text-[#F7EFE4]',
    subTextColor: 'text-[#B8A696]',
    foldColor: 'border-b-[#4A4039] border-l-[#4A4039]',
    patternStyle: {
      backgroundImage:
        'radial-gradient(rgba(255, 245, 230, 0.06) 1px, transparent 0)',
      backgroundSize: '14px 14px',
    },
  },
];

interface PinStyleConfig {
  id: BoardNotePinStyle;
  label: string;
}

const PIN_STYLES: PinStyleConfig[] = [
  { id: 'fox-stamp', label: 'Tem sáp Cáo Bel' },
  { id: 'washi-gold', label: 'Băng keo Washi cam' },
  { id: 'washi-dots', label: 'Băng keo chấm bi' },
  { id: 'red-pin', label: 'Đinh ghim đỏ' },
  { id: 'wooden-clip', label: 'Kẹp gỗ quầy bánh' },
];

interface FontStyleConfig {
  id: BoardNoteFontStyle;
  label: string;
  sample: string;
  fontFamily: string;
  cardTextClass: string;
  modalTextClass: string;
}

const FONT_STYLES: FontStyleConfig[] = [
  {
    id: 'sans',
    label: 'Gọn gàng',
    sample: 'Aa',
    fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    cardTextClass: 'text-sm sm:text-[15px] leading-relaxed font-medium',
    modalTextClass: 'text-base sm:text-lg leading-relaxed font-medium',
  },
  {
    id: 'casual',
    label: 'Bút bi học trò',
    sample: 'Aa',
    fontFamily: "'Patrick Hand', cursive, sans-serif",
    cardTextClass: 'text-[17px] sm:text-[18px] leading-relaxed font-normal tracking-wide',
    modalTextClass: 'text-xl sm:text-2xl leading-relaxed font-normal tracking-wide',
  },
  {
    id: 'handwriting',
    label: 'Viết tay mềm mại',
    sample: 'Aa',
    fontFamily: "'Dancing Script', cursive, sans-serif",
    cardTextClass: 'text-[18px] sm:text-[19px] leading-relaxed font-bold',
    modalTextClass: 'text-xl sm:text-2xl leading-relaxed font-bold',
  },
  {
    id: 'rounded',
    label: 'Tròn trịa',
    sample: 'Aa',
    fontFamily: "'Baloo 2', 'Plus Jakarta Sans', sans-serif",
    cardTextClass: 'text-[15px] sm:text-base leading-relaxed font-semibold',
    modalTextClass: 'text-lg sm:text-xl leading-relaxed font-semibold',
  },
  {
    id: 'serif',
    label: 'Thư cổ điển',
    sample: 'Aa',
    fontFamily: "'Lora', Georgia, serif",
    cardTextClass: 'text-sm sm:text-[15px] leading-relaxed font-medium italic',
    modalTextClass: 'text-base sm:text-lg leading-relaxed font-medium italic',
  },
  {
    id: 'mono',
    label: 'Máy đánh chữ',
    sample: 'Aa',
    fontFamily: "'JetBrains Mono', monospace",
    cardTextClass: 'text-xs sm:text-[13px] leading-relaxed font-medium',
    modalTextClass: 'text-sm sm:text-base leading-relaxed font-medium',
  },
];

function getPaperConfig(style: BoardNotePaperStyle): PaperStyleConfig {
  return PAPER_STYLES.find((p) => p.id === style) || PAPER_STYLES[0];
}

function getFontConfig(style?: BoardNoteFontStyle): FontStyleConfig {
  return FONT_STYLES.find((f) => f.id === style) || FONT_STYLES[0];
}

const NotePinDecoration: React.FC<{ pinStyle: BoardNotePinStyle }> = ({
  pinStyle,
}) => {
  switch (pinStyle) {
    case 'washi-gold':
      return (
        <div
          aria-hidden="true"
          className="absolute -top-3 left-1/2 -translate-x-1/2 w-20 h-6 bg-[#E57C29]/75 border-x border-dashed border-[#FFFDF9]/50 shadow-xs -rotate-2 backdrop-blur-[1px] pointer-events-none"
          style={{
            backgroundImage:
              'repeating-linear-gradient(45deg, rgba(255,255,255,0.18) 0px, rgba(255,255,255,0.18) 4px, transparent 4px, transparent 8px)',
          }}
        />
      );
    case 'washi-dots':
      return (
        <div
          aria-hidden="true"
          className="absolute -top-3 left-1/2 -translate-x-1/2 w-20 h-6 bg-[#C84B31]/75 border-x border-dashed border-[#FFFDF9]/50 shadow-xs rotate-2 backdrop-blur-[1px] pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(rgba(255, 248, 235, 0.45) 1.5px, transparent 1.5px)',
            backgroundSize: '7px 7px',
          }}
        />
      );
    case 'red-pin':
      return (
        <div
          aria-hidden="true"
          className="absolute -top-2.5 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none"
        >
          <div className="w-5 h-5 rounded-full bg-gradient-to-br from-[#F25F43] via-[#C8371D] to-[#7D1D0C] shadow-md border border-[#FF9B85]/60 flex items-center justify-center">
            <div className="w-1.5 h-1.5 rounded-full bg-white/70 -mt-1 -ml-1" />
          </div>
          <div className="w-1 h-1.5 bg-black/35 rounded-full -mt-0.5" />
        </div>
      );
    case 'wooden-clip':
      return (
        <div
          aria-hidden="true"
          className="absolute -top-3.5 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none"
        >
          <div className="w-4 h-7 rounded-xs bg-gradient-to-r from-[#C89662] via-[#DCA872] to-[#B07E4B] border border-[#784F27] shadow-md flex flex-col items-center justify-center gap-1">
            <div className="w-full h-[2px] bg-[#6E4720]" />
            <div className="w-2.5 h-1 rounded-full bg-[#8C5E32]" />
          </div>
        </div>
      );
    case 'fox-stamp':
    default:
      return (
        <div
          aria-hidden="true"
          className="absolute -top-6 left-1/2 -translate-x-1/2 pointer-events-none z-10"
        >
          <img
            src={caobelWaxSealImg || WAX_SEAL_FALLBACK_URL}
            onError={(e) => {
              if (e.currentTarget.src !== WAX_SEAL_FALLBACK_URL) {
                e.currentTarget.src = WAX_SEAL_FALLBACK_URL;
              }
            }}
            alt="Tem sáp Cáo Bel"
            className="w-12 h-12 sm:w-13 sm:h-13 object-contain drop-shadow-[0_3px_5px_rgba(0,0,0,0.45)] select-none"
          />
        </div>
      );
  }
};

export const ChalkboardSection: React.FC<ChalkboardSectionProps> = ({
  notes,
  isCreatorMode,
  onAddNote,
  onHeartNote,
  onDeleteNote,
  onRefreshNotes,
  isRefreshing = false,
}) => {
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [recipient, setRecipient] = useState('');
  const [content, setContent] = useState('');
  const [selectedPaper, setSelectedPaper] =
    useState<BoardNotePaperStyle>('kraft');
  const [selectedPin, setSelectedPin] =
    useState<BoardNotePinStyle>('fox-stamp');
  const [selectedFont, setSelectedFont] =
    useState<BoardNoteFontStyle>('sans');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedNote, setSelectedNote] = useState<BoardNote | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [heartedIds, setHeartedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('takoyaki_board_hearted_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const handleToggleHeart = (noteId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (heartedIds.includes(noteId)) return;
    const next = [...heartedIds, noteId];
    setHeartedIds(next);
    try {
      localStorage.setItem('takoyaki_board_hearted_v1', JSON.stringify(next));
    } catch {
      // Ignore storage error
    }
    onHeartNote(noteId);
    if (selectedNote && selectedNote.id === noteId) {
      setSelectedNote({
        ...selectedNote,
        heartCount: (selectedNote.heartCount || 0) + 1,
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) {
      setErrorMsg('Bạn hãy viết vài dòng tâm thư trước khi dán lên bảng nhé!');
      return;
    }
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      await onAddNote({
        recipient: recipient.trim(),
        content: trimmed,
        paperStyle: selectedPaper,
        pinStyle: selectedPin,
        fontStyle: selectedFont,
      });
      setRecipient('');
      setContent('');
      setCurrentPage(1);
      setIsComposerOpen(false);
    } catch {
      setErrorMsg('Chưa dán được giấy nhớ, bạn thử bấm lại lần nữa nhé!');
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(notes.length / NOTES_PER_PAGE));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = (safeCurrentPage - 1) * NOTES_PER_PAGE;
  const paginatedNotes = notes.slice(startIndex, startIndex + NOTES_PER_PAGE);

  const previewPaper = getPaperConfig(selectedPaper);
  const previewFont = getFontConfig(selectedFont);

  return (
    <section className="max-w-[1320px] mx-auto px-3 sm:px-8 py-6 sm:py-10">
      {/* Top Wooden Signboard & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EFE4D2] border border-[#DFCBB0] text-[#684932] text-xs font-semibold mb-2">
            <StickyNote className="w-3.5 h-3.5 text-[#E57C29]" />
            <span>Góc Giấy Nhớ Ẩn Danh · Quầy Bánh Cáo Bel</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#432314]">
            Bảng Đen Tâm Thư
          </h1>
          <p className="text-xs sm:text-sm text-[#7A5C4F] mt-1 max-w-2xl leading-relaxed">
            Nơi thực khách ghé tiệm để lại đôi dòng tâm sự, lời nhắn gửi vu vơ hay một mảnh bí mật nhỏ. Hoàn toàn ẩn danh — không lưu tên, chỉ giữ lại nỗi niềm trên bảng phấn~
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-end shrink-0">
          {onRefreshNotes && (
            <button
              type="button"
              onClick={onRefreshNotes}
              disabled={isRefreshing}
              className="px-3.5 py-2.5 rounded-xl bg-[#F5EBD9] hover:bg-[#EBDDC8] border border-[#D4A373] text-xs sm:text-sm font-semibold text-[#432314] transition-colors cursor-pointer inline-flex items-center gap-1.5"
              title="Làm mới bảng đen"
            >
              <RefreshCw
                className={`w-4 h-4 text-[#E57C29] ${
                  isRefreshing ? 'animate-spin' : ''
                }`}
              />
              <span className="hidden sm:inline">Làm mới</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setIsComposerOpen(true);
            }}
            className="px-4 sm:px-5 py-2.5 rounded-xl bg-[#E57C29] hover:bg-[#D46B1A] text-white text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all cursor-pointer inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Viết giấy nhớ dán lên bảng</span>
          </button>
        </div>
      </div>

      {/* =================================================================
          THE BLACKBOARD (BẢNG ĐEN KHUNG GỖ TIỆM BÁNH TAKOYAKI)
          ================================================================= */}
      <div className="relative rounded-[36px] p-3 sm:p-5 bg-gradient-to-b from-[#5A351D] via-[#462814] to-[#381F0F] shadow-2xl border-4 border-[#6B4226]">
        {/* Brass Corner Rivets on the Wooden Frame */}
        <div className="hidden sm:block absolute top-3.5 left-3.5 w-3 h-3 rounded-full bg-gradient-to-br from-[#F3C677] to-[#9E6B24] shadow-inner border border-[#381F0F]" />
        <div className="hidden sm:block absolute top-3.5 right-3.5 w-3 h-3 rounded-full bg-gradient-to-br from-[#F3C677] to-[#9E6B24] shadow-inner border border-[#381F0F]" />
        <div className="hidden sm:block absolute bottom-3.5 left-3.5 w-3 h-3 rounded-full bg-gradient-to-br from-[#F3C677] to-[#9E6B24] shadow-inner border border-[#381F0F]" />
        <div className="hidden sm:block absolute bottom-3.5 right-3.5 w-3 h-3 rounded-full bg-gradient-to-br from-[#F3C677] to-[#9E6B24] shadow-inner border border-[#381F0F]" />

        {/* Inner Slate Chalkboard Surface */}
        <div
          className="relative min-h-[580px] sm:min-h-[680px] rounded-[28px] bg-[#1F2722] border-2 border-[#151B17] shadow-inner px-4 sm:px-8 pt-7 pb-14 overflow-hidden"
          style={{
            backgroundImage: `
              radial-gradient(circle at 18% 22%, rgba(255, 255, 255, 0.045) 0%, transparent 45%),
              radial-gradient(circle at 82% 75%, rgba(255, 255, 255, 0.035) 0%, transparent 50%),
              radial-gradient(rgba(255, 255, 255, 0.04) 1px, transparent 0)
            `,
            backgroundSize: '100% 100%, 100% 100%, 24px 24px',
          }}
        >
          {/* Chalk Doodles & Header drawn directly on the Blackboard */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-7 border-b border-dashed border-white/15">
            <div className="flex items-center gap-3.5">
              <img
                src={caobelBoardFoxImg || BOARD_FOX_FALLBACK_URL}
                onError={(e) => {
                  if (e.currentTarget.src !== BOARD_FOX_FALLBACK_URL) {
                    e.currentTarget.src = BOARD_FOX_FALLBACK_URL;
                  }
                }}
                alt="Cáo Bel đọc thư"
                className="w-12 h-12 sm:w-14 sm:h-14 object-contain shrink-0 drop-shadow-[0_3px_6px_rgba(0,0,0,0.45)] select-none"
              />
              <div className="flex flex-col gap-1">
                <p className="font-display text-sm sm:text-base font-bold tracking-wide text-[#EAE3D5]/95">
                  Xe Takoyaki Cáo Bel đang có{' '}
                  <span className="text-[#F8B878] font-bold">{notes.length}</span>{' '}
                  mảnh giấy tâm thư được dán
                </p>
                <p className="text-xs text-[#BFB5A4]/75 italic">
                  * Bấm vào bất kỳ mảnh giấy nào để đọc trọn vẹn nội dung
                </p>
              </div>
            </div>

            {notes.length > 0 && (
              <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, Math.min(p, totalPages) - 1))}
                  disabled={safeCurrentPage <= 1}
                  className="w-9 h-9 rounded-xl bg-white/10 hover:bg-[#E57C29] disabled:opacity-30 disabled:hover:bg-white/10 border border-white/15 text-[#F3ECE0] flex items-center justify-center transition-all cursor-pointer disabled:cursor-not-allowed"
                  title="Trang bảng trước"
                  aria-label="Trang bảng trước"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="px-3 py-1.5 rounded-xl bg-black/25 border border-white/10 text-xs font-bold text-[#F3ECE0] tracking-wide select-none">
                  Trang <span className="text-[#F8B878]">{safeCurrentPage}</span> / {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, Math.min(p, totalPages) + 1))
                  }
                  disabled={safeCurrentPage >= totalPages}
                  className="w-9 h-9 rounded-xl bg-white/10 hover:bg-[#E57C29] disabled:opacity-30 disabled:hover:bg-white/10 border border-white/15 text-[#F3ECE0] flex items-center justify-center transition-all cursor-pointer disabled:cursor-not-allowed"
                  title="Trang bảng tiếp theo"
                  aria-label="Trang bảng tiếp theo"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>

          {/* Sticky Notes Grid on the Blackboard (4 notes per page) */}
          {notes.length === 0 ? (
            <div className="py-20 sm:py-28 flex flex-col items-center justify-center text-center px-4">
              <div className="w-20 h-20 rounded-2xl bg-[#E8CCA5] border-2 border-[#C8A273] shadow-xl -rotate-3 flex flex-col items-center justify-center mb-5 relative">
                <div className="w-12 h-3.5 bg-[#E57C29]/75 -mt-8 mb-3 shadow-2xs rotate-2" />
                <Sparkles className="w-7 h-7 text-[#432314]" />
              </div>
              <h3 className="font-display text-lg sm:text-xl font-bold text-[#F3ECE0] mb-1.5">
                Bảng đen vẫn đang chờ mảnh giấy nhớ đầu tiên~
              </h3>
              <p className="text-xs sm:text-sm text-[#BDB4A6] max-w-md mb-6 leading-relaxed">
                Hãy là vị khách đầu tiên bóc một tờ giấy nhớ, viết đôi dòng tâm thư ẩn danh và dán lên bảng đen của tiệm bánh Cáo Bel nhé!
              </p>
              <button
                type="button"
                onClick={() => setIsComposerOpen(true)}
                className="px-5 py-2.5 rounded-xl bg-[#E57C29] hover:bg-[#D46B1A] text-white text-xs sm:text-sm font-bold shadow-lg transition-transform hover:scale-105 cursor-pointer inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Dán mảnh giấy đầu tiên</span>
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-7 sm:gap-9 pt-3 max-w-4xl mx-auto">
                {paginatedNotes.map((note, idx) => {
                  const globalIdx = startIndex + idx;
                  const paper = getPaperConfig(note.paperStyle);
                  const font = getFontConfig(note.fontStyle);
                  const isHearted = heartedIds.includes(note.id);
                  const fallbackAngles = [-1.8, 1.5, -1.2, 1.9, -1.6, 1.1];
                  const tilt =
                    typeof note.rotation === 'number' && note.rotation !== 0
                      ? note.rotation
                      : fallbackAngles[globalIdx % fallbackAngles.length];

                  return (
                    <div
                      key={note.id}
                      onClick={() => setSelectedNote(note)}
                      style={{
                        transform: `rotate(${tilt}deg)`,
                        ...paper.patternStyle,
                      }}
                      className={`group relative rounded-3xl ${paper.cardBg} ${paper.borderColor} border p-6 pt-7 min-h-[225px] flex flex-col justify-between shadow-[0_10px_22px_rgba(0,0,0,0.45)] hover:shadow-[0_16px_32px_rgba(0,0,0,0.6)] transition-all duration-200 hover:-translate-y-1.5 hover:rotate-0 hover:z-20 cursor-pointer`}
                    >
                      {/* Top Pin / Washi Tape Decoration */}
                      <NotePinDecoration pinStyle={note.pinStyle || 'washi-gold'} />

                      {/* Header Line: Gửi: ... */}
                      <div className="flex items-center justify-between gap-2 mb-2.5 pb-1.5 border-b border-current/15">
                        <span
                          style={{ fontFamily: font.fontFamily }}
                          className={`text-xs sm:text-sm font-bold tracking-wide truncate ${paper.subTextColor}`}
                        >
                          Gửi: {note.recipient?.trim() || '...'}
                        </span>
                        <span className={`text-[10px] shrink-0 opacity-75 ${paper.subTextColor}`}>
                          #{String(notes.length - globalIdx).padStart(2, '0')}
                        </span>
                      </div>

                      {/* Anonymous Note Content ONLY (No user name / avatar) */}
                      <div className="my-1 flex-1">
                        <p
                          style={{ fontFamily: font.fontFamily }}
                          className={`${font.cardTextClass} whitespace-pre-wrap break-words line-clamp-6 ${paper.textColor}`}
                        >
                          {note.content}
                        </p>
                      </div>

                      {/* Note Footer: Date & Anonymous Heart Button */}
                      <div className="pt-3 mt-3 border-t border-current/10 flex items-center justify-between gap-2">
                        <span className={`text-[11px] ${paper.subTextColor}`}>
                          {new Date(note.createdAt).toLocaleDateString('vi-VN', {
                            day: '2-digit',
                            month: '2-digit',
                          })}
                        </span>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => handleToggleHeart(note.id, e)}
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1 transition-all cursor-pointer ${
                              isHearted
                                ? 'bg-[#C84B31] text-white shadow-2xs'
                                : 'bg-black/5 hover:bg-black/10 ' + paper.textColor
                            }`}
                            title="Đồng cảm với mảnh giấy này"
                          >
                            <Heart
                              className={`w-3.5 h-3.5 ${
                                isHearted ? 'fill-current' : ''
                              }`}
                            />
                            <span>{note.heartCount || 0}</span>
                          </button>

                          {isCreatorMode && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteNote(note.id);
                              }}
                              className="p-1.5 rounded-full bg-black/10 hover:bg-[#C84B31] text-current hover:text-white transition-colors cursor-pointer"
                              title="Gỡ mảnh giấy này (Chủ tiệm)"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Bottom Pagination Bar on the Blackboard */}
              {totalPages > 1 && (
                <div className="pt-4 flex items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentPage((p) => Math.max(1, Math.min(p, totalPages) - 1))
                    }
                    disabled={safeCurrentPage <= 1}
                    className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-[#E57C29] disabled:opacity-30 disabled:hover:bg-white/10 border border-white/15 text-xs font-bold text-[#F3ECE0] inline-flex items-center gap-1.5 transition-all cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Bảng trước</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
                      const active = pageNum === safeCurrentPage;
                      return (
                        <button
                          key={pageNum}
                          type="button"
                          onClick={() => setCurrentPage(pageNum)}
                          className={`w-8 h-8 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                            active
                              ? 'bg-[#E57C29] text-white shadow-md scale-105'
                              : 'bg-white/10 hover:bg-white/20 text-[#EAE3D5] border border-white/10'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setCurrentPage((p) =>
                        Math.min(totalPages, Math.min(p, totalPages) + 1)
                      )
                    }
                    disabled={safeCurrentPage >= totalPages}
                    className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-[#E57C29] disabled:opacity-30 disabled:hover:bg-white/10 border border-white/15 text-xs font-bold text-[#F3ECE0] inline-flex items-center gap-1.5 transition-all cursor-pointer disabled:cursor-not-allowed"
                  >
                    <span>Bảng sau</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* =================================================================
          MODAL 1: WRITE & CUSTOMIZE ANONYMOUS STICKY NOTE
          ================================================================= */}
      {isComposerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#22160F]/65 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Viết giấy nhớ ẩn danh"
        >
          <div className="w-full max-w-xl bg-[#FAF5EB] border-2 border-[#D4A373] rounded-3xl p-5 sm:p-7 shadow-2xl max-h-[92vh] overflow-y-auto space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5D3B3]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#FFF3E0] border border-[#FFE082] flex items-center justify-center text-[#E57C29]">
                  <StickyNote className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-[#432314]">
                    Viết Giấy Nhớ Dán Lên Bảng Đen
                  </h2>
                  <p className="text-xs text-[#846C5B]">
                    100% ẩn danh · Không hiển thị tên hay tài khoản của bạn
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsComposerOpen(false)}
                className="p-1.5 rounded-xl text-[#846C5B] hover:text-[#432314] hover:bg-[#EFE4D2] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Step 1: Choose Paper Slip Theme */}
              <div>
                <label className="block text-xs font-bold text-[#432314] mb-2">
                  1. Chọn mẫu giấy nhớ hợp gu bạn:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {PAPER_STYLES.map((style) => {
                    const active = selectedPaper === style.id;
                    return (
                      <button
                        key={style.id}
                        type="button"
                        onClick={() => setSelectedPaper(style.id)}
                        className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                          active
                            ? 'bg-[#432314] text-[#FAF5EB] border-[#432314] shadow-xs'
                            : 'bg-[#FFFDF9] text-[#54382E] border-[#E5D3B3] hover:bg-[#F5EBD9]'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded-full border border-black/20 shrink-0 ${style.swatchBg}`}
                        />
                        <span className="truncate">{style.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Choose Pin / Washi Tape Style */}
              <div>
                <label className="block text-xs font-bold text-[#432314] mb-2">
                  2. Chọn kiểu ghim / băng keo dán giấy:
                </label>
                <div className="flex items-center gap-2 flex-wrap">
                  {PIN_STYLES.map((pin) => {
                    const active = selectedPin === pin.id;
                    return (
                      <button
                        key={pin.id}
                        type="button"
                        onClick={() => setSelectedPin(pin.id)}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                          active
                            ? 'bg-[#E57C29] text-white border-[#E57C29] shadow-2xs'
                            : 'bg-[#FFFDF9] text-[#684932] border-[#E5D3B3] hover:bg-[#F5EBD9]'
                        }`}
                      >
                        {pin.id === 'fox-stamp' && (
                          <img
                            src={caobelWaxSealImg || WAX_SEAL_FALLBACK_URL}
                            onError={(e) => {
                              if (e.currentTarget.src !== WAX_SEAL_FALLBACK_URL) {
                                e.currentTarget.src = WAX_SEAL_FALLBACK_URL;
                              }
                            }}
                            alt=""
                            className="w-4 h-4 object-contain shrink-0"
                          />
                        )}
                        <span>{pin.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 3: Choose Font Style */}
              <div>
                <label className="block text-xs font-bold text-[#432314] mb-2">
                  3. Chọn kiểu font chữ:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {FONT_STYLES.map((font) => {
                    const active = selectedFont === font.id;
                    return (
                      <button
                        key={font.id}
                        type="button"
                        onClick={() => setSelectedFont(font.id)}
                        className={`px-3 py-2 rounded-xl border text-xs flex items-center gap-2 transition-all cursor-pointer ${
                          active
                            ? 'bg-[#432314] text-[#FAF5EB] border-[#432314] shadow-xs'
                            : 'bg-[#FFFDF9] text-[#54382E] border-[#E5D3B3] hover:bg-[#F5EBD9]'
                        }`}
                      >
                        <span
                          style={{ fontFamily: font.fontFamily }}
                          className={`w-6 h-6 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 ${
                            active
                              ? 'bg-[#FAF5EB]/15 text-[#F8B878]'
                              : 'bg-[#F5EBD9] text-[#E57C29]'
                          }`}
                        >
                          {font.sample}
                        </span>
                        <span
                          style={{ fontFamily: font.fontFamily }}
                          className="truncate text-sm font-semibold"
                        >
                          {font.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 4: Live Sticky Note Editor */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-[#432314]">
                    4. Nội dung tâm thư / lời nhắn của bạn:
                  </label>
                  <span className="text-[11px] text-[#846C5B]">
                    {content.length}/1200 ký tự
                  </span>
                </div>

                {/* Miniature Blackboard Preview Frame */}
                <div className="p-5 pt-7 rounded-[28px] bg-[#1F2722] border-2 border-[#4A2C18] shadow-inner">
                  <div
                    style={previewPaper.patternStyle}
                    className={`relative rounded-3xl ${previewPaper.cardBg} ${previewPaper.borderColor} border p-5 pt-6 shadow-xl transition-colors`}
                  >
                    <NotePinDecoration pinStyle={selectedPin} />

                    <div
                      style={{ fontFamily: previewFont.fontFamily }}
                      className="flex items-center gap-1.5 mb-2.5 pb-1.5 border-b border-current/15"
                    >
                      <span
                        className={`text-xs sm:text-sm font-bold shrink-0 ${previewPaper.subTextColor}`}
                      >
                        Gửi:
                      </span>
                      <input
                        type="text"
                        maxLength={100}
                        value={recipient}
                        onChange={(e) => setRecipient(e.target.value)}
                        placeholder="Nhập người hoặc điều bạn muốn gửi..."
                        style={{ fontFamily: previewFont.fontFamily }}
                        className={`w-full bg-transparent focus:outline-none text-xs sm:text-sm font-bold ${previewPaper.textColor} placeholder:font-normal placeholder:opacity-55`}
                      />
                    </div>

                    <textarea
                      rows={5}
                      maxLength={1200}
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="Viết bất cứ điều gì bạn muốn nhắn gửi lên bảng đen của tiệm bánh Cáo Bel... (Chỉ hiển thị nội dung bạn viết, hoàn toàn không hiện tên)"
                      style={{ fontFamily: previewFont.fontFamily }}
                      className={`w-full bg-transparent resize-none focus:outline-none ${previewFont.cardTextClass} ${previewPaper.textColor} placeholder:opacity-50`}
                    />
                  </div>
                </div>
              </div>

              {errorMsg && (
                <p className="text-xs font-semibold text-[#C84B31] bg-[#FDECE8] border border-[#FCA5A5] rounded-xl px-3.5 py-2.5">
                  {errorMsg}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsComposerOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-[#846C5B] hover:text-[#432314] hover:bg-[#EFE4D2] transition-colors cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !content.trim()}
                  className="px-6 py-2.5 rounded-xl bg-[#E57C29] hover:bg-[#D46B1A] disabled:opacity-50 text-white text-xs sm:text-sm font-bold shadow-md transition-colors cursor-pointer inline-flex items-center gap-2"
                >
                  <span>
                    {isSubmitting ? 'Đang dán lên bảng...' : '📌 Dán lên bảng đen'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =================================================================
          MODAL 2: FULL STICKY NOTE READER (FOR LONGER LETTERS)
          ================================================================= */}
      {selectedNote && (
        <div
          onClick={() => setSelectedNote(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          {(() => {
            const paper = getPaperConfig(selectedNote.paperStyle);
            const font = getFontConfig(selectedNote.fontStyle);
            const isHearted = heartedIds.includes(selectedNote.id);
            return (
              <div
                onClick={(e) => e.stopPropagation()}
                style={paper.patternStyle}
                className={`relative w-full max-w-lg rounded-3xl ${paper.cardBg} ${paper.borderColor} border-2 p-6 sm:p-8 pt-9 shadow-2xl space-y-5`}
              >
                <NotePinDecoration
                  pinStyle={selectedNote.pinStyle || 'washi-gold'}
                />

                <div className="flex items-center justify-between gap-2 border-b border-current/15 pb-3">
                  <span
                    style={{ fontFamily: font.fontFamily }}
                    className={`text-sm sm:text-base font-bold tracking-wide ${paper.subTextColor}`}
                  >
                    Gửi: {selectedNote.recipient?.trim() || '...'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedNote(null)}
                    className={`p-1 rounded-lg hover:bg-black/10 ${paper.textColor} cursor-pointer`}
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="max-h-[55vh] overflow-y-auto pr-1">
                  <p
                    style={{ fontFamily: font.fontFamily }}
                    className={`${font.modalTextClass} whitespace-pre-wrap break-words ${paper.textColor}`}
                  >
                    {selectedNote.content}
                  </p>
                </div>

                <div className="pt-4 border-t border-current/10 flex items-center justify-between gap-3">
                  <span className={`text-xs ${paper.subTextColor}`}>
                    Đã dán ngày{' '}
                    {new Date(selectedNote.createdAt).toLocaleString('vi-VN')}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => handleToggleHeart(selectedNote.id, e)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                        isHearted
                          ? 'bg-[#C84B31] text-white shadow-xs'
                          : 'bg-black/10 hover:bg-black/15 ' + paper.textColor
                      }`}
                    >
                      <Heart
                        className={`w-4 h-4 ${isHearted ? 'fill-current' : ''}`}
                      />
                      <span>Đồng cảm ({selectedNote.heartCount || 0})</span>
                    </button>

                    {isCreatorMode && (
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteNote(selectedNote.id);
                          setSelectedNote(null);
                        }}
                        className="px-3 py-1.5 rounded-full bg-[#C84B31] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Gỡ giấy</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </section>
  );
};
