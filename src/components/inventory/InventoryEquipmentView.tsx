import {
  AlertTriangle,
  ArrowLeft,
  Backpack,
  BookOpen,
  CheckCircle2,
  Hammer,
  Heart,
  ScrollText,
  Shield,
  Store,
  Sword,
  Zap,
} from 'lucide-react';
import {useEffect, useState} from 'react';
import {getItemDefinition} from '../../data/itemData';
import {CHARACTER_CLASSES} from '../../data/landingData';
import {computeSkillTreePassiveBonuses} from '../../data/skillTreeData';
import {canOccupyPosition, INITIAL_WORLD_POSITION} from '../../data/worldMapData';
import type {
  EquipmentSlotId,
  GameItemDefinition,
  InventorySaveData,
  InventorySortMode,
  SavedCharacterRecord,
  WorldSaveData,
} from '../../types/rpg';
import {computeEffectiveCharacterStats} from '../../utils/characterProgression';
import {
  computeCombinedCharacterXp,
  computePlayerGold,
  equipInventoryItemAndSave,
  loadCombatSaveState,
  loadCraftingSaveState,
  loadEnhancementSaveState,
  loadInventorySaveState,
  loadInventoryUiPreferences,
  loadLearningProgress,
  loadQuestSaveState,
  loadQuizSaveState,
  loadShopSaveState,
  loadSkillTreeSaveState,
  loadWorldSaveState,
  saveInventoryUiPreferences,
  saveWorldSaveState,
  syncQuestRewardsToInventory,
  unequipSlotAndSave,
  useConsumableItemAndSave,
} from '../../utils/storage';
import {PixelImage} from '../PixelArtIcons';
import {PixelCoinIcon} from '../quest/QuestIconSprite';
import {EquipmentSlotsPanel} from './EquipmentSlotsPanel';
import {
  InventoryCategoryFilter,
  InventoryGridPanel,
} from './InventoryGridPanel';
import {ItemDetailModal} from './ItemDetailModal';

interface InventoryEquipmentViewProps {
  character: SavedCharacterRecord;
  onBackToWorld: () => void;
  onOpenQuestBoard: () => void;
  onOpenLearningHub: () => void;
  onOpenShop?: () => void;
  onOpenBlacksmith?: () => void;
  onPlayClick: () => void;
  onPlaySuccess?: () => void;
  onPlayError?: () => void;
}

