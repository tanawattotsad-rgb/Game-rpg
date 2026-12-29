import {
  AlertTriangle,
  ArrowLeft,
  Coins,
  Crosshair,
  Footprints,
  RefreshCw,
  ScrollText,
  Shield,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  calculateEnemyAttackDamage,
  calculateHeroAttackDamage,
  calculateSkillHealAmount,
  getMonsterById,
  MONSTERS,
} from '../../data/combatData';
import {
  computeSkillTreePassiveBonuses,
  getEffectiveSkillsForClass,
} from '../../data/skillTreeData';
import {getItemDefinition} from '../../data/itemData';
import {CHARACTER_CLASSES} from '../../data/landingData';
import {evaluateAllQuests} from '../../data/questData';
import {canOccupyPosition, INITIAL_WORLD_POSITION} from '../../data/worldMapData';
import type {
  BattleLogEntry,
  BattleStatus,
  CombatSaveData,
  CombatSkillDefinition,
  Direction,
  InventorySaveData,
  MonsterId,
  MovementVector,
  SavedCharacterRecord,
  WorldSaveData,
} from '../../types/rpg';
import {
  createEncounterEnemies,
  findClosestLivingEnemy,
  findEnemiesInRadius,
  moveHeroInArena,
  rollMonsterStatusEffect,
  stepMonsterAi,
  type ArenaEnemyEntity,
} from '../../utils/actionCombat';
import {
  computeCharacterProgression,
  computeEffectiveCharacterStats,
} from '../../utils/characterProgression';
import {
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
  recordBattleOutcomeAndSave,
  saveWorldSaveState,
  syncQuestRewardsToInventory,
  useConsumableItemAndSave,
} from '../../utils/storage';
import {ItemPixelSprite} from '../inventory/ItemPixelSprite';
import {PixelCoinIcon} from '../quest/QuestIconSprite';
import {
  LevelUpRewardModal,
  LevelUpToastBanner,
  type LevelUpEventData,
} from '../quest/RewardCelebrationModal';
import {TopDownPlayerSprite} from '../world/PixelWorldSprites';
import {PlayerStatusPanel, SmoothVitalBar} from '../world/PlayerStatusPanel';
import {VirtualControls} from '../world/VirtualControls';
import {PixelGroundShadow} from '../world/WorldDepthLayers';
import {
  ARENA_HEIGHT,
  ARENA_WIDTH,
  CombatVfxLayer,
  PixelSkillIcon,
  type ActiveProjectile,
  type ActiveVfxEffect,
} from './CombatVfxLayer';
import {MonsterPixelSprite} from './MonsterPixelSprite';
import {MonsterVfxCanvas, type MonsterVfxHandle} from './MonsterVfxCanvas';

interface BattleArenaViewProps {
  character: SavedCharacterRecord;
  monsterId: MonsterId;
  onSelectMonster?: (monsterId: MonsterId) => void;
  onBackToWorld: () => void;
  onOpenInventory: () => void;
  onOpenQuestBoard: () => void;
  onPlayAttackSound: () => void;
  onPlayHitSound: () => void;
  onPlayVictorySound: () => void;
  onPlayDefeatSound: () => void;
  onPlayClick: () => void;
}

interface FloatingPopup {
  id: string;
  x: number;
  y: number;
  text: string;
  tone: 'damage' | 'crit' | 'heal' | 'mp' | 'guard' | 'status' | 'miss';
  offsetX: number;
}

const ARENA_ZERO_COORDS = {x: 0, y: 0};

interface BattleSummaryState {
  outcome: 'victory' | 'defeat' | 'escaped';
  expEarned: number;
  goldEarned: number;
  droppedItemId: string | null;
  droppedItemNameThai: string | null;
  bonusMaterialId?: string | null;
  bonusMaterialNameThai?: string | null;
  bonusMaterialQty?: number;
  leveledUp: boolean;
  newLevel: number;
  newlyReadyQuestCount: number;
  duplicateBlocked: boolean;
}

