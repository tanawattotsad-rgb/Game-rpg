import {
  AlertTriangle,
  ArrowLeft,
  Backpack,
  Coins,
  Flame,
  Footprints,
  Heart,
  RefreshCw,
  ScrollText,
  Shield,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  calculateEnemyAttackDamage,
  calculateHeroAttackDamage,
  calculateSkillHealAmount,
  getMonsterById,
  getSkillsForClass,
  MONSTERS,
} from '../../data/combatData';
import {getItemDefinition} from '../../data/itemData';
import {CHARACTER_CLASSES} from '../../data/landingData';
import {evaluateAllQuests} from '../../data/questData';
import {canOccupyPosition, INITIAL_WORLD_POSITION} from '../../data/worldMapData';
import type {
  BattleLogEntry,
  BattleStatus,
  CombatSaveData,
  CombatSkillDefinition,
  EnemyAiPhase,
  EnemyAttackPattern,
  InventorySaveData,
  MonsterId,
  SavedCharacterRecord,
  WorldSaveData,
} from '../../types/rpg';
import {computeEffectiveCharacterStats} from '../../utils/characterProgression';
import {
  computeCombinedCharacterXp,
  computePlayerGold,
  loadCombatSaveState,
  loadInventorySaveState,
  loadLearningProgress,
  loadQuestSaveState,
  loadQuizSaveState,
  loadShopSaveState,
  loadWorldSaveState,
  recordBattleOutcomeAndSave,
  saveWorldSaveState,
  syncQuestRewardsToInventory,
  useConsumableItemAndSave,
} from '../../utils/storage';
import {ItemPixelSprite} from '../inventory/ItemPixelSprite';
import {PixelCoinIcon} from '../quest/QuestIconSprite';
import {TopDownPlayerSprite} from '../world/PixelWorldSprites';
import {MonsterPixelSprite} from './MonsterPixelSprite';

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
  target: 'hero' | 'monster';
  text: string;
  tone: 'damage' | 'crit' | 'heal' | 'mp' | 'guard';
  offsetX: number;
}

interface BattleSummaryState {
  outcome: 'victory' | 'defeat' | 'escaped';
  expEarned: number;
  goldEarned: number;
  droppedItemId: string | null;
  droppedItemNameThai: string | null;
  leveledUp: boolean;
  newLevel: number;
  newlyReadyQuestCount: number;
  duplicateBlocked: boolean;
}