export function InventoryEquipmentView({
  character,
  onBackToWorld,
  onOpenQuestBoard,
  onOpenLearningHub,
  onOpenShop,
  onOpenBlacksmith,
  onPlayClick,
  onPlaySuccess,
  onPlayError,
}: InventoryEquipmentViewProps) {
  const [worldSave, setWorldSave] = useState<WorldSaveData>(() =>
    loadWorldSaveState(character, INITIAL_WORLD_POSITION, canOccupyPosition),
  );
  const [learningProgress, setLearningProgress] = useState(() =>
    loadLearningProgress(character),
  );
  const [quizSave, setQuizSave] = useState(() => loadQuizSaveState(character));
  const [questSave, setQuestSave] = useState(() => loadQuestSaveState(character));
  const [shopSave, setShopSave] = useState(() => loadShopSaveState(character));
  const [combatSave, setCombatSave] = useState(() => loadCombatSaveState(character));
  const [enhancementSave, setEnhancementSave] = useState(() =>
    loadEnhancementSaveState(character),
  );

  const totalCombinedXp = computeCombinedCharacterXp({
    worldXp: worldSave.xp,
    learningXp: learningProgress.earnedLearningXp,
    quizXp: quizSave.totalQuizXpEarned,
    questXp: questSave.totalQuestXpEarned,
    combatXp: combatSave.totalCombatXpEarned,
  });

  const [inventorySave, setInventorySave] = useState<InventorySaveData>(() => {
    const baseInv = loadInventorySaveState(character, totalCombinedXp);
    const synced = syncQuestRewardsToInventory(
      character,
      baseInv,
      loadQuestSaveState(character),
      totalCombinedXp,
    );
    return synced.nextInventory;
  });

  const [initialUiPrefs] = useState(() => loadInventoryUiPreferences());
  const [categoryFilter, setCategoryFilter] = useState<InventoryCategoryFilter>(
    initialUiPrefs.categoryFilter,
  );
  const [sortMode, setSortMode] = useState<InventorySortMode>(
    initialUiPrefs.sortMode,
  );
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [targetSlotHint, setTargetSlotHint] = useState<EquipmentSlotId | null>(null);
  const [mobilePanelTab, setMobilePanelTab] = useState<'all' | 'equipment' | 'bag'>('all');
  const [feedback, setFeedback] = useState<{
    kind: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  const handleCategoryFilterChange = (nextFilter: InventoryCategoryFilter) => {
    onPlayClick();
    setCategoryFilter(nextFilter);
    setTargetSlotHint(null);
    saveInventoryUiPreferences({categoryFilter: nextFilter, sortMode});
  };

  const handleSortModeChange = (nextSort: InventorySortMode) => {
    onPlayClick();
    setSortMode(nextSort);
    saveInventoryUiPreferences({categoryFilter, sortMode: nextSort});
  };

  useEffect(() => {
    const freshWorld = loadWorldSaveState(
      character,
      INITIAL_WORLD_POSITION,
      canOccupyPosition,
    );
    const freshLearn = loadLearningProgress(character);
    const freshQuiz = loadQuizSaveState(character);
    const freshQuest = loadQuestSaveState(character);
    const freshCombat = loadCombatSaveState(character);
    const xpSum = computeCombinedCharacterXp({
      worldXp: freshWorld.xp,
      learningXp: freshLearn.earnedLearningXp,
      quizXp: freshQuiz.totalQuizXpEarned,
      questXp: freshQuest.totalQuestXpEarned,
      combatXp: freshCombat.totalCombatXpEarned,
    });

    const loadedInv = loadInventorySaveState(character, xpSum);
    const synced = syncQuestRewardsToInventory(
      character,
      loadedInv,
      freshQuest,
      xpSum,
    );
    setWorldSave(freshWorld);
    setLearningProgress(freshLearn);
    setQuizSave(freshQuiz);
    setQuestSave(freshQuest);
    setShopSave(loadShopSaveState(character));
    setCombatSave(freshCombat);
    setEnhancementSave(loadEnhancementSaveState(character));
    setInventorySave(synced.nextInventory);

    if (synced.newlySyncedItemNames.length > 0) {
      setFeedback({
        kind: 'info',
        message: `ซิงก์ไอเทมรางวัลภารกิจเข้ากระเป๋าแล้ว: ${synced.newlySyncedItemNames.join(', ')}`,
      });
    }
  }, [character]);

  const craftingSave = loadCraftingSaveState(character);
  const skillTreePassiveBonuses = computeSkillTreePassiveBonuses(
    character.classId,
    loadSkillTreeSaveState(character).ranksBySkillId,
  );

  const playerGold = computePlayerGold(
    questSave,
    shopSave,
    combatSave,
    enhancementSave,
    craftingSave,
  );

  const classInfo =
    CHARACTER_CLASSES.find((c) => c.id === character.classId) ??
    CHARACTER_CLASSES[0];

  const {base, totals} = computeEffectiveCharacterStats(
    character.classId,
    totalCombinedXp,
    inventorySave.equipped,
    inventorySave.items,
    skillTreePassiveBonuses,
  );

  const currentHp = Math.min(worldSave.hp, totals.maxHp);
  const currentMp = Math.min(worldSave.mp, totals.maxMp);

  const hpPct =
    totals.maxHp > 0 ? Math.max(0, Math.min(100, Math.round((currentHp / totals.maxHp) * 100))) : 0;
  const mpPct =
    totals.maxMp > 0 ? Math.max(0, Math.min(100, Math.round((currentMp / totals.maxMp) * 100))) : 0;

  const selectedItemDef: GameItemDefinition | undefined = selectedItemId
    ? getItemDefinition(selectedItemId)
    : undefined;
  const selectedItemEntry = selectedItemDef
    ? inventorySave.items.find((i) => i.itemId === selectedItemDef.id)
    : undefined;
  const selectedItemQty = selectedItemEntry?.quantity ?? 0;

  const syncWorldVitals = (
    nextHpVal: number,
    nextMpVal: number,
    nextMaxHp: number,
    nextMaxMp: number,
    nextLevel: number = base.level,
  ) => {
    const clampedHp = Math.max(1, Math.min(nextMaxHp, nextHpVal));
    const clampedMp = Math.max(0, Math.min(nextMaxMp, nextMpVal));
    const saved = saveWorldSaveState({
      ...worldSave,
      level: nextLevel,
      hp: clampedHp,
      mp: clampedMp,
      maxHp: nextMaxHp,
      maxMp: nextMaxMp,
      saveMode: 'auto',
    });
    setWorldSave(saved);
  };

  const handleEquipItem = (itemId: string, targetSlot?: EquipmentSlotId) => {
    const res = equipInventoryItemAndSave(
      character,
      inventorySave,
      itemId,
      totalCombinedXp,
      targetSlot,
    );
    if (!res.ok) {
      onPlayError?.();
      setFeedback({kind: 'error', message: res.message});
      return;
    }

    onPlaySuccess?.();
    setInventorySave(res.nextInventory);
    if (targetSlotHint && res.targetSlot === targetSlotHint) {
      setTargetSlotHint(null);
    }
    const nextStats = computeEffectiveCharacterStats(
      character.classId,
      totalCombinedXp,
      res.nextInventory.equipped,
      res.nextInventory.items,
      skillTreePassiveBonuses,
    );
    syncWorldVitals(
      currentHp,
      currentMp,
      nextStats.totals.maxHp,
      nextStats.totals.maxMp,
    );
    setFeedback({kind: 'success', message: res.message});
  };

  const handleUnequipSlot = (slot: EquipmentSlotId) => {
    const res = unequipSlotAndSave(
      character,
      inventorySave,
      slot,
      totalCombinedXp,
    );
    if (!res.ok) {
      onPlayError?.();
      setFeedback({kind: 'error', message: res.message});
      return;
    }

    onPlayClick();
    setInventorySave(res.nextInventory);
    const nextStats = computeEffectiveCharacterStats(
      character.classId,
      totalCombinedXp,
      res.nextInventory.equipped,
      res.nextInventory.items,
      skillTreePassiveBonuses,
    );
    syncWorldVitals(
      Math.min(currentHp, nextStats.totals.maxHp),
      Math.min(currentMp, nextStats.totals.maxMp),
      nextStats.totals.maxHp,
      nextStats.totals.maxMp,
    );
    setFeedback({kind: 'info', message: res.message});
  };

  const handleUseConsumable = (itemId: string) => {
    const res = useConsumableItemAndSave(
      character,
      inventorySave,
      itemId,
      currentHp,
      currentMp,
      totals.maxHp,
      totals.maxMp,
      totalCombinedXp,
    );

    if (!res.ok) {
      onPlayError?.();
      setFeedback({kind: 'error', message: res.message});
      return;
    }

    onPlaySuccess?.();
    setInventorySave(res.nextInventory);
    syncWorldVitals(res.nextHp, res.nextMp, totals.maxHp, totals.maxMp);

    const remainingQty =
      res.nextInventory.items.find((i) => i.itemId === itemId)?.quantity ?? 0;
    if (remainingQty <= 0 && selectedItemId === itemId) {
      setSelectedItemId(null);
    }

    setFeedback({kind: 'success', message: res.message});
  };

  return (
    <section
      aria-label="หน้าจัดการกระเป๋าไอเทมและอุปกรณ์ Inventory & Equipment"
      className="py-4 sm:py-6 lg:py-8 [@media(orientation:landscape)_and_(max-height:560px)]:py-3 safe-pb"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 safe-px space-y-4 sm:space-y-5 [@media(orientation:landscape)_and_(max-height:560px)]:space-y-3">
        {/* Top Header + Hero Stat Breakdown */}
        <header className="pixel-frame-gold p-3.5 sm:p-5 lg:p-6 [@media(orientation:landscape)_and_(max-height:560px)]:p-3.5 bg-[#12162F] space-y-3 sm:space-y-4">
          <div className="flex flex-col md:flex-row [@media(orientation:landscape)_and_(max-height:560px)]:flex-row md:items-center [@media(orientation:landscape)_and_(max-height:560px)]:items-center justify-between gap-3 pb-3 sm:pb-4 border-b border-[#252D57]">
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-11 h-11 sm:w-12 sm:h-12 bg-[#1D244B] border-2 border-[#38BDF8] flex items-center justify-center shrink-0">
                <Backpack className="w-6 h-6 text-[#38BDF8]" />
              </div>
              <div>
                <p className="font-pixel text-[10px] sm:text-xs text-[#38BDF8] tracking-wider uppercase">
                  GEAR LOCKER & BAG · EDUSPACE RPG
                </p>
                <h1 className="font-pixel text-xl sm:text-2xl lg:text-3xl [@media(orientation:landscape)_and_(max-height:560px)]:text-lg text-[#F5B82E] leading-tight">
                  Inventory & Equipment
                </h1>
                <p className="text-xs sm:text-sm [@media(orientation:landscape)_and_(max-height:560px)]:hidden text-[#C8D0F0] mt-0.5">
                  จัดการกระเป๋าไอเทม สวมใส่อุปกรณ์ตามอาชีพ และใช้ยาฟื้นฟูพลัง
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {onOpenShop && (
                <button
                  type="button"
                  onClick={() => {
                    onPlayClick();
                    onOpenShop();
                  }}
                  className="pixel-btn-secondary inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer"
                >
                  <Store className="w-4 h-4 text-[#FB923C] shrink-0" />
                  <span>Shop</span>
                </button>
              )}

              {onOpenBlacksmith && (
                <button
                  type="button"
                  onClick={() => {
                    onPlayClick();
                    onOpenBlacksmith();
                  }}
                  className="pixel-btn-secondary inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] text-xs sm:text-sm font-bold border-[#F97316] text-[#FED7AA] cursor-pointer"
                >
                  <Hammer className="w-4 h-4 text-[#F97316] shrink-0" />
                  <span>ตีบวก</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  onPlayClick();
                  onOpenQuestBoard();
                }}
                className="pixel-btn-secondary inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer"
              >
                <ScrollText className="w-4 h-4 text-[#A78BFA] shrink-0" />
                <span>Quest Board</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onPlayClick();
                  onOpenLearningHub();
                }}
                className="pixel-btn-secondary inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-[#F5B82E] shrink-0" />
                <span>Academy</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onPlayClick();
                  onBackToWorld();
                }}
                className="pixel-btn-primary inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>กลับสู่ Pixel World</span>
              </button>
            </div>
          </div>

          {/* Hero Identity + Base vs Bonus vs Total Stats */}
          <div className="grid grid-cols-1 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-12 lg:grid-cols-12 gap-3 sm:gap-4 items-stretch">
            <div className="[@media(orientation:landscape)_and_(max-height:560px)]:col-span-5 lg:col-span-5 pixel-frame p-3 bg-[#161B36] flex flex-col justify-between gap-2.5">
              <div className="flex items-center gap-3">
                <div
                  className="w-14 h-14 sm:w-16 sm:h-16 border-2 bg-[#0D1021] shrink-0 overflow-hidden"
                  style={{borderColor: classInfo.accentHex}}
                >
                  <PixelImage
                    src={classInfo.imageSrc}
                    alt={`ตัวละคร ${character.callsign}`}
                    fallbackLabel={character.englishName}
                    className="w-full h-full object-contain"
                  />
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-pixel text-[#F5B82E] inline-flex items-center gap-1 tabular-nums">
                      <span>LV.{base.level}</span>
                      {base.isMaxTier && (
                        <span className="px-1 py-[1px] text-[9px] bg-[#2B200B] border border-[#F5B82E] text-[#FDE68A] leading-none">
                          MAX
                        </span>
                      )}
                    </span>
                    <span style={{color: classInfo.accentHex}} className="font-bold">
                      {character.englishName}
                    </span>
                    <span className="text-[#475596]">·</span>
                    <span className="inline-flex items-center gap-1 font-pixel text-[#FDE68A] tabular-nums">
                      <PixelCoinIcon className="w-3.5 h-3.5" />
                      {playerGold} G
                    </span>
                  </div>
                  <div className="text-sm sm:text-base font-bold text-white truncate">
                    {character.callsign}
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px]">
                    <span className="font-pixel text-[#F5B82E] shrink-0">EXP</span>
                    <div
                      className="pixel-bar-track h-2 flex-1 p-[1px]"
                      role="progressbar"
                      aria-label={
                        base.isMaxTier
                          ? 'EXP เต็มระดับสูงสุด MAX'
                          : `EXP ${base.xpIntoLevel} จาก ${base.xpNeededForLevel}`
                      }
                      aria-valuenow={base.progressPercent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div
                        className="h-full bg-[#F5B82E] transition-[width] duration-300 ease-out"
                        style={{width: `${base.progressPercent}%`}}
                      />
                    </div>
                    <span className="font-pixel text-[#FDE68A] tabular-nums whitespace-nowrap shrink-0">
                      {base.isMaxTier
                        ? 'MAX'
                        : `${base.progressPercent}% (${base.xpIntoLevel}/${base.xpNeededForLevel})`}
                    </span>
                  </div>
                </div>
              </div>

              {/* Live HP & MP Bars */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-pixel text-[#EF4444]">HP</span>
                    <span className="font-pixel text-white tabular-nums">
                      {currentHp}/{totals.maxHp}
                    </span>
                  </div>
                  <div className="pixel-bar-track h-3 p-0.5">
                    <div
                      className="h-full bg-[#EF4444] transition-all duration-200"
                      style={{width: `${hpPct}%`}}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-pixel text-[#38BDF8]">MP</span>
                    <span className="font-pixel text-white tabular-nums">
                      {currentMp}/{totals.maxMp}
                    </span>
                  </div>
                  <div className="pixel-bar-track h-3 p-0.5">
                    <div
                      className="h-full bg-[#38BDF8] transition-all duration-200"
                      style={{width: `${mpPct}%`}}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 4 Effective Stat Breakdown Cards (Base + Bonus = Total) */}
            <div className="[@media(orientation:landscape)_and_(max-height:560px)]:col-span-7 lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
              <div className="pixel-frame p-2.5 sm:p-3 bg-[#161B36] flex flex-col justify-between">
                <div className="flex items-center justify-between text-[11px] text-[#FCA5A5]">
                  <span className="font-pixel">MAX HP</span>
                  <Heart className="w-3.5 h-3.5 shrink-0" />
                </div>
                <div className="mt-1 font-pixel text-base sm:text-lg text-white tabular-nums">
                  {totals.maxHp}
                </div>
                <div className="text-[11px] text-[#9AA6D6] tabular-nums">
                  พื้นฐาน {base.maxHp}
                  {totals.bonusHp > 0 && (
                    <span className="text-[#2EE59D]"> (+{totals.bonusHp})</span>
                  )}
                </div>
              </div>

              <div className="pixel-frame p-2.5 sm:p-3 bg-[#161B36] flex flex-col justify-between">
                <div className="flex items-center justify-between text-[11px] text-[#7DD3FC]">
                  <span className="font-pixel">MAX MP</span>
                  <Zap className="w-3.5 h-3.5 shrink-0" />
                </div>
                <div className="mt-1 font-pixel text-base sm:text-lg text-white tabular-nums">
                  {totals.maxMp}
                </div>
                <div className="text-[11px] text-[#9AA6D6] tabular-nums">
                  พื้นฐาน {base.maxMp}
                  {totals.bonusMp > 0 && (
                    <span className="text-[#2EE59D]"> (+{totals.bonusMp})</span>
                  )}
                </div>
              </div>

              <div className="pixel-frame p-2.5 sm:p-3 bg-[#161B36] flex flex-col justify-between">
                <div className="flex items-center justify-between text-[11px] text-[#FCD34D]">
                  <span className="font-pixel">ATK</span>
                  <Sword className="w-3.5 h-3.5 shrink-0" />
                </div>
                <div className="mt-1 font-pixel text-base sm:text-lg text-white tabular-nums">
                  {totals.atk}
                </div>
                <div className="text-[11px] text-[#9AA6D6] tabular-nums">
                  พื้นฐาน {base.atk}
                  {totals.bonusAtk > 0 && (
                    <span className="text-[#2EE59D]"> (+{totals.bonusAtk})</span>
                  )}
                </div>
              </div>

              <div className="pixel-frame p-2.5 sm:p-3 bg-[#161B36] flex flex-col justify-between">
                <div className="flex items-center justify-between text-[11px] text-[#6EE7B7]">
                  <span className="font-pixel">DEF</span>
                  <Shield className="w-3.5 h-3.5 shrink-0" />
                </div>
                <div className="mt-1 font-pixel text-base sm:text-lg text-white tabular-nums">
                  {totals.def}
                </div>
                <div className="text-[11px] text-[#9AA6D6] tabular-nums">
                  พื้นฐาน {base.def}
                  {totals.bonusDef > 0 && (
                    <span className="text-[#2EE59D]"> (+{totals.bonusDef})</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Action Feedback Banner */}
        {feedback && (
          <div
            role="status"
            className={`p-3 sm:p-3.5 border-2 flex items-center gap-2 text-xs sm:text-sm font-semibold ${
              feedback.kind === 'success'
                ? 'bg-[#0F2B23] border-[#2EE59D] text-[#A7F3D0]'
                : feedback.kind === 'error'
                  ? 'bg-[#36141F] border-[#FB7185] text-[#FECDD3]'
                  : 'bg-[#172042] border-[#38BDF8] text-[#BAE6FD]'
            }`}
          >
            {feedback.kind === 'error' ? (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        {/* Portrait Mobile Quick Panel Switcher (Hidden in Desktop & Android Landscape 2-column mode) */}
        <div className="flex [@media(orientation:landscape)_and_(max-height:560px)]:hidden lg:hidden items-center gap-2">
          {(
            [
              {id: 'all', label: 'แสดงทั้งหมด'},
              {id: 'equipment', label: 'อุปกรณ์ (6 ช่อง)'},
              {id: 'bag', label: 'กระเป๋าไอเทม'},
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMobilePanelTab(tab.id)}
              className={`pixel-tab flex-1 px-3 py-2.5 min-h-[44px] text-xs font-bold cursor-pointer ${
                mobilePanelTab === tab.id
                  ? 'pixel-tab-active'
                  : 'pixel-tab-idle'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Two-Panel Equipment/Detail + Inventory Grid Workspace (2-Column in Landscape & Desktop) */}
        <div className="grid grid-cols-1 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-12 lg:grid-cols-12 gap-3 sm:gap-4 items-start">
          {/* LEFT COLUMN: Non-blocking Item Detail Panel when selected, or 6-Slot Equipment Panel */}
          <div
            className={`[@media(orientation:landscape)_and_(max-height:560px)]:col-span-5 lg:col-span-5 space-y-3 ${
              selectedItemDef && selectedItemQty > 0
                ? 'block'
                : mobilePanelTab === 'bag'
                  ? 'hidden [@media(orientation:landscape)_and_(max-height:560px)]:block lg:block'
                  : 'block'
            }`}
          >
            {selectedItemDef && selectedItemQty > 0 ? (
              <ItemDetailModal
                item={selectedItemDef}
                quantity={selectedItemQty}
                classId={character.classId}
                equipped={inventorySave.equipped}
                inventoryItems={inventorySave.items}
                initialTargetSlot={targetSlotHint}
                layoutMode="panel"
                currentHp={currentHp}
                maxHp={totals.maxHp}
                currentMp={currentMp}
                maxMp={totals.maxMp}
                onEquip={handleEquipItem}
                onUnequip={handleUnequipSlot}
                onUseConsumable={handleUseConsumable}
                onOpenBlacksmith={onOpenBlacksmith}
                onClose={() => {
                  onPlayClick();
                  setSelectedItemId(null);
                }}
              />
            ) : (
              <EquipmentSlotsPanel
                equipped={inventorySave.equipped}
                classId={character.classId}
                inventoryItems={inventorySave.items}
                onInspectItem={(item) => {
                  onPlayClick();
                  setSelectedItemId(item.id);
                }}
                onUnequipSlot={handleUnequipSlot}
                onSelectEmptySlot={(slot) => {
                  onPlayClick();
                  setTargetSlotHint(slot);
                  const mappedCategory: InventoryCategoryFilter =
                    slot === 'accessory1' || slot === 'accessory2' ? 'accessory' : slot;
                  setCategoryFilter(mappedCategory);
                  saveInventoryUiPreferences({
                    categoryFilter: mappedCategory,
                    sortMode,
                  });
                  setSelectedItemId(null);
                  setMobilePanelTab('bag');
                }}
              />
            )}
          </div>

          {/* RIGHT COLUMN: Always-visible Searchable, Categorized, Sortable Inventory Grid */}
          <div
            className={`[@media(orientation:landscape)_and_(max-height:560px)]:col-span-7 lg:col-span-7 ${
              mobilePanelTab === 'equipment' && !(selectedItemDef && selectedItemQty > 0)
                ? 'hidden [@media(orientation:landscape)_and_(max-height:560px)]:block lg:block'
                : 'block'
            }`}
          >
            <InventoryGridPanel
              items={inventorySave.items}
              equipped={inventorySave.equipped}
              classId={character.classId}
              categoryFilter={categoryFilter}
              searchQuery={searchQuery}
              targetSlotHint={targetSlotHint}
              selectedItemId={selectedItemId}
              sortMode={sortMode}
              onFilterChange={handleCategoryFilterChange}
              onSearchChange={setSearchQuery}
              onClearSlotHint={() => {
                onPlayClick();
                setTargetSlotHint(null);
              }}
              onSortChange={handleSortModeChange}
              onSelectItem={(item) => {
                onPlayClick();
                setSelectedItemId(item.id);
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
