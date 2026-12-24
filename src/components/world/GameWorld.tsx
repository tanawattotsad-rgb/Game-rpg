import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Hammer,
  MessageSquare,
  RefreshCw,
  RotateCcw,
  Save,
  Settings,
  Shield,
  Swords,
  X,
} from 'lucide-react';
import {useCallback, useEffect, useRef, useState} from 'react';
import {findNearestMonsterSpawn} from '../../data/combatData';
import {getItemDefinition} from '../../data/itemData';
import {CHARACTER_CLASSES} from '../../data/landingData';
import {findNearestInteractableNpc, VILLAGE_NPCS} from '../../data/npcData';
import {evaluateAllQuests} from '../../data/questData';
import {
  canOccupyPosition,
  getZoneLabelAt,
  INITIAL_WORLD_POSITION,
} from '../../data/worldMapData';
import type {
  CombatSaveData,
  Direction,
  EnhancementSaveData,
  InventorySaveData,
  LearningProgressData,
  MonsterDefinition,
  MonsterId,
  MovementVector,
  NpcDefinition,
  NpcId,
  QuestSaveData,
  QuizSaveData,
  SavedCharacterRecord,
  ShopSaveData,
  TileType,
  WorldPositionState,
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
  loadEnhancementSaveState,
  loadInventorySaveState,
  loadLearningProgress,
  loadMiniMapOpen,
  loadQuestSaveState,
  loadQuizSaveState,
  loadShopSaveState,
  loadWorldSaveState,
  recordVisitedZoneAndSave,
  saveMiniMapOpen,
  saveWorldSaveState,
  syncQuestRewardsToInventory,
} from '../../utils/storage';
import {useScreenOrientation} from '../../utils/useScreenOrientation';
import {resolveWorldMovement} from '../../utils/worldPhysics';
import {NpcBlacksmithPanel} from '../blacksmith/NpcBlacksmithPanel';
import {MonsterEncounterModal} from '../combat/MonsterEncounterModal';
import {PixelImage, PixelSpeakerIcon} from '../PixelArtIcons';
import {NpcQuestPanel} from '../quest/NpcQuestPanel';
import {PixelCoinIcon} from '../quest/QuestIconSprite';
import {
  LevelUpRewardModal,
  RewardCelebrationModal,
  type ClaimedRewardSummaryItem,
  type LevelUpEventData,
  type RewardCelebrationData,
} from '../quest/RewardCelebrationModal';
import {NpcShopPanel} from '../shop/NpcShopPanel';
import {CharacterStatusModal} from './CharacterStatusModal';
import {MiniMap} from './MiniMap';
import {NpcDialogueBox} from './NpcDialogueBox';
import {PlayerStatusPanel} from './PlayerStatusPanel';
import {QuickMenu} from './QuickMenu';
import {VirtualControls} from './VirtualControls';
import {WorldMap, type WorldMapHandle, type WorldRewardPopup} from './WorldMap';

interface GameWorldProps {
  character: SavedCharacterRecord;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onBackHome: () => void;
  onChangeCharacter: () => void;
  onOpenLearningHub: () => void;
  onOpenQuestBoard: () => void;
  onOpenInventory: () => void;
  onOpenShop: () => void;
  onOpenBlacksmith: () => void;
  onOpenBattle: (monsterId: MonsterId) => void;
  onStepSound: () => void;
  onBumpSound: () => void;
  onLevelUpSound?: () => void;
}

const MOVE_SPEED_TILES_PER_SEC = 4.5;
const WALK_FRAME_INTERVAL_MS = 140;
const STEP_SFX_INTERVAL_MS = 260;

function computeKeyboardVector(pressedKeys: Set<string>): MovementVector {
  let dx = 0;
  let dy = 0;
  if (pressedKeys.has('ArrowLeft') || pressedKeys.has('a') || pressedKeys.has('A')) dx -= 1;
  if (pressedKeys.has('ArrowRight') || pressedKeys.has('d') || pressedKeys.has('D')) dx += 1;
  if (pressedKeys.has('ArrowUp') || pressedKeys.has('w') || pressedKeys.has('W')) dy -= 1;
  if (pressedKeys.has('ArrowDown') || pressedKeys.has('s') || pressedKeys.has('S')) dy += 1;
  return {dx, dy};
}

function getFacingDirection(dx: number, dy: number, fallback: Direction): Direction {
  if (dx < 0) return 'left';
  if (dx > 0) return 'right';
  if (dy < 0) return 'up';
  if (dy > 0) return 'down';
  return fallback;
}