function createFreshBattleId(monsterId: MonsterId): string {
  return `battle-${monsterId}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const DIFFICULTY_BADGE: Record<string, {border: string; text: string; bg: string}> = {
  Easy: {border: '#2EE59D', text: '#A7F3D0', bg: '#0F2B23'},
  Normal: {border: '#38BDF8', text: '#BAE6FD', bg: '#0E243D'},
  Hard: {border: '#A78BFA', text: '#DDD6FE', bg: '#231942'},
  Boss: {border: '#F5B82E', text: '#FDE68A', bg: '#2B200B'},
};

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
  const classInfo =
    CHARACTER_CLASSES.find((c) => c.id === character.classId) ?? CHARACTER_CLASSES[0];
  const classSkills = useMemo(
    () => getSkillsForClass(character.classId),
    [character.classId],
  );

  // Saved RPG State Integration (zero duplicate EXP / Gold / Inventory / HP / MP)
  const [learningProgress] = useState(() => loadLearningProgress(character));
  const [quizSave] = useState(() => loadQuizSaveState(character));
  const [questSave] = useState(() => loadQuestSaveState(character));
  const [shopSave] = useState(() => loadShopSaveState(character));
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
      ),
    [character.classId, currentCombinedXp, inventorySave.equipped],
  );

  const maxHeroHp = effectiveStats.totals.maxHp;
  const maxHeroMp = effectiveStats.totals.maxMp;
  const playerGold = computePlayerGold(questSave, shopSave, combatSave);

  // Live Battle Instance State
  const [battleId, setBattleId] = useState<string>(() =>
    createFreshBattleId(monster.id),
  );
  const [battleStatus, setBattleStatus] = useState<BattleStatus>('fighting');
  const [heroHp, setHeroHp] = useState<number>(() =>
    Math.max(1, Math.min(maxHeroHp, worldSave.hp)),
  );
  const [heroMp, setHeroMp] = useState<number>(() =>
    Math.max(0, Math.min(maxHeroMp, worldSave.mp)),
  );
  const [monsterHp, setMonsterHp] = useState<number>(monster.maxHp);
  const [nowMs, setNowMs] = useState<number>(() => performance.now());
  const [cooldownReadyBySkillId, setCooldownReadyBySkillId] = useState<
    Record<string, number>
  >({});
  const [defenseBuffUntil, setDefenseBuffUntil] = useState<number>(0);
  const [defenseBuffPercent, setDefenseBuffPercent] = useState<number>(0);

  // Enemy AI State
  const [enemyPhase, setEnemyPhase] = useState<EnemyAiPhase>('idle');
  const [currentPattern, setCurrentPattern] = useState<EnemyAttackPattern>(
    monster.attackPatterns[0],
  );
  const [enemyPhaseStartMs, setEnemyPhaseStartMs] = useState<number>(() =>
    performance.now(),
  );
  const [enemyPhaseEndMs, setEnemyPhaseEndMs] = useState<number>(
    () => performance.now() + 1250,
  );

  // Visual Feedback State (compositor animations + popups + log + result modal)
  const [heroAnim, setHeroAnim] = useState<'idle' | 'attack' | 'hit'>('idle');
  const [monsterAnim, setMonsterAnim] = useState<'idle' | 'attack' | 'hit'>('idle');
  const [popups, setPopups] = useState<FloatingPopup[]>([]);
  const [battleLog, setBattleLog] = useState<BattleLogEntry[]>(() => [
    {
      id: `log-start-${Date.now()}`,
      actor: 'system',
      messageThai: `พบ ${monster.nameThai} (${monster.nameEnglish}) · LV.${monster.recommendedLevel} เปิดฉากต่อสู้!`,
      timestampMs: 0,
    },
  ]);
  const [summary, setSummary] = useState<BattleSummaryState | null>(null);

  // Mutable Refs for race-free real-time tick & anti-duplicate settlement
  const battleStatusRef = useRef<BattleStatus>('fighting');
  const battleIdRef = useRef<string>(battleId);
  const battleStartTimeRef = useRef<number>(performance.now());
  const settledBattleIdsRef = useRef<Set<string>>(new Set());
  const heroHpRef = useRef<number>(heroHp);
  const heroMpRef = useRef<number>(heroMp);
  const monsterHpRef = useRef<number>(monsterHp);
  const cooldownRef = useRef<Record<string, number>>({});
  const defenseBuffUntilRef = useRef<number>(0);
  const defenseBuffPctRef = useRef<number>(0);
  const enemyPhaseRef = useRef<EnemyAiPhase>('idle');
  const enemyPatternIndexRef = useRef<number>(0);
  const enemyPatternRef = useRef<EnemyAttackPattern>(monster.attackPatterns[0]);
  const enemyPhaseEndMsRef = useRef<number>(enemyPhaseEndMs);
  const pendingTimeoutsRef = useRef<number[]>([]);
  const isMountedRef = useRef<boolean>(true);

  const combatSaveRef = useRef(combatSave);
  const inventorySaveRef = useRef(inventorySave);
  const worldSaveRef = useRef(worldSave);
  combatSaveRef.current = combatSave;
  inventorySaveRef.current = inventorySave;
  worldSaveRef.current = worldSave;

  const clearPendingTimeouts = useCallback(() => {
    for (const tid of pendingTimeoutsRef.current) {
      window.clearTimeout(tid);
    }
    pendingTimeoutsRef.current = [];
  }, []);

  const scheduleTimeout = useCallback((fn: () => void, ms: number) => {
    const tid = window.setTimeout(() => {
      pendingTimeoutsRef.current = pendingTimeoutsRef.current.filter((id) => id !== tid);
      if (isMountedRef.current) {
        fn();
      }
    }, ms);
    pendingTimeoutsRef.current.push(tid);
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      clearPendingTimeouts();
    };
  }, [clearPendingTimeouts]);

  const appendLog = useCallback(
    (actor: BattleLogEntry['actor'], messageThai: string) => {
      const elapsed = Math.max(0, Math.round(performance.now() - battleStartTimeRef.current));
      setBattleLog((prev) => [
        {
          id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          actor,
          messageThai,
          timestampMs: elapsed,
        },
        ...prev.slice(0, 39),
      ]);
    },
    [],
  );

  const spawnPopup = useCallback(
    (
      target: FloatingPopup['target'],
      text: string,
      tone: FloatingPopup['tone'],
      delayMs = 0,
    ) => {
      const run = () => {
        const id = `pop-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const offsetX = Math.round((Math.random() - 0.5) * 28);
        setPopups((prev) => [...prev.slice(-8), {id, target, text, tone, offsetX}]);
        scheduleTimeout(() => {
          setPopups((prev) => prev.filter((p) => p.id !== id));
        }, 820);
      };
      if (delayMs > 0) {
        scheduleTimeout(run, delayMs);
      } else {
        run();
      }
    },
    [scheduleTimeout],
  );

  // Initialize / Reset arena whenever monsterId changes or user clicks Rematch
  const initBattleInstance = useCallback(
    (targetMonsterId: MonsterId, overrideHp?: number, overrideMp?: number) => {
      clearPendingTimeouts();
      const targetMonster = getMonsterById(targetMonsterId) ?? MONSTERS[0];
      const freshBattleId = createFreshBattleId(targetMonster.id);
      const startNow = performance.now();

      const freshWorld = loadWorldSaveState(
        character,
        INITIAL_WORLD_POSITION,
        canOccupyPosition,
      );
      const freshCombat = loadCombatSaveState(character);
      const totalXpNow = computeCombinedCharacterXp({
        worldXp: freshWorld.xp,
        learningXp: learningProgress.earnedLearningXp,
        quizXp: quizSave.totalQuizXpEarned,
        questXp: questSave.totalQuestXpEarned,
        combatXp: freshCombat.totalCombatXpEarned,
      });
      const freshInv = syncQuestRewardsToInventory(
        character,
        loadInventorySaveState(character, totalXpNow),
        questSave,
        totalXpNow,
      ).nextInventory;
      const freshEff = computeEffectiveCharacterStats(
        character.classId,
        totalXpNow,
        freshInv.equipped,
      );

      const startHp = Math.max(
        1,
        Math.min(freshEff.totals.maxHp, overrideHp ?? freshWorld.hp),
      );
      const startMp = Math.max(
        0,
        Math.min(freshEff.totals.maxMp, overrideMp ?? freshWorld.mp),
      );

      setCombatSave(freshCombat);
      setWorldSave(freshWorld);
      setInventorySave(freshInv);
      combatSaveRef.current = freshCombat;
      worldSaveRef.current = freshWorld;
      inventorySaveRef.current = freshInv;

      battleIdRef.current = freshBattleId;
      battleStatusRef.current = 'fighting';
      battleStartTimeRef.current = startNow;
      heroHpRef.current = startHp;
      heroMpRef.current = startMp;
      monsterHpRef.current = targetMonster.maxHp;
      cooldownRef.current = {};
      defenseBuffUntilRef.current = 0;
      defenseBuffPctRef.current = 0;
      enemyPhaseRef.current = 'idle';
      enemyPatternIndexRef.current = 0;
      enemyPatternRef.current = targetMonster.attackPatterns[0];
      enemyPhaseEndMsRef.current = startNow + 1250;

      setBattleId(freshBattleId);
      setBattleStatus('fighting');
      setHeroHp(startHp);
      setHeroMp(startMp);
      setMonsterHp(targetMonster.maxHp);
      setNowMs(startNow);
      setCooldownReadyBySkillId({});
      setDefenseBuffUntil(0);
      setDefenseBuffPercent(0);
      setEnemyPhase('idle');
      setCurrentPattern(targetMonster.attackPatterns[0]);
      setEnemyPhaseStartMs(startNow);
      setEnemyPhaseEndMs(startNow + 1250);
      setHeroAnim('idle');
      setMonsterAnim('idle');
      setPopups([]);
      setSummary(null);
      setBattleLog([
        {
          id: `log-start-${Date.now()}`,
          actor: 'system',
          messageThai: `พบ ${targetMonster.nameThai} (${targetMonster.nameEnglish}) · LV.${targetMonster.recommendedLevel} เปิดฉากต่อสู้!`,
          timestampMs: 0,
        },
      ]);
    },
    [
      character,
      clearPendingTimeouts,
      learningProgress.earnedLearningXp,
      questSave,
      quizSave.totalQuizXpEarned,
    ],
  );

  // Sync when monsterId prop changes
  const prevMonsterIdRef = useRef<MonsterId>(monster.id);
  useEffect(() => {
    if (prevMonsterIdRef.current !== monster.id) {
      prevMonsterIdRef.current = monster.id;
      initBattleInstance(monster.id);
    }
  }, [monster.id, initBattleInstance]);

  // Settle battle outcome strictly once per battleId
  const finishBattle = useCallback(
    (
      outcome: 'victory' | 'defeat' | 'escaped',
      finalHeroHp: number,
      finalHeroMp: number,
    ) => {
      const currentBId = battleIdRef.current;
      if (settledBattleIdsRef.current.has(currentBId)) {
        return;
      }
      settledBattleIdsRef.current.add(currentBId);
      battleStatusRef.current = outcome;
      setBattleStatus(outcome);
      clearPendingTimeouts();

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
      } else if (outcome === 'defeat') {
        onPlayDefeatSound();
        appendLog(
          'system',
          `พ่ายแพ้ในการต่อสู้... ฟื้นฟู HP ปลอดภัย (${settled.nextWorldSave.hp} HP) เตรียมกลับหมู่บ้าน (ไม่ได้รับรางวัล)`,
        );
      } else {
        onPlayClick();
        appendLog('system', 'ถอนตัวออกจากการต่อสู้สำเร็จ (ไม่ได้รับ EXP / Gold / ไอเทม)');
      }

      setSummary({
        outcome,
        expEarned: settled.expEarned,
        goldEarned: settled.goldEarned,
        droppedItemId: settled.droppedItemId,
        droppedItemNameThai: settled.droppedItemNameThai,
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

  // Real-Time Combat Loop (Cooldowns, Buffs, Enemy AI Telegraph & Retaliation)
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      const now = performance.now();
      setNowMs(now);

      if (defenseBuffUntilRef.current > 0 && now >= defenseBuffUntilRef.current) {
        defenseBuffUntilRef.current = 0;
        defenseBuffPctRef.current = 0;
        setDefenseBuffUntil(0);
        setDefenseBuffPercent(0);
      }

      // Strictly block ALL enemy AI execution once battle ends OR monster/hero reaches 0 HP
      if (
        battleStatusRef.current !== 'fighting' ||
        monsterHpRef.current <= 0 ||
        heroHpRef.current <= 0
      ) {
        return;
      }

      if (now < enemyPhaseEndMsRef.current) {
        return;
      }

      if (enemyPhaseRef.current === 'idle' || enemyPhaseRef.current === 'recovering') {
        const patterns = monster.attackPatterns;
        const chosen = patterns[enemyPatternIndexRef.current % patterns.length];
        enemyPatternIndexRef.current += 1;
        enemyPatternRef.current = chosen;
        enemyPhaseRef.current = 'telegraph';
        const endAt = now + chosen.windupMs;
        enemyPhaseEndMsRef.current = endAt;

        setCurrentPattern(chosen);
        setEnemyPhase('telegraph');
        setEnemyPhaseStartMs(now);
        setEnemyPhaseEndMs(endAt);
        appendLog(
          'monster',
          `${monster.nameThai} กำลังเตรียมใช้ "${chosen.nameThai}" (${(chosen.windupMs / 1000).toFixed(1)}s)!`,
        );
        return;
      }

      // Telegraph completed -> execute enemy strike ONLY if still alive & fighting
      if (
        enemyPhaseRef.current === 'telegraph' &&
        battleStatusRef.current === 'fighting' &&
        monsterHpRef.current > 0 &&
        heroHpRef.current > 0
      ) {
        const activePattern = enemyPatternRef.current;
        const activeDefenseBuff =
          defenseBuffUntilRef.current > now ? defenseBuffPctRef.current : 0;

        const dmgResult = calculateEnemyAttackDamage({
          monsterAtk: monster.atk,
          monsterCritBonus: activePattern.critChanceBonus,
          powerMultiplier: activePattern.powerMultiplier,
          heroDef: effectiveStats.totals.def,
          defenseBuffPercent: activeDefenseBuff,
        });

        const nextHeroHp = Math.max(0, heroHpRef.current - dmgResult.totalDamage);
        heroHpRef.current = nextHeroHp;
        setHeroHp(nextHeroHp);

        onPlayHitSound();
        setMonsterAnim('attack');
        setHeroAnim('hit');
        scheduleTimeout(() => {
          setMonsterAnim('idle');
          setHeroAnim('idle');
        }, 230);

        spawnPopup(
          'hero',
          dmgResult.isCritical
            ? `CRIT! -${dmgResult.totalDamage}`
            : `-${dmgResult.totalDamage}`,
          dmgResult.isCritical ? 'crit' : 'damage',
        );

        appendLog(
          'monster',
          `${monster.nameThai} ใช้ "${activePattern.nameThai}" สร้างความเสียหาย ${dmgResult.totalDamage}${
            activeDefenseBuff > 0 ? ` (ลดด้วยโล่ -${activeDefenseBuff}%)` : ''
          }${dmgResult.isCritical ? ' · CRITICAL!' : ''}`,
        );

        if (nextHeroHp <= 0) {
          finishBattle('defeat', 0, heroMpRef.current);
          return;
        }

        // Transition to recovery phase
        enemyPhaseRef.current = 'recovering';
        const recEnd = now + activePattern.recoveryMs;
        enemyPhaseEndMsRef.current = recEnd;
        setEnemyPhase('recovering');
        setEnemyPhaseStartMs(now);
        setEnemyPhaseEndMs(recEnd);
      }
    }, 50);

    return () => window.clearInterval(intervalId);
  }, [
    appendLog,
    effectiveStats.totals.def,
    finishBattle,
    monster.atk,
    monster.attackPatterns,
    monster.nameThai,
    onPlayHitSound,
    scheduleTimeout,
    spawnPopup,
  ]);

  // Execute Player Class Skill
  const handleUseSkill = useCallback(
    (skill: CombatSkillDefinition) => {
      if (
        battleStatusRef.current !== 'fighting' ||
        monsterHpRef.current <= 0 ||
        heroHpRef.current <= 0
      ) {
        return;
      }

      const now = performance.now();
      const readyAt = cooldownRef.current[skill.id] ?? 0;
      if (now < readyAt) {
        return;
      }

      if (heroMpRef.current < skill.mpCost) {
        onPlayHitSound();
        appendLog(
          'system',
          `MP ไม่พอสำหรับ "${skill.nameEnglish}" (ต้องการ ${skill.mpCost} MP)`,
        );
        return;
      }

      // Deduct MP & Set Cooldown
      const nextMp = Math.max(0, heroMpRef.current - skill.mpCost);
      heroMpRef.current = nextMp;
      setHeroMp(nextMp);

      const nextReadyAt = now + skill.cooldownMs;
      cooldownRef.current = {...cooldownRef.current, [skill.id]: nextReadyAt};
      setCooldownReadyBySkillId({...cooldownRef.current});

      onPlayAttackSound();

      // Defensive Stance Buff (Warrior)
      if (skill.defenseBuffPercent && skill.defenseBuffDurationMs) {
        const buffEnd = now + skill.defenseBuffDurationMs;
        defenseBuffUntilRef.current = buffEnd;
        defenseBuffPctRef.current = skill.defenseBuffPercent;
        setDefenseBuffUntil(buffEnd);
        setDefenseBuffPercent(skill.defenseBuffPercent);
        spawnPopup('hero', `GUARD +${skill.defenseBuffPercent}%`, 'guard');
      }

      // Self Heal Component (Healer Heal / Holy Strike / Holy Light)
      let healedAmount = 0;
      if (skill.healHpAmount || skill.healHpScalingAtk) {
        const rawHeal = calculateSkillHealAmount(skill, effectiveStats.totals.atk);
        const nextHp = Math.min(maxHeroHp, heroHpRef.current + rawHeal);
        healedAmount = Math.max(0, nextHp - heroHpRef.current);
        heroHpRef.current = nextHp;
        setHeroHp(nextHp);
        spawnPopup(
          'hero',
          healedAmount > 0 ? `+${healedAmount} HP` : `+${rawHeal} HP (MAX)`,
          'heal',
        );
      }

      // Offensive Damage Component
      if (skill.hitCount > 0 && skill.powerMultiplier > 0) {
        const dmgResult = calculateHeroAttackDamage({
          attackerAtk: effectiveStats.totals.atk,
          defenderDef: monster.def,
          skill,
        });

        setHeroAnim('attack');
        setMonsterAnim('hit');
        scheduleTimeout(() => {
          setHeroAnim('idle');
          setMonsterAnim('idle');
        }, 230);

        dmgResult.perHitDamages.forEach((hitDmg, idx) => {
          spawnPopup(
            'monster',
            dmgResult.isCritical && idx === 0 ? `CRIT! -${hitDmg}` : `-${hitDmg}`,
            dmgResult.isCritical ? 'crit' : 'damage',
            idx * 95,
          );
        });

        const nextMonsterHp = Math.max(0, monsterHpRef.current - dmgResult.totalDamage);
        monsterHpRef.current = nextMonsterHp;
        setMonsterHp(nextMonsterHp);

        appendLog(
          'hero',
          `${character.callsign} ใช้ ${skill.nameEnglish} ทำดาเมจรวม ${dmgResult.totalDamage}${
            skill.hitCount > 1 ? ` (${skill.hitCount} ฮิต)` : ''
          }${dmgResult.isCritical ? ' · CRITICAL!' : ''}${
            healedAmount > 0 ? ` · ฟื้นฟู +${healedAmount} HP` : ''
          }`,
        );

        if (nextMonsterHp <= 0) {
          finishBattle('victory', heroHpRef.current, heroMpRef.current);
        }
      } else {
        appendLog(
          'hero',
          `${character.callsign} ใช้ ${skill.nameEnglish} ฟื้นฟู +${healedAmount} HP`,
        );
      }
    },
    [
      appendLog,
      character.callsign,
      effectiveStats.totals.atk,
      finishBattle,
      maxHeroHp,
      monster.def,
      onPlayAttackSound,
      onPlayHitSound,
      scheduleTimeout,
      spawnPopup,
    ],
  );

  // Use Real Inventory HP / MP Potion During Battle
  const handleUseBattlePotion = useCallback(
    (itemId: string) => {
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
      const hpGain = res.nextHp - heroHpRef.current;
      const mpGain = res.nextMp - heroMpRef.current;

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
        maxHp: maxHeroHp,
        maxMp: maxHeroMp,
        saveMode: 'auto',
      });
      worldSaveRef.current = updatedWorld;
      setWorldSave(updatedWorld);

      if (hpGain > 0) {
        spawnPopup('hero', `+${hpGain} HP`, 'heal');
      } else if (mpGain > 0) {
        spawnPopup('hero', `+${mpGain} MP`, 'mp');
      }
      appendLog('hero', res.message);
    },
    [
      appendLog,
      character,
      currentCombinedXp,
      maxHeroHp,
      maxHeroMp,
      onPlayClick,
      onPlayHitSound,
      spawnPopup,
    ],
  );

  const handleEscapeBattle = useCallback(() => {
    if (battleStatusRef.current !== 'fighting') return;
    finishBattle('escaped', heroHpRef.current, heroMpRef.current);
  }, [finishBattle]);

  const handleRematch = () => {
    onPlayClick();
    const safeHp =
      battleStatus === 'defeat'
        ? Math.max(1, Math.round(maxHeroHp * 0.5))
        : Math.max(1, heroHpRef.current);
    initBattleInstance(monster.id, safeHp, heroMpRef.current);
  };

  // Keyboard shortcuts (1/2/3 Skills, Q/E Potions, Escape to flee)
  const potionItems = useMemo(() => {
    const ids = ['pot-hp-small', 'pot-hp-medium', 'pot-mp-small', 'pot-mp-medium'];
    return ids
      .map((id) => {
        const def = getItemDefinition(id);
        const qty =
          inventorySave.items.find((entry) => entry.itemId === id)?.quantity ?? 0;
        return def ? {def, qty} : null;
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [inventorySave.items]);

  const firstUsableHpPotion = potionItems.find(
    (p) => p.def.category === 'hp_potion' && p.qty > 0,
  );
  const firstUsableMpPotion = potionItems.find(
    (p) => p.def.category === 'mp_potion' && p.qty > 0,
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (battleStatusRef.current !== 'fighting') return;
      if (e.key === '1' && classSkills[0]) {
        e.preventDefault();
        handleUseSkill(classSkills[0]);
      } else if (e.key === '2' && classSkills[1]) {
        e.preventDefault();
        handleUseSkill(classSkills[1]);
      } else if (e.key === '3' && classSkills[2]) {
        e.preventDefault();
        handleUseSkill(classSkills[2]);
      } else if ((e.key === 'q' || e.key === 'Q') && firstUsableHpPotion) {
        e.preventDefault();
        handleUseBattlePotion(firstUsableHpPotion.def.id);
      } else if ((e.key === 'w' || e.key === 'W') && firstUsableMpPotion) {
        e.preventDefault();
        handleUseBattlePotion(firstUsableMpPotion.def.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    classSkills,
    firstUsableHpPotion,
    firstUsableMpPotion,
    handleUseBattlePotion,
    handleUseSkill,
  ]);

  const heroHpPct = Math.max(0, Math.min(100, Math.round((heroHp / maxHeroHp) * 100)));
  const heroMpPct = Math.max(0, Math.min(100, Math.round((heroMp / maxHeroMp) * 100)));
  const monsterHpPct = Math.max(
    0,
    Math.min(100, Math.round((monsterHp / monster.maxHp) * 100)),
  );
  const isGuardActive = defenseBuffUntil > nowMs && defenseBuffPercent > 0;
  const guardRemainingSec = isGuardActive
    ? Math.max(0.1, (defenseBuffUntil - nowMs) / 1000).toFixed(1)
    : null;

  const telegraphProgressPct =
    enemyPhase === 'telegraph'
      ? Math.max(
          0,
          Math.min(
            100,
            Math.round(
              ((nowMs - enemyPhaseStartMs) /
                Math.max(1, enemyPhaseEndMs - enemyPhaseStartMs)) *
                100,
            ),
          ),
        )
      : 0;

  const diffStyle = DIFFICULTY_BADGE[monster.difficulty] ?? DIFFICULTY_BADGE.Easy;
  const dropItemDef = getItemDefinition(monster.dropItemId);

  return (
    <section
      aria-label={`สนามต่อสู้ Combat Arena พบ ${monster.nameEnglish}`}
      className="py-3 sm:py-5 [@media(orientation:landscape)_and_(max-height:560px)]:py-0 landscape-cockpit-viewport [@media(orientation:landscape)_and_(max-height:560px)]:flex [@media(orientation:landscape)_and_(max-height:560px)]:flex-col [@media(orientation:landscape)_and_(max-height:560px)]:overflow-hidden bg-[#0D1021]"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 safe-px space-y-3 sm:space-y-4 [@media(orientation:landscape)_and_(max-height:560px)]:max-w-none [@media(orientation:landscape)_and_(max-height:560px)]:w-full [@media(orientation:landscape)_and_(max-height:560px)]:h-full [@media(orientation:landscape)_and_(max-height:560px)]:pl-[max(0.5rem,var(--safe-left))] [@media(orientation:landscape)_and_(max-height:560px)]:pr-[max(0.5rem,var(--safe-right))] [@media(orientation:landscape)_and_(max-height:560px)]:pt-[max(0.25rem,var(--safe-top))] [@media(orientation:landscape)_and_(max-height:560px)]:pb-[max(0.25rem,var(--safe-bottom))] [@media(orientation:landscape)_and_(max-height:560px)]:flex [@media(orientation:landscape)_and_(max-height:560px)]:flex-col [@media(orientation:landscape)_and_(max-height:560px)]:gap-1.5 [@media(orientation:landscape)_and_(max-height:560px)]:space-y-0">
        {/* Top Combat Header Bar */}
        <header className="pixel-frame-gold px-3 py-2 sm:px-4 sm:py-3 [@media(orientation:landscape)_and_(max-height:560px)]:px-2.5 [@media(orientation:landscape)_and_(max-height:560px)]:py-1.5 bg-[#12162F] flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 [@media(orientation:landscape)_and_(max-height:560px)]:w-8 [@media(orientation:landscape)_and_(max-height:560px)]:h-8 bg-[#2A1818] border-2 border-[#FB7185] flex items-center justify-center shrink-0">
              <Swords className="w-5 h-5 text-[#FB7185]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-pixel text-sm sm:text-base [@media(orientation:landscape)_and_(max-height:560px)]:text-xs text-[#F5B82E] truncate">
                  REAL-TIME COMBAT
                </h1>
                <span
                  className="font-pixel text-[10px] px-1.5 py-0.5 border"
                  style={{
                    borderColor: diffStyle.border,
                    color: diffStyle.text,
                    backgroundColor: diffStyle.bg,
                  }}
                >
                  {monster.difficulty}
                </span>
                <span className="hidden sm:inline text-xs text-[#9AA6D6] truncate">
                  {monster.zoneNameThai}
                </span>
              </div>
              <div className="text-[11px] text-[#C8D0F0] flex flex-wrap items-center gap-2 tabular-nums">
                <span>
                  {character.callsign} LV.{effectiveStats.base.level} (ATK{' '}
                  <strong className="text-[#FB7185]">{effectiveStats.totals.atk}</strong> ·
                  DEF <strong className="text-[#2EE59D]">{effectiveStats.totals.def}</strong>)
                </span>
                <span className="inline-flex items-center gap-1 text-[#FDE68A] font-pixel text-[10px]">
                  <PixelCoinIcon className="w-3 h-3 shrink-0" />
                  {playerGold} G
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {battleStatus === 'fighting' ? (
              <button
                type="button"
                onClick={handleEscapeBattle}
                className="pixel-btn-secondary inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] [@media(orientation:landscape)_and_(max-height:560px)]:min-h-[40px] text-xs font-bold text-[#FDE68A] cursor-pointer"
              >
                <Footprints className="w-4 h-4 text-[#F5B82E] shrink-0" />
                <span>หนี (Escape)</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onPlayClick();
                  onBackToWorld();
                }}
                className="pixel-btn-primary inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] [@media(orientation:landscape)_and_(max-height:560px)]:min-h-[40px] text-xs font-bold cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>กลับ Pixel World</span>
              </button>
            )}
          </div>
        </header>

        {/* Main Combat Cockpit (Landscape 2-column / Portrait stacked) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-12 [@media(orientation:landscape)_and_(max-height:560px)]:flex-1 [@media(orientation:landscape)_and_(max-height:560px)]:min-h-0 gap-3 [@media(orientation:landscape)_and_(max-height:560px)]:gap-2">
          {/* LEFT / MAIN: 2D Battle Stage + HP/MP Bars + Telegraph + Battle Log */}
          <div className="lg:col-span-7 [@media(orientation:landscape)_and_(max-height:560px)]:col-span-7 flex flex-col gap-2.5 [@media(orientation:landscape)_and_(max-height:560px)]:gap-1.5 min-h-0">
            {/* 2D Battle Stage Canvas */}
            <div className="pixel-frame relative overflow-hidden bg-gradient-to-b from-[#111936] via-[#172546] to-[#1D4029] p-3 sm:p-5 [@media(orientation:landscape)_and_(max-height:560px)]:p-2.5 flex-1 flex flex-col justify-between min-h-[250px] [@media(orientation:landscape)_and_(max-height:560px)]:min-h-0">
              {/* Pixel Starfield Backdrop Accent */}
              <div
                className="absolute inset-x-0 bottom-0 h-1/3 bg-[#244E32] border-t-2 border-[#378C47]/60 pointer-events-none"
                aria-hidden="true"
              />

              {/* Top Unit Bars: Hero vs Monster */}
              <div className="relative z-10 grid grid-cols-2 gap-3 sm:gap-5 items-start">
                {/* Hero Status Card */}
                <div className="p-2 sm:p-2.5 bg-[#0D1021]/90 border-2 border-[#38BDF8] space-y-1.5">
                  <div className="flex items-center justify-between gap-1 text-xs">
                    <span className="font-bold text-white truncate">
                      {character.callsign}
                    </span>
                    <span
                      className="font-pixel text-[10px] shrink-0"
                      style={{color: classInfo.accentHex}}
                    >
                      {character.englishName}
                    </span>
                  </div>

                  {/* Hero HP */}
                  <div className="space-y-0.5">
                    <div className="flex items-center justify-between text-[10px] font-pixel tabular-nums">
                      <span className="text-[#EF4444]">HP</span>
                      <span className="text-white">
                        {heroHp}/{maxHeroHp}
                      </span>
                    </div>
                    <div className="pixel-bar-track h-2.5 p-[1px]">
                      <div
                        className="h-full bg-[#EF4444] transition-all duration-150"
                        style={{width: `${heroHpPct}%`}}
                      />
                    </div>
                  </div>

                  {/* Hero MP */}
                  <div className="space-y-0.5">
                    <div className="flex items-center justify-between text-[10px] font-pixel tabular-nums">
                      <span className="text-[#38BDF8]">MP</span>
                      <span className="text-white">
                        {heroMp}/{maxHeroMp}
                      </span>
                    </div>
                    <div className="pixel-bar-track h-2 p-[1px]">
                      <div
                        className="h-full bg-[#38BDF8] transition-all duration-150"
                        style={{width: `${heroMpPct}%`}}
                      />
                    </div>
                  </div>

                  {isGuardActive && (
                    <div className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#0F2B23] border border-[#2EE59D] text-[10px] font-pixel text-[#A7F3D0] tabular-nums">
                      <Shield className="w-3 h-3 text-[#2EE59D]" />
                      <span>GUARD -{defenseBuffPercent}% ({guardRemainingSec}s)</span>
                    </div>
                  )}
                </div>

                {/* Monster Status Card + Telegraph Alert */}
                <div className="p-2 sm:p-2.5 bg-[#0D1021]/90 border-2 border-[#FB7185] space-y-1.5">
                  <div className="flex items-center justify-between gap-1 text-xs">
                    <span className="font-bold text-white truncate">
                      {monster.nameThai}
                    </span>
                    <span
                      className="font-pixel text-[10px] shrink-0"
                      style={{color: monster.accentHex}}
                    >
                      {monster.nameEnglish}
                    </span>
                  </div>

                  {/* Monster HP */}
                  <div className="space-y-0.5">
                    <div className="flex items-center justify-between text-[10px] font-pixel tabular-nums">
                      <span className="text-[#FB7185]">HP</span>
                      <span className="text-white">
                        {monsterHp}/{monster.maxHp}
                      </span>
                    </div>
                    <div className="pixel-bar-track h-3 p-[1px]">
                      <div
                        className="h-full transition-all duration-150"
                        style={{
                          width: `${monsterHpPct}%`,
                          backgroundColor: monster.accentHex,
                        }}
                      />
                    </div>
                  </div>

                  {/* Monster Stats & AI Telegraph Indicator */}
                  {enemyPhase === 'telegraph' && battleStatus === 'fighting' ? (
                    <div className="p-1 bg-[#2A1215] border border-[#F5B82E] space-y-1">
                      <div className="flex items-center justify-between gap-1 text-[10px] font-bold text-[#FDE68A]">
                        <span className="inline-flex items-center gap-1 truncate">
                          <AlertTriangle className="w-3 h-3 text-[#F5B82E] shrink-0" />
                          <span className="truncate">เตรียมโจมตี: {currentPattern.nameThai}</span>
                        </span>
                        <span className="font-pixel text-[9px] text-[#EF4444] shrink-0">
                          WARN!
                        </span>
                      </div>
                      <div className="h-1.5 bg-[#0D1021] border border-[#F5B82E]/50">
                        <div
                          className="h-full bg-[#EF4444]"
                          style={{width: `${telegraphProgressPct}%`}}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2 text-[10px] text-[#C8D0F0] font-pixel tabular-nums">
                      <span>ATK {monster.atk}</span>
                      <span>DEF {monster.def}</span>
                      <span className="text-[#FDE68A]">
                        +{monster.expReward}EXP / +{monster.goldReward}G
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Center Arena Sprites & Floating Damage Numbers */}
              <div className="relative z-10 flex items-end justify-around py-4 sm:py-6 [@media(orientation:landscape)_and_(max-height:560px)]:py-2">
                {/* HERO SPRITE SIDE */}
                <div className="relative flex flex-col items-center">
                  {/* Floating Popups over Hero */}
                  {popups
                    .filter((p) => p.target === 'hero')
                    .map((p) => (
                      <div
                        key={p.id}
                        className={`combat-damage-float absolute -top-5 left-1/2 z-30 font-pixel text-xs sm:text-sm whitespace-nowrap pointer-events-none drop-shadow-[0_2px_2px_rgba(0,0,0,0.9)] ${
                          p.tone === 'heal'
                            ? 'text-[#2EE59D]'
                            : p.tone === 'mp'
                              ? 'text-[#38BDF8]'
                              : p.tone === 'guard'
                                ? 'text-[#FDE68A]'
                                : p.tone === 'crit'
                                  ? 'text-[#F5B82E]'
                                  : 'text-[#FB7185]'
                        }`}
                        style={{marginLeft: `${p.offsetX}px`}}
                      >
                        {p.text}
                      </div>
                    ))}

                  <div
                    className={`relative w-20 h-20 sm:w-24 sm:h-24 [@media(orientation:landscape)_and_(max-height:560px)]:w-16 [@media(orientation:landscape)_and_(max-height:560px)]:h-16 ${
                      heroAnim === 'attack'
                        ? 'combat-lunge-right'
                        : heroAnim === 'hit'
                          ? 'combat-hit-shake'
                          : 'pixel-sprite-idle'
                    }`}
                  >
                    {isGuardActive && (
                      <div
                        className="absolute -inset-1 border-2 border-[#2EE59D] bg-[#2EE59D]/10 pointer-events-none"
                        aria-hidden="true"
                      />
                    )}
                    <TopDownPlayerSprite
                      classId={character.classId}
                      direction="right"
                      walkFrame={heroAnim === 'attack' ? 1 : 0}
                    />
                  </div>
                </div>

                {/* VS Clash Indicator */}
                <div className="self-center px-2 py-1 bg-[#0D1021]/80 border border-[#3C4678] font-pixel text-[10px] sm:text-xs text-[#F5B82E]">
                  VS
                </div>

                {/* MONSTER SPRITE SIDE */}
                <div className="relative flex flex-col items-center">
                  {/* Floating Popups over Monster */}
                  {popups
                    .filter((p) => p.target === 'monster')
                    .map((p) => (
                      <div
                        key={p.id}
                        className={`combat-damage-float absolute -top-5 left-1/2 z-30 font-pixel text-sm sm:text-base whitespace-nowrap pointer-events-none drop-shadow-[0_2px_2px_rgba(0,0,0,0.9)] ${
                          p.tone === 'crit' ? 'text-[#F5B82E]' : 'text-white'
                        }`}
                        style={{marginLeft: `${p.offsetX}px`}}
                      >
                        {p.text}
                      </div>
                    ))}

                  <div
                    className={`relative ${
                      monster.id === 'forest_guardian'
                        ? 'w-24 h-24 sm:w-28 sm:h-28 [@media(orientation:landscape)_and_(max-height:560px)]:w-20 [@media(orientation:landscape)_and_(max-height:560px)]:h-20'
                        : 'w-20 h-20 sm:w-24 sm:h-24 [@media(orientation:landscape)_and_(max-height:560px)]:w-16 [@media(orientation:landscape)_and_(max-height:560px)]:h-16'
                    } ${
                      monsterAnim === 'attack'
                        ? 'combat-lunge-left'
                        : monsterAnim === 'hit'
                          ? 'combat-hit-shake'
                          : monsterHp > 0
                            ? 'pixel-sprite-idle'
                            : ''
                    }`}
                  >
                    <MonsterPixelSprite
                      monsterId={monster.id}
                      className="w-full h-full"
                      isTelegraphing={enemyPhase === 'telegraph' && battleStatus === 'fighting'}
                      isHit={monsterAnim === 'hit'}
                      isDefeated={monsterHp <= 0}
                    />
                  </div>
                </div>
              </div>

              {/* Drop Preview Strip */}
              <div className="relative z-10 flex items-center justify-between gap-2 px-2.5 py-1.5 bg-[#0D1021]/85 border border-[#2C3668] text-[11px] text-[#C8D0F0]">
                <span className="truncate">{monster.descriptionThai}</span>
                {dropItemDef && (
                  <span className="inline-flex items-center gap-1 shrink-0 text-[#A7F3D0] font-semibold">
                    <Sparkles className="w-3 h-3 text-[#F5B82E]" />
                    <span>ดรอป: {dropItemDef.nameThai}</span>
                  </span>
                )}
              </div>
            </div>

            {/* Battle Log Panel */}
            <div className="pixel-frame p-2.5 sm:p-3 [@media(orientation:landscape)_and_(max-height:560px)]:p-2 bg-[#12162F] shrink-0">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <h2 className="font-pixel text-[10px] sm:text-xs text-[#F5B82E] inline-flex items-center gap-1.5">
                  <ScrollText className="w-3.5 h-3.5 shrink-0" />
                  <span>BATTLE LOG</span>
                </h2>
                <span className="font-pixel text-[9px] text-[#9AA6D6] tabular-nums">
                  W:{combatSave.totalBattlesWon} · L:{combatSave.totalBattlesLost}
                </span>
              </div>
              <ul
                aria-label="บันทึกการต่อสู้ Battle Log"
                className="h-[88px] sm:h-[112px] [@media(orientation:landscape)_and_(max-height:560px)]:h-[64px] overflow-y-auto modal-scroll-safe space-y-1 pr-1 text-[11px] sm:text-xs"
              >
                {battleLog.map((entry) => (
                  <li
                    key={entry.id}
                    className={`flex items-start gap-1.5 leading-snug ${
                      entry.actor === 'hero'
                        ? 'text-[#BAE6FD]'
                        : entry.actor === 'monster'
                          ? 'text-[#FECACA]'
                          : 'text-[#FDE68A]'
                    }`}
                  >
                    <span className="font-pixel text-[9px] text-[#64748B] tabular-nums shrink-0 mt-0.5">
                      [{(entry.timestampMs / 1000).toFixed(1)}s]
                    </span>
                    <span>{entry.messageThai}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* RIGHT: 4-Class Combat Skills + Inventory Potions + Monster Switcher */}
          <div className="lg:col-span-5 [@media(orientation:landscape)_and_(max-height:560px)]:col-span-5 flex flex-col gap-2.5 [@media(orientation:landscape)_and_(max-height:560px)]:gap-1.5 min-h-0 [@media(orientation:landscape)_and_(max-height:560px)]:overflow-y-auto modal-scroll-safe">
            {/* Class Skills Panel */}
            <div className="pixel-frame p-3 sm:p-4 [@media(orientation:landscape)_and_(max-height:560px)]:p-2.5 bg-[#141935] space-y-2.5 [@media(orientation:landscape)_and_(max-height:560px)]:space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-pixel text-xs text-[#F5B82E] inline-flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-[#FB7185] shrink-0" />
                  <span>SKILLS · {character.englishName}</span>
                </h2>
                <span className="hidden sm:inline font-pixel text-[10px] text-[#9AA6D6]">
                  Keys 1 / 2 / 3
                </span>
              </div>

              <div className="space-y-2 [@media(orientation:landscape)_and_(max-height:560px)]:space-y-1.5">
                {classSkills.map((skill, idx) => {
                  const readyAt = cooldownReadyBySkillId[skill.id] ?? 0;
                  const cooldownLeftMs = Math.max(0, readyAt - nowMs);
                  const isOnCooldown = cooldownLeftMs > 0;
                  const notEnoughMp = heroMp < skill.mpCost;
                  const disabled =
                    battleStatus !== 'fighting' || isOnCooldown || notEnoughMp;
                  const cdPct = isOnCooldown
                    ? Math.min(100, Math.round((cooldownLeftMs / skill.cooldownMs) * 100))
                    : 0;

                  return (
                    <button
                      key={skill.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => handleUseSkill(skill)}
                      className={`relative w-full text-left p-2.5 sm:p-3 [@media(orientation:landscape)_and_(max-height:560px)]:p-2 min-h-[54px] [@media(orientation:landscape)_and_(max-height:560px)]:min-h-[46px] border-2 overflow-hidden transition-transform ${
                        disabled
                          ? 'bg-[#101428] border-[#29325E] text-[#8E9AC9] cursor-not-allowed opacity-80'
                          : 'bg-[#1B2349] hover:bg-[#232D5E] border-[#53609E] hover:border-[#F5B82E] text-white cursor-pointer active:translate-y-0.5'
                      }`}
                    >
                      {/* Cooldown Sweep Overlay */}
                      {isOnCooldown && (
                        <div
                          className="absolute inset-y-0 left-0 bg-[#0D1021]/70 pointer-events-none"
                          style={{width: `${cdPct}%`}}
                          aria-hidden="true"
                        />
                      )}

                      <div className="relative z-10 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className="font-pixel text-[10px] px-1 py-0.5 bg-[#0D1021] border"
                              style={{
                                borderColor: skill.accentHex,
                                color: skill.accentHex,
                              }}
                            >
                              [{idx + 1}]
                            </span>
                            <span className="font-bold text-xs sm:text-sm text-white">
                              {skill.nameEnglish}
                            </span>
                            <span className="text-[11px] text-[#C8D0F0]">
                              · {skill.nameThai}
                            </span>
                          </div>
                          <p className="text-[11px] [@media(orientation:landscape)_and_(max-height:560px)]:hidden text-[#9AA6D6] mt-0.5">
                            {skill.descriptionThai}
                          </p>
                        </div>

                        <div className="shrink-0 text-right font-pixel text-[10px] tabular-nums space-y-0.5">
                          <div
                            className={
                              skill.mpCost === 0
                                ? 'text-[#2EE59D]'
                                : notEnoughMp
                                  ? 'text-[#EF4444]'
                                  : 'text-[#38BDF8]'
                            }
                          >
                            {skill.mpCost === 0 ? 'FREE' : `${skill.mpCost} MP`}
                          </div>
                          <div className="text-[#FDE68A]">
                            {isOnCooldown
                              ? `${(cooldownLeftMs / 1000).toFixed(1)}s`
                              : `${(skill.cooldownMs / 1000).toFixed(1)}s CD`}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Real Inventory Potions Panel */}
            <div className="pixel-frame p-3 sm:p-4 [@media(orientation:landscape)_and_(max-height:560px)]:p-2 bg-[#141935] space-y-2 [@media(orientation:landscape)_and_(max-height:560px)]:space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-pixel text-[11px] text-[#2EE59D] inline-flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-[#EF4444] shrink-0" />
                  <span>POTIONS (กระเป๋าจริง)</span>
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    onPlayClick();
                    onOpenInventory();
                  }}
                  disabled={battleStatus === 'fighting'}
                  className={`font-pixel text-[10px] text-[#38BDF8] inline-flex items-center gap-1 ${
                    battleStatus === 'fighting'
                      ? 'opacity-40 cursor-not-allowed'
                      : 'hover:underline cursor-pointer'
                  }`}
                >
                  <Backpack className="w-3 h-3" />
                  <span>Inventory</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                {potionItems.map(({def, qty}) => {
                  const isHp = def.category === 'hp_potion';
                  const isFull = isHp ? heroHp >= maxHeroHp : heroMp >= maxHeroMp;
                  const disabled =
                    battleStatus !== 'fighting' || qty <= 0 || isFull;

                  return (
                    <button
                      key={def.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => handleUseBattlePotion(def.id)}
                      className={`p-2 min-h-[44px] border flex items-center gap-2 text-left ${
                        disabled
                          ? 'bg-[#0D1021] border-[#252E56] text-[#7D89B8] cursor-not-allowed opacity-75'
                          : 'bg-[#172144] hover:bg-[#202D5A] border-[#38BDF8]/70 text-white cursor-pointer'
                      }`}
                    >
                      <ItemPixelSprite
                        iconType={def.iconType}
                        className="w-6 h-6 shrink-0"
                      />
                      <div className="min-w-0 flex-1 leading-tight">
                        <div className="text-[11px] font-bold truncate">
                          {isHp
                            ? `+${def.restoreAmount?.hp ?? 0} HP`
                            : `+${def.restoreAmount?.mp ?? 0} MP`}
                        </div>
                        <div className="font-pixel text-[9px] text-[#FDE68A] tabular-nums">
                          เหลือ x{qty}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Monster Selector (When battle ended or before engaging) */}
            {onSelectMonster && battleStatus !== 'fighting' && (
              <div className="pixel-frame p-2.5 bg-[#12162F] space-y-1.5 [@media(orientation:landscape)_and_(max-height:560px)]:hidden">
                <div className="font-pixel text-[10px] text-[#9AA6D6]">
                  เลือกมอนสเตอร์ตัวอื่น:
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {MONSTERS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        onPlayClick();
                        onSelectMonster(m.id);
                      }}
                      className={`p-1.5 border text-center cursor-pointer ${
                        m.id === monster.id
                          ? 'bg-[#222B59] border-[#F5B82E] text-white'
                          : 'bg-[#0D1021] border-[#2C3668] text-[#C8D0F0]'
                      }`}
                    >
                      <MonsterPixelSprite
                        monsterId={m.id}
                        className="w-7 h-7 mx-auto"
                      />
                      <span className="block font-pixel text-[8px] truncate mt-0.5">
                        {m.nameEnglish}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Battle End Result Overlay (Victory / Defeat / Escaped) */}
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

            {/* Action Buttons */}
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
    </section>
  );
}