function createFreshBattleId(monsterId: MonsterId): string {
  return `battle-${monsterId}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function getZoneBackdropClass(monsterId: MonsterId): string {
  switch (monsterId) {
    case 'slime':
      return 'from-[#102821] via-[#1B4935] to-[#235F38]';
    case 'goblin':
      return 'from-[#1A2816] via-[#274020] to-[#315126]';
    case 'wolf':
      return 'from-[#0E1E36] via-[#1A3352] to-[#1D3E36]';
    case 'skeleton':
      return 'from-[#191532] via-[#2A234E] to-[#2E2D45]';
    case 'forest_guardian':
      return 'from-[#132419] via-[#1F3A26] to-[#3B2E1A]';
    case 'moss_sprite':
      return 'from-[#07261E] via-[#0F3D31] to-[#154A3A]';
    case 'ancient_treant':
      return 'from-[#041D19] via-[#0B332A] to-[#1E2E24]';
    case 'sanctum_sentinel':
      return 'from-[#041819] via-[#0A2D2C] to-[#14292B]';
    case 'emerald_archon':
      return 'from-[#031314] via-[#072B27] to-[#262312]';
    default:
      return 'from-[#111936] via-[#172546] to-[#1D4029]';
  }
}

const DIFFICULTY_BADGE: Record<string, {border: string; text: string; bg: string}> = {
  Easy: {border: '#2EE59D', text: '#A7F3D0', bg: '#0F2B23'},
  Normal: {border: '#38BDF8', text: '#BAE6FD', bg: '#0E243D'},
  Hard: {border: '#A78BFA', text: '#DDD6FE', bg: '#231942'},
  Boss: {border: '#F5B82E', text: '#FDE68A', bg: '#2B200B'},
};

function computeKeyboardVector(pressedKeys: Set<string>): MovementVector {
  let dx = 0;
  let dy = 0;
  if (pressedKeys.has('ArrowLeft') || pressedKeys.has('a') || pressedKeys.has('A')) dx -= 1;
  if (pressedKeys.has('ArrowRight') || pressedKeys.has('d') || pressedKeys.has('D')) dx += 1;
  if (pressedKeys.has('ArrowUp') || pressedKeys.has('w') || pressedKeys.has('W')) dy -= 1;
  if (pressedKeys.has('ArrowDown') || pressedKeys.has('s') || pressedKeys.has('S')) dy += 1;
  return {dx, dy};
}

function getFacingFromVec(dx: number, dy: number, fallback: Direction): Direction {
  if (Math.abs(dx) >= Math.abs(dy)) {
    if (dx < -0.05) return 'left';
    if (dx > 0.05) return 'right';
  } else {
    if (dy < -0.05) return 'up';
    if (dy > 0.05) return 'down';
  }
  return fallback;
}

export function BattleArenaView({
  character,
  monsterId,
  onSelectMonster,
  onBackToWorld,
  onOpenInventory,
  onOpenQuestBoard,
  onPlayAttackSound,
  onPlayHitSound,
  onPlayVictorySound,
  onPlayDefeatSound,
  onPlayClick,
}: BattleArenaViewProps) {
  const monster = useMemo(
    () => getMonsterById(monsterId) ?? MONSTERS[0],
    [monsterId],
  );
  const [skillTreeSave] = useState(() => loadSkillTreeSaveState(character));
  const skillTreePassiveBonuses = useMemo(
    () =>
      computeSkillTreePassiveBonuses(
        character.classId,
        skillTreeSave.ranksBySkillId,
      ),
    [character.classId, skillTreeSave.ranksBySkillId],
  );
  const classSkills = useMemo(
    () => getEffectiveSkillsForClass(character.classId, skillTreeSave.ranksBySkillId),
    [character.classId, skillTreeSave.ranksBySkillId],
  );
  const basicAttackSkill = useMemo(
    () => classSkills.find((s) => s.isBasicAttack) ?? classSkills[0],
    [classSkills],
  );
  const activeSkills = useMemo(
    () => classSkills.filter((s) => s.id !== basicAttackSkill.id),
    [basicAttackSkill.id, classSkills],
  );

  // Saved RPG State Integration (zero duplicate EXP / Gold / Inventory / HP / MP)
  const [learningProgress] = useState(() => loadLearningProgress(character));
  const [quizSave] = useState(() => loadQuizSaveState(character));
  const [questSave] = useState(() => loadQuestSaveState(character));
  const [shopSave] = useState(() => loadShopSaveState(character));
  const [enhancementSave] = useState(() => loadEnhancementSaveState(character));
  const [combatSave, setCombatSave] = useState<CombatSaveData>(() =>
    loadCombatSaveState(character),
  );
  const [worldSave, setWorldSave] = useState<WorldSaveData>(() =>
    loadWorldSaveState(character, INITIAL_WORLD_POSITION, canOccupyPosition),
  );

  const combinedXpBefore = computeCombinedCharacterXp({
    worldXp: worldSave.xp,
    learningXp: learningProgress.earnedLearningXp,
    quizXp: quizSave.totalQuizXpEarned,
    questXp: questSave.totalQuestXpEarned,
    combatXp: combatSave.totalCombatXpEarned,
  });

  const [inventorySave, setInventorySave] = useState<InventorySaveData>(() => {
    const loaded = loadInventorySaveState(character, combinedXpBefore);
    return syncQuestRewardsToInventory(
      character,
      loaded,
      questSave,
      combinedXpBefore,
    ).nextInventory;
  });

  const currentCombinedXp = computeCombinedCharacterXp({
    worldXp: worldSave.xp,
    learningXp: learningProgress.earnedLearningXp,
    quizXp: quizSave.totalQuizXpEarned,
    questXp: questSave.totalQuestXpEarned,
    combatXp: combatSave.totalCombatXpEarned,
  });

  const effectiveStats = useMemo(
    () =>
      computeEffectiveCharacterStats(
        character.classId,
        currentCombinedXp,
        inventorySave.equipped,
        inventorySave.items,
        skillTreePassiveBonuses,
      ),
    [
      character.classId,
      currentCombinedXp,
      inventorySave.equipped,
      inventorySave.items,
      skillTreePassiveBonuses,
    ],
  );

  const maxHeroHp = effectiveStats.totals.maxHp;
  const maxHeroMp = effectiveStats.totals.maxMp;
  const playerGold = computePlayerGold(
    questSave,
    shopSave,
    combatSave,
    enhancementSave,
    loadCraftingSaveState(character),
  );

  // Live Action RPG State
  const [battleId, setBattleId] = useState<string>(() => createFreshBattleId(monster.id));
  const [battleStatus, setBattleStatus] = useState<BattleStatus>('fighting');
  const [heroHp, setHeroHp] = useState<number>(() =>
    Math.max(1, Math.min(maxHeroHp, worldSave.hp)),
  );
  const [heroMp, setHeroMp] = useState<number>(() =>
    Math.max(0, Math.min(maxHeroMp, worldSave.mp)),
  );
  const [heroPos, setHeroPos] = useState<{x: number; y: number; direction: Direction}>({
    x: 3.1,
    y: 4.5,
    direction: 'right',
  });
  const [walkFrame, setWalkFrame] = useState<0 | 1>(0);
  const [heroMoving, setHeroMoving] = useState(false);
  const [heroAnim, setHeroAnim] = useState<'idle' | 'attack' | 'skill' | 'hit'>('idle');
  const [touchVec, setTouchVec] = useState<MovementVector>({dx: 0, dy: 0});
  const [enemies, setEnemies] = useState<ArenaEnemyEntity[]>(() =>
    createEncounterEnemies(monster, performance.now()),
  );
  const [selectedTargetId, setSelectedTargetId] = useState<string>(
    () => `enemy-main-${monster.id}`,
  );
  const [projectiles, setProjectiles] = useState<ActiveProjectile[]>([]);
  const [vfxEffects, setVfxEffects] = useState<ActiveVfxEffect[]>([]);
  const [popups, setPopups] = useState<FloatingPopup[]>([]);
  const [nowMs, setNowMs] = useState<number>(() => performance.now());
  const [cooldownReadyBySkillId, setCooldownReadyBySkillId] = useState<Record<string, number>>({});
  const [defenseBuffUntil, setDefenseBuffUntil] = useState<number>(0);
  const [defenseBuffPercent, setDefenseBuffPercent] = useState<number>(0);
  const [logOpen, setLogOpen] = useState(false);
  const [summary, setSummary] = useState<BattleSummaryState | null>(null);
  const [levelUpModalData, setLevelUpModalData] = useState<LevelUpEventData | null>(
    null,
  );
  const [levelUpBannerData, setLevelUpBannerData] = useState<LevelUpEventData | null>(
    null,
  );
  const [battleLog, setBattleLog] = useState<BattleLogEntry[]>(() => [
    {
      id: `log-start-${Date.now()}`,
      actor: 'system',
      messageThai: `พบ ${monster.nameThai} (${monster.nameEnglish}) · LV.${monster.recommendedLevel} — เดินหลบและกดโจมตี/สกิลได้ทันที!`,
      timestampMs: 0,
    },
  ]);

  // Mutable Refs for race-free 60fps simulation & anti-duplicate settlement
  const battleStatusRef = useRef<BattleStatus>('fighting');
  const battleIdRef = useRef<string>(battleId);
  const battleStartTimeRef = useRef<number>(performance.now());
  const settledBattleIdsRef = useRef<Set<string>>(new Set());
  const heroHpRef = useRef<number>(heroHp);
  const heroMpRef = useRef<number>(heroMp);
  const heroPosRef = useRef<{x: number; y: number; direction: Direction}>(heroPos);
  const enemiesRef = useRef<ArenaEnemyEntity[]>(enemies);
  const selectedTargetIdRef = useRef<string>(selectedTargetId);
  const projectilesRef = useRef<ActiveProjectile[]>([]);
  const vfxRef = useRef<ActiveVfxEffect[]>([]);
  const cooldownRef = useRef<Record<string, number>>({});
  const defenseBuffUntilRef = useRef<number>(0);
  const defenseBuffPctRef = useRef<number>(0);
  const combatSaveRef = useRef<CombatSaveData>(combatSave);
  const inventorySaveRef = useRef<InventorySaveData>(inventorySave);
  const worldSaveRef = useRef<WorldSaveData>(worldSave);
  const effectiveStatsRef = useRef(effectiveStats);
  const touchVecRef = useRef<MovementVector>({dx: 0, dy: 0});
  const pressedKeysRef = useRef<Set<string>>(new Set());
  const popupSeqRef = useRef<number>(0);
  const vfxSeqRef = useRef<number>(0);
  const projSeqRef = useRef<number>(0);
  const logSeqRef = useRef<number>(0);
  const pendingTimeoutsRef = useRef<number[]>([]);
  const [bossShake, setBossShake] = useState(false);
  const monsterVfxRef = useRef<MonsterVfxHandle | null>(null);
  const lastWalkToggleRef = useRef<number>(0);
  const lastStatePushRef = useRef<number>(0);
  const heroMovingRef = useRef<boolean>(false);
  const heroAnimSeqRef = useRef<number>(0);

  effectiveStatsRef.current = effectiveStats;
  combatSaveRef.current = combatSave;
  inventorySaveRef.current = inventorySave;
  worldSaveRef.current = worldSave;

  const clearPendingTimeouts = useCallback(() => {
    for (const id of pendingTimeoutsRef.current) {
      window.clearTimeout(id);
    }
    pendingTimeoutsRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearPendingTimeouts();
    };
  }, [clearPendingTimeouts]);

  const scheduleTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      pendingTimeoutsRef.current = pendingTimeoutsRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    pendingTimeoutsRef.current.push(id);
  }, []);

  const handleTouchVecChange = useCallback((v: MovementVector) => {
    touchVecRef.current = v;
    setTouchVec(v);
  }, []);

  const noop = useCallback(() => {}, []);

  const appendLog = useCallback((actor: BattleLogEntry['actor'], messageThai: string) => {
    const entry: BattleLogEntry = {
      id: `log-${++logSeqRef.current}-${Date.now()}`,
      actor,
      messageThai,
      timestampMs: Math.max(0, Math.round(performance.now() - battleStartTimeRef.current)),
    };
    setBattleLog((prev) => [entry, ...prev].slice(0, 32));
  }, []);

  const spawnPopup = useCallback(
    (
      x: number,
      y: number,
      text: string,
      tone: FloatingPopup['tone'],
    ) => {
      const id = `pop-${++popupSeqRef.current}`;
      const offsetX = (Math.random() - 0.5) * 28;
      setPopups((prev) => [...prev.slice(-14), {id, x, y, text, tone, offsetX}]);
      scheduleTimeout(() => {
        setPopups((prev) => prev.filter((p) => p.id !== id));
      }, 820);
    },
    [scheduleTimeout],
  );

  const spawnVfx = useCallback(
    (
      type: ActiveVfxEffect['type'],
      x: number,
      y: number,
      durationMs: number,
      options?: {angleDeg?: number; radiusUnits?: number; colorHex?: string},
    ) => {
      const now = performance.now();
      const fx: ActiveVfxEffect = {
        id: `vfx-${++vfxSeqRef.current}`,
        type,
        x,
        y,
        angleDeg: options?.angleDeg,
        radiusUnits: options?.radiusUnits,
        colorHex: options?.colorHex,
        createdAtMs: now,
        durationMs,
      };
      vfxRef.current = [...vfxRef.current.slice(-20), fx];
      setVfxEffects(vfxRef.current);
    },
    [],
  );

  const triggerHeroAnim = useCallback(
    (state: 'attack' | 'skill' | 'hit', durationMs = 230) => {
      if (heroHpRef.current <= 0) return;
      const token = ++heroAnimSeqRef.current;
      setHeroAnim(state);
      scheduleTimeout(() => {
        if (heroAnimSeqRef.current !== token) return;
        if (heroHpRef.current <= 0) return;
        setHeroAnim('idle');
      }, durationMs);
    },
    [scheduleTimeout],
  );

  // Sync monster switch via prop
  useEffect(() => {
    clearPendingTimeouts();
    const now = performance.now();
    const freshId = createFreshBattleId(monster.id);
    const spawned = createEncounterEnemies(monster, now);
    const mainId = spawned[0].id;
    const loadedWorld = loadWorldSaveState(
      character,
      INITIAL_WORLD_POSITION,
      canOccupyPosition,
    );
    const eff = computeEffectiveCharacterStats(
      character.classId,
      computeCombinedCharacterXp({
        worldXp: loadedWorld.xp,
        learningXp: learningProgress.earnedLearningXp,
        quizXp: quizSave.totalQuizXpEarned,
        questXp: questSave.totalQuestXpEarned,
        combatXp: combatSaveRef.current.totalCombatXpEarned,
      }),
      inventorySaveRef.current.equipped,
      inventorySaveRef.current.items,
      skillTreePassiveBonuses,
    );
    const startHp = Math.max(1, Math.min(eff.totals.maxHp, loadedWorld.hp));
    const startMp = Math.max(0, Math.min(eff.totals.maxMp, loadedWorld.mp));

    battleIdRef.current = freshId;
    battleStatusRef.current = 'fighting';
    battleStartTimeRef.current = now;
    heroHpRef.current = startHp;
    heroMpRef.current = startMp;
    heroPosRef.current = {x: 3.1, y: 4.5, direction: 'right'};
    enemiesRef.current = spawned;
    selectedTargetIdRef.current = mainId;
    projectilesRef.current = [];
    vfxRef.current = [];
    cooldownRef.current = {};
    defenseBuffUntilRef.current = 0;
    defenseBuffPctRef.current = 0;
    worldSaveRef.current = loadedWorld;
    touchVecRef.current = {dx: 0, dy: 0};
    heroMovingRef.current = false;
    heroAnimSeqRef.current += 1;

    setBattleId(freshId);
    setBattleStatus('fighting');
    setWorldSave(loadedWorld);
    setHeroHp(startHp);
    setHeroMp(startMp);
    setHeroPos(heroPosRef.current);
    setHeroMoving(false);
    setHeroAnim('idle');
    setEnemies(spawned);
    setSelectedTargetId(mainId);
    monsterVfxRef.current?.clear();
    setBossShake(false);
    setProjectiles([]);
    setVfxEffects([]);
    setPopups([]);
    setCooldownReadyBySkillId({});
    setDefenseBuffUntil(0);
    setDefenseBuffPercent(0);
    setSummary(null);
    setLevelUpModalData(null);
    setLevelUpBannerData(null);
    setBattleLog([
      {
        id: `log-start-${Date.now()}`,
        actor: 'system',
        messageThai: `พบ ${monster.nameThai} (${monster.nameEnglish}) · LV.${monster.recommendedLevel} เปิดฉากต่อสู้!`,
        timestampMs: 0,
      },
    ]);
  }, [
    character,
    clearPendingTimeouts,
    learningProgress.earnedLearningXp,
    monster,
    questSave.totalQuestXpEarned,
    quizSave.totalQuizXpEarned,
  ]);

  // Finalize battle strictly ONCE per battleId (anti-duplicate reward protection)
  const finishBattle = useCallback(
    (outcome: 'victory' | 'defeat' | 'escaped', finalHeroHp: number, finalHeroMp: number) => {
      const currentBId = battleIdRef.current;
      if (
        battleStatusRef.current !== 'fighting' ||
        settledBattleIdsRef.current.has(currentBId)
      ) {
        return;
      }

      settledBattleIdsRef.current.add(currentBId);
      battleStatusRef.current = outcome;
      setBattleStatus(outcome);
      clearPendingTimeouts();
      projectilesRef.current = [];
      setProjectiles([]);

      // Mark remaining minions dead when main boss falls & trigger dissolve VFX
      if (outcome === 'victory') {
        for (const en of enemiesRef.current) {
          if (en.hp > 0 && !en.isMain) {
            monsterVfxRef.current?.emitDeathDissolve(en.x, en.y, en.monsterId);
          }
        }
        enemiesRef.current = enemiesRef.current.map((e) => ({
          ...e,
          hp: 0,
          phase: 'dead',
        }));
        setEnemies(enemiesRef.current);
      }

      const durationMs = Math.max(
        0,
        Math.round(performance.now() - battleStartTimeRef.current),
      );
      const prevEvalReadyCount = evaluateAllQuests(
        questSave,
        learningProgress,
        quizSave,
        worldSaveRef.current,
        combatSaveRef.current,
      ).filter((e) => e.status === 'completed').length;

      const prevCombinedXp = computeCombinedCharacterXp({
        worldXp: worldSaveRef.current.xp,
        learningXp: learningProgress.earnedLearningXp,
        quizXp: quizSave.totalQuizXpEarned,
        questXp: questSave.totalQuestXpEarned,
        combatXp: combatSaveRef.current.totalCombatXpEarned,
      });
      const prevLevel = computeCharacterProgression(
        character.classId,
        prevCombinedXp,
      ).level;

      const settled = recordBattleOutcomeAndSave({
        character,
        battleId: currentBId,
        monsterId: monster.id,
        outcome,
        heroHpRemaining: finalHeroHp,
        heroMpRemaining: finalHeroMp,
        durationMs,
        currentCombatSave: combatSaveRef.current,
        currentInventory: inventorySaveRef.current,
        currentWorldSave: worldSaveRef.current,
        currentLearningProgress: learningProgress,
        currentQuizSave: quizSave,
        currentQuestSave: questSave,
      });

      combatSaveRef.current = settled.nextCombatSave;
      inventorySaveRef.current = settled.nextInventory;
      worldSaveRef.current = settled.nextWorldSave;
      setCombatSave(settled.nextCombatSave);
      setInventorySave(settled.nextInventory);
      setWorldSave(settled.nextWorldSave);
      setHeroHp(settled.nextWorldSave.hp);
      setHeroMp(settled.nextWorldSave.mp);
      heroHpRef.current = settled.nextWorldSave.hp;
      heroMpRef.current = settled.nextWorldSave.mp;

      const nextEvalReadyCount = evaluateAllQuests(
        questSave,
        learningProgress,
        quizSave,
        settled.nextWorldSave,
        settled.nextCombatSave,
      ).filter((e) => e.status === 'completed').length;

      if (outcome === 'victory') {
        onPlayVictorySound();
        appendLog(
          'system',
          `ชัยชนะ! ปราบ ${monster.nameThai} สำเร็จ (+${settled.expEarned} EXP, +${settled.goldEarned} Gold${
            settled.droppedItemNameThai ? `, ดรอป "${settled.droppedItemNameThai}"` : ''
          })`,
        );
        if (settled.dungeonClearedId) {
          appendLog(
            'system',
            settled.isFirstDungeonClear
              ? `เคลียร์ดันเจียน "${settled.dungeonNameThai}" ครั้งแรกสำเร็จ! (บันทึกกันรับซ้ำเรียบร้อย)`
              : `เคลียร์ดันเจียน "${settled.dungeonNameThai}" สำเร็จอีกครั้ง! (เคยรับรางวัลครั้งแรกไปแล้ว)`,
          );
        }
        if (settled.leveledUp) {
          const nextCombinedXp = computeCombinedCharacterXp({
            worldXp: settled.nextWorldSave.xp,
            learningXp: learningProgress.earnedLearningXp,
            quizXp: quizSave.totalQuizXpEarned,
            questXp: questSave.totalQuestXpEarned,
            combatXp: settled.nextCombatSave.totalCombatXpEarned,
          });
          const nextProg = computeCharacterProgression(
            character.classId,
            nextCombinedXp,
          );
          const isBossMonster =
            monster.difficulty === 'Boss' ||
            monster.id === 'forest_guardian' ||
            monster.id === 'ancient_treant' ||
            monster.id === 'emerald_archon';
          const levelUpPayload: LevelUpEventData = {
            classId: character.classId,
            previousLevel: prevLevel,
            newLevel: nextProg.level,
            rankTitle: nextProg.rankTitle,
            isMaxLevel: nextProg.isMaxTier,
            xpIntoLevel: nextProg.xpIntoLevel,
            xpNeededForLevel: nextProg.xpNeededForLevel,
            xpRemainingToNext: nextProg.xpRemainingToNext,
            totalXp: nextProg.totalXp,
            source: isBossMonster ? 'boss' : 'monster',
          };
          if (isBossMonster) {
            setLevelUpModalData(levelUpPayload);
            setLevelUpBannerData(null);
          } else {
            setLevelUpBannerData(levelUpPayload);
            setLevelUpModalData(null);
          }
        }
      } else if (outcome === 'defeat') {
        onPlayDefeatSound();
        appendLog(
          'system',
          `พ่ายแพ้... ฟื้นฟู HP ปลอดภัย (${settled.nextWorldSave.hp} HP) (ไม่ได้รับรางวัล)`,
        );
      } else {
        onPlayClick();
        appendLog('system', 'ถอนตัวออกจากการต่อสู้สำเร็จ (ไม่ได้รับรางวัล)');
      }

      setSummary({
        outcome,
        expEarned: settled.expEarned,
        goldEarned: settled.goldEarned,
        droppedItemId: settled.droppedItemId,
        droppedItemNameThai: settled.droppedItemNameThai,
        bonusMaterialId: settled.bonusMaterialId,
        bonusMaterialNameThai: settled.bonusMaterialNameThai,
        bonusMaterialQty: settled.bonusMaterialQty,
        leveledUp: settled.leveledUp,
        newLevel: settled.newLevel,
        newlyReadyQuestCount: Math.max(0, nextEvalReadyCount - prevEvalReadyCount),
        duplicateBlocked: settled.duplicateBlocked,
      });
    },
    [
      appendLog,
      character,
      clearPendingTimeouts,
      learningProgress,
      monster.id,
      monster.nameThai,
      onPlayClick,
      onPlayDefeatSound,
      onPlayVictorySound,
      questSave,
      quizSave,
    ],
  );

  // Apply computed damage + status effect to one enemy entity
  const applyDamageToEnemy = useCallback(
    (enemyId: string, skill: CombatSkillDefinition, now: number) => {
      if (battleStatusRef.current !== 'fighting') return;
      const idx = enemiesRef.current.findIndex((e) => e.id === enemyId);
      if (idx === -1) return;
      const target = enemiesRef.current[idx];
      if (target.hp <= 0 || target.phase === 'dead') return;

      const dmgRes = calculateHeroAttackDamage({
        attackerAtk: effectiveStatsRef.current.totals.atk,
        defenderDef: target.def,
        skill,
      });

      const nextHp = Math.max(0, target.hp - dmgRes.totalDamage);
      const rolledStatus = nextHp > 0 ? rollMonsterStatusEffect(skill.statusEffect) : null;

      const updated: ArenaEnemyEntity = {
        ...target,
        hp: nextHp,
        phase: nextHp <= 0 ? 'dead' : target.phase,
        hitFlashUntilMs: now + 180,
        aggroed: true,
        statusType: rolledStatus ? rolledStatus.type : target.statusType,
        statusUntilMs: rolledStatus ? now + rolledStatus.durationMs : target.statusUntilMs,
        statusSpeedMultiplier: rolledStatus
          ? rolledStatus.speedMultiplier
          : target.statusSpeedMultiplier,
      };

      const nextList = [...enemiesRef.current];
      nextList[idx] = updated;
      enemiesRef.current = nextList;
      setEnemies(nextList);

      spawnPopup(
        updated.x,
        updated.y - 0.85,
        dmgRes.isCritical ? `CRIT ${dmgRes.totalDamage}!` : `${dmgRes.totalDamage}`,
        dmgRes.isCritical ? 'crit' : 'damage',
      );
      if (rolledStatus) {
        spawnPopup(
          updated.x,
          updated.y - 1.35,
          rolledStatus.type === 'freeze' ? 'FREEZE!' : 'SLOW!',
          'status',
        );
      }

      const hitColor =
        skill.vfxType === 'fireball'
          ? '#F97316'
          : skill.vfxType === 'ice_shard'
            ? '#38BDF8'
            : skill.vfxType === 'lightning'
              ? '#F5B82E'
              : skill.vfxType === 'holy_light' || skill.vfxType === 'holy_nova'
                ? '#FDE68A'
                : skill.vfxType === 'piercing_arrow'
                  ? '#38BDF8'
                  : skill.vfxType === 'power_slash' || dmgRes.isCritical
                    ? '#F5B82E'
                    : '#FFFFFF';

      spawnVfx('hit_flash', updated.x, updated.y, 150, {colorHex: hitColor});

      if (dmgRes.isCritical) {
        spawnVfx('crit_burst', updated.x, updated.y, 340, {colorHex: '#F5B82E'});
      }

      if (skill.vfxType === 'fireball') {
        spawnVfx('explosion', updated.x, updated.y, 420);
      } else if (skill.vfxType === 'ice_shard') {
        spawnVfx('frost_burst', updated.x, updated.y, 400);
      } else if (skill.vfxType === 'power_slash' || skill.vfxType === 'whirlwind') {
        spawnVfx('heavy_impact', updated.x, updated.y, 380, {
          radiusUnits: skill.vfxType === 'whirlwind' ? 2.2 : 1.7,
          colorHex: skill.vfxType === 'power_slash' ? '#F5B82E' : '#CBD5E1',
        });
      } else if (
        skill.vfxType === 'arrow' ||
        skill.vfxType === 'multi_arrow' ||
        skill.vfxType === 'piercing_arrow'
      ) {
        spawnVfx('arrow_impact', updated.x, updated.y, 210, {
          colorHex: skill.vfxType === 'piercing_arrow' ? '#38BDF8' : '#FDE68A',
        });
      }

      // Phase 4.12C: Monster Hit Sparks & Death Pixel Dissolve + Loot Burst
      if (nextHp <= 0) {
        monsterVfxRef.current?.emitDeathDissolve(updated.x, updated.y, updated.monsterId);
      } else {
        monsterVfxRef.current?.emitHit(
          updated.x,
          updated.y,
          dmgRes.isCritical,
          updated.monsterId,
        );
      }

      appendLog(
        'hero',
        `${skill.nameEnglish} โดน ${updated.nameThai} ${dmgRes.totalDamage}${
          dmgRes.isCritical ? ' (CRIT!)' : ''
        }${rolledStatus ? ` [${rolledStatus.type.toUpperCase()}]` : ''} (เหลือ ${nextHp}/${updated.maxHp})`,
      );

      // Switch target ring automatically if current target dies
      if (nextHp <= 0) {
        if (updated.isMain) {
          finishBattle('victory', heroHpRef.current, heroMpRef.current);
          return;
        }
        const fallback = findClosestLivingEnemy(
          enemiesRef.current,
          heroPosRef.current.x,
          heroPosRef.current.y,
        );
        if (fallback) {
          selectedTargetIdRef.current = fallback.id;
          setSelectedTargetId(fallback.id);
        }
      }
    },
    [appendLog, finishBattle, spawnPopup, spawnVfx],
  );

  // Get active locked target (auto-falls back to nearest living enemy)
  const getLockedTarget = useCallback((): ArenaEnemyEntity | null => {
    const chosen = enemiesRef.current.find(
      (e) => e.id === selectedTargetIdRef.current && e.hp > 0 && e.phase !== 'dead',
    );
    if (chosen) return chosen;
    const closest = findClosestLivingEnemy(
      enemiesRef.current,
      heroPosRef.current.x,
      heroPosRef.current.y,
    );
    if (closest) {
      selectedTargetIdRef.current = closest.id;
      setSelectedTargetId(closest.id);
    }
    return closest;
  }, []);

  const handleCycleTarget = useCallback(() => {
    const living = enemiesRef.current.filter((e) => e.hp > 0 && e.phase !== 'dead');
    if (living.length === 0) return;
    const curIdx = living.findIndex((e) => e.id === selectedTargetIdRef.current);
    const next = living[(curIdx + 1) % living.length];
    selectedTargetIdRef.current = next.id;
    setSelectedTargetId(next.id);
    onPlayClick();
  }, [onPlayClick]);

  // Execute Normal Attack or Class Skill (simultaneous with movement!)
  const handleUseSkill = useCallback(
    (skill: CombatSkillDefinition) => {
      if (battleStatusRef.current !== 'fighting' || heroHpRef.current <= 0) return;
      const now = performance.now();
      const readyAt = cooldownRef.current[skill.id] ?? 0;
      if (now < readyAt) return;
      if (heroMpRef.current < skill.mpCost) {
        onPlayHitSound();
        spawnPopup(heroPosRef.current.x, heroPosRef.current.y - 1.0, 'LOW MP', 'mp');
        return;
      }

      // Deduct MP & arm cooldown immediately
      const nextMp = Math.max(0, heroMpRef.current - skill.mpCost);
      heroMpRef.current = nextMp;
      setHeroMp(nextMp);

      const nextReady = now + skill.cooldownMs;
      cooldownRef.current = {...cooldownRef.current, [skill.id]: nextReady};
      setCooldownReadyBySkillId({...cooldownRef.current});

      const hero = heroPosRef.current;
      const stats = effectiveStatsRef.current.totals;
      const target = getLockedTarget();

      // Turn hero to face target (or forward facing if Heal)
      let aimX = hero.direction === 'left' ? -1 : 1;
      let aimY = 0;
      if (target && skill.delivery !== 'heal') {
        const dx = target.x - hero.x;
        const dy = target.y - hero.y;
        const len = Math.max(0.001, Math.hypot(dx, dy));
        aimX = dx / len;
        aimY = dy / len;
        const faceDir = getFacingFromVec(aimX, aimY, hero.direction);
        heroPosRef.current = {...hero, direction: faceDir};
        setHeroPos(heroPosRef.current);
      }

      const isBasicAttack = skill.id === basicAttackSkill.id;
      triggerHeroAnim(isBasicAttack ? 'attack' : 'skill', isBasicAttack ? 230 : 340);
      onPlayAttackSound();

      // Healing component (Healer Heal / Holy Light / Holy Strike / Holy Nova)
      const healAmt = calculateSkillHealAmount(skill, stats.atk);
      if (healAmt > 0) {
        const nextHp = Math.min(stats.maxHp, heroHpRef.current + healAmt);
        const gained = nextHp - heroHpRef.current;
        heroHpRef.current = nextHp;
        setHeroHp(nextHp);
        spawnPopup(
          hero.x,
          hero.y - 1.05,
          gained > 0 ? `+${gained} HP` : 'FULL HP',
          'heal',
        );
        if (skill.delivery === 'heal' || skill.vfxType === 'holy_nova') {
          spawnVfx('heal', hero.x, hero.y, 680);
        }
        if (skill.delivery === 'heal') {
          spawnVfx('holy_aura', hero.x, hero.y, 620, {
            radiusUnits: 2.2,
            colorHex: '#FDE68A',
          });
          appendLog('hero', `ใช้ ${skill.nameEnglish} ฟื้นฟู +${gained} HP`);
          return;
        }
      }

      // Sacred ground aura beneath caster (Healer offensive/nova skills)
      if (
        skill.delivery === 'heal' ||
        skill.vfxType === 'holy_nova' ||
        skill.vfxType === 'holy_light'
      ) {
        spawnVfx('holy_aura', hero.x, hero.y, 620, {
          radiusUnits: skill.vfxType === 'holy_nova' ? (skill.aoeRadius ?? 3.6) : 2.2,
          colorHex: '#FDE68A',
        });
      }

      // Elemental ground magic circle beneath caster (Mage)
      if (
        skill.vfxType === 'fireball' ||
        skill.vfxType === 'ice_shard' ||
        skill.vfxType === 'lightning'
      ) {
        spawnVfx('magic_circle', hero.x, hero.y, 560, {
          radiusUnits: 2.1,
          colorHex:
            skill.vfxType === 'fireball'
              ? '#F97316'
              : skill.vfxType === 'ice_shard'
                ? '#38BDF8'
                : '#F5B82E',
        });
      }

      // Defensive Stance buff (Warrior)
      if (skill.defenseBuffPercent && skill.defenseBuffDurationMs) {
        defenseBuffUntilRef.current = now + skill.defenseBuffDurationMs;
        defenseBuffPctRef.current = skill.defenseBuffPercent;
        setDefenseBuffUntil(defenseBuffUntilRef.current);
        setDefenseBuffPercent(skill.defenseBuffPercent);
        spawnPopup(hero.x, hero.y - 1.25, `GUARD -${skill.defenseBuffPercent}%`, 'guard');
        spawnVfx('shield', hero.x, hero.y, 500, {radiusUnits: skill.aoeRadius ?? 3.6});
      }

      const angleDeg = (Math.atan2(aimY, aimX) * 180) / Math.PI;
      const delivery = skill.delivery ?? 'melee';

      if (delivery === 'aoe_self') {
        const radius = skill.aoeRadius ?? 4.2;
        spawnVfx(
          skill.vfxType === 'holy_nova'
            ? 'holy_nova'
            : skill.vfxType === 'shield'
              ? 'shield'
              : 'whirlwind',
          hero.x,
          hero.y,
          480,
          {radiusUnits: radius},
        );
        const hits = findEnemiesInRadius(enemiesRef.current, hero.x, hero.y, radius);
        if (hits.length === 0) {
          spawnPopup(hero.x + aimX * 1.4, hero.y - 0.6, 'OUT OF RANGE', 'miss');
          return;
        }
        for (const enemy of hits) {
          applyDamageToEnemy(enemy.id, skill, now);
        }
        return;
      }

      if (delivery === 'melee') {
        const reach = skill.range ?? 4.2;
        spawnVfx(skill.vfxType === 'power_slash' ? 'power_slash' : 'slash', hero.x + aimX * 1.4, hero.y + aimY * 1.1, 260, {
          angleDeg,
        });
        const inReach = findEnemiesInRadius(enemiesRef.current, hero.x, hero.y, reach);
        if (inReach.length === 0) {
          spawnPopup(hero.x + aimX * 1.5, hero.y - 0.6, 'TOO FAR', 'miss');
          return;
        }
        const hitTarget =
          target && inReach.some((e) => e.id === target.id) ? target : inReach[0];
        applyDamageToEnemy(hitTarget.id, skill, now);
        return;
      }

      if (delivery === 'lightning') {
        if (!target) return;
        spawnVfx(skill.vfxType === 'holy_light' ? 'holy_light' : 'lightning', target.x, target.y, 380);
        applyDamageToEnemy(target.id, skill, now);
        if (skill.aoeRadius) {
          const splash = findEnemiesInRadius(enemiesRef.current, target.x, target.y, skill.aoeRadius).filter(
            (e) => e.id !== target.id,
          );
          for (const s of splash) {
            applyDamageToEnemy(s.id, skill, now);
          }
        }
        return;
      }

      // Projectile & Piercing Line delivery (Fireball, Ice Shard, Quick Shot, Multi Shot, Piercing Arrow)
      const isPierce = delivery === 'line_pierce';
      const speed = isPierce ? 17.5 : skill.vfxType === 'fireball' ? 11.5 : 14.5;
      const baseAngle = Math.atan2(aimY, aimX);
      const angles =
        skill.vfxType === 'multi_arrow'
          ? [baseAngle - 0.16, baseAngle, baseAngle + 0.16]
          : [baseAngle];

      const newProjs: ActiveProjectile[] = angles.map((ang, idx) => ({
        id: `proj-${++projSeqRef.current}-${idx}`,
        vfxType:
          skill.vfxType === 'fireball' ||
          skill.vfxType === 'ice_shard' ||
          skill.vfxType === 'piercing_arrow' ||
          skill.vfxType === 'multi_arrow' ||
          skill.vfxType === 'holy_light'
            ? skill.vfxType
            : 'arrow',
        x: hero.x + Math.cos(ang) * 0.75,
        y: hero.y + Math.sin(ang) * 0.55,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed,
        targetEnemyId: target?.id ?? null,
        pierce: isPierce,
        hitEnemyIds: new Set<string>(),
        remainingLifeMs: 1400,
        maxLifeMs: 1400,
        damageMultiplier: skill.powerMultiplier,
        skillId: skill.id,
        aoeRadius: skill.aoeRadius,
      }));
      projectilesRef.current = [...projectilesRef.current, ...newProjs];
      setProjectiles(projectilesRef.current);
    },
    [
      appendLog,
      applyDamageToEnemy,
      basicAttackSkill.id,
      getLockedTarget,
      onPlayAttackSound,
      onPlayHitSound,
      spawnPopup,
      spawnVfx,
      triggerHeroAnim,
    ],
  );

  // Real-time 60 FPS Delta-Time Simulation Loop (Hero Move, Projectiles, VFX Cleanup, Monster AI)
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dtSec = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      // Clear expired buffs
      if (defenseBuffUntilRef.current > 0 && now >= defenseBuffUntilRef.current) {
        defenseBuffUntilRef.current = 0;
        defenseBuffPctRef.current = 0;
        setDefenseBuffUntil(0);
        setDefenseBuffPercent(0);
      }

      // Auto-expire finished VFX effects so nothing ever sticks
      if (vfxRef.current.length > 0) {
        const aliveFx = vfxRef.current.filter((fx) => now - fx.createdAtMs < fx.durationMs);
        if (aliveFx.length !== vfxRef.current.length) {
          vfxRef.current = aliveFx;
          setVfxEffects(aliveFx);
        }
      }

      if (battleStatusRef.current === 'fighting' && heroHpRef.current > 0) {
        // 1. Hero simultaneous movement
        const keyVec = computeKeyboardVector(pressedKeysRef.current);
        const dx = touchVecRef.current.dx !== 0 ? touchVecRef.current.dx : keyVec.dx;
        const dy = touchVecRef.current.dy !== 0 ? touchVecRef.current.dy : keyVec.dy;
        const moveRes = moveHeroInArena(heroPosRef.current.x, heroPosRef.current.y, dx, dy, dtSec);

        if (moveRes.moved) {
          const dir = getFacingFromVec(dx, dy, heroPosRef.current.direction);
          heroPosRef.current = {x: moveRes.x, y: moveRes.y, direction: dir};
          if (now - lastWalkToggleRef.current >= 140) {
            lastWalkToggleRef.current = now;
            setWalkFrame((prev) => (prev === 0 ? 1 : 0));
          }
        }
        if (moveRes.moved !== heroMovingRef.current) {
          heroMovingRef.current = moveRes.moved;
          setHeroMoving(moveRes.moved);
        }

        // 2. Step projectiles & collision detection
        if (projectilesRef.current.length > 0) {
          const kept: ActiveProjectile[] = [];
          for (const p of projectilesRef.current) {
            const nx = p.x + p.vx * dtSec;
            const ny = p.y + p.vy * dtSec;
            const lifeLeft = p.remainingLifeMs - dtSec * 1000;
            if (
              lifeLeft <= 0 ||
              nx < -0.5 ||
              nx > ARENA_WIDTH + 0.5 ||
              ny < -0.5 ||
              ny > ARENA_HEIGHT + 0.5
            ) {
              continue;
            }

            const skillDef = classSkills.find((s) => s.id === p.skillId) ?? basicAttackSkill;
            let consumed = false;

            for (const enemy of enemiesRef.current) {
              if (enemy.hp <= 0 || enemy.phase === 'dead' || p.hitEnemyIds.has(enemy.id)) {
                continue;
              }
              const isMainBoss =
                enemy.isMain &&
                (monster.id === 'forest_guardian' ||
                  monster.id === 'ancient_treant' ||
                  monster.id === 'emerald_archon');
              const hitRadius = isMainBoss ? 1.38 : 1.05;
              if (Math.hypot(nx - enemy.x, ny - enemy.y) <= hitRadius) {
                p.hitEnemyIds.add(enemy.id);
                // Multi-shot arrows deal 1 hit per projectile so keep single-hit override
                const hitSkill =
                  skillDef.vfxType === 'multi_arrow'
                    ? {...skillDef, hitCount: 1}
                    : skillDef;
                applyDamageToEnemy(enemy.id, hitSkill, now);

                // Fireball splash explosion
                if (skillDef.vfxType === 'fireball' && p.aoeRadius) {
                  const splash = findEnemiesInRadius(enemiesRef.current, nx, ny, p.aoeRadius).filter(
                    (s) => s.id !== enemy.id,
                  );
                  for (const s of splash) {
                    applyDamageToEnemy(s.id, {...skillDef, powerMultiplier: skillDef.powerMultiplier * 0.55}, now);
                  }
                }

                if (!p.pierce) {
                  consumed = true;
                  break;
                }
              }
            }

            if (!consumed) {
              kept.push({...p, x: nx, y: ny, remainingLifeMs: lifeLeft});
            }
          }
          projectilesRef.current = kept;
        }

        // 3. Step Monster AI
        const nextEnemies: ArenaEnemyEntity[] = [];
        let heroHitTaken = false;
        for (const en of enemiesRef.current) {
          const ai = stepMonsterAi({
            enemy: en,
            heroX: heroPosRef.current.x,
            heroY: heroPosRef.current.y,
            dtSec,
            nowMs: now,
            attackPatterns: monster.attackPatterns,
          });
          nextEnemies.push(ai.enemy);

          if (ai.missedOutOfRange) {
            spawnPopup(ai.enemy.x, ai.enemy.y - 0.9, 'MISS!', 'miss');
          }

          if (ai.shouldStrikeHero && battleStatusRef.current === 'fighting' && heroHpRef.current > 0) {
            const activeBuff = defenseBuffUntilRef.current > now ? defenseBuffPctRef.current : 0;
            const dmg = calculateEnemyAttackDamage({
              monsterAtk: ai.enemy.atk,
              monsterCritBonus: ai.enemy.activePattern.critChanceBonus,
              powerMultiplier: ai.enemy.activePattern.powerMultiplier,
              heroDef: effectiveStatsRef.current.totals.def,
              defenseBuffPercent: activeBuff,
            });
            const nextHp = Math.max(0, heroHpRef.current - dmg.totalDamage);
            heroHpRef.current = nextHp;
            setHeroHp(nextHp);
            heroHitTaken = true;
            const isHeavyBossStrike =
              ai.enemy.isMain &&
              (ai.enemy.monsterId === 'forest_guardian' ||
                ai.enemy.monsterId === 'ancient_treant' ||
                ai.enemy.monsterId === 'emerald_archon') &&
              ai.enemy.activePattern.powerMultiplier >= 1.3;
            monsterVfxRef.current?.emitAttack(
              ai.enemy.x,
              ai.enemy.y,
              heroPosRef.current.x,
              heroPosRef.current.y,
              ai.enemy.monsterId,
              isHeavyBossStrike,
            );
            if (isHeavyBossStrike) {
              setBossShake(true);
              scheduleTimeout(() => setBossShake(false), 190);
            }
            spawnPopup(
              heroPosRef.current.x,
              heroPosRef.current.y - 1.0,
              dmg.isCritical ? `CRIT -${dmg.totalDamage}` : `-${dmg.totalDamage}`,
              dmg.isCritical ? 'crit' : 'damage',
            );
            appendLog(
              'monster',
              `${ai.enemy.nameThai} โจมตีสร้างความเสียหาย ${dmg.totalDamage} (เหลือ ${nextHp}/${effectiveStatsRef.current.totals.maxHp} HP)`,
            );
            if (nextHp <= 0) {
              enemiesRef.current = nextEnemies;
              setEnemies(nextEnemies);
              onPlayHitSound();
              finishBattle('defeat', 0, heroMpRef.current);
              rafId = window.requestAnimationFrame(tick);
              return;
            }
          }
        }
        enemiesRef.current = nextEnemies;

        if (heroHitTaken) {
          onPlayHitSound();
          triggerHeroAnim('hit', 220);
        }

        // Push React state at ~30 FPS for crisp visuals without choking low-end Android
        if (now - lastStatePushRef.current >= 32) {
          lastStatePushRef.current = now;
          setHeroPos({...heroPosRef.current});
          setEnemies(enemiesRef.current);
          setProjectiles([...projectilesRef.current]);
          setNowMs(now);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [
    appendLog,
    applyDamageToEnemy,
    basicAttackSkill,
    classSkills,
    finishBattle,
    monster.attackPatterns,
    monster.id,
    onPlayHitSound,
    scheduleTimeout,
    spawnPopup,
    triggerHeroAnim,
  ]);

  // Keyboard bindings (WASD / Arrows + Space/J Attack + 1/2/3 Skills + Tab Target + Escape)
  useEffect(() => {
    const moveKeys = new Set([
      'ArrowUp',
      'ArrowDown',
      'ArrowLeft',
      'ArrowRight',
      'w',
      'W',
      'a',
      'A',
      's',
      'S',
      'd',
      'D',
    ]);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (moveKeys.has(e.key)) {
        e.preventDefault();
        pressedKeysRef.current.add(e.key);
        return;
      }
      if (battleStatusRef.current !== 'fighting') return;

      if (e.key === ' ' || e.key === 'j' || e.key === 'J') {
        e.preventDefault();
        handleUseSkill(basicAttackSkill);
      } else if (e.key === '1' && activeSkills[0]) {
        e.preventDefault();
        handleUseSkill(activeSkills[0]);
      } else if (e.key === '2' && activeSkills[1]) {
        e.preventDefault();
        handleUseSkill(activeSkills[1]);
      } else if (e.key === '3' && activeSkills[2]) {
        e.preventDefault();
        handleUseSkill(activeSkills[2]);
      } else if (e.key === 'Tab') {
        e.preventDefault();
        handleCycleTarget();
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      pressedKeysRef.current.delete(e.key);
    };
    const handleBlur = () => {
      pressedKeysRef.current.clear();
      touchVecRef.current = {dx: 0, dy: 0};
      setTouchVec({dx: 0, dy: 0});
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [activeSkills, basicAttackSkill, handleCycleTarget, handleUseSkill]);

  const handleUseBattlePotion = (itemId: string) => {
    if (battleStatusRef.current !== 'fighting') return;
    const res = useConsumableItemAndSave(
      character,
      inventorySaveRef.current,
      itemId,
      heroHpRef.current,
      heroMpRef.current,
      maxHeroHp,
      maxHeroMp,
      currentCombinedXp,
    );
    if (!res.ok) {
      onPlayHitSound();
      appendLog('system', res.message);
      return;
    }

    onPlayClick();
    const hpRestored = Math.max(0, res.nextHp - heroHpRef.current);
    const mpRestored = Math.max(0, res.nextMp - heroMpRef.current);
    inventorySaveRef.current = res.nextInventory;
    setInventorySave(res.nextInventory);
    heroHpRef.current = res.nextHp;
    heroMpRef.current = res.nextMp;
    setHeroHp(res.nextHp);
    setHeroMp(res.nextMp);

    const updatedWorld = saveWorldSaveState({
      ...worldSaveRef.current,
      hp: res.nextHp,
      mp: res.nextMp,
      savedAt: new Date().toISOString(),
    });
    worldSaveRef.current = updatedWorld;
    setWorldSave(updatedWorld);

    if (hpRestored > 0) {
      spawnPopup(heroPosRef.current.x, heroPosRef.current.y - 1.1, `+${hpRestored} HP`, 'heal');
      spawnVfx('heal', heroPosRef.current.x, heroPosRef.current.y, 650);
    } else if (mpRestored > 0) {
      spawnPopup(heroPosRef.current.x, heroPosRef.current.y - 1.1, `+${mpRestored} MP`, 'mp');
    }
    appendLog('hero', res.message);
  };

  const handleEscapeBattle = () => {
    if (battleStatusRef.current !== 'fighting') return;
    finishBattle('escaped', heroHpRef.current, heroMpRef.current);
  };

  const handleRematch = () => {
    onPlayClick();
    clearPendingTimeouts();
    const now = performance.now();
    const freshId = createFreshBattleId(monster.id);
    const spawned = createEncounterEnemies(monster, now);
    const mainId = spawned[0].id;
    const loadedWorld = loadWorldSaveState(
      character,
      INITIAL_WORLD_POSITION,
      canOccupyPosition,
    );
    const startHp = Math.max(1, Math.min(maxHeroHp, loadedWorld.hp));
    const startMp = Math.max(0, Math.min(maxHeroMp, loadedWorld.mp));

    battleIdRef.current = freshId;
    battleStatusRef.current = 'fighting';
    battleStartTimeRef.current = now;
    heroHpRef.current = startHp;
    heroMpRef.current = startMp;
    heroPosRef.current = {x: 3.1, y: 4.5, direction: 'right'};
    enemiesRef.current = spawned;
    selectedTargetIdRef.current = mainId;
    projectilesRef.current = [];
    vfxRef.current = [];
    cooldownRef.current = {};
    defenseBuffUntilRef.current = 0;
    defenseBuffPctRef.current = 0;

    setBattleId(freshId);
    setBattleStatus('fighting');
    setHeroHp(startHp);
    setHeroMp(startMp);
    setHeroPos(heroPosRef.current);
    setEnemies(spawned);
    setSelectedTargetId(mainId);
    monsterVfxRef.current?.clear();
    setBossShake(false);
    setProjectiles([]);
    setVfxEffects([]);
    setPopups([]);
    setCooldownReadyBySkillId({});
    setDefenseBuffUntil(0);
    setDefenseBuffPercent(0);
    setSummary(null);
    setLevelUpModalData(null);
    setLevelUpBannerData(null);
  };

  const potionItems = useMemo(() => {
    const ids = ['pot-hp-small', 'pot-hp-medium', 'pot-mp-small', 'pot-mp-medium'];
    return ids
      .map((id) => {
        const def = getItemDefinition(id);
        const qty = inventorySave.items.find((e) => e.itemId === id)?.quantity ?? 0;
        return def ? {def, qty} : null;
      })
      .filter((x): x is {def: NonNullable<ReturnType<typeof getItemDefinition>>; qty: number} => Boolean(x))
      .filter((x) => x.qty > 0)
      .slice(0, 2);
  }, [inventorySave.items]);

  const diffStyle = DIFFICULTY_BADGE[monster.difficulty] ?? DIFFICULTY_BADGE.Easy;
  const isGuardActive = defenseBuffUntil > nowMs;
  const activeTarget =
    enemies.find((e) => e.id === selectedTargetId) ?? enemies[0];
  const dropItemDef = getItemDefinition(monster.dropItemId);

  const basicReadyAt = cooldownReadyBySkillId[basicAttackSkill.id] ?? 0;
  const basicCdLeft = Math.max(0, basicReadyAt - nowMs);
  const basicCdPct =
    basicCdLeft > 0 ? Math.min(100, Math.round((basicCdLeft / basicAttackSkill.cooldownMs) * 100)) : 0;

  return (
    <section
      aria-label={`Action RPG Combat กับ ${monster.nameThai}`}
      className="h-[100dvh] w-full flex flex-col bg-[#080B18] overflow-hidden select-none pl-[max(0.25rem,var(--safe-left))] pr-[max(0.25rem,var(--safe-right))] pt-[max(0.25rem,var(--safe-top))] pb-[max(0.25rem,var(--safe-bottom))]"
    >
      {/* Compact Top Header */}
      <header className="relative z-40 hud-bar-surface px-2 py-1 sm:px-3 sm:py-1.5 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-pixel text-[11px] sm:text-xs text-[#F5B82E] truncate">
                {monster.nameThai}
              </span>
              <span
                className="font-pixel text-[9px] px-1 py-0.5 border shrink-0"
                style={{
                  borderColor: diffStyle.border,
                  color: diffStyle.text,
                  backgroundColor: diffStyle.bg,
                }}
              >
                {monster.difficulty}
              </span>
            </div>
            <div className="text-[10px] text-[#C8D0F0] flex items-center gap-2 tabular-nums">
              <span className="truncate">
                {character.callsign} · ATK {effectiveStats.totals.atk} · DEF{' '}
                {effectiveStats.totals.def}
              </span>
              <span className="hidden sm:inline-flex items-center gap-0.5 text-[#FDE68A] font-pixel text-[9px]">
                <PixelCoinIcon className="w-3 h-3 shrink-0" />
                {playerGold}G
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setLogOpen((p) => !p)}
            aria-label="เปิด/ปิด Battle Log"
            className="inline-flex items-center gap-1 px-2.5 min-h-[38px] bg-[#161B36] hover:bg-[#222A54] border border-[#4B5896] text-[10px] font-pixel text-[#C8D0F0] cursor-pointer"
          >
            <ScrollText className="w-3.5 h-3.5 text-[#38BDF8]" />
            <span className="hidden sm:inline">LOG</span>
          </button>

          {battleStatus === 'fighting' ? (
            <button
              type="button"
              onClick={handleEscapeBattle}
              className="pixel-btn-secondary inline-flex items-center gap-1 px-2.5 min-h-[38px] text-[11px] font-bold text-[#FDE68A] cursor-pointer"
            >
              <Footprints className="w-3.5 h-3.5 text-[#F5B82E] shrink-0" />
              <span>Escape</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onPlayClick();
                onBackToWorld();
              }}
              className="pixel-btn-primary inline-flex items-center gap-1 px-2.5 min-h-[38px] text-[11px] font-bold cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              <span>World</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Full-Screen Interactive Action Arena */}
      <div
        className={`relative isolate flex-1 min-h-0 overflow-hidden bg-gradient-to-b ${getZoneBackdropClass(
          monster.id,
        )} ${bossShake ? 'boss-arena-shake' : ''} border-x-2 border-b-2 border-[#2C3668]`}
      >
        {/* Subtle Pixel Ground Tile Grid Texture */}
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />

        {/* Ground-plane Skill VFX Layer (Magic Circles, Holy Auras, Heavy Impacts) */}
        <CombatVfxLayer projectiles={[]} effects={vfxEffects} layer="ground" />

        {/* Top-Left: Live Compact Player Status Panel */}
        <div className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 z-30 flex flex-col gap-1">
          <PlayerStatusPanel
            level={effectiveStats.base.level}
            hp={heroHp}
            maxHp={maxHeroHp}
            mp={heroMp}
            maxMp={maxHeroMp}
            classBadge={character.englishName.toUpperCase()}
          />
          {isGuardActive && (
            <div className="inline-flex items-center gap-1 self-start px-2 py-0.5 bg-[#0F2B23]/92 border border-[#2EE59D] font-pixel text-[9px] text-[#A7F3D0] tabular-nums">
              <Shield className="w-3 h-3 text-[#2EE59D]" />
              <span>
                GUARD -{defenseBuffPercent}% ({((defenseBuffUntil - nowMs) / 1000).toFixed(1)}s)
              </span>
            </div>
          )}
        </div>

        {/* Top-Center: Boss Attack Warning Banner (when a Boss telegraphs) */}
        {enemies.some(
          (en) =>
            en.isMain &&
            (en.monsterId === 'forest_guardian' ||
              en.monsterId === 'ancient_treant' ||
              en.monsterId === 'emerald_archon') &&
            en.phase === 'telegraph' &&
            en.hp > 0,
        ) && (
          <div
            role="alert"
            className="boss-warn-pulse absolute top-2 left-1/2 -translate-x-1/2 z-40 px-3 py-1.5 bg-[#450A14]/95 border-2 border-[#F5B82E] shadow-xl flex items-center gap-1.5 pointer-events-none whitespace-nowrap"
          >
            <AlertTriangle className="w-4 h-4 text-[#FDE68A] shrink-0" />
            <span className="font-pixel text-[10px] sm:text-xs text-[#FEF08A] tracking-wider">
              BOSS ATTACK! หลบด่วน!
            </span>
          </div>
        )}

        {/* Top-Right: Selected Target Monster HP Card */}
        {activeTarget && (
          <div className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 z-30 w-[166px] sm:w-[218px] p-1.5 sm:p-2 bg-[#0B0E1D]/90 border-2 border-[#FB7185] shadow-lg">
            <div className="flex items-center justify-between gap-1 text-[10px] mb-1">
              <span className="font-bold text-white truncate">
                {activeTarget.nameThai}
              </span>
              <span className="font-pixel text-[8px] px-1 py-0.5 bg-[#26121A] border border-[#FB7185]/70 text-[#FECACA] shrink-0">
                {activeTarget.isMain ? 'MAIN' : 'MINION'}
              </span>
            </div>
            <SmoothVitalBar
              label="HP"
              current={activeTarget.hp}
              max={activeTarget.maxHp}
              colorClass="bg-[#FB7185]"
              highlightClass="bg-[#FECDD3]"
              ghostClass="bg-[#FDE68A]"
              labelColorClass="text-[#FDA4AF]"
              healFlashClass="bg-[#FFFFFF]/30"
              barHeightClass="h-2.5 sm:h-3"
            />
            {(activeTarget.statusType || activeTarget.phase === 'telegraph') && (
              <div className="flex items-center gap-1 mt-1">
                {activeTarget.statusType && (
                  <span
                    className={`font-pixel text-[8px] px-1 py-0.5 border ${
                      activeTarget.statusType === 'freeze'
                        ? 'bg-[#0C2D48] border-[#7DD3FC] text-[#E0F2FE]'
                        : 'bg-[#0F273B] border-[#38BDF8] text-[#BAE6FD]'
                    }`}
                  >
                    {activeTarget.statusType.toUpperCase()}
                  </span>
                )}
                {activeTarget.phase === 'telegraph' && activeTarget.hp > 0 && (
                  <span className="font-pixel text-[8px] px-1 py-0.5 bg-[#3B1218] border border-[#F5B82E] text-[#FDE68A]">
                    ATTACKING!
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        {/* Collapsible Battle Log Drawer */}
        {logOpen && (
          <aside className="absolute top-[64px] right-1.5 sm:right-2 z-40 w-[240px] sm:w-[290px] max-h-[160px] bg-[#0B0E1D]/95 border-2 border-[#4B5896] p-2 shadow-2xl flex flex-col">
            <div className="flex items-center justify-between pb-1 border-b border-[#252D57]">
              <span className="font-pixel text-[9px] text-[#F5B82E]">
                BATTLE LOG (W:{combatSave.totalBattlesWon} L:{combatSave.totalBattlesLost})
              </span>
              <button
                type="button"
                onClick={() => setLogOpen(false)}
                className="text-[#C8D0F0] hover:text-white cursor-pointer"
                aria-label="ปิด Battle Log"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <ul className="overflow-y-auto modal-scroll-safe space-y-1 mt-1 text-[10px] leading-snug">
              {battleLog.map((e) => (
                <li
                  key={e.id}
                  className={
                    e.actor === 'hero'
                      ? 'text-[#BAE6FD]'
                      : e.actor === 'monster'
                        ? 'text-[#FECACA]'
                        : 'text-[#FDE68A]'
                  }
                >
                  {e.messageThai}
                </li>
              ))}
            </ul>
          </aside>
        )}

        {/* Arena Entities Layer: Enemies */}
        {enemies.map((en) => {
              const isSelected = en.id === selectedTargetId && en.hp > 0;
              const isHit = nowMs < en.hitFlashUntilMs;
              const isAttacking = nowMs < en.attackAnimUntilMs;
              const isTelegraphing = en.phase === 'telegraph' && en.hp > 0;
              const isBossSize =
                en.isMain &&
                (en.monsterId === 'forest_guardian' ||
                  en.monsterId === 'ancient_treant' ||
                  en.monsterId === 'emerald_archon');
              const telegraphDur = Math.max(1, en.phaseEndMs - en.phaseStartMs);
              const telegraphProgress = isTelegraphing
                ? Math.max(0, Math.min(1, (nowMs - en.phaseStartMs) / telegraphDur))
                : 0;
              const spriteSizeClass = isBossSize
                ? 'w-24 h-24 sm:w-28 sm:h-28'
                : en.monsterId === 'wolf'
                  ? 'w-[70px] h-[56px] sm:w-20 sm:h-16'
                  : en.monsterId === 'skeleton'
                    ? 'w-14 h-[63px] sm:w-16 sm:h-[72px]'
                    : 'w-14 h-14 sm:w-16 sm:h-16';
              const resolvedAnimState =
                en.hp <= 0
                  ? 'dead'
                  : isHit
                    ? 'hit'
                    : isTelegraphing
                      ? 'telegraph'
                      : isAttacking
                        ? 'attack'
                        : en.phase === 'walk'
                          ? 'walk'
                          : 'idle';
              return (
                <button
                  key={en.id}
                  type="button"
                  disabled={en.hp <= 0}
                  onClick={() => {
                    if (en.hp <= 0) return;
                    selectedTargetIdRef.current = en.id;
                    setSelectedTargetId(en.id);
                    onPlayClick();
                  }}
                  aria-label={`เลือกเป้าหมาย ${en.nameThai}`}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer disabled:cursor-default focus:outline-none"
                  style={{
                    left: `${(en.x / ARENA_WIDTH) * 100}%`,
                    top: `${(en.y / ARENA_HEIGHT) * 100}%`,
                    zIndex: 4 + Math.min(14, Math.max(0, Math.round((en.y / ARENA_HEIGHT) * 14))),
                  }}
                >
                  {/* Overhead Mini HP Bar */}
                  {en.hp > 0 && (
                    <div className="mb-1 flex flex-col items-center gap-0.5 pointer-events-none">
                      {en.statusType && (
                        <span className="font-pixel text-[7px] px-1 bg-[#0C2D48]/95 border border-[#7DD3FC] text-[#E0F2FE]">
                          {en.statusType === 'freeze' ? 'FREEZE' : 'SLOW'}
                        </span>
                      )}
                      <div className={`${isBossSize ? 'w-18 sm:w-22 h-2' : 'w-11 sm:w-14 h-1.5'} bg-[#060914] border border-[#323C6B] p-[0.5px]`}>
                        <div
                          className="h-full bg-[#FB7185] transition-[width] duration-150"
                          style={{
                            width: `${Math.max(0, Math.min(100, (en.hp / en.maxHp) * 100))}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Target Lock Ring */}
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className={`absolute bottom-0 ${
                        isBossSize ? 'w-24 h-8 sm:w-28 sm:h-9' : 'w-14 h-5 sm:w-16 sm:h-6'
                      } rounded-full border-2 border-[#F5B82E] bg-[#F5B82E]/15 pointer-events-none`}
                    />
                  )}

                  {/* Ground Danger Zone Telegraph (Enhanced for Forest Guardian Boss) */}
                  {isTelegraphing && (
                    isBossSize ? (
                      <div
                        aria-hidden="true"
                        className="boss-danger-zone-ring absolute -bottom-3 w-36 h-16 sm:w-44 sm:h-20 rounded-full border-2 border-[#EF4444] bg-[#EF4444]/18 pointer-events-none flex items-center justify-center overflow-hidden"
                      >
                        <div
                          className="rounded-full bg-[#EF4444]/40 border border-[#F5B82E]"
                          style={{
                            width: `${Math.round(25 + telegraphProgress * 75)}%`,
                            height: `${Math.round(25 + telegraphProgress * 75)}%`,
                          }}
                        />
                      </div>
                    ) : (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0 w-20 h-8 rounded-full border-2 border-[#EF4444] bg-[#EF4444]/18 pointer-events-none"
                      />
                    )
                  )}

                  <div className={`relative ${spriteSizeClass}`}>
                    <MonsterPixelSprite
                      monsterId={en.monsterId}
                      className="w-full h-full"
                      isTelegraphing={isTelegraphing}
                      isHit={isHit}
                      isDefeated={en.hp <= 0}
                      isChasing={en.aggroed && en.phase === 'walk'}
                      animState={resolvedAnimState}
                      facing={en.facing}
                      statusEffect={en.statusType}
                      frameElapsedMs={nowMs}
                      telegraphProgress={telegraphProgress}
                    />
                  </div>
                </button>
              );
        })}

        {/* Arena Entities Layer: Player Hero */}
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none will-change-transform"
          style={{
            left: `${(heroPos.x / ARENA_WIDTH) * 100}%`,
            top: `${(heroPos.y / ARENA_HEIGHT) * 100}%`,
            zIndex: 4 + Math.min(14, Math.max(0, Math.round((heroPos.y / ARENA_HEIGHT) * 14))) + 1,
          }}
        >
          {/* Grounded 2.5D Pixel Contact Shadow (stays planted while hero breathes/attacks/dies) */}
          <PixelGroundShadow
            widthPx={38}
            heightPx={12}
            opacity={0.54}
            className="absolute bottom-[1px] left-1/2 -translate-x-1/2"
          />
          {isGuardActive && (
            <span
              aria-hidden="true"
              className="vfx-guard-aura absolute -inset-1.5 rounded-full border-2 border-[#2EE59D] bg-[#2EE59D]/14"
            />
          )}
          <div
            className={`relative w-12 h-12 sm:w-16 sm:h-16 ${
              heroHp > 0 && heroAnim === 'idle' && !heroMoving ? 'pixel-sprite-idle' : ''
            }`}
          >
            <TopDownPlayerSprite
              classId={character.classId}
              direction={heroPos.direction}
              walkFrame={walkFrame}
              showShadow={false}
              animState={
                heroHp <= 0
                  ? 'death'
                  : heroAnim === 'hit'
                    ? 'hit'
                    : heroAnim === 'skill'
                      ? 'skill'
                      : heroAnim === 'attack'
                        ? 'attack'
                        : heroMoving
                          ? 'walk'
                          : 'idle'
              }
            />
          </div>
        </div>

        {/* Active Projectiles & Aerial Skill VFX Layer */}
        <CombatVfxLayer projectiles={projectiles} effects={vfxEffects} layer="air" />

        {/* Phase 4.12C: Balanced Monster VFX & Death Pixel Dissolve Canvas */}
        <MonsterVfxCanvas ref={monsterVfxRef} />

        {/* Floating Damage, Critical, Status, Heal & Miss Popups */}
        <div className="pointer-events-none absolute inset-0 z-[28] overflow-hidden">
          {popups.map((p) => (
            <div
              key={p.id}
              className={`${
                p.tone === 'crit' ? 'combat-crit-float' : 'combat-damage-float'
              } absolute font-pixel whitespace-nowrap [text-shadow:1px_1px_0_#000,-1px_-1px_0_#000,1px_-1px_0_#000,-1px_1px_0_#000] ${
                p.tone === 'crit'
                  ? 'px-1.5 py-0.5 bg-[#2B1704]/90 border border-[#F5B82E] text-sm sm:text-base text-[#FEF08A] font-bold'
                  : p.tone === 'heal'
                    ? 'text-xs sm:text-sm text-[#2EE59D]'
                    : p.tone === 'mp'
                      ? 'text-xs text-[#38BDF8]'
                      : p.tone === 'status'
                        ? 'text-[10px] sm:text-xs text-[#7DD3FC]'
                        : p.tone === 'guard'
                          ? 'text-[10px] text-[#A7F3D0]'
                          : p.tone === 'miss'
                            ? 'text-[10px] text-[#CBD5E1]'
                            : 'text-xs sm:text-sm text-white'
              }`}
              style={{
                left: `${(p.x / ARENA_WIDTH) * 100}%`,
                top: `${(p.y / ARENA_HEIGHT) * 100}%`,
                marginLeft: `${p.offsetX}px`,
              }}
            >
              {p.text}
            </div>
          ))}
        </div>

        {/* Bottom-Left: Multi-Touch Virtual Joystick */}
        <div className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 z-30">
          <VirtualControls
            variant="landscape-overlay"
            activeVector={touchVec}
            onVectorChange={handleTouchVecChange}
            onResetPosition={noop}
            coords={ARENA_ZERO_COORDS}
            zoneLabel={monster.zoneNameThai}
            isMoving={heroMoving}
            locked={battleStatus !== 'fighting'}
            nearbyNpc={null}
            onTalkNpc={noop}
            talkedCount={0}
            totalNpcCount={0}
          />
        </div>

        {/* Bottom-Right: Thumb-Friendly Attack + Class Skill Buttons + Potions + Target */}
        <div className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3 z-30 flex flex-col items-end gap-1.5">
          {/* Quick Potions + Target Switch Strip */}
          <div className="flex items-center gap-1.5">
            {potionItems.map(({def, qty}) => {
              const isHp = def.category === 'hp_potion';
              const isFull = isHp ? heroHp >= maxHeroHp : heroMp >= maxHeroMp;
              const disabled = battleStatus !== 'fighting' || qty <= 0 || isFull;
              return (
                <button
                  key={def.id}
                  type="button"
                  disabled={disabled}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    if (!disabled) {
                      e.preventDefault();
                      handleUseBattlePotion(def.id);
                    }
                  }}
                  onClick={() => handleUseBattlePotion(def.id)}
                  className={`inline-flex items-center gap-1 px-2.5 min-h-[42px] border text-[9px] font-pixel tabular-nums transition-transform ${
                    disabled
                      ? 'bg-[#0B0E1D]/78 border-[#252E56] text-[#6471A8] cursor-not-allowed'
                      : 'bg-[#121936]/96 border-[#2EE59D] text-[#A7F3D0] cursor-pointer active:scale-95'
                  }`}
                >
                  <ItemPixelSprite iconType={def.iconType} className="w-4 h-4 shrink-0" />
                  <span>{isHp ? 'HP' : 'MP'}</span>
                  <span className="text-[#FDE68A]">x{qty}</span>
                </button>
              );
            })}

            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.preventDefault();
                handleCycleTarget();
              }}
              onClick={handleCycleTarget}
              disabled={battleStatus !== 'fighting'}
              aria-label="สลับเป้าหมายมอนสเตอร์"
              className="inline-flex items-center gap-1 px-2.5 min-h-[42px] bg-[#161B36]/96 border-2 border-[#FB7185] text-[#FECACA] font-pixel text-[9px] cursor-pointer active:scale-95 transition-transform"
            >
              <Crosshair className="w-3.5 h-3.5 shrink-0" />
              <span>TARGET</span>
            </button>
          </div>

          {/* Class Skill Buttons Row + Primary ATTACK Button */}
          <div className="flex items-end gap-1.5 sm:gap-2">
            {/* Skill Buttons */}
            <div className="flex items-center gap-1.5">
              {activeSkills.map((skill, idx) => {
                const readyAt = cooldownReadyBySkillId[skill.id] ?? 0;
                const cdLeft = Math.max(0, readyAt - nowMs);
                const onCd = cdLeft > 0;
                const lowMp = heroMp < skill.mpCost;
                const disabled = battleStatus !== 'fighting' || onCd || lowMp;
                const cdPct = onCd
                  ? Math.min(100, Math.round((cdLeft / skill.cooldownMs) * 100))
                  : 0;

                return (
                  <button
                    key={skill.id}
                    type="button"
                    disabled={disabled}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      if (!disabled) {
                        e.preventDefault();
                        handleUseSkill(skill);
                      }
                    }}
                    aria-label={`ใช้สกิล ${skill.nameEnglish} (${skill.mpCost} MP)`}
                    className={`relative w-[62px] sm:w-[74px] h-[62px] sm:h-[70px] border-2 flex flex-col items-center justify-center p-1 overflow-hidden transition-transform touch-manipulation ${
                      disabled
                        ? 'bg-[#0D1021]/92 border-[#2A335C] text-[#7D89B8] cursor-not-allowed opacity-90'
                        : 'bg-[#171F42]/96 border-[#53609E] hover:border-[#F5B82E] text-white cursor-pointer active:scale-95 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_4px_10px_rgba(0,0,0,0.45)]'
                    }`}
                    style={
                      !disabled ? {borderColor: skill.accentHex} : undefined
                    }
                  >
                    {onCd && (
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 origin-bottom bg-[#070914]/82 pointer-events-none will-change-transform"
                        style={{transform: `scaleY(${cdPct / 100})`}}
                      />
                    )}
                    <span className="absolute top-0.5 left-1 font-pixel text-[8px] text-[#9AA6D6]">
                      {idx + 1}
                    </span>
                    <PixelSkillIcon vfxType={skill.vfxType} className="w-5 h-5 sm:w-6 sm:h-6 relative z-10" />
                    <span className="relative z-10 font-pixel text-[7.5px] sm:text-[8.5px] leading-tight text-center truncate w-full mt-0.5">
                      {skill.nameEnglish.split(' ')[0]}
                    </span>
                    <span
                      className={`relative z-10 font-pixel text-[8px] leading-none tabular-nums mt-0.5 ${
                        onCd
                          ? 'text-[#FDE68A]'
                          : lowMp
                            ? 'text-[#EF4444]'
                            : 'text-[#60A5FA]'
                      }`}
                    >
                      {onCd ? `${(cdLeft / 1000).toFixed(1)}s` : `${skill.mpCost}MP`}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Large Primary ATTACK Button */}
            <button
              type="button"
              disabled={battleStatus !== 'fighting' || basicCdLeft > 0}
              onPointerDown={(e) => {
                e.stopPropagation();
                if (battleStatus === 'fighting' && basicCdLeft <= 0) {
                  e.preventDefault();
                  handleUseSkill(basicAttackSkill);
                }
              }}
              aria-label={`โจมตีปกติ ${basicAttackSkill.nameEnglish}`}
              className={`relative w-[76px] h-[76px] sm:w-[88px] sm:h-[88px] rounded-full border-[3px] flex flex-col items-center justify-center overflow-hidden shadow-2xl touch-manipulation transition-transform ${
                battleStatus !== 'fighting' || basicCdLeft > 0
                  ? 'bg-[#2C2418]/90 border-[#7A520B] text-[#C8B288] cursor-not-allowed'
                  : 'bg-[#F5B82E] border-[#FFF3C4] text-[#0D1021] cursor-pointer active:scale-92'
              }`}
            >
              {basicCdLeft > 0 && (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 origin-bottom bg-[#0D1021]/64 pointer-events-none will-change-transform"
                  style={{transform: `scaleY(${basicCdPct / 100})`}}
                />
              )}
              <PixelSkillIcon vfxType={basicAttackSkill.vfxType} className="w-7 h-7 sm:w-8 sm:h-8 relative z-10" />
              <span className="relative z-10 font-pixel text-[9px] sm:text-[10px] font-bold leading-none mt-0.5">
                {basicCdLeft > 0 ? `${(basicCdLeft / 1000).toFixed(1)}s` : 'ATTACK'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Battle End Result Overlay (Preserves Exact Existing Rewards / Defeat / Escape Flow) */}
      {summary && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="สรุปผลการต่อสู้"
          className="fixed inset-0 z-50 bg-[#070914]/82 flex items-center justify-center p-3 sm:p-6 safe-inset-hud"
        >
          <div className="pixel-frame-gold max-w-md w-full bg-[#12162F] p-4 sm:p-6 space-y-4 modal-scroll-safe max-h-[92dvh] overflow-y-auto">
            <div className="flex items-center gap-3 pb-3 border-b border-[#252D57]">
              <div
                className={`w-12 h-12 border-2 flex items-center justify-center shrink-0 ${
                  summary.outcome === 'victory'
                    ? 'bg-[#0F2B23] border-[#2EE59D]'
                    : summary.outcome === 'defeat'
                      ? 'bg-[#2A1215] border-[#EF4444]'
                      : 'bg-[#1D244B] border-[#F5B82E]'
                }`}
              >
                {summary.outcome === 'victory' ? (
                  <Sparkles className="w-6 h-6 text-[#2EE59D]" />
                ) : summary.outcome === 'defeat' ? (
                  <AlertTriangle className="w-6 h-6 text-[#EF4444]" />
                ) : (
                  <Footprints className="w-6 h-6 text-[#F5B82E]" />
                )}
              </div>
              <div>
                <p className="font-pixel text-[10px] text-[#9AA6D6] uppercase">
                  BATTLE RESULT · {monster.nameEnglish}
                </p>
                <h2
                  className={`font-pixel text-lg sm:text-xl ${
                    summary.outcome === 'victory'
                      ? 'text-[#2EE59D]'
                      : summary.outcome === 'defeat'
                        ? 'text-[#FB7185]'
                        : 'text-[#F5B82E]'
                  }`}
                >
                  {summary.outcome === 'victory'
                    ? 'VICTORY! ชนะการต่อสู้'
                    : summary.outcome === 'defeat'
                      ? 'DEFEAT! พ่ายแพ้'
                      : 'ESCAPED! ถอนตัวสำเร็จ'}
                </h2>
              </div>
            </div>

            {summary.outcome === 'victory' ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2.5 text-center">
                  <div className="p-2.5 bg-[#0D1021] border border-[#38BDF8]">
                    <div className="font-pixel text-[10px] text-[#38BDF8] inline-flex items-center gap-1">
                      <Zap className="w-3 h-3" />
                      <span>EXP GAINED</span>
                    </div>
                    <div className="font-pixel text-base text-white tabular-nums mt-0.5">
                      +{summary.expEarned}
                    </div>
                  </div>
                  <div className="p-2.5 bg-[#0D1021] border border-[#F5B82E]">
                    <div className="font-pixel text-[10px] text-[#F5B82E] inline-flex items-center gap-1">
                      <Coins className="w-3 h-3" />
                      <span>GOLD GAINED</span>
                    </div>
                    <div className="font-pixel text-base text-[#FDE68A] tabular-nums mt-0.5">
                      +{summary.goldEarned} G
                    </div>
                  </div>
                </div>

                {summary.droppedItemId && (
                  <div className="p-2.5 bg-[#0F2B23] border border-[#2EE59D] flex items-center gap-3">
                    {dropItemDef && (
                      <ItemPixelSprite
                        iconType={
                          getItemDefinition(summary.droppedItemId)?.iconType ??
                          dropItemDef.iconType
                        }
                        className="w-8 h-8 shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <div className="font-pixel text-[10px] text-[#2EE59D]">
                        ITEM DROP · ส่งเข้า INVENTORY แล้ว
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-white truncate">
                        {summary.droppedItemNameThai}
                      </div>
                    </div>
                  </div>
                )}

                {summary.bonusMaterialId && (summary.bonusMaterialQty ?? 0) > 0 && (
                  <div className="p-2.5 bg-[#23150C] border border-[#F97316] flex items-center gap-3">
                    <ItemPixelSprite
                      iconType={
                        getItemDefinition(summary.bonusMaterialId)?.iconType ??
                        'forge_stone'
                      }
                      className="w-8 h-8 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-pixel text-[10px] text-[#F97316]">
                        FORGE MATERIAL · วัตถุดิบตีบวก
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-[#FED7AA] truncate tabular-nums">
                        {summary.bonusMaterialNameThai} x{summary.bonusMaterialQty}
                      </div>
                    </div>
                  </div>
                )}

                {summary.leveledUp && (
                  <div className="p-2.5 bg-[#2A2112] border border-[#F5B82E] text-xs font-bold text-[#FDE68A]">
                    เลื่อนระดับเป็น LV.{summary.newLevel}! พลัง HP/MP ฟื้นฟูเต็ม 100% แล้ว
                  </div>
                )}

                {summary.newlyReadyQuestCount > 0 && (
                  <div className="p-2.5 bg-[#1D1838] border border-[#A78BFA] flex items-center justify-between gap-2 text-xs text-[#DDD6FE]">
                    <span>
                      มีภารกิจกิลด์พร้อมส่งรับรางวัล +{summary.newlyReadyQuestCount} รายการ!
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onPlayClick();
                        onOpenQuestBoard();
                      }}
                      className="font-pixel text-[10px] text-[#2EE59D] hover:underline shrink-0 cursor-pointer"
                    >
                      เปิด Quest Board
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-3 bg-[#0D1021] border border-[#344075] text-xs sm:text-sm text-[#C8D0F0] space-y-1.5">
                {summary.outcome === 'defeat' ? (
                  <>
                    <p className="text-[#FECACA] font-semibold">
                      HP ของคุณลดเหลือ 0 — ไม่ได้รับ EXP, Gold หรือไอเทมดรอป
                    </p>
                    <p>
                      หน่วยกู้ภัยหมู่บ้านช่วยฟื้นฟูพลังชีวิตอย่างปลอดภัยเป็น{' '}
                      <strong className="text-[#2EE59D] tabular-nums">
                        {heroHp}/{maxHeroHp} HP
                      </strong>{' '}
                      แล้ว
                    </p>
                  </>
                ) : (
                  <p>
                    คุณถอนตัวออกจากการต่อสู้โดยปลอดภัย (ไม่ได้รับรางวัล EXP / Gold /
                    ไอเทมดรอป)
                  </p>
                )}
              </div>
            )}

            {/* Quick Monster Switcher */}
            {onSelectMonster && (
              <div className="grid grid-cols-5 gap-1">
                {MONSTERS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      onPlayClick();
                      onSelectMonster(m.id);
                    }}
                    className={`p-1 border text-center cursor-pointer ${
                      m.id === monster.id
                        ? 'bg-[#222B59] border-[#F5B82E] text-white'
                        : 'bg-[#0D1021] border-[#2C3668] text-[#C8D0F0]'
                    }`}
                  >
                    <MonsterPixelSprite monsterId={m.id} className="w-6 h-6 mx-auto" />
                    <span className="block font-pixel text-[7px] truncate">{m.nameEnglish}</span>
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <button
                type="button"
                onClick={handleRematch}
                className="pixel-btn-secondary flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer"
              >
                <RefreshCw className="w-4 h-4 text-[#F5B82E] shrink-0" />
                <span>ท้าสู้ {monster.nameEnglish} อีกครั้ง</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onPlayClick();
                  onBackToWorld();
                }}
                className="pixel-btn-primary flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>กลับสู่ Pixel World</span>
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Level Up Reward Modal (Boss victories, shown cleanly above victory summary) */}
      {levelUpModalData && (
        <LevelUpRewardModal
          data={levelUpModalData}
          onClose={() => {
            onPlayClick();
            setLevelUpModalData(null);
          }}
        />
      )}
      {/* Lightweight Level Up Banner (Normal monster victories) */}
      {levelUpBannerData && (
        <LevelUpToastBanner
          data={levelUpBannerData}
          onDismiss={() => setLevelUpBannerData(null)}
        />
      )}
    </section>
  );
}
