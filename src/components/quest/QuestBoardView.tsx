import {
  ArrowLeft,
  Backpack,
  BookOpen,
  CheckCircle2,
  Eye,
  History,
  Lock,
  ScrollText,
  Sparkles,
} from 'lucide-react';
import {useEffect, useState} from 'react';
import {getItemDefinition} from '../../data/itemData';
import {CHARACTER_CLASSES} from '../../data/landingData';
import {evaluateAllQuests, STARTER_QUESTS} from '../../data/questData';
import {computeSkillTreePassiveBonuses} from '../../data/skillTreeData';
import {canOccupyPosition, INITIAL_WORLD_POSITION} from '../../data/worldMapData';
import type {
  LearningProgressData,
  QuestEvaluationResult,
  QuestSaveData,
  QuestStatus,
  QuestType,
  QuizSaveData,
  SavedCharacterRecord,
  WorldSaveData,
} from '../../types/rpg';
import {
  computeCharacterProgression,
  computeEffectiveCharacterStats,
} from '../../utils/characterProgression';
import {
  acceptQuestAndSave,
  claimQuestRewardAndSave,
  computeCombinedCharacterXp,
  computePlayerGold,
  loadCombatSaveState,
  loadCraftingSaveState,
  loadEnhancementSaveState,
  loadInventorySaveState,
  loadLearningProgress,
  loadQuestSaveState,
  loadQuizSaveState,
  loadShopSaveState,
  loadSkillTreeSaveState,
  loadWorldSaveState,
  saveWorldSaveState,
  syncQuestRewardsToInventory,
} from '../../utils/storage';
import {PixelImage} from '../PixelArtIcons';
import {QuestDetailModal} from './QuestDetailModal';
import {
  PixelCoinIcon,
  PixelQuestScrollIcon,
  QuestItemPixelSprite,
} from './QuestIconSprite';
import {
  LevelUpRewardModal,
  RewardCelebrationModal,
  type ClaimedRewardSummaryItem,
  type LevelUpEventData,
  type RewardCelebrationData,
} from './RewardCelebrationModal';

type BoardTab = 'board' | 'history' | 'inventory';

interface QuestBoardViewProps {
  character: SavedCharacterRecord;
  onBackToWorld: () => void;
  onOpenLearningHub: () => void;
  onOpenInventory?: () => void;
  onPlayClick: () => void;
  onPlaySuccess?: () => void;
  onPlayError?: () => void;
}

const TYPE_META: Record<QuestType, {label: string; color: string}> = {
  learning: {label: 'Learning Quest', color: '#2EE59D'},
  quiz: {label: 'Quiz Quest', color: '#38BDF8'},
  exploration: {label: 'Exploration Quest', color: '#A78BFA'},
  combat: {label: 'Combat Quest', color: '#FB7185'},
};

const DIFFICULTY_META = {
  Easy: {label: 'Easy', color: '#2EE59D'},
  Normal: {label: 'Normal', color: '#F5B82E'},
  Hard: {label: 'Hard', color: '#FB7185'},
} as const;

const STATUS_META: Record<
  QuestStatus,
  {label: string; bg: string; border: string; text: string}
> = {
  available: {
    label: 'Available · พร้อมรับ',
    bg: '#1B2347',
    border: '#60A5FA',
    text: '#BFDBFE',
  },
  active: {
    label: 'Active · กำลังทำ',
    bg: '#2A2112',
    border: '#F5B82E',
    text: '#FDE68A',
  },
  completed: {
    label: 'Completed · รอรับรางวัล',
    bg: '#0F2B23',
    border: '#2EE59D',
    text: '#A7F3D0',
  },
  claimed: {
    label: 'Claimed · รับรางวัลแล้ว',
    bg: '#1D1838',
    border: '#A78BFA',
    text: '#DDD6FE',
  },
};