function formatSaveTime(isoTime: string): string {
  try {
    const date = new Date(isoTime);
    if (Number.isNaN(date.getTime())) return '--:--:--';
    return date.toLocaleTimeString('th-TH', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return '--:--:--';
  }
}

export function GameWorld({
  character,
  soundEnabled,
  onToggleSound,
  onBackHome,
  onChangeCharacter,
  onOpenLearningHub,
  onOpenQuestBoard,
  onOpenInventory,
  onOpenShop,
  onOpenBlacksmith,
  onOpenBattle,
  onStepSound,
  onBumpSound,
  onLevelUpSound,
}: GameWorldProps) {
  const {isShortLandscape, height: viewportHeight} = useScreenOrientation();
  const initialSaveRef = useRef<WorldSaveData | null>(null);
  if (!initialSaveRef.current) {
    initialSaveRef.current = loadWorldSaveState(
      character,
      INITIAL_WORLD_POSITION,
      canOccupyPosition,
    );
  }
  const initialSave = initialSaveRef.current;

  const [learningProgress] = useState<LearningProgressData>(() =>
    loadLearningProgress(character),
  );
  const [quizSave] = useState<QuizSaveData>(() => loadQuizSaveState(character));
  const [questSave, setQuestSave] = useState<QuestSaveData>(() =>
    loadQuestSaveState(character),
  );
  const [shopSave] = useState<ShopSaveData>(() =>
    loadShopSaveState(character),
  );
  const [combatSave] = useState<CombatSaveData>(() =>
    loadCombatSaveState(character),
  );
  const [enhancementSave] = useState<EnhancementSaveData>(() =>
    loadEnhancementSaveState(character),
  );

  const [xp, setXp] = useState<number>(() => initialSave.xp);
  const initialCombinedXp = computeCombinedCharacterXp({
    worldXp: initialSave.xp,
    learningXp: learningProgress.earnedLearningXp,
    quizXp: quizSave.totalQuizXpEarned,
    questXp: questSave.totalQuestXpEarned,
    combatXp: combatSave.totalCombatXpEarned,
  });

  const [inventorySave, setInventorySave] = useState<InventorySaveData>(() => {
    const loadedInv = loadInventorySaveState(character, initialCombinedXp);
    const synced = syncQuestRewardsToInventory(
      character,
      loadedInv,
      questSave,
      initialCombinedXp,
    );
    return synced.nextInventory;
  });

  const initialEffective = computeEffectiveCharacterStats(
    character.classId,
    initialCombinedXp,
    inventorySave.equipped,
    inventorySave.items,
  );

  const [playerPos, setPlayerPos] = useState<WorldPositionState>(() => initialSave.position);
  const [currentHp, setCurrentHp] = useState<number>(() =>
    Math.min(initialSave.hp, initialEffective.totals.maxHp),
  );
  const [currentMp, setCurrentMp] = useState<number>(() =>
    Math.min(initialSave.mp, initialEffective.totals.maxMp),
  );
  const [talkedNpcIds, setTalkedNpcIds] = useState<NpcId[]>(() => initialSave.talkedNpcIds);
  const [walkFrame, setWalkFrame] = useState<0 | 1>(0);
  const [touchVector, setTouchVector] = useState<MovementVector>({dx: 0, dy: 0});
  const [activeVector, setActiveVector] = useState<MovementVector>({dx: 0, dy: 0});
  const [bumpNotice, setBumpNotice] = useState('');
  const [saveNotice, setSaveNotice] = useState('');
  const [lastSavedAt, setLastSavedAt] = useState<string>(() => initialSave.savedAt);
  const [lastSaveMode, setLastSaveMode] = useState<'auto' | 'manual'>(() => initialSave.saveMode);
  const [miniMapOpen, setMiniMapOpen] = useState<boolean>(() => loadMiniMapOpen());
  const [activeNpc, setActiveNpc] = useState<NpcDefinition | null>(null);
  const [dialogueLineIndex, setDialogueLineIndex] = useState(0);
  const [statusOpen, setStatusOpen] = useState(false);
  const [encounterModalOpen, setEncounterModalOpen] = useState(false);
  const [hudHidden, setHudHidden] = useState(false);
  const [systemMenuOpen, setSystemMenuOpen] = useState(false);
  const [quickMenuOpen, setQuickMenuOpen] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState('');
  const [npcQuestFeedback, setNpcQuestFeedback] = useState('');
  const [rewardPopups, setRewardPopups] = useState<WorldRewardPopup[]>([]);
  const [stepDust, setStepDust] = useState<{x: number; y: number; key: number} | null>(null);
  const [rewardModalData, setRewardModalData] = useState<RewardCelebrationData | null>(
    null,
  );
  const [levelUpModalData, setLevelUpModalData] = useState<LevelUpEventData | null>(
    null,
  );

  const academyBonusXp =
    learningProgress.earnedLearningXp +
    quizSave.totalQuizXpEarned +
    questSave.totalQuestXpEarned +
    combatSave.totalCombatXpEarned;

  const {base: progression, totals} = computeEffectiveCharacterStats(
    character.classId,
    xp + academyBonusXp,
    inventorySave.equipped,
    inventorySave.items,
  );

  const worldMapRef = useRef<WorldMapHandle | null>(null);
  const systemMenuRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef<WorldPositionState>(playerPos);
  const xpRef = useRef<number>(xp);
  const academyBonusXpRef = useRef<number>(academyBonusXp);
  const hpRef = useRef<number>(currentHp);
  const mpRef = useRef<number>(currentMp);
  const talkedNpcIdsRef = useRef<NpcId[]>(talkedNpcIds);
  const questSaveRef = useRef<QuestSaveData>(questSave);
  const inventorySaveRef = useRef<InventorySaveData>(inventorySave);
  const touchVecRef = useRef<MovementVector>({dx: 0, dy: 0});
  const pressedKeysRef = useRef<Set<string>>(new Set());
  const isDialogueOpenRef = useRef(false);
  const wasMovingRef = useRef(false);
  const isMountedRef = useRef(true);
  const bumpCooldownRef = useRef<number>(0);
  const bumpClearTimeoutRef = useRef<number | null>(null);
  const saveClearTimeoutRef = useRef<number | null>(null);
  const lastStepSfxRef = useRef<number>(0);
  const lastWalkToggleRef = useRef<number>(0);
  const lastReactPosSyncRef = useRef<number>(0);
  const dustSeqRef = useRef<number>(0);
  const lastDustAtRef = useRef<number>(0);
  const rewardSeqRef = useRef<number>(0);
  const rewardTimeoutsRef = useRef<number[]>([]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const nearbyNpc = findNearestInteractableNpc(playerPos.x, playerPos.y);
  const nearbyNpcRef = useRef<NpcDefinition | null>(nearbyNpc);
  nearbyNpcRef.current = nearbyNpc;
  const nearbyMonster = findNearestMonsterSpawn(playerPos.x, playerPos.y);
  const nearbyMonsterRef = useRef<MonsterDefinition | null>(nearbyMonster);
  nearbyMonsterRef.current = nearbyMonster;
  isDialogueOpenRef.current =
    activeNpc !== null ||
    statusOpen ||
    encounterModalOpen ||
    rewardModalData !== null ||
    levelUpModalData !== null;

  const spawnWorldPopup = useCallback(
    (text: string, tone: WorldRewardPopup['tone']) => {
      const id = `wrp-${++rewardSeqRef.current}`;
      const pos = posRef.current;
      setRewardPopups((prev) => [...prev.slice(-3), {id, text, tone, x: pos.x, y: pos.y}]);
      const tid = window.setTimeout(() => {
        if (isMountedRef.current) {
          setRewardPopups((prev) => prev.filter((p) => p.id !== id));
        }
      }, 1450);
      rewardTimeoutsRef.current.push(tid);
    },
    [],
  );

  // Close System Sub-menu on outside click or Escape
  useEffect(() => {
    if (!systemMenuOpen) return;
    const handleOutside = (e: PointerEvent) => {
      if (systemMenuRef.current && !systemMenuRef.current.contains(e.target as Node)) {
        setSystemMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSystemMenuOpen(false);
    };
    document.addEventListener('pointerdown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [systemMenuOpen]);
  talkedNpcIdsRef.current = talkedNpcIds;
  xpRef.current = xp;
  academyBonusXpRef.current = academyBonusXp;
  questSaveRef.current = questSave;
  inventorySaveRef.current = inventorySave;
  hpRef.current = currentHp;
  mpRef.current = currentMp;

  const classInfo =
    CHARACTER_CLASSES.find((c) => c.id === character.classId) ?? CHARACTER_CLASSES[0];

  const persistWorldSave = useCallback(
    (
      mode: 'auto' | 'manual',
      overrides?: {
        position?: WorldPositionState;
        talkedNpcIds?: NpcId[];
        xp?: number;
        hp?: number;
        mp?: number;
      },
    ) => {
      const targetPos = overrides?.position ?? posRef.current;
      const targetTalked = overrides?.talkedNpcIds ?? talkedNpcIdsRef.current;
      const targetWorldXp = overrides?.xp ?? xpRef.current;
      const targetEffective = computeEffectiveCharacterStats(
        character.classId,
        targetWorldXp + academyBonusXpRef.current,
        inventorySaveRef.current.equipped,
        inventorySaveRef.current.items,
      );
      const targetHp = Math.min(targetEffective.totals.maxHp, overrides?.hp ?? hpRef.current);
      const targetMp = Math.min(targetEffective.totals.maxMp, overrides?.mp ?? mpRef.current);

      const saved = saveWorldSaveState({
        version: 1,
        characterId: character.characterId,
        callsign: character.callsign,
        classId: character.classId,
        level: targetEffective.base.level,
        xp: targetWorldXp,
        hp: targetHp,
        maxHp: targetEffective.totals.maxHp,
        mp: targetMp,
        maxMp: targetEffective.totals.maxMp,
        position: targetPos,
        talkedNpcIds: targetTalked,
        savedAt: new Date().toISOString(),
        saveMode: mode,
      });

      if (isMountedRef.current) {
        setLastSavedAt(saved.savedAt);
        setLastSaveMode(saved.saveMode);
      }

      if (mode === 'manual' && isMountedRef.current) {
        onStepSound();
        setSaveNotice(
          `บันทึกข้อมูลเกมสำเร็จ (LV.${saved.level} · X:${Math.round(saved.position.x)}, Y:${Math.round(saved.position.y)})`,
        );
        if (saveClearTimeoutRef.current) {
          window.clearTimeout(saveClearTimeoutRef.current);
        }
        saveClearTimeoutRef.current = window.setTimeout(() => setSaveNotice(''), 2600);
      }
    },
    [character.callsign, character.characterId, character.classId, onStepSound],
  );

  const handleToggleMiniMap = useCallback(() => {
    onStepSound();
    setMiniMapOpen((prev) => {
      const next = !prev;
      saveMiniMapOpen(next);
      return next;
    });
  }, [onStepSound]);

  const handleOpenStatus = useCallback(() => {
    onStepSound();
    pressedKeysRef.current.clear();
    touchVecRef.current = {dx: 0, dy: 0};
    setTouchVector({dx: 0, dy: 0});
    setActiveVector({dx: 0, dy: 0});
    setQuickMenuOpen(false);
    setSystemMenuOpen(false);
    setStatusFeedback('');
    setStatusOpen(true);
  }, [onStepSound]);

  const handleCloseStatus = useCallback(() => {
    onStepSound();
    pressedKeysRef.current.clear();
    touchVecRef.current = {dx: 0, dy: 0};
    setTouchVector({dx: 0, dy: 0});
    setActiveVector({dx: 0, dy: 0});
    setStatusOpen(false);
    setStatusFeedback('');
  }, [onStepSound]);

  const handlePracticeSkill = useCallback(() => {
    if (mpRef.current < 15) return;
    onStepSound();
    const eff = computeEffectiveCharacterStats(
      character.classId,
      xpRef.current + academyBonusXpRef.current,
      inventorySaveRef.current.equipped,
      inventorySaveRef.current.items,
    );
    const nextMp = Math.max(0, mpRef.current - 15);
    const nextHp =
      character.classId === 'healer'
        ? Math.min(eff.totals.maxHp, hpRef.current + 20)
        : hpRef.current;

    mpRef.current = nextMp;
    hpRef.current = nextHp;
    setCurrentMp(nextMp);
    setCurrentHp(nextHp);

    setStatusFeedback(
      character.classId === 'healer'
        ? `ใช้ ${classInfo.classSkillName} (-15 MP / ฟื้นฟู +20 HP)`
        : `ใช้ ${classInfo.classSkillName} (-15 MP)`,
    );
    persistWorldSave('auto', {hp: nextHp, mp: nextMp});
  }, [character.classId, classInfo.classSkillName, onStepSound, persistWorldSave]);

  const handlePracticeStamina = useCallback(() => {
    if (hpRef.current <= 15) return;
    onStepSound();
    const nextHp = Math.max(10, hpRef.current - 15);
    hpRef.current = nextHp;
    setCurrentHp(nextHp);
    setStatusFeedback('ฝึกซ้อมความทนทาน (-15 HP)');
    persistWorldSave('auto', {hp: nextHp});
  }, [onStepSound, persistWorldSave]);

  const handleRestRecover = useCallback(() => {
    onStepSound();
    const eff = computeEffectiveCharacterStats(
      character.classId,
      xpRef.current + academyBonusXpRef.current,
      inventorySaveRef.current.equipped,
      inventorySaveRef.current.items,
    );
    hpRef.current = eff.totals.maxHp;
    mpRef.current = eff.totals.maxMp;
    setCurrentHp(eff.totals.maxHp);
    setCurrentMp(eff.totals.maxMp);
    setStatusFeedback('พักฟื้นพลัง HP และ MP เต็ม 100% แล้ว');
    persistWorldSave('auto', {hp: eff.totals.maxHp, mp: eff.totals.maxMp});
  }, [character.classId, onStepSound, persistWorldSave]);

  const handleOpenDialogue = useCallback(
    (npc: NpcDefinition) => {
      onStepSound();
      setBumpNotice('');
      pressedKeysRef.current.clear();
      touchVecRef.current = {dx: 0, dy: 0};
      setTouchVector({dx: 0, dy: 0});
      setActiveVector({dx: 0, dy: 0});

      let nextPos = posRef.current;
      // Turn player toward the NPC naturally
      const dx = npc.x - posRef.current.x;
      const dy = npc.y - posRef.current.y;
      if (Math.abs(dx) > 0.1 || Math.abs(dy) > 0.1) {
        const faceDir: Direction =
          Math.abs(dx) >= Math.abs(dy)
            ? dx > 0
              ? 'right'
              : 'left'
            : dy > 0
              ? 'down'
              : 'up';
        if (faceDir !== posRef.current.direction) {
          nextPos = {...posRef.current, direction: faceDir};
          posRef.current = nextPos;
          setPlayerPos(nextPos);
        }
      }

      let nextTalked = talkedNpcIdsRef.current;
      let nextXp = xpRef.current;
      let nextHp = hpRef.current;
      let nextMp = mpRef.current;

      if (!nextTalked.includes(npc.id)) {
        const prevProg = computeCharacterProgression(
          character.classId,
          nextXp + academyBonusXpRef.current,
        );
        nextTalked = [...nextTalked, npc.id];
        nextXp += 40;
        const nextEff = computeEffectiveCharacterStats(
          character.classId,
          nextXp + academyBonusXpRef.current,
          inventorySaveRef.current.equipped,
          inventorySaveRef.current.items,
        );

        if (nextEff.base.level > prevProg.level) {
          nextHp = nextEff.totals.maxHp;
          nextMp = nextEff.totals.maxMp;
          onLevelUpSound?.();
          spawnWorldPopup(`LEVEL UP! LV.${nextEff.base.level}`, 'level');
          setSaveNotice(
            `เลื่อนระดับเป็น LV.${nextEff.base.level} (${nextEff.base.rankTitle})! HP/MP เต็มแล้ว`,
          );
        } else {
          spawnWorldPopup('+40 EXP', 'xp');
          setSaveNotice(`พบปะ ${npc.name} ครั้งแรก · ได้รับ +40 EXP`);
        }

        if (saveClearTimeoutRef.current) {
          window.clearTimeout(saveClearTimeoutRef.current);
        }
        saveClearTimeoutRef.current = window.setTimeout(() => setSaveNotice(''), 2800);

        talkedNpcIdsRef.current = nextTalked;
        xpRef.current = nextXp;
        hpRef.current = nextHp;
        mpRef.current = nextMp;
        setTalkedNpcIds(nextTalked);
        setXp(nextXp);
        setCurrentHp(nextHp);
        setCurrentMp(nextMp);
      }

      persistWorldSave('auto', {
        position: nextPos,
        talkedNpcIds: nextTalked,
        xp: nextXp,
        hp: nextHp,
        mp: nextMp,
      });

      setQuickMenuOpen(false);
      setSystemMenuOpen(false);
      setDialogueLineIndex(0);
      setNpcQuestFeedback('');
      setActiveNpc(npc);
    },
    [character.classId, onLevelUpSound, onStepSound, persistWorldSave, spawnWorldPopup],
  );

  const handleNextDialogueLine = useCallback(() => {
    onStepSound();
    setDialogueLineIndex((prev) => {
      if (!activeNpc) return prev;
      return Math.min(activeNpc.dialogueLines.length - 1, prev + 1);
    });
  }, [activeNpc, onStepSound]);

  const handleCloseDialogue = useCallback(() => {
    onStepSound();
    pressedKeysRef.current.clear();
    touchVecRef.current = {dx: 0, dy: 0};
    setTouchVector({dx: 0, dy: 0});
    setActiveVector({dx: 0, dy: 0});
    setActiveNpc(null);
    setDialogueLineIndex(0);
    setNpcQuestFeedback('');
  }, [onStepSound]);

  const showCollisionHint = useCallback(
    (reason: TileType | 'boundary' | 'npc' | null) => {
      if (!reason) return;
      const now = performance.now();
      if (now - bumpCooldownRef.current < 900) return;
      bumpCooldownRef.current = now;
      onBumpSound();

      if (reason === 'water') {
        setBumpNotice('แม่น้ำลึกเกินไป ต้องเดินข้ามที่สะพานไม้');
      } else if (reason === 'house_wall' || reason === 'house_roof') {
        setBumpNotice('ไม่สามารถเดินทะลุกำแพงบ้านได้');
      } else if (reason === 'house_door') {
        setBumpNotice('ประตูอาคารปิดอยู่');
      } else if (reason === 'tree') {
        setBumpNotice('แนวป่าทึบล้อมรอบหมู่บ้าน');
      } else if (reason === 'npc') {
        setBumpNotice('มี NPC ยืนอยู่ตรงนี้ กดปุ่ม "พูดคุย" ได้เลย');
      } else if (reason === 'boundary') {
        setBumpNotice('สุดขอบเขตแผนที่หมู่บ้านแล้ว');
      }

      if (bumpClearTimeoutRef.current) {
        window.clearTimeout(bumpClearTimeoutRef.current);
      }
      bumpClearTimeoutRef.current = window.setTimeout(() => setBumpNotice(''), 1700);
    },
    [onBumpSound],
  );

  // Sync touch vector ref & UI state (ignored while dialogue is open)
  const handleTouchVectorChange = useCallback((vec: MovementVector) => {
    if (isDialogueOpenRef.current) {
      touchVecRef.current = {dx: 0, dy: 0};
      setTouchVector({dx: 0, dy: 0});
      return;
    }
    touchVecRef.current = vec;
    setTouchVector(vec);
  }, []);

  // Keyboard listener tracking multi-key holds for diagonal movement + talk shortcut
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
      if (isDialogueOpenRef.current) {
        if (moveKeys.has(e.key)) {
          e.preventDefault();
        }
        return;
      }

      if (e.key === 'e' || e.key === 'E' || e.key === 'Enter' || e.key === ' ') {
        if (nearbyNpcRef.current) {
          e.preventDefault();
          handleOpenDialogue(nearbyNpcRef.current);
          return;
        }
        if (nearbyMonsterRef.current) {
          e.preventDefault();
          persistWorldSave('auto');
          onOpenBattle(nearbyMonsterRef.current.id);
          return;
        }
      }

      if (!moveKeys.has(e.key)) return;
      e.preventDefault();
      pressedKeysRef.current.add(e.key);
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (!moveKeys.has(e.key)) return;
      pressedKeysRef.current.delete(e.key);
    };

    const handleBlurOrHide = () => {
      pressedKeysRef.current.clear();
      touchVecRef.current = {dx: 0, dy: 0};
      setTouchVector({dx: 0, dy: 0});
      setActiveVector({dx: 0, dy: 0});
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlurOrHide);
    document.addEventListener('visibilitychange', handleBlurOrHide);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlurOrHide);
      document.removeEventListener('visibilitychange', handleBlurOrHide);
    };
  }, [handleOpenDialogue, onOpenBattle, persistWorldSave]);

  // Smooth 60fps Delta-Time Movement + Collision Resolution Loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let lastSaveTime = performance.now();

    const tick = (now: number) => {
      const dtSec = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      if (isDialogueOpenRef.current) {
        setActiveVector((prev) => (prev.dx === 0 && prev.dy === 0 ? prev : {dx: 0, dy: 0}));
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      const keyVec = computeKeyboardVector(pressedKeysRef.current);
      const rawDx = touchVecRef.current.dx !== 0 ? touchVecRef.current.dx : keyVec.dx;
      const rawDy = touchVecRef.current.dy !== 0 ? touchVecRef.current.dy : keyVec.dy;

      setActiveVector((prev) =>
        prev.dx === rawDx && prev.dy === rawDy ? prev : {dx: rawDx, dy: rawDy},
      );

      if (rawDx !== 0 || rawDy !== 0) {
        wasMovingRef.current = true;
        const cur = posRef.current;
        const nextDir = getFacingDirection(rawDx, rawDy, cur.direction);
        const stepDist = MOVE_SPEED_TILES_PER_SEC * dtSec;

        const resolved = resolveWorldMovement(cur.x, cur.y, rawDx, rawDy, stepDist);

        if (resolved.movedDist > 0.0001 || nextDir !== cur.direction) {
          const prevNpcId = nearbyNpcRef.current?.id ?? null;
          const prevMonsterId = nearbyMonsterRef.current?.id ?? null;
          const updated: WorldPositionState = {
            x: resolved.x,
            y: resolved.y,
            direction: nextDir,
          };
          posRef.current = updated;

          // Direct-DOM 60fps player + camera sync (zero full-tree React re-render per frame)
          worldMapRef.current?.syncPlayerPosition(updated);

          const nextNpcId = findNearestInteractableNpc(updated.x, updated.y)?.id ?? null;
          const nextMonsterId = findNearestMonsterSpawn(updated.x, updated.y)?.id ?? null;
          const interactionChanged =
            nextNpcId !== prevNpcId || nextMonsterId !== prevMonsterId;

          if (
            interactionChanged ||
            nextDir !== cur.direction ||
            now - lastReactPosSyncRef.current >= 80
          ) {
            lastReactPosSyncRef.current = now;
            setPlayerPos(updated);
          }

          if (resolved.movedDist > 0.0001) {
            if (!resolved.blockedReason) {
              setBumpNotice('');
            }
            if (now - lastWalkToggleRef.current >= WALK_FRAME_INTERVAL_MS) {
              lastWalkToggleRef.current = now;
              setWalkFrame((prev) => (prev === 0 ? 1 : 0));
            }
            if (now - lastDustAtRef.current >= 220) {
              lastDustAtRef.current = now;
              setStepDust({x: cur.x, y: cur.y, key: ++dustSeqRef.current});
            }
            if (now - lastStepSfxRef.current >= STEP_SFX_INTERVAL_MS) {
              lastStepSfxRef.current = now;
              onStepSound();
            }
          }
        }

        if (resolved.blockedReason && resolved.movedDist < 0.001) {
          showCollisionHint(resolved.blockedReason);
        }

        if (now - lastSaveTime >= 400) {
          lastSaveTime = now;
          persistWorldSave('auto');
        }
      } else if (wasMovingRef.current) {
        wasMovingRef.current = false;
        lastSaveTime = now;
        // Final exact position sync when coming to a stop
        setPlayerPos(posRef.current);
        setStepDust(null);
        persistWorldSave('auto');
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const handleBeforeExit = () => {
      persistWorldSave('auto');
    };

    window.addEventListener('pagehide', handleBeforeExit);
    window.addEventListener('beforeunload', handleBeforeExit);

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pagehide', handleBeforeExit);
      window.removeEventListener('beforeunload', handleBeforeExit);
      persistWorldSave('auto');
    };
  }, [onStepSound, persistWorldSave, showCollisionHint]);

  useEffect(() => {
    const pendingRewards = rewardTimeoutsRef.current;
    return () => {
      if (bumpClearTimeoutRef.current) {
        window.clearTimeout(bumpClearTimeoutRef.current);
      }
      if (saveClearTimeoutRef.current) {
        window.clearTimeout(saveClearTimeoutRef.current);
      }
      for (const tid of pendingRewards) {
        window.clearTimeout(tid);
      }
    };
  }, []);

  const handleResetSpawn = () => {
    onStepSound();
    setBumpNotice('');
    posRef.current = INITIAL_WORLD_POSITION;
    setPlayerPos(INITIAL_WORLD_POSITION);
    persistWorldSave('auto', {position: INITIAL_WORLD_POSITION});
  };

  const isDialogueOpen = activeNpc !== null;
  const isUiLocked = isDialogueOpen || statusOpen || encounterModalOpen;
  const isMoving = !isUiLocked && (activeVector.dx !== 0 || activeVector.dy !== 0);
  const zoneLabel = getZoneLabelAt(playerPos.x, playerPos.y);

  // Track entered village zones for Exploration Quests
  useEffect(() => {
    if (!questSaveRef.current.visitedZones.includes(zoneLabel)) {
      const nextQuestSave = recordVisitedZoneAndSave(
        character,
        questSaveRef.current,
        zoneLabel,
      );
      questSaveRef.current = nextQuestSave;
      setQuestSave(nextQuestSave);
    }
  }, [character, zoneLabel]);

  const currentWorldSnapshot: WorldSaveData = {
    version: 1,
    characterId: character.characterId,
    callsign: character.callsign,
    classId: character.classId,
    level: progression.level,
    xp,
    hp: currentHp,
    maxHp: totals.maxHp,
    mp: currentMp,
    maxMp: totals.maxMp,
    position: playerPos,
    talkedNpcIds,
    savedAt: lastSavedAt,
    saveMode: lastSaveMode,
  };

  const questEvaluations = evaluateAllQuests(
    questSave,
    learningProgress,
    quizSave,
    currentWorldSnapshot,
    combatSave,
  );
  const readyToClaimCount = questEvaluations.filter((e) => e.status === 'completed').length;

  const handleNpcAcceptQuest = (questId: string) => {
    const res = acceptQuestAndSave(character, questSave, questId);
    if (!res.acceptedNow) return;
    onStepSound();
    questSaveRef.current = res.nextSave;
    setQuestSave(res.nextSave);
    const ev = questEvaluations.find((e) => e.quest.id === questId);
    setNpcQuestFeedback(
      ev?.isConditionMet
        ? `รับภารกิจ "${ev.quest.titleThai}" แล้ว · เงื่อนไขครบ พร้อมกดรับรางวัล!`
        : `รับภารกิจ "${ev?.quest.titleThai ?? questId}" สำเร็จแล้ว`,
    );
  };

  const handleNpcClaimReward = (questId: string) => {
    const prevLevel = progression.level;
    const res = claimQuestRewardAndSave(
      character,
      questSave,
      questId,
      learningProgress,
      quizSave,
      currentWorldSnapshot,
      combatSave,
    );
    if (!res.claimedNow) {
      onBumpSound();
      setNpcQuestFeedback('ไม่สามารถรับรางวัลซ้ำได้ หรือเงื่อนไขภารกิจยังไม่ครบ');
      return;
    }

    onLevelUpSound?.();
    questSaveRef.current = res.nextSave;
    setQuestSave(res.nextSave);

    const updatedBonusXp =
      learningProgress.earnedLearningXp +
      quizSave.totalQuizXpEarned +
      res.nextSave.totalQuestXpEarned +
      combatSave.totalCombatXpEarned;
    academyBonusXpRef.current = updatedBonusXp;

    const syncedInv = syncQuestRewardsToInventory(
      character,
      inventorySaveRef.current,
      res.nextSave,
      xpRef.current + updatedBonusXp,
    );
    inventorySaveRef.current = syncedInv.nextInventory;
    setInventorySave(syncedInv.nextInventory);

    const nextEff = computeEffectiveCharacterStats(
      character.classId,
      xpRef.current + updatedBonusXp,
      syncedInv.nextInventory.equipped,
      syncedInv.nextInventory.items,
    );

    if (nextEff.base.level > prevLevel) {
      hpRef.current = nextEff.totals.maxHp;
      mpRef.current = nextEff.totals.maxMp;
      setCurrentHp(nextEff.totals.maxHp);
      setCurrentMp(nextEff.totals.maxMp);
      spawnWorldPopup(`LEVEL UP! LV.${nextEff.base.level}`, 'level');
      setLevelUpModalData({
        classId: character.classId,
        previousLevel: prevLevel,
        newLevel: nextEff.base.level,
        rankTitle: nextEff.base.rankTitle,
        isMaxLevel: nextEff.base.isMaxTier,
        xpIntoLevel: nextEff.base.xpIntoLevel,
        xpNeededForLevel: nextEff.base.xpNeededForLevel,
        xpRemainingToNext: nextEff.base.xpRemainingToNext,
        totalXp: nextEff.base.totalXp,
        source: 'quest',
      });
    } else {
      spawnWorldPopup(`+${res.xpEarned} EXP · +${res.goldEarned}G`, 'gold');
    }

    const questDef = questEvaluations.find((e) => e.quest.id === questId)?.quest;
    const itemDef = questDef ? getItemDefinition(questDef.rewards.item.id) : undefined;
    const rarity = itemDef?.rarity ?? questDef?.rewards.item.rarity;
    const isRareItem = rarity === 'Rare' || rarity === 'Epic';
    setRewardModalData({
      title: questDef?.titleThai ?? 'Quest Reward',
      xpEarned: res.xpEarned,
      goldEarned: res.goldEarned,
      claimedCount: 1,
      items: [
        {
          id: questDef?.rewards.item.id ?? questId,
          nameThai:
            res.itemNameThai ??
            itemDef?.nameThai ??
            questDef?.rewards.item.nameThai ??
            'Reward Item',
          quantity: 1,
          isRare: isRareItem,
          iconType: itemDef?.iconType ?? questDef?.rewards.item.iconType,
        },
      ],
    });

    persistWorldSave('auto', {
      hp: hpRef.current,
      mp: mpRef.current,
    });

    setNpcQuestFeedback(
      nextEff.base.level > prevLevel
        ? `รับรางวัล +${res.xpEarned} EXP, +${res.goldEarned} Gold, "${res.itemNameThai}" · เลื่อนระดับเป็น LV.${nextEff.base.level}!`
        : `รับรางวัล +${res.xpEarned} EXP, +${res.goldEarned} Gold และ "${res.itemNameThai}" (ส่งเข้ากระเป๋าแล้ว)!`,
    );
  };

  const handleNpcClaimAllRewards = () => {
    const readyList = questEvaluations.filter((e) => e.status === 'completed');
    if (readyList.length === 0) {
      onBumpSound();
      setNpcQuestFeedback('ยังไม่มีรางวัลภารกิจที่พร้อมกดรับทั้งหมด');
      return;
    }

    const prevLevel = progression.level;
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
        currentWorldSnapshot,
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
      onBumpSound();
      setNpcQuestFeedback('รางวัลเหล่านี้ถูกรับไปแล้ว ไม่สามารถรับซ้ำได้');
      return;
    }

    onLevelUpSound?.();
    questSaveRef.current = runningQuestSave;
    setQuestSave(runningQuestSave);

    const updatedBonusXp =
      learningProgress.earnedLearningXp +
      quizSave.totalQuizXpEarned +
      runningQuestSave.totalQuestXpEarned +
      combatSave.totalCombatXpEarned;
    academyBonusXpRef.current = updatedBonusXp;

    const syncedInv = syncQuestRewardsToInventory(
      character,
      inventorySaveRef.current,
      runningQuestSave,
      xpRef.current + updatedBonusXp,
    );
    inventorySaveRef.current = syncedInv.nextInventory;
    setInventorySave(syncedInv.nextInventory);

    const nextEff = computeEffectiveCharacterStats(
      character.classId,
      xpRef.current + updatedBonusXp,
      syncedInv.nextInventory.equipped,
      syncedInv.nextInventory.items,
    );

    if (nextEff.base.level > prevLevel) {
      hpRef.current = nextEff.totals.maxHp;
      mpRef.current = nextEff.totals.maxMp;
      setCurrentHp(nextEff.totals.maxHp);
      setCurrentMp(nextEff.totals.maxMp);
      spawnWorldPopup(`LEVEL UP! LV.${nextEff.base.level}`, 'level');
      setLevelUpModalData({
        classId: character.classId,
        previousLevel: prevLevel,
        newLevel: nextEff.base.level,
        rankTitle: nextEff.base.rankTitle,
        isMaxLevel: nextEff.base.isMaxTier,
        xpIntoLevel: nextEff.base.xpIntoLevel,
        xpNeededForLevel: nextEff.base.xpNeededForLevel,
        xpRemainingToNext: nextEff.base.xpRemainingToNext,
        totalXp: nextEff.base.totalXp,
        source: 'quest',
      });
    } else {
      spawnWorldPopup(`+${totalXpEarned} EXP · +${totalGoldEarned}G`, 'gold');
    }

    setRewardModalData({
      title: `Claimed All (${claimedCount})`,
      xpEarned: totalXpEarned,
      goldEarned: totalGoldEarned,
      claimedCount,
      items: claimedItems,
    });

    persistWorldSave('auto', {
      hp: hpRef.current,
      mp: mpRef.current,
    });

    setNpcQuestFeedback(
      nextEff.base.level > prevLevel
        ? `รับรางวัลทั้งหมด ${claimedCount} ภารกิจ (+${totalXpEarned} EXP, +${totalGoldEarned} Gold) · เลื่อนระดับเป็น LV.${nextEff.base.level}!`
        : `รับรางวัลทั้งหมด ${claimedCount} ภารกิจ (+${totalXpEarned} EXP, +${totalGoldEarned} Gold) สำเร็จ!`,
    );
  };

  const playerGold = computePlayerGold(
    questSave,
    shopSave,
    combatSave,
    enhancementSave,
  );
  const hpPct = Math.max(0, Math.min(100, Math.round((currentHp / totals.maxHp) * 100)));
  const mpPct = Math.max(0, Math.min(100, Math.round((currentMp / totals.maxMp) * 100)));

  return (
    <section
      aria-label="หน้าจอ Pixel World หมู่บ้านเริ่มต้น"
      className="py-3 sm:py-5 lg:py-6 [@media(orientation:landscape)_and_(max-height:560px)]:py-0 landscape-cockpit-viewport [@media(orientation:landscape)_and_(max-height:560px)]:flex [@media(orientation:landscape)_and_(max-height:560px)]:flex-col [@media(orientation:landscape)_and_(max-height:560px)]:overflow-hidden [@media(orientation:landscape)_and_(max-height:560px)]:bg-[#0A0D1B]"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-2.5 sm:space-y-3 [@media(orientation:landscape)_and_(max-height:560px)]:max-w-none [@media(orientation:landscape)_and_(max-height:560px)]:w-full [@media(orientation:landscape)_and_(max-height:560px)]:h-full [@media(orientation:landscape)_and_(max-height:560px)]:pl-[max(0.375rem,var(--safe-left))] [@media(orientation:landscape)_and_(max-height:560px)]:pr-[max(0.375rem,var(--safe-right))] [@media(orientation:landscape)_and_(max-height:560px)]:pt-[max(0.25rem,var(--safe-top))] [@media(orientation:landscape)_and_(max-height:560px)]:pb-[max(0.25rem,var(--safe-bottom))] [@media(orientation:landscape)_and_(max-height:560px)]:flex [@media(orientation:landscape)_and_(max-height:560px)]:flex-col [@media(orientation:landscape)_and_(max-height:560px)]:gap-1 [@media(orientation:landscape)_and_(max-height:560px)]:space-y-0">
        {/* Redesigned Compact Top HUD (Low height, clear HP/MP/EXP bars, System sub-menu & Hide HUD toggle) */}
        {!hudHidden && (
          <header className="relative z-40 hud-bar-surface px-2 py-1.5 sm:px-3 sm:py-2 [@media(orientation:landscape)_and_(max-height:560px)]:px-2 [@media(orientation:landscape)_and_(max-height:560px)]:py-1 shrink-0">
            <div className="flex items-center justify-between gap-2 sm:gap-3">
              {/* Left: Portrait + Name + Level + Gold */}
              <div className="flex items-center gap-2 min-w-0 shrink-0">
                <div className="w-8 h-8 sm:w-10 sm:h-10 [@media(orientation:landscape)_and_(max-height:560px)]:w-8 [@media(orientation:landscape)_and_(max-height:560px)]:h-8 border-2 border-[#F5B82E] bg-[#141833] shrink-0 overflow-hidden">
                  <PixelImage
                    src={classInfo.imageSrc}
                    alt={`ตัวละคร ${character.callsign}`}
                    fallbackLabel={character.englishName}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0 leading-tight">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs sm:text-sm font-bold text-white truncate max-w-[68px] sm:max-w-[140px]">
                      {character.callsign}
                    </span>
                    <span className="font-pixel text-[9px] sm:text-[10px] text-[#F5B82E] inline-flex items-center gap-1 tabular-nums shrink-0">
                      <span>LV.{progression.level}</span>
                      {progression.isMaxTier && (
                        <span className="px-1 py-[1px] text-[7.5px] bg-[#2B200B] border border-[#F5B82E] text-[#FDE68A] leading-none">
                          MAX
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] text-[#9AA6D6]">
                    <span className="inline-flex items-center gap-0.5 font-pixel text-[9px] sm:text-[10px] text-[#FDE68A] tabular-nums shrink-0">
                      <PixelCoinIcon className="w-3 h-3 shrink-0" />
                      {playerGold}G
                    </span>
                    <span className="hidden md:inline text-[#475596]">·</span>
                    <span className="hidden md:inline truncate max-w-[140px]">{zoneLabel}</span>
                  </div>
                </div>
              </div>

              {/* Center: Compact Color-Coded HP / MP / EXP Bars */}
              <div className="flex-1 min-w-[160px] max-w-[460px] grid grid-cols-[minmax(0,0.88fr)_minmax(0,0.88fr)_minmax(0,1.28fr)] gap-1.5 sm:gap-2.5">
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center justify-between gap-0.5 text-[8.5px] sm:text-[9.5px] font-pixel leading-none whitespace-nowrap">
                    <span className="text-[#EF4444] shrink-0">HP</span>
                    <span className="text-white tabular-nums truncate">
                      {currentHp}/{totals.maxHp}
                    </span>
                  </div>
                  <div className="h-2 sm:h-2.5 bg-[#080B18] border border-[#3C4678] p-[1px]">
                    <div
                      className="h-full bg-[#EF4444] transition-all duration-200"
                      style={{width: `${hpPct}%`}}
                    />
                  </div>
                </div>

                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center justify-between gap-0.5 text-[8.5px] sm:text-[9.5px] font-pixel leading-none whitespace-nowrap">
                    <span className="text-[#38BDF8] shrink-0">MP</span>
                    <span className="text-white tabular-nums truncate">
                      {currentMp}/{totals.maxMp}
                    </span>
                  </div>
                  <div className="h-2 sm:h-2.5 bg-[#080B18] border border-[#3C4678] p-[1px]">
                    <div
                      className="h-full bg-[#38BDF8] transition-all duration-200"
                      style={{width: `${mpPct}%`}}
                    />
                  </div>
                </div>

                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center justify-between gap-1 text-[8px] sm:text-[9px] font-pixel leading-none whitespace-nowrap">
                    <span className="text-[#F5B82E] shrink-0">EXP</span>
                    <span className="text-[#FDE68A] tabular-nums truncate">
                      {progression.isMaxTier
                        ? 'MAX'
                        : `${progression.progressPercent}% (${progression.xpIntoLevel}/${progression.xpNeededForLevel})`}
                    </span>
                  </div>
                  <div className="h-2 sm:h-2.5 bg-[#080B18] border border-[#3C4678] p-[1px]">
                    <div
                      className="h-full bg-[#F5B82E] transition-[width] duration-300 ease-out"
                      style={{width: `${progression.progressPercent}%`}}
                    />
                  </div>
                </div>
              </div>

              {/* Right: Hide HUD Toggle + System Sub-menu (Save, Status, Sound, Forge, Class, Exit) */}
              <div ref={systemMenuRef} className="relative flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onStepSound();
                    setSystemMenuOpen(false);
                    setQuickMenuOpen(false);
                    setHudHidden(true);
                  }}
                  aria-label="ซ่อนแถบ HUD"
                  title="ซ่อน HUD"
                  className="inline-flex items-center justify-center min-w-[40px] sm:min-w-[44px] min-h-[40px] sm:min-h-[44px] bg-[#161B36] hover:bg-[#212952] border border-[#3C4678] text-[#C8D0F0] cursor-pointer transition-colors"
                >
                  <EyeOff className="w-4 h-4 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onStepSound();
                    setQuickMenuOpen(false);
                    setSystemMenuOpen((prev) => !prev);
                  }}
                  aria-expanded={systemMenuOpen}
                  aria-label="เมนูตั้งค่าและระบบ"
                  title="Settings / Save / Exit"
                  className={`inline-flex items-center justify-center gap-1.5 px-2.5 min-w-[40px] sm:min-w-[44px] min-h-[40px] sm:min-h-[44px] border font-pixel text-[10px] cursor-pointer transition-colors ${
                    systemMenuOpen
                      ? 'bg-[#F5B82E] border-[#FFF3C4] text-[#0D1021]'
                      : 'bg-[#161B36] hover:bg-[#212952] border-[#4B5896] text-white'
                  }`}
                >
                  {systemMenuOpen ? (
                    <X className="w-4 h-4 shrink-0" />
                  ) : (
                    <Settings className="w-4 h-4 text-[#F5B82E] shrink-0" />
                  )}
                  <span className="hidden sm:inline">System</span>
                </button>

                {/* System Dropdown Sub-menu */}
                {systemMenuOpen && (
                  <div
                    role="menu"
                    aria-label="เมนูระบบเกม"
                    className="menu-pop-in absolute top-[calc(100%+6px)] right-0 z-50 w-56 max-w-[calc(100vw-24px)] p-2 bg-[#0D1021]/96 border-2 border-[#4B5896] shadow-2xl space-y-1.5"
                  >
                    <div className="px-2 py-1 border-b border-[#252D57] flex items-center justify-between text-[10px] text-[#9AA6D6] tabular-nums">
                      <span>{lastSaveMode === 'manual' ? 'Manual Save' : 'Auto Save'}</span>
                      <span className="font-pixel text-[#2EE59D]">
                        {formatSaveTime(lastSavedAt)}
                      </span>
                    </div>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setSystemMenuOpen(false);
                        persistWorldSave('manual');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 min-h-[44px] bg-[#161B36] hover:bg-[#212952] border border-[#2C3668] text-xs font-semibold text-white cursor-pointer"
                    >
                      <Save className="w-4 h-4 text-[#2EE59D] shrink-0" />
                      <span>Save Game</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleOpenStatus}
                      className="w-full flex items-center gap-2.5 px-3 py-2 min-h-[44px] bg-[#161B36] hover:bg-[#212952] border border-[#2C3668] text-xs font-semibold text-white cursor-pointer"
                    >
                      <Shield className="w-4 h-4 text-[#F5B82E] shrink-0" />
                      <span>Character Status</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setSystemMenuOpen(false);
                        persistWorldSave('auto');
                        onOpenBlacksmith();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 min-h-[44px] bg-[#161B36] hover:bg-[#212952] border border-[#2C3668] text-xs font-semibold text-[#FED7AA] cursor-pointer"
                    >
                      <Hammer className="w-4 h-4 text-[#F97316] shrink-0" />
                      <span>Blacksmith Forge</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={onToggleSound}
                      className="w-full flex items-center justify-between gap-2 px-3 py-2 min-h-[44px] bg-[#161B36] hover:bg-[#212952] border border-[#2C3668] text-xs font-semibold text-white cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <PixelSpeakerIcon muted={!soundEnabled} className="w-4 h-4 shrink-0" />
                        <span>Sound Effects</span>
                      </span>
                      <span className={`font-pixel text-[9px] ${soundEnabled ? 'text-[#2EE59D]' : 'text-[#9AA6D6]'}`}>
                        {soundEnabled ? 'ON' : 'OFF'}
                      </span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setSystemMenuOpen(false);
                        handleResetSpawn();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 min-h-[44px] bg-[#161B36] hover:bg-[#212952] border border-[#2C3668] text-xs font-semibold text-white cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4 text-[#38BDF8] shrink-0" />
                      <span>Reset Position</span>
                    </button>

                    <div className="pt-1 border-t border-[#252D57] grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setSystemMenuOpen(false);
                          persistWorldSave('auto');
                          onChangeCharacter();
                        }}
                        className="flex items-center justify-center gap-1 px-2 py-2 min-h-[44px] bg-[#161B36] hover:bg-[#212952] border border-[#2C3668] text-[11px] font-semibold text-[#C8D0F0] cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                        <span>อาชีพ</span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setSystemMenuOpen(false);
                          persistWorldSave('auto');
                          onBackHome();
                        }}
                        className="flex items-center justify-center gap-1 px-2 py-2 min-h-[44px] bg-[#281523] hover:bg-[#3A1C32] border border-[#7A3049] text-[11px] font-semibold text-[#FECDD3] cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                        <span>Exit</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </header>
        )}

        {/* Main Responsive Game Stage (Landscape Full-Screen Cockpit / Portrait & Desktop Grid) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 [@media(orientation:landscape)_and_(max-height:560px)]:block [@media(orientation:landscape)_and_(max-height:560px)]:flex-1 [@media(orientation:landscape)_and_(max-height:560px)]:min-h-0 gap-3 sm:gap-4 items-stretch">
          {/* 2D Top-Down Pixel World Canvas */}
          <div className="lg:col-span-8 border-2 border-[#2C3668] bg-[#0B0E1D] relative overflow-hidden h-[360px] sm:h-[460px] lg:h-[560px] [@media(orientation:landscape)_and_(max-height:560px)]:h-full [@media(orientation:landscape)_and_(max-height:560px)]:w-full min-h-[240px] shadow-lg">
            <WorldMap
              ref={worldMapRef}
              playerPos={playerPos}
              walkFrame={walkFrame}
              isMoving={isMoving}
              classId={character.classId}
              callsign={character.callsign}
              nearbyNpcId={nearbyNpc?.id ?? null}
              talkingNpcId={activeNpc?.id ?? null}
              onTalkNpc={handleOpenDialogue}
              nearbyMonsterId={nearbyMonster?.id ?? null}
              onEngageMonster={(monster) => {
                setQuickMenuOpen(false);
                setSystemMenuOpen(false);
                persistWorldSave('auto');
                onOpenBattle(monster.id);
              }}
              rewardPopups={rewardPopups}
              stepDust={stepDust}
            />

            {/* Show HUD Restore Button when player hides Top HUD */}
            {hudHidden && (
              <button
                type="button"
                onClick={() => {
                  onStepSound();
                  setHudHidden(false);
                }}
                aria-label="แสดงแถบ HUD"
                className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 z-30 inline-flex items-center gap-1.5 px-2.5 py-2 min-h-[44px] bg-[#0D1021]/90 hover:bg-[#192147] border-2 border-[#F5B82E] text-[#FDE68A] font-pixel text-[10px] shadow-lg cursor-pointer"
              >
                <Eye className="w-4 h-4 shrink-0" />
                <span>HUD</span>
              </button>
            )}

            {/* Compact Floating Player Status Panel (Live LV, HP & MP with smooth animations) */}
            {!isUiLocked && (
              <div
                className={`absolute z-30 transition-[top,left] duration-150 ${
                  hudHidden
                    ? 'top-[54px] left-1.5 sm:top-2 sm:left-[88px] [@media(orientation:landscape)_and_(max-height:560px)]:top-1.5 [@media(orientation:landscape)_and_(max-height:560px)]:left-[86px]'
                    : 'top-1.5 left-1.5 sm:top-2 sm:left-2'
                }`}
              >
                <PlayerStatusPanel
                  level={progression.level}
                  hp={currentHp}
                  maxHp={totals.maxHp}
                  mp={currentMp}
                  maxMp={totals.maxMp}
                />
              </div>
            )}

            {/* Responsive Toggleable Mini Map */}
            <MiniMap
              playerPos={playerPos}
              talkedNpcIds={talkedNpcIds}
              isOpen={miniMapOpen}
              onToggle={handleToggleMiniMap}
              isShortLandscape={isShortLandscape}
              viewportHeight={viewportHeight}
            />

            {/* Compact Save/Collision Toast Overlay (Positioned cleanly below Player Status Panel) */}
            {(saveNotice || (bumpNotice && !nearbyNpc && !nearbyMonster)) && !isUiLocked && (
              <div
                role="status"
                className={`flex items-center gap-1.5 absolute ${
                  hudHidden
                    ? 'top-[106px] sm:top-[64px] [@media(orientation:landscape)_and_(max-height:560px)]:top-[60px]'
                    : 'top-[58px] sm:top-[64px]'
                } left-1.5 sm:left-2 z-30 max-w-[56%] px-2.5 py-1 bg-[#0D1021]/90 border border-[#F5B82E] text-[11px] text-[#FDE68A] shadow-md pointer-events-none`}
              >
                {saveNotice ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#2EE59D] shrink-0" />
                    <span className="truncate text-[#A7F3D0]">{saveNotice}</span>
                  </>
                ) : (
                  <span className="truncate">{bumpNotice}</span>
                )}
              </div>
            )}

            {/* Mobile Landscape Bottom-Left Ergonomic Virtual Joystick Overlay */}
            <div className="hidden [@media(orientation:landscape)_and_(max-height:560px)]:block absolute bottom-2 left-2 sm:bottom-2.5 sm:left-2.5 z-30">
              <VirtualControls
                variant="landscape-overlay"
                activeVector={touchVector.dx !== 0 || touchVector.dy !== 0 ? touchVector : activeVector}
                onVectorChange={handleTouchVectorChange}
                onResetPosition={handleResetSpawn}
                coords={{x: Math.round(playerPos.x), y: Math.round(playerPos.y)}}
                zoneLabel={zoneLabel}
                isMoving={isMoving}
                locked={isUiLocked}
                nearbyNpc={nearbyNpc}
                onTalkNpc={handleOpenDialogue}
                talkedCount={talkedNpcIds.length}
                totalNpcCount={VILLAGE_NPCS.length}
              />
            </div>

            {/* Bottom-Right Collapsible Pixel Art Quick Menu + Contextual Talk/Fight Action */}
            <div className="absolute bottom-2 right-2 sm:bottom-2.5 sm:right-2.5 z-30 flex flex-col items-end gap-2">
              {nearbyNpc && !isUiLocked && (
                <button
                  type="button"
                  onClick={() => handleOpenDialogue(nearbyNpc)}
                  className="hidden [@media(orientation:landscape)_and_(max-height:560px)]:inline-flex pixel-btn-primary items-center justify-center gap-2 px-3.5 min-h-[44px] text-xs font-bold shadow-xl whitespace-nowrap cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4 shrink-0" />
                  <span>พูดคุย · {nearbyNpc.name}</span>
                </button>
              )}

              {!nearbyNpc && nearbyMonster && !isUiLocked && (
                <button
                  type="button"
                  onClick={() => {
                    persistWorldSave('auto');
                    onOpenBattle(nearbyMonster.id);
                  }}
                  className="hidden [@media(orientation:landscape)_and_(max-height:560px)]:inline-flex pixel-btn-primary items-center justify-center gap-2 px-3.5 min-h-[44px] text-xs font-bold shadow-xl whitespace-nowrap cursor-pointer"
                >
                  <Swords className="w-4 h-4 shrink-0" />
                  <span>ต่อสู้ · {nearbyMonster.nameThai}</span>
                </button>
              )}

              <QuickMenu
                isOpen={quickMenuOpen}
                onToggle={() => {
                  onStepSound();
                  setSystemMenuOpen(false);
                  setQuickMenuOpen((prev) => !prev);
                }}
                onClose={() => setQuickMenuOpen(false)}
                readyToClaimCount={readyToClaimCount}
                disabled={isUiLocked}
                onOpenBattle={() => {
                  onStepSound();
                  pressedKeysRef.current.clear();
                  touchVecRef.current = {dx: 0, dy: 0};
                  setTouchVector({dx: 0, dy: 0});
                  setActiveVector({dx: 0, dy: 0});
                  setSystemMenuOpen(false);
                  setEncounterModalOpen(true);
                }}
                onOpenAcademy={() => {
                  persistWorldSave('auto');
                  onOpenLearningHub();
                }}
                onOpenQuest={() => {
                  persistWorldSave('auto');
                  onOpenQuestBoard();
                }}
                onOpenBag={() => {
                  persistWorldSave('auto');
                  onOpenInventory();
                }}
              />
            </div>

            {/* Portrait / Desktop Floating "พูดคุย" or "ต่อสู้" Prompt Button */}
            {nearbyNpc && !isUiLocked && (
              <div className="[@media(orientation:landscape)_and_(max-height:560px)]:hidden absolute bottom-3 left-1/2 -translate-x-1/2 z-30">
                <button
                  type="button"
                  onClick={() => handleOpenDialogue(nearbyNpc)}
                  className="pixel-btn-primary inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold shadow-xl whitespace-nowrap cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4 shrink-0" />
                  <span>พูดคุย · {nearbyNpc.name}</span>
                </button>
              </div>
            )}

            {!nearbyNpc && nearbyMonster && !isUiLocked && (
              <div className="[@media(orientation:landscape)_and_(max-height:560px)]:hidden absolute bottom-3 left-1/2 -translate-x-1/2 z-30">
                <button
                  type="button"
                  onClick={() => {
                    persistWorldSave('auto');
                    onOpenBattle(nearbyMonster.id);
                  }}
                  className="pixel-btn-primary inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold shadow-xl whitespace-nowrap cursor-pointer"
                >
                  <Swords className="w-4 h-4 shrink-0" />
                  <span>ต่อสู้ · {nearbyMonster.nameThai} ({nearbyMonster.nameEnglish})</span>
                </button>
              </div>
            )}

            {/* Portrait / Desktop Collision Feedback Strip */}
            {bumpNotice && !nearbyNpc && !nearbyMonster && !isUiLocked && (
              <div className="[@media(orientation:landscape)_and_(max-height:560px)]:hidden absolute bottom-3 left-1/2 -translate-x-1/2 z-30 px-3 py-1.5 bg-[#0D1021]/95 border-2 border-[#F5B82E] text-xs text-[#FDE68A] whitespace-nowrap shadow-lg">
                {bumpNotice}
              </div>
            )}
          </div>

          {/* Portrait / Desktop Virtual D-Pad & Village Guide Panel */}
          <div className="lg:col-span-4 [@media(orientation:landscape)_and_(max-height:560px)]:hidden pixel-frame p-3.5 sm:p-4 bg-[#141935] flex flex-col justify-between gap-4">
            <VirtualControls
              activeVector={touchVector.dx !== 0 || touchVector.dy !== 0 ? touchVector : activeVector}
              onVectorChange={handleTouchVectorChange}
              onResetPosition={handleResetSpawn}
              coords={{x: Math.round(playerPos.x), y: Math.round(playerPos.y)}}
              zoneLabel={zoneLabel}
              isMoving={isMoving}
              locked={isUiLocked}
              nearbyNpc={nearbyNpc}
              onTalkNpc={handleOpenDialogue}
              talkedCount={talkedNpcIds.length}
              totalNpcCount={VILLAGE_NPCS.length}
            />

            {/* Compact Map Legend (Desktop / Tall Mobile) */}
            <div className="hidden sm:grid grid-cols-2 gap-2 pt-3 border-t border-[#262E59] text-xs text-[#C8D0F0]">
              <div>เดินใกล้ NPC แล้วแตะ "พูดคุย"</div>
              <div>บันทึกอัตโนมัติ + ปุ่ม Save Now</div>
            </div>
          </div>
        </div>
      </div>

      {/* NPC RPG Dialogue Modal */}
      {activeNpc && (
        <NpcDialogueBox
          npc={activeNpc}
          lineIndex={dialogueLineIndex}
          onNextLine={handleNextDialogueLine}
          onClose={handleCloseDialogue}
          questPanel={
            activeNpc.id === 'questmaster' ? (
              <NpcQuestPanel
                evaluations={questEvaluations}
                goldCoins={playerGold}
                feedbackMessage={npcQuestFeedback}
                onAcceptQuest={handleNpcAcceptQuest}
                onClaimReward={handleNpcClaimReward}
                onClaimAll={handleNpcClaimAllRewards}
                onOpenQuestBoard={() => {
                  handleCloseDialogue();
                  persistWorldSave('auto');
                  onOpenQuestBoard();
                }}
              />
            ) : undefined
          }
          shopPanel={
            activeNpc.id === 'merchant' ? (
              <NpcShopPanel
                playerGold={playerGold}
                shopSave={shopSave}
                onOpenShop={() => {
                  handleCloseDialogue();
                  persistWorldSave('auto');
                  onOpenShop();
                }}
                onOpenInventory={() => {
                  handleCloseDialogue();
                  persistWorldSave('auto');
                  onOpenInventory();
                }}
              />
            ) : undefined
          }
          blacksmithPanel={
            activeNpc.id === 'blacksmith' ? (
              <NpcBlacksmithPanel
                playerGold={playerGold}
                inventorySave={inventorySave}
                enhancementSave={enhancementSave}
                onOpenBlacksmith={() => {
                  handleCloseDialogue();
                  persistWorldSave('auto');
                  onOpenBlacksmith();
                }}
                onOpenShop={() => {
                  handleCloseDialogue();
                  persistWorldSave('auto');
                  onOpenShop();
                }}
                onOpenInventory={() => {
                  handleCloseDialogue();
                  persistWorldSave('auto');
                  onOpenInventory();
                }}
              />
            ) : undefined
          }
        />
      )}

      {/* Character Status RPG Window */}
      {statusOpen && (
        <CharacterStatusModal
          callsign={character.callsign}
          classInfo={classInfo}
          progression={progression}
          computedTotals={totals}
          equippedGear={inventorySave.equipped}
          inventoryItems={inventorySave.items}
          currentHp={currentHp}
          currentMp={currentMp}
          statusFeedback={statusFeedback}
          onPracticeSkill={handlePracticeSkill}
          onPracticeStamina={handlePracticeStamina}
          onRestRecover={handleRestRecover}
          onOpenInventory={() => {
            handleCloseStatus();
            persistWorldSave('auto');
            onOpenInventory();
          }}
          onClose={handleCloseStatus}
        />
      )}

      {/* Monster Battle Zones Encounter Selector Modal */}
      {encounterModalOpen && (
        <MonsterEncounterModal
          heroLevel={progression.level}
          combatSave={combatSave}
          onStartBattle={(monsterId) => {
            setEncounterModalOpen(false);
            persistWorldSave('auto');
            onOpenBattle(monsterId);
          }}
          onClose={() => {
            onStepSound();
            setEncounterModalOpen(false);
          }}
        />
      )}

      {/* Reward Celebration Modal (Android Landscape Fit) */}
      {rewardModalData && (
        <RewardCelebrationModal
          data={rewardModalData}
          onClose={() => {
            onStepSound();
            setRewardModalData(null);
          }}
        />
      )}

      {/* Level Up Reward Modal */}
      {levelUpModalData && (
        <LevelUpRewardModal
          data={levelUpModalData}
          onClose={() => {
            onStepSound();
            setLevelUpModalData(null);
          }}
        />
      )}
    </section>
  );
}