export function QuestBoardView({
  character,
  onBackToWorld,
  onOpenLearningHub,
  onOpenInventory,
  onPlayClick,
  onPlaySuccess,
  onPlayError,
}: QuestBoardViewProps) {
  const [questSave, setQuestSave] = useState<QuestSaveData>(() =>
    loadQuestSaveState(character),
  );
  const [learningProgress, setLearningProgress] = useState<LearningProgressData>(() =>
    loadLearningProgress(character),
  );
  const [quizSave, setQuizSave] = useState<QuizSaveData>(() =>
    loadQuizSaveState(character),
  );
  const [worldSave, setWorldSave] = useState<WorldSaveData>(() =>
    loadWorldSaveState(character, INITIAL_WORLD_POSITION, canOccupyPosition),
  );
  const [shopSave, setShopSave] = useState(() => loadShopSaveState(character));
  const [combatSave, setCombatSave] = useState(() => loadCombatSaveState(character));
  const [enhancementSave, setEnhancementSave] = useState(() =>
    loadEnhancementSaveState(character),
  );

  const [activeTab, setActiveTab] = useState<BoardTab>('board');
  const [typeFilter, setTypeFilter] = useState<'all' | QuestType>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | QuestStatus>('all');
  const [selectedQuestId, setSelectedQuestId] = useState<string | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    kind: 'success' | 'info' | 'error';
    message: string;
  } | null>(null);
  const [rewardModalData, setRewardModalData] = useState<RewardCelebrationData | null>(
    null,
  );
  const [levelUpModalData, setLevelUpModalData] = useState<LevelUpEventData | null>(
    null,
  );

  useEffect(() => {
    setQuestSave(loadQuestSaveState(character));
    setLearningProgress(loadLearningProgress(character));
    setQuizSave(loadQuizSaveState(character));
    setWorldSave(
      loadWorldSaveState(character, INITIAL_WORLD_POSITION, canOccupyPosition),
    );
    setShopSave(loadShopSaveState(character));
    setCombatSave(loadCombatSaveState(character));
    setEnhancementSave(loadEnhancementSaveState(character));
  }, [character]);

  const playerGold = computePlayerGold(
    questSave,
    shopSave,
    combatSave,
    enhancementSave,
    loadCraftingSaveState(character),
  );

  const classInfo =
    CHARACTER_CLASSES.find((c) => c.id === character.classId) ?? CHARACTER_CLASSES[0];

  const totalCombinedXp = computeCombinedCharacterXp({
    worldXp: worldSave.xp,
    learningXp: learningProgress.earnedLearningXp,
    quizXp: quizSave.totalQuizXpEarned,
    questXp: questSave.totalQuestXpEarned,
    combatXp: combatSave.totalCombatXpEarned,
  });

  const progression = computeCharacterProgression(character.classId, totalCombinedXp);

  const evaluations = evaluateAllQuests(
    questSave,
    learningProgress,
    quizSave,
    worldSave,
    combatSave,
  );

  const totalQuests = STARTER_QUESTS.length;
  const claimedCount = evaluations.filter((e) => e.status === 'claimed').length;
  const readyToClaimCount = evaluations.filter((e) => e.status === 'completed').length;
  const activeCount = evaluations.filter(
    (e) => e.status === 'active' || e.status === 'completed',
  ).length;
  const questProgressPercent =
    totalQuests > 0 ? Math.round((claimedCount / totalQuests) * 100) : 0;

  const filteredEvaluations = evaluations.filter((ev) => {
    if (typeFilter !== 'all' && ev.quest.type !== typeFilter) return false;
    if (statusFilter !== 'all' && ev.status !== statusFilter) return false;
    return true;
  });

  const selectedEvaluation: QuestEvaluationResult | undefined = selectedQuestId
    ? evaluations.find((e) => e.quest.id === selectedQuestId)
    : undefined;

  const handleAcceptQuest = (questId: string) => {
    const result = acceptQuestAndSave(character, questSave, questId);
    if (!result.acceptedNow) {
      onPlayError?.();
      setFeedbackBanner({
        kind: 'info',
        message: 'ภารกิจนี้ถูกรับไว้แล้ว หรือดำเนินการสำเร็จแล้ว',
      });
      return;
    }

    onPlayClick();
    setQuestSave(result.nextSave);
    const matched = evaluations.find((e) => e.quest.id === questId);
    setFeedbackBanner({
      kind: 'success',
      message: matched?.isConditionMet
        ? `รับภารกิจ "${matched.quest.titleThai}" สำเร็จ! เงื่อนไขครบแล้ว สามารถกดรับรางวัลได้ทันที`
        : `รับภารกิจ "${matched?.quest.titleThai ?? questId}" เข้าสู่รายการ Active แล้ว`,
    });
  };

  const handleClaimReward = (questId: string) => {
    const prevProg = computeCharacterProgression(character.classId, totalCombinedXp);
    const result = claimQuestRewardAndSave(
      character,
      questSave,
      questId,
      learningProgress,
      quizSave,
      worldSave,
      combatSave,
    );

    if (!result.claimedNow) {
      onPlayError?.();
      const reasonMsg =
        result.reason === 'already_claimed'
          ? 'ภารกิจนี้รับรางวัลไปแล้ว ไม่สามารถรับรางวัลซ้ำได้'
          : result.reason === 'not_accepted'
            ? 'กรุณากดรับภารกิจก่อน จึงจะสามารถส่งภารกิจและรับรางวัลได้'
            : 'เงื่อนไขของภารกิจยังไม่ครบถ้วน';
      setFeedbackBanner({kind: 'error', message: reasonMsg});
      return;
    }

    const nextCombinedXp = computeCombinedCharacterXp({
      worldXp: worldSave.xp,
      learningXp: learningProgress.earnedLearningXp,
      quizXp: quizSave.totalQuizXpEarned,
      questXp: result.nextSave.totalQuestXpEarned,
      combatXp: combatSave.totalCombatXpEarned,
    });
    const nextProg = computeCharacterProgression(character.classId, nextCombinedXp);

    const invBase = loadInventorySaveState(character, nextCombinedXp);
    const syncedInv = syncQuestRewardsToInventory(
      character,
      invBase,
      result.nextSave,
      nextCombinedXp,
    );

    const questDef = evaluations.find((e) => e.quest.id === questId)?.quest;
    const itemDef = questDef ? getItemDefinition(questDef.rewards.item.id) : undefined;
    const rarity = itemDef?.rarity ?? questDef?.rewards.item.rarity;
    const isRareItem = rarity === 'Rare' || rarity === 'Epic';

    if (nextProg.level > prevProg.level) {
      const skillBonuses = computeSkillTreePassiveBonuses(
        character.classId,
        loadSkillTreeSaveState(character).ranksBySkillId,
      );
      const nextEff = computeEffectiveCharacterStats(
        character.classId,
        nextCombinedXp,
        syncedInv.nextInventory.equipped,
        syncedInv.nextInventory.items,
        skillBonuses,
      );
      const healedWorld: WorldSaveData = {
        ...worldSave,
        level: nextEff.base.level,
        maxHp: nextEff.totals.maxHp,
        maxMp: nextEff.totals.maxMp,
        hp: nextEff.totals.maxHp,
        mp: nextEff.totals.maxMp,
        savedAt: new Date().toISOString(),
      };
      setWorldSave(saveWorldSaveState(healedWorld));
      setLevelUpModalData({
        classId: character.classId,
        previousLevel: prevProg.level,
        newLevel: nextProg.level,
        rankTitle: nextProg.rankTitle,
        isMaxLevel: nextProg.isMaxTier,
        xpIntoLevel: nextProg.xpIntoLevel,
        xpNeededForLevel: nextProg.xpNeededForLevel,
        xpRemainingToNext: nextProg.xpRemainingToNext,
        totalXp: nextProg.totalXp,
        source: 'quest',
      });
    }

    setRewardModalData({
      title: questDef?.titleThai ?? 'Quest Reward',
      xpEarned: result.xpEarned,
      goldEarned: result.goldEarned,
      claimedCount: 1,
      items: [
        {
          id: questDef?.rewards.item.id ?? questId,
          nameThai:
            result.itemNameThai ??
            itemDef?.nameThai ??
            questDef?.rewards.item.nameThai ??
            'Reward Item',
          quantity: 1,
          isRare: isRareItem,
          iconType: itemDef?.iconType ?? questDef?.rewards.item.iconType,
        },
      ],
    });

    onPlaySuccess?.();
    setQuestSave(result.nextSave);
    setFeedbackBanner({
      kind: 'success',
      message:
        nextProg.level > prevProg.level
          ? `รับรางวัลสำเร็จ (+${result.xpEarned} EXP, +${result.goldEarned} Gold, ไอเทม "${result.itemNameThai}" ส่งเข้า Inventory แล้ว) · เลื่อนระดับเป็น LV.${nextProg.level} (${nextProg.rankTitle})!`
          : `รับรางวัลสำเร็จ (+${result.xpEarned} EXP, +${result.goldEarned} Gold, ไอเทม "${result.itemNameThai}" ส่งเข้า Inventory แล้ว)!`,
    });
  };

  const handleClaimAllRewards = () => {
    const readyList = evaluations.filter((e) => e.status === 'completed');
    if (readyList.length === 0) {
      onPlayError?.();
      setFeedbackBanner({
        kind: 'info',
        message: 'ยังไม่มีรางวัลภารกิจที่พร้อมกดรับทั้งหมดในขณะนี้',
      });
      return;
    }

    const prevProg = computeCharacterProgression(character.classId, totalCombinedXp);
    let runningQuestSave = questSave;
    let totalXpEarned = 0;
    let totalGoldEarned = 0;
    let claimedCount = 0;
    const claimedItems: ClaimedRewardSummaryItem[] = [];

    for (const ev of readyList) {
      const res = claimQuestRewardAndSave(
        character,
        runningQuestSave,
        ev.quest.id,
        learningProgress,
        quizSave,
        worldSave,
        combatSave,
      );
      if (!res.claimedNow) continue;
      runningQuestSave = res.nextSave;
      totalXpEarned += res.xpEarned;
      totalGoldEarned += res.goldEarned;
      claimedCount += 1;

      const itemDef = getItemDefinition(ev.quest.rewards.item.id);
      const rarity = itemDef?.rarity ?? ev.quest.rewards.item.rarity;
      const isRareItem = rarity === 'Rare' || rarity === 'Epic';
      claimedItems.push({
        id: ev.quest.rewards.item.id,
        nameThai:
          res.itemNameThai ??
          itemDef?.nameThai ??
          ev.quest.rewards.item.nameThai ??
          'Reward Item',
        quantity: 1,
        isRare: isRareItem,
        iconType: itemDef?.iconType ?? ev.quest.rewards.item.iconType,
      });
    }

    if (claimedCount === 0) {
      onPlayError?.();
      setFeedbackBanner({
        kind: 'error',
        message: 'รางวัลเหล่านี้ถูกรับไปแล้ว ไม่สามารถรับซ้ำได้',
      });
      return;
    }

    const nextCombinedXp = computeCombinedCharacterXp({
      worldXp: worldSave.xp,
      learningXp: learningProgress.earnedLearningXp,
      quizXp: quizSave.totalQuizXpEarned,
      questXp: runningQuestSave.totalQuestXpEarned,
      combatXp: combatSave.totalCombatXpEarned,
    });
    const nextProg = computeCharacterProgression(character.classId, nextCombinedXp);

    const invBase = loadInventorySaveState(character, nextCombinedXp);
    const syncedInv = syncQuestRewardsToInventory(
      character,
      invBase,
      runningQuestSave,
      nextCombinedXp,
    );

    if (nextProg.level > prevProg.level) {
      const skillBonuses = computeSkillTreePassiveBonuses(
        character.classId,
        loadSkillTreeSaveState(character).ranksBySkillId,
      );
      const nextEff = computeEffectiveCharacterStats(
        character.classId,
        nextCombinedXp,
        syncedInv.nextInventory.equipped,
        syncedInv.nextInventory.items,
        skillBonuses,
      );
      const healedWorld: WorldSaveData = {
        ...worldSave,
        level: nextEff.base.level,
        maxHp: nextEff.totals.maxHp,
        maxMp: nextEff.totals.maxMp,
        hp: nextEff.totals.maxHp,
        mp: nextEff.totals.maxMp,
        savedAt: new Date().toISOString(),
      };
      setWorldSave(saveWorldSaveState(healedWorld));
      setLevelUpModalData({
        classId: character.classId,
        previousLevel: prevProg.level,
        newLevel: nextProg.level,
        rankTitle: nextProg.rankTitle,
        isMaxLevel: nextProg.isMaxTier,
        xpIntoLevel: nextProg.xpIntoLevel,
        xpNeededForLevel: nextProg.xpNeededForLevel,
        xpRemainingToNext: nextProg.xpRemainingToNext,
        totalXp: nextProg.totalXp,
        source: 'quest',
      });
    }

    setRewardModalData({
      title: `Claimed All (${claimedCount})`,
      xpEarned: totalXpEarned,
      goldEarned: totalGoldEarned,
      claimedCount,
      items: claimedItems,
    });

    onPlaySuccess?.();
    setQuestSave(runningQuestSave);
    setFeedbackBanner({
      kind: 'success',
      message:
        nextProg.level > prevProg.level
          ? `รับรางวัลทั้งหมด ${claimedCount} ภารกิจสำเร็จ (+${totalXpEarned} EXP, +${totalGoldEarned} Gold) · เลื่อนระดับเป็น LV.${nextProg.level}!`
          : `รับรางวัลทั้งหมด ${claimedCount} ภารกิจสำเร็จ (+${totalXpEarned} EXP, +${totalGoldEarned} Gold)!`,
    });
  };

  return (
    <section
      aria-label="กระดานภารกิจและรางวัล Quest Board"
      className="py-4 sm:py-6 lg:py-8 [@media(orientation:landscape)_and_(max-height:560px)]:py-3 safe-pb"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 safe-px space-y-4 sm:space-y-5 [@media(orientation:landscape)_and_(max-height:560px)]:space-y-3">
        {/* Quest Board Header */}
        <header className="pixel-frame-gold p-3.5 sm:p-5 lg:p-6 [@media(orientation:landscape)_and_(max-height:560px)]:p-3.5 bg-[#12162F] space-y-3 sm:space-y-4">
          <div className="flex flex-col md:flex-row [@media(orientation:landscape)_and_(max-height:560px)]:flex-row md:items-center [@media(orientation:landscape)_and_(max-height:560px)]:items-center justify-between gap-3 pb-3 sm:pb-4 border-b border-[#252D57]">
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-11 h-11 sm:w-12 sm:h-12 bg-[#1D244B] border-2 border-[#A78BFA] flex items-center justify-center shrink-0">
                <PixelQuestScrollIcon className="w-7 h-7" />
              </div>
              <div>
                <p className="font-pixel text-[10px] sm:text-xs text-[#A78BFA] tracking-wider uppercase">
                  ADVENTURER GUILD · QUEST & REWARDS
                </p>
                <h1 className="font-pixel text-xl sm:text-2xl lg:text-3xl [@media(orientation:landscape)_and_(max-height:560px)]:text-lg text-[#F5B82E] leading-tight">
                  Quest Board
                </h1>
                <p className="text-xs sm:text-sm [@media(orientation:landscape)_and_(max-height:560px)]:hidden text-[#C8D0F0] mt-0.5">
                  กระดานภารกิจกิลด์ EduSpace เชื่อมต่อบทเรียน แบบทดสอบ และการสำรวจหมู่บ้าน
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {onOpenInventory && (
                <button
                  type="button"
                  onClick={() => {
                    onPlayClick();
                    onOpenInventory();
                  }}
                  className="pixel-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer"
                >
                  <Backpack className="w-4 h-4 text-[#38BDF8] shrink-0" />
                  <span>Inventory &amp; Gear</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  onPlayClick();
                  onOpenLearningHub();
                }}
                className="pixel-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer"
              >
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>Learning Academy</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onPlayClick();
                  onBackToWorld();
                }}
                className="pixel-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-[#2EE59D] shrink-0" />
                <span>กลับสู่ Pixel World</span>
              </button>
            </div>
          </div>

          {/* Hero Identity & Unified Progression + Quest Stats */}
          <div className="grid grid-cols-1 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-12 lg:grid-cols-12 gap-3 sm:gap-4 items-stretch">
            {/* Hero Identity */}
            <div className="[@media(orientation:landscape)_and_(max-height:560px)]:col-span-5 lg:col-span-5 pixel-frame p-3 bg-[#161B36] flex items-center gap-3">
              <div className="w-14 h-14 sm:w-16 sm:h-16 border-2 border-[#F5B82E] bg-[#0D1021] shrink-0 overflow-hidden">
                <PixelImage
                  src={classInfo.imageSrc}
                  alt={`ตัวละคร ${character.callsign}`}
                  fallbackLabel={character.englishName}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-pixel text-xs text-[#F5B82E] inline-flex items-center gap-1 tabular-nums">
                    <span>LV.{progression.level}</span>
                    {progression.isMaxTier && (
                      <span className="px-1 py-[1px] text-[9px] bg-[#2B200B] border border-[#F5B82E] text-[#FDE68A] leading-none">
                        MAX
                      </span>
                    )}
                  </span>
                  <span className="text-xs text-[#9AA6D6]">({progression.rankTitle})</span>
                </div>
                <div className="text-sm sm:text-base font-bold text-white truncate">
                  {character.callsign}
                </div>
                <div className="flex items-center gap-2 text-[11px]">
                  <span className="font-pixel text-[#F5B82E]">EXP</span>
                  <div className="pixel-bar-track h-2.5 flex-1">
                    <div
                      className="h-full bg-[#F5B82E] transition-all duration-300"
                      style={{width: `${progression.progressPercent}%`}}
                    />
                  </div>
                  <span className="font-pixel text-[#FDE68A] tabular-nums whitespace-nowrap shrink-0">
                    {progression.isMaxTier
                      ? 'MAX'
                      : `${progression.progressPercent}% (${progression.xpIntoLevel}/${progression.xpNeededForLevel})`}
                  </span>
                </div>
              </div>
            </div>

            {/* 4 Quest & Economy Metrics */}
            <div className="[@media(orientation:landscape)_and_(max-height:560px)]:col-span-7 lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
              <div className="pixel-frame p-3 bg-[#161B36] flex flex-col justify-between">
                <div className="flex items-center justify-between text-[11px] text-[#9AA6D6]">
                  <span>Gold สะสม</span>
                  <PixelCoinIcon className="w-4 h-4 shrink-0" />
                </div>
                <div className="mt-1.5 font-pixel text-base sm:text-lg text-[#F5B82E] tabular-nums">
                  {playerGold} G
                </div>
              </div>

              <div className="pixel-frame p-3 bg-[#161B36] flex flex-col justify-between">
                <div className="flex items-center justify-between text-[11px] text-[#9AA6D6]">
                  <span>Active / รอส่ง</span>
                  <ScrollText className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                </div>
                <div className="mt-1.5 font-pixel text-base sm:text-lg text-white tabular-nums">
                  {activeCount} /{' '}
                  <span className="text-[#2EE59D]">{readyToClaimCount} พร้อมส่ง</span>
                </div>
              </div>

              <div className="pixel-frame p-3 bg-[#161B36] flex flex-col justify-between">
                <div className="flex items-center justify-between text-[11px] text-[#9AA6D6]">
                  <span>ไอเทมรางวัล</span>
                  <Backpack className="w-3.5 h-3.5 text-[#A78BFA] shrink-0" />
                </div>
                <div className="mt-1.5 font-pixel text-base sm:text-lg text-[#DDD6FE] tabular-nums">
                  {questSave.inventoryItems.length} ชิ้น
                </div>
              </div>

              <div className="pixel-frame p-3 bg-[#161B36] flex flex-col justify-between">
                <div className="flex items-center justify-between text-[11px] text-[#9AA6D6]">
                  <span>ภารกิจที่จบ</span>
                  <span className="font-pixel text-[#2EE59D] tabular-nums">
                    {claimedCount}/{totalQuests}
                  </span>
                </div>
                <div
                  className="mt-2 pixel-bar-track h-4 w-full p-0.5"
                  role="progressbar"
                  aria-label="ความคืบหน้าภารกิจทั้งหมด"
                  aria-valuenow={questProgressPercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="h-full bg-[#2EE59D] transition-all duration-300"
                    style={{width: `${questProgressPercent}%`}}
                  />
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Feedback Banner */}
        {feedbackBanner && (
          <div
            role="status"
            className={`p-3.5 border-2 flex items-center gap-2 text-xs sm:text-sm font-semibold ${
              feedbackBanner.kind === 'success'
                ? 'bg-[#0F2B23] border-[#2EE59D] text-[#A7F3D0]'
                : feedbackBanner.kind === 'error'
                  ? 'bg-[#36141F] border-[#FB7185] text-[#FECDD3]'
                  : 'bg-[#172042] border-[#38BDF8] text-[#BAE6FD]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedbackBanner.message}</span>
          </div>
        )}

        {/* Primary Board Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onPlayClick();
              setActiveTab('board');
            }}
            className={`pixel-tab inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer ${
              activeTab === 'board' ? 'pixel-tab-active' : 'pixel-tab-idle'
            }`}
          >
            <ScrollText className="w-4 h-4 shrink-0" />
            <span>กระดานภารกิจ ({totalQuests})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onPlayClick();
              setActiveTab('history');
            }}
            className={`pixel-tab inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer ${
              activeTab === 'history' ? 'pixel-tab-active' : 'pixel-tab-idle'
            }`}
          >
            <History className="w-4 h-4 shrink-0" />
            <span>ประวัติภารกิจ ({questSave.rewardHistory.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onPlayClick();
              setActiveTab('inventory');
            }}
            className={`pixel-tab inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer ${
              activeTab === 'inventory' ? 'pixel-tab-active' : 'pixel-tab-idle'
            }`}
          >
            <Backpack className="w-4 h-4 shrink-0" />
            <span>กระเป๋าไอเทม ({questSave.inventoryItems.length})</span>
          </button>

          {readyToClaimCount > 0 && (
            <button
              type="button"
              onClick={handleClaimAllRewards}
              className="pixel-btn-primary sm:ml-auto inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>CLAIM ALL ({readyToClaimCount})</span>
            </button>
          )}
        </div>

        {/* TAB 1: QUEST BOARD */}
        {activeTab === 'board' && (
          <div className="pixel-panel-enter space-y-4">
            {/* Filters */}
            <div className="pixel-frame p-3.5 bg-[#141935] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-pixel text-[10px] text-[#9AA6D6] mr-1">
                  ประเภท:
                </span>
                {(
                  [
                    {id: 'all', label: 'ทั้งหมด'},
                    {id: 'learning', label: 'Learning'},
                    {id: 'quiz', label: 'Quiz'},
                    {id: 'exploration', label: 'Exploration'},
                    {id: 'combat', label: 'Combat'},
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTypeFilter(item.id)}
                    className={`pixel-tab px-3 py-2 min-h-[44px] text-xs cursor-pointer ${
                      typeFilter === item.id
                        ? 'pixel-tab-active font-bold'
                        : 'pixel-tab-idle'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-pixel text-[10px] text-[#9AA6D6] mr-1">
                  สถานะ:
                </span>
                {(
                  [
                    {id: 'all', label: 'ทั้งหมด'},
                    {id: 'available', label: 'Available'},
                    {id: 'active', label: 'Active'},
                    {id: 'completed', label: 'Completed'},
                    {id: 'claimed', label: 'Claimed'},
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setStatusFilter(item.id)}
                    className={`pixel-tab px-3 py-2 min-h-[44px] text-xs cursor-pointer ${
                      statusFilter === item.id
                        ? 'pixel-tab-active !border-[#2EE59D] !text-[#2EE59D] font-bold'
                        : 'pixel-tab-idle'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Quest Cards Grid */}
            {filteredEvaluations.length === 0 ? (
              <div className="pixel-frame p-6 bg-[#141935] text-center text-sm text-[#A5B1DE]">
                ไม่พบภารกิจที่ตรงตามตัวกรองที่เลือก
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-2 gap-4">
                {filteredEvaluations.map((ev) => {
                  const {
                    quest,
                    status,
                    currentCount,
                    targetCount,
                    progressPercent,
                    isConditionMet,
                    isLocked,
                  } = ev;
                  const typeMeta = TYPE_META[quest.type];
                  const diffMeta = DIFFICULTY_META[quest.difficulty];
                  const statusMeta = STATUS_META[status];

                  return (
                    <article
                      key={quest.id}
                      className="pixel-frame p-4 sm:p-5 bg-[#12162F] flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        {/* Top Badges */}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                            <span
                              className="font-pixel px-2 py-0.5 bg-[#0D1021] border"
                              style={{
                                color: typeMeta.color,
                                borderColor: typeMeta.color,
                              }}
                            >
                              {typeMeta.label}
                            </span>
                            <span
                              className="font-pixel px-2 py-0.5 bg-[#0D1021] border"
                              style={{
                                color: diffMeta.color,
                                borderColor: diffMeta.color,
                              }}
                            >
                              {diffMeta.label}
                            </span>
                          </div>

                          <span
                            className="font-pixel text-[10px] px-2 py-0.5 border"
                            style={{
                              backgroundColor: statusMeta.bg,
                              borderColor: statusMeta.border,
                              color: statusMeta.text,
                            }}
                          >
                            {statusMeta.label}
                          </span>
                        </div>

                        {/* Title & Description */}
                        <div>
                          <h2 className="text-base sm:text-lg font-bold text-white">
                            {quest.titleThai}
                          </h2>
                          <p className="text-xs sm:text-sm text-[#C8D0F0] mt-1 leading-relaxed">
                            {quest.descriptionThai}
                          </p>
                        </div>

                        {/* Condition & Progress */}
                        <div className="p-3 bg-[#0D1021] border border-[#27305F] space-y-2">
                          <div className="text-xs text-[#E2E8F0]">
                            <strong className="text-[#F5B82E]">เงื่อนไข: </strong>
                            {quest.conditionSummaryThai}
                          </div>

                          <div className="flex items-center gap-2">
                            <div className="pixel-bar-track h-2.5 flex-1">
                              <div
                                className="h-full transition-all duration-300"
                                style={{
                                  width: `${progressPercent}%`,
                                  backgroundColor: isConditionMet ? '#2EE59D' : '#F5B82E',
                                }}
                              />
                            </div>
                            <span className="font-pixel text-[10px] text-[#FDE68A] tabular-nums shrink-0">
                              {currentCount}/{targetCount} ({progressPercent}%)
                            </span>
                          </div>
                        </div>

                        {/* Rewards Strip */}
                        <div className="flex flex-wrap items-center gap-3 text-xs pt-1">
                          <span className="inline-flex items-center gap-1 font-pixel text-[#F5B82E] tabular-nums">
                            <Sparkles className="w-3.5 h-3.5" />+{quest.rewards.xp} EXP
                          </span>
                          <span className="inline-flex items-center gap-1 font-pixel text-[#FDE68A] tabular-nums">
                            <PixelCoinIcon className="w-3.5 h-3.5" />+
                            {quest.rewards.gold} Gold
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-[#A7F3D0]">
                            <QuestItemPixelSprite
                              iconType={quest.rewards.item.iconType}
                              className="w-4 h-4 shrink-0"
                            />
                            <span>{quest.rewards.item.nameThai}</span>
                          </span>
                        </div>
                      </div>

                      {/* Card Action Buttons */}
                      <div className="pt-3 border-t border-[#252D57] flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onPlayClick();
                            setSelectedQuestId(quest.id);
                          }}
                          className="pixel-btn-secondary inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[44px] text-xs font-semibold cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#38BDF8]" />
                          <span>ดูรายละเอียด</span>
                        </button>

                        {status === 'available' && isLocked && (
                          <span className="px-3.5 py-2 min-h-[44px] inline-flex items-center gap-1.5 bg-[#161B36] border border-[#3B4472] font-pixel text-[10px] text-[#9AA6D6]">
                            <Lock className="w-3.5 h-3.5 text-[#9AA6D6] shrink-0" />
                            <span>ต้องทำภารกิจก่อนหน้าให้เสร็จ</span>
                          </span>
                        )}

                        {status === 'available' && !isLocked && (
                          <button
                            type="button"
                            onClick={() => handleAcceptQuest(quest.id)}
                            className="pixel-btn-primary px-4 py-2 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer"
                          >
                            รับภารกิจ
                          </button>
                        )}

                        {status === 'active' && (
                          <span className="px-3.5 py-2 min-h-[44px] inline-flex items-center bg-[#2A2112] border border-[#F5B82E] font-pixel text-[10px] text-[#FDE68A]">
                            กำลังทำ ({currentCount}/{targetCount})
                          </span>
                        )}

                        {status === 'completed' && (
                          <button
                            type="button"
                            onClick={() => handleClaimReward(quest.id)}
                            className="pixel-btn-primary px-4 py-2 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer"
                          >
                            รับรางวัล (+{quest.rewards.xp} EXP)
                          </button>
                        )}

                        {status === 'claimed' && (
                          <span className="px-3.5 py-2 min-h-[44px] inline-flex items-center gap-1.5 bg-[#1D1838] border border-[#7C3AED] font-pixel text-[10px] text-[#DDD6FE]">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#A78BFA]" />
                            <span>Claimed</span>
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: QUEST HISTORY */}
        {activeTab === 'history' && (
          <div className="pixel-panel-enter pixel-frame p-4 sm:p-5 bg-[#12162F] space-y-3">
            <h2 className="font-pixel text-sm sm:text-base text-[#F5B82E]">
              ประวัติการส่งภารกิจและรับรางวัล
            </h2>
            {questSave.rewardHistory.length === 0 ? (
              <p className="text-sm text-[#9AA6D6] py-6 text-center">
                ยังไม่มีประวัติการรับรางวัลภารกิจ — รับภารกิจและทำตามเงื่อนไขเพื่อสะสม EXP และ Gold!
              </p>
            ) : (
              <ul className="grid grid-cols-1 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-2 lg:grid-cols-2 gap-2.5">
                {questSave.rewardHistory.map((item) => (
                  <li
                    key={item.claimId}
                    className="p-3.5 bg-[#161B36] border border-[#2C3668] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm"
                  >
                    <div className="space-y-0.5">
                      <div className="font-bold text-white">{item.questTitleThai}</div>
                      <div className="text-xs text-[#A7F3D0]">
                        ไอเทมที่ได้รับ: {item.itemNameThai}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 font-pixel text-[11px] tabular-nums">
                      <span className="text-[#F5B82E]">+{item.xpEarned} EXP</span>
                      <span className="text-[#FDE68A]">+{item.goldEarned} Gold</span>
                      <span className="text-[#9AA6D6]">
                        {new Date(item.claimedAt).toLocaleTimeString('th-TH', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* TAB 3: INVENTORY */}
        {activeTab === 'inventory' && (
          <div className="pixel-panel-enter pixel-frame p-4 sm:p-5 bg-[#12162F] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-pixel text-sm sm:text-base text-[#F5B82E]">
                กระเป๋าไอเทมรางวัล (Quest Inventory)
              </h2>
              {onOpenInventory && (
                <button
                  type="button"
                  onClick={() => {
                    onPlayClick();
                    onOpenInventory();
                  }}
                  className="pixel-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] text-xs font-bold cursor-pointer"
                >
                  <Backpack className="w-4 h-4 shrink-0" />
                  <span>เปิดหน้า Inventory &amp; Equipment เต็มรูปแบบ</span>
                </button>
              )}
            </div>
            {questSave.inventoryItems.length === 0 ? (
              <p className="text-sm text-[#9AA6D6] py-6 text-center">
                กระเป๋ายังว่างอยู่ — สำเร็จภารกิจเพื่อสะสมไอเทมหายากประจำอาณาจักร
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {questSave.inventoryItems.map((entry) => (
                  <div
                    key={entry.item.id}
                    className="p-3.5 bg-[#161B36] border border-[#2C3668] flex items-start gap-3"
                  >
                    <div className="w-12 h-12 bg-[#0D1021] border-2 border-[#A78BFA] flex items-center justify-center shrink-0">
                      <QuestItemPixelSprite
                        iconType={entry.item.iconType}
                        className="w-8 h-8"
                      />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white truncate">
                          {entry.item.nameThai}
                        </span>
                        <span className="font-pixel text-[10px] text-[#F5B82E]">
                          x{entry.quantity}
                        </span>
                      </div>
                      <div className="font-pixel text-[10px] text-[#A78BFA]">
                        {entry.item.rarity} · {entry.item.nameEnglish}
                      </div>
                      <p className="text-xs text-[#C8D0F0]">
                        {entry.item.descriptionThai}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quest Detail Modal */}
      {selectedEvaluation && (
        <QuestDetailModal
          evaluation={selectedEvaluation}
          onAcceptQuest={handleAcceptQuest}
          onClaimReward={handleClaimReward}
          onClose={() => {
            onPlayClick();
            setSelectedQuestId(null);
          }}
        />
      )}

      {/* Reward Celebration Modal (Android Landscape Fit) */}
      {rewardModalData && (
        <RewardCelebrationModal
          data={rewardModalData}
          onClose={() => {
            onPlayClick();
            setRewardModalData(null);
          }}
        />
      )}

      {/* Level Up Reward Modal */}
      {levelUpModalData && (
        <LevelUpRewardModal
          data={levelUpModalData}
          onClose={() => {
            onPlayClick();
            setLevelUpModalData(null);
          }}
        />
      )}
    </section>
  );
}
