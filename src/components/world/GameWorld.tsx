import {
  ArrowLeft,
  Backpack,
  BookOpen,
  CheckCircle2,
  MessageSquare,
  RefreshCw,
  RotateCcw,
  Save,
  ScrollText,
  Shield,
  Swords,
} from 'lucide-react';
import {useCallback, useEffect, useRef, useState} from 'react';
import {findNearestMonsterSpawn} from '../../data/combatData';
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
import {MonsterEncounterModal} from '../combat/MonsterEncounterModal';
import {PixelImage, PixelSpeakerIcon} from '../PixelArtIcons';
import {NpcQuestPanel} from '../quest/NpcQuestPanel';
import {PixelCoinIcon} from '../quest/QuestIconSprite';
import {NpcShopPanel} from '../shop/NpcShopPanel';
import {CharacterStatusModal} from './CharacterStatusModal';
import {MiniMap} from './MiniMap';
import {NpcDialogueBox} from './NpcDialogueBox';
import {VirtualControls} from './VirtualControls';
import {WorldMap} from './WorldMap';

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
  const [statusFeedback, setStatusFeedback] = useState('');
  const [npcQuestFeedback, setNpcQuestFeedback] = useState('');

  const academyBonusXp =
    learningProgress.earnedLearningXp +
    quizSave.totalQuizXpEarned +
    questSave.totalQuestXpEarned +
    combatSave.totalCombatXpEarned;

  const {base: progression, totals} = computeEffectiveCharacterStats(
    character.classId,
    xp + academyBonusXp,
    inventorySave.equipped,
  );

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
  isDialogueOpenRef.current = activeNpc !== null || statusOpen || encounterModalOpen;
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
        );

        if (nextEff.base.level > prevProg.level) {
          nextHp = nextEff.totals.maxHp;
          nextMp = nextEff.totals.maxMp;
          setSaveNotice(
            `เลื่อนระดับเป็น LV.${nextEff.base.level} (${nextEff.base.rankTitle})! HP/MP เต็มแล้ว`,
          );
        } else {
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

      setDialogueLineIndex(0);
      setNpcQuestFeedback('');
      setActiveNpc(npc);
    },
    [character.classId, onStepSound, persistWorldSave],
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
          const updated: WorldPositionState = {
            x: resolved.x,
            y: resolved.y,
            direction: nextDir,
          };
          posRef.current = updated;
          setPlayerPos(updated);

          if (resolved.movedDist > 0.0001) {
            if (!resolved.blockedReason) {
              setBumpNotice('');
            }
            if (now - lastWalkToggleRef.current >= WALK_FRAME_INTERVAL_MS) {
              lastWalkToggleRef.current = now;
              setWalkFrame((prev) => (prev === 0 ? 1 : 0));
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
    return () => {
      if (bumpClearTimeoutRef.current) {
        window.clearTimeout(bumpClearTimeoutRef.current);
      }
      if (saveClearTimeoutRef.current) {
        window.clearTimeout(saveClearTimeoutRef.current);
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
    );

    if (nextEff.base.level > prevLevel) {
      hpRef.current = nextEff.totals.maxHp;
      mpRef.current = nextEff.totals.maxMp;
      setCurrentHp(nextEff.totals.maxHp);
      setCurrentMp(nextEff.totals.maxMp);
    }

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

  const playerGold = computePlayerGold(questSave, shopSave, combatSave);
  const hpPct = Math.max(0, Math.min(100, Math.round((currentHp / totals.maxHp) * 100)));
  const mpPct = Math.max(0, Math.min(100, Math.round((currentMp / totals.maxMp) * 100)));

  return (
    <section
      aria-label="หน้าจอ Pixel World หมู่บ้านเริ่มต้น"
      className="py-3 sm:py-5 lg:py-6 [@media(orientation:landscape)_and_(max-height:560px)]:py-0 landscape-cockpit-viewport [@media(orientation:landscape)_and_(max-height:560px)]:flex [@media(orientation:landscape)_and_(max-height:560px)]:flex-col [@media(orientation:landscape)_and_(max-height:560px)]:overflow-hidden [@media(orientation:landscape)_and_(max-height:560px)]:bg-[#0A0D1B]"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-3 sm:space-y-4 [@media(orientation:landscape)_and_(max-height:560px)]:max-w-none [@media(orientation:landscape)_and_(max-height:560px)]:w-full [@media(orientation:landscape)_and_(max-height:560px)]:h-full [@media(orientation:landscape)_and_(max-height:560px)]:pl-[max(0.5rem,var(--safe-left))] [@media(orientation:landscape)_and_(max-height:560px)]:pr-[max(0.5rem,var(--safe-right))] [@media(orientation:landscape)_and_(max-height:560px)]:pt-[max(0.25rem,var(--safe-top))] [@media(orientation:landscape)_and_(max-height:560px)]:pb-[max(0.25rem,var(--safe-bottom))] [@media(orientation:landscape)_and_(max-height:560px)]:flex [@media(orientation:landscape)_and_(max-height:560px)]:flex-col [@media(orientation:landscape)_and_(max-height:560px)]:gap-1 [@media(orientation:landscape)_and_(max-height:560px)]:space-y-0">
        {/* Compact Android Landscape Top HUD Strip (Prioritizes HP/MP/EXP & Safe Area on 640x360+) */}
        <div className="hidden [@media(orientation:landscape)_and_(max-height:560px)]:flex items-center justify-between gap-1.5 sm:gap-2 px-1.5 sm:px-2 py-1 bg-[#12162F] border-2 border-[#F5B82E] shrink-0 overflow-hidden">
          {/* Portrait + Name + LV + Gold (Secondary details yield gracefully on <760px widths) */}
          <div className="flex items-center gap-1.5 min-w-0 shrink-0">
            <div className="w-8 h-8 [@media(min-width:740px)]:w-9 [@media(min-width:740px)]:h-9 border-2 border-[#F5B82E] bg-[#141833] shrink-0 overflow-hidden">
              <PixelImage
                src={classInfo.imageSrc}
                alt={`ตัวละคร ${character.callsign}`}
                fallbackLabel={character.englishName}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0 leading-tight">
              <div className="flex items-center gap-1">
                <span className="text-[11px] sm:text-xs font-bold text-white truncate max-w-[52px] [@media(min-width:700px)]:max-w-[82px]">
                  {character.callsign}
                </span>
                <span className="font-pixel text-[9px] sm:text-[10px] text-[#F5B82E] tabular-nums shrink-0">
                  LV.{progression.level}
                </span>
                <span className="inline-flex items-center gap-0.5 font-pixel text-[9px] sm:text-[10px] text-[#FDE68A] tabular-nums shrink-0">
                  <PixelCoinIcon className="w-2.5 h-2.5 shrink-0" />
                  {playerGold}G
                </span>
              </div>
              <div className="hidden [@media(min-width:760px)]:flex items-center gap-1.5 text-[10px] text-[#9AA6D6] truncate max-w-[155px]">
                <span className="truncate">{zoneLabel}</span>
                <span className="font-pixel text-[8px] text-[#38BDF8] shrink-0 tabular-nums">
                  NPC {talkedNpcIds.length}/{VILLAGE_NPCS.length}
                </span>
              </div>
            </div>
          </div>

          {/* Inline Live HP / MP / EXP Bars (Guaranteed legible space without wrapping or clipping) */}
          <div className="flex-1 min-w-[165px] max-w-[360px] grid grid-cols-3 gap-1 sm:gap-2">
            <div className="min-w-0 space-y-0.5">
              <div className="flex items-center justify-between gap-0.5 text-[8.5px] [@media(min-width:720px)]:text-[9px] font-pixel leading-none whitespace-nowrap">
                <span className="text-[#EF4444] shrink-0">HP</span>
                <span className="text-white tabular-nums truncate">
                  {currentHp}/{totals.maxHp}
                </span>
              </div>
              <div className="pixel-bar-track h-2.5 p-[1px]">
                <div
                  className="h-full bg-[#EF4444] transition-all duration-200"
                  style={{width: `${hpPct}%`}}
                />
              </div>
            </div>

            <div className="min-w-0 space-y-0.5">
              <div className="flex items-center justify-between gap-0.5 text-[8.5px] [@media(min-width:720px)]:text-[9px] font-pixel leading-none whitespace-nowrap">
                <span className="text-[#38BDF8] shrink-0">MP</span>
                <span className="text-white tabular-nums truncate">
                  {currentMp}/{totals.maxMp}
                </span>
              </div>
              <div className="pixel-bar-track h-2.5 p-[1px]">
                <div
                  className="h-full bg-[#38BDF8] transition-all duration-200"
                  style={{width: `${mpPct}%`}}
                />
              </div>
            </div>

            <div className="min-w-0 space-y-0.5">
              <div className="flex items-center justify-between gap-0.5 text-[8.5px] [@media(min-width:720px)]:text-[9px] font-pixel leading-none whitespace-nowrap">
                <span className="text-[#F5B82E] shrink-0">EXP</span>
                <span className="text-[#FDE68A] tabular-nums truncate">
                  {progression.isMaxTier ? 'MAX' : `${progression.progressPercent}%`}
                </span>
              </div>
              <div className="pixel-bar-track h-2.5 p-[1px]">
                <div
                  className="h-full bg-[#F5B82E] transition-all duration-200"
                  style={{width: `${progression.progressPercent}%`}}
                />
              </div>
            </div>
          </div>

          {/* Compact System Utilities (>=40-44px touch targets without squeezing bars) */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleOpenStatus}
              aria-label="Character Status"
              className="pixel-btn-secondary inline-flex items-center justify-center gap-1 px-1.5 sm:px-2 min-w-[40px] [@media(min-width:700px)]:min-w-[44px] min-h-[42px] [@media(min-width:700px)]:min-h-[44px] text-[11px] font-bold cursor-pointer"
            >
              <Shield className="w-4 h-4 text-[#F5B82E] shrink-0" />
              <span className="hidden lg:inline">Status</span>
            </button>

            <button
              type="button"
              onClick={() => persistWorldSave('manual')}
              aria-label="Save Now"
              className="pixel-btn-secondary inline-flex items-center justify-center gap-1 px-1.5 sm:px-2 min-w-[40px] [@media(min-width:700px)]:min-w-[44px] min-h-[42px] [@media(min-width:700px)]:min-h-[44px] text-[11px] font-bold cursor-pointer"
            >
              <Save className="w-4 h-4 text-[#2EE59D] shrink-0" />
              <span className="hidden lg:inline">Save</span>
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'ปิดเสียงเอฟเฟกต์' : 'เปิดเสียงเอฟเฟกต์'}
              className="pixel-btn-secondary inline-flex items-center justify-center px-1.5 sm:px-2 min-w-[40px] [@media(min-width:700px)]:min-w-[44px] min-h-[42px] [@media(min-width:700px)]:min-h-[44px] cursor-pointer"
            >
              <PixelSpeakerIcon muted={!soundEnabled} className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                persistWorldSave('auto');
                onChangeCharacter();
              }}
              aria-label="เปลี่ยนอาชีพ"
              className="pixel-btn-secondary inline-flex items-center justify-center px-1.5 sm:px-2 min-w-[40px] [@media(min-width:700px)]:min-w-[44px] min-h-[42px] [@media(min-width:700px)]:min-h-[44px] cursor-pointer"
            >
              <RefreshCw className="w-4 h-4 text-[#C8D0F0]" />
            </button>

            <button
              type="button"
              onClick={() => {
                persistWorldSave('auto');
                onBackHome();
              }}
              aria-label="หน้าแรก"
              className="pixel-btn-secondary inline-flex items-center justify-center px-1.5 sm:px-2 min-w-[40px] [@media(min-width:700px)]:min-w-[44px] min-h-[42px] [@media(min-width:700px)]:min-h-[44px] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-[#C8D0F0]" />
            </button>
          </div>
        </div>

        {/* Standard Portrait / Desktop Player RPG HUD Bar */}
        <div className="[@media(orientation:landscape)_and_(max-height:560px)]:hidden pixel-frame-gold p-3 sm:p-4 bg-[#12162F]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Avatar + Name + Class + Level */}
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-14 h-14 sm:w-16 sm:h-16 border-2 border-[#F5B82E] bg-[#141833] shrink-0 overflow-hidden">
                <PixelImage
                  src={classInfo.imageSrc}
                  alt={`ตัวละคร ${character.callsign}`}
                  fallbackLabel={character.englishName}
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                  <span className="text-base sm:text-lg font-bold text-white truncate max-w-[180px] sm:max-w-none">
                    {character.callsign}
                  </span>
                  <span
                    className="font-pixel text-xs font-bold"
                    style={{color: classInfo.accentHex}}
                  >
                    {character.englishName} · {character.thaiTitle}
                  </span>
                  <span className="font-pixel text-xs text-[#F5B82E] tabular-nums">
                    LV.{progression.level}
                  </span>
                  <span className="hidden sm:inline text-xs text-[#9AA6D6]">
                    ({progression.rankTitle})
                  </span>
                  <span className="inline-flex items-center gap-1 font-pixel text-xs text-[#FDE68A] tabular-nums">
                    <PixelCoinIcon className="w-3.5 h-3.5 shrink-0" />
                    {playerGold} G
                  </span>
                </div>

                {/* Live HP, MP & EXP Bars */}
                <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2 max-w-2xl">
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="font-pixel text-[#EF4444] w-7 shrink-0">HP</span>
                    <div className="pixel-bar-track h-3.5 flex-1 p-0.5">
                      <div
                        className="h-full bg-[#EF4444] transition-all duration-200"
                        style={{width: `${hpPct}%`}}
                      />
                    </div>
                    <span className="font-pixel text-white tabular-nums shrink-0">
                      {currentHp}/{totals.maxHp}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="font-pixel text-[#38BDF8] w-7 shrink-0">MP</span>
                    <div className="pixel-bar-track h-3.5 flex-1 p-0.5">
                      <div
                        className="h-full bg-[#38BDF8] transition-all duration-200"
                        style={{width: `${mpPct}%`}}
                      />
                    </div>
                    <span className="font-pixel text-white tabular-nums shrink-0">
                      {currentMp}/{totals.maxMp}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="font-pixel text-[#F5B82E] w-7 shrink-0">EXP</span>
                    <div className="pixel-bar-track h-3.5 flex-1 p-0.5">
                      <div
                        className="h-full bg-[#F5B82E] transition-all duration-200"
                        style={{width: `${progression.progressPercent}%`}}
                      />
                    </div>
                    <span className="font-pixel text-[#FDE68A] tabular-nums shrink-0">
                      {progression.isMaxTier
                        ? 'MAX'
                        : `${progression.xpIntoLevel}/${progression.xpNeededForLevel}`}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* HUD Quick Actions */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  persistWorldSave('auto');
                  onOpenLearningHub();
                }}
                className="pixel-btn-primary inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] text-xs font-bold cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                <span>Learning Academy</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  persistWorldSave('auto');
                  onOpenQuestBoard();
                }}
                className="pixel-btn-secondary inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] text-xs font-bold cursor-pointer"
              >
                <ScrollText className="w-3.5 h-3.5 text-[#A78BFA] shrink-0" />
                <span>Quest Board</span>
                {readyToClaimCount > 0 && (
                  <span className="font-pixel text-[10px] px-1.5 py-0.5 bg-[#0F2B23] border border-[#2EE59D] text-[#2EE59D] tabular-nums">
                    {readyToClaimCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  persistWorldSave('auto');
                  onOpenInventory();
                }}
                className="pixel-btn-secondary inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] text-xs font-bold cursor-pointer"
              >
                <Backpack className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                <span>Inventory</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onStepSound();
                  pressedKeysRef.current.clear();
                  touchVecRef.current = {dx: 0, dy: 0};
                  setTouchVector({dx: 0, dy: 0});
                  setActiveVector({dx: 0, dy: 0});
                  setEncounterModalOpen(true);
                }}
                className="pixel-btn-secondary inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] text-xs font-bold border-[#FB7185] text-[#FECACA] cursor-pointer"
              >
                <Swords className="w-3.5 h-3.5 text-[#FB7185] shrink-0" />
                <span>Battle Arena</span>
              </button>

              <button
                type="button"
                onClick={handleOpenStatus}
                className="pixel-btn-secondary inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] text-xs font-bold cursor-pointer"
              >
                <Shield className="w-3.5 h-3.5 text-[#F5B82E] shrink-0" />
                <span>Character Status</span>
              </button>

              <button
                type="button"
                onClick={() => persistWorldSave('manual')}
                className="pixel-btn-secondary inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] text-xs font-bold cursor-pointer"
              >
                <Save className="w-3.5 h-3.5 text-[#2EE59D] shrink-0" />
                <span>Save Now</span>
              </button>

              <button
                type="button"
                onClick={onToggleSound}
                aria-label={soundEnabled ? 'ปิดเสียงเอฟเฟกต์' : 'เปิดเสียงเอฟเฟกต์'}
                className="pixel-btn-secondary inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] text-xs cursor-pointer"
              >
                <PixelSpeakerIcon muted={!soundEnabled} className="w-4 h-4" />
                <span className="font-pixel text-[11px]">
                  {soundEnabled ? 'SFX' : 'MUTE'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  persistWorldSave('auto');
                  onChangeCharacter();
                }}
                className="pixel-btn-secondary inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] text-xs font-semibold cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                <span>เปลี่ยนอาชีพ</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  persistWorldSave('auto');
                  onBackHome();
                }}
                className="pixel-btn-secondary inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] text-xs font-semibold cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                <span>หน้าแรก</span>
              </button>
            </div>
          </div>

          {/* Save Status & Feedback Strip */}
          <div className="mt-2.5 pt-2.5 border-t border-[#252D57] flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="text-[#A5B1DE]">
              <span>
                {lastSaveMode === 'manual' ? 'บันทึกล่าสุด (Save Now): ' : 'Auto Save ล่าสุด: '}
              </span>
              <span className="font-pixel text-[10px] text-[#2EE59D] tabular-nums">
                {formatSaveTime(lastSavedAt)}
              </span>
              <span className="mx-2 text-[#475596]">|</span>
              <span>
                พูดคุย NPC แล้ว{' '}
                <strong className="text-[#F5B82E] tabular-nums">
                  {talkedNpcIds.length}/{VILLAGE_NPCS.length}
                </strong>
              </span>
            </div>

            {saveNotice && (
              <div
                role="status"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#0F2B23] border border-[#2EE59D] text-[#A7F3D0] font-semibold"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#2EE59D] shrink-0" />
                <span>{saveNotice}</span>
              </div>
            )}
          </div>
        </div>

        {/* Main Responsive Game Stage (Landscape Full-Screen Cockpit / Portrait & Desktop Grid) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 [@media(orientation:landscape)_and_(max-height:560px)]:block [@media(orientation:landscape)_and_(max-height:560px)]:flex-1 [@media(orientation:landscape)_and_(max-height:560px)]:min-h-0 gap-3 sm:gap-4 items-stretch">
          {/* 2D Top-Down Pixel World Canvas */}
          <div className="lg:col-span-8 pixel-frame relative overflow-hidden h-[340px] sm:h-[440px] lg:h-[540px] [@media(orientation:landscape)_and_(max-height:560px)]:h-full [@media(orientation:landscape)_and_(max-height:560px)]:w-full min-h-[220px]">
            <WorldMap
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
                persistWorldSave('auto');
                onOpenBattle(monster.id);
              }}
            />

            {/* Responsive Toggleable Mini Map */}
            <MiniMap
              playerPos={playerPos}
              talkedNpcIds={talkedNpcIds}
              isOpen={miniMapOpen}
              onToggle={handleToggleMiniMap}
              isShortLandscape={isShortLandscape}
              viewportHeight={viewportHeight}
            />

            {/* Landscape Top-Center Save/Collision Toast Overlay (Never blocks player or controls) */}
            {(saveNotice || (bumpNotice && !nearbyNpc && !nearbyMonster)) && !isUiLocked && (
              <div className="hidden [@media(orientation:landscape)_and_(max-height:560px)]:flex items-center gap-1.5 absolute top-1.5 left-1.5 sm:top-2 sm:left-2 z-30 max-w-[52%] px-2.5 py-1 bg-[#0D1021]/92 border border-[#F5B82E] text-[11px] text-[#FDE68A] shadow-lg pointer-events-none">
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
            <div className="hidden [@media(orientation:landscape)_and_(max-height:560px)]:block absolute bottom-1.5 left-1.5 sm:bottom-2.5 sm:left-2.5 z-30">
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

            {/* Mobile Landscape Bottom-Right Ergonomic Thumb Action Cluster */}
            <div className="hidden [@media(orientation:landscape)_and_(max-height:560px)]:flex flex-col items-end gap-1 absolute bottom-1.5 right-1.5 sm:bottom-2.5 sm:right-2.5 z-30">
              <div className="flex items-center gap-1 sm:gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onStepSound();
                    pressedKeysRef.current.clear();
                    touchVecRef.current = {dx: 0, dy: 0};
                    setTouchVector({dx: 0, dy: 0});
                    setActiveVector({dx: 0, dy: 0});
                    setEncounterModalOpen(true);
                  }}
                  aria-label="Battle Arena"
                  className="pixel-btn-secondary inline-flex items-center gap-1 px-2 sm:px-2.5 min-w-[44px] min-h-[42px] sm:min-h-[44px] text-[11px] font-bold border-[#FB7185] text-[#FECACA] shadow-lg cursor-pointer"
                >
                  <Swords className="w-4 h-4 text-[#FB7185] shrink-0" />
                  <span>Battle</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    persistWorldSave('auto');
                    onOpenLearningHub();
                  }}
                  aria-label="Learning Academy"
                  className="pixel-btn-primary inline-flex items-center gap-1 px-2 sm:px-2.5 min-w-[44px] min-h-[42px] sm:min-h-[44px] text-[11px] font-bold shadow-lg cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span>Academy</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    persistWorldSave('auto');
                    onOpenQuestBoard();
                  }}
                  aria-label="Quest Board"
                  className="pixel-btn-secondary inline-flex items-center gap-1 px-2 sm:px-2.5 min-w-[44px] min-h-[42px] sm:min-h-[44px] text-[11px] font-bold shadow-lg cursor-pointer"
                >
                  <ScrollText className="w-4 h-4 text-[#A78BFA] shrink-0" />
                  <span>Quest</span>
                  {readyToClaimCount > 0 && (
                    <span className="font-pixel text-[9px] px-1 bg-[#0F2B23] border border-[#2EE59D] text-[#2EE59D] tabular-nums">
                      {readyToClaimCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    persistWorldSave('auto');
                    onOpenInventory();
                  }}
                  aria-label="Inventory"
                  className="pixel-btn-secondary inline-flex items-center gap-1 px-2 sm:px-2.5 min-w-[44px] min-h-[42px] sm:min-h-[44px] text-[11px] font-bold shadow-lg cursor-pointer"
                >
                  <Backpack className="w-4 h-4 text-[#38BDF8] shrink-0" />
                  <span>Bag</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetSpawn}
                  disabled={isUiLocked}
                  aria-label="กลับจุดเริ่มต้นกลางหมู่บ้าน"
                  className={`pixel-btn-secondary inline-flex items-center justify-center min-w-[42px] sm:min-w-[44px] min-h-[42px] sm:min-h-[44px] shadow-lg ${
                    isUiLocked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                  }`}
                >
                  <RotateCcw className="w-4 h-4 text-[#F5B82E]" />
                </button>
              </div>

              {nearbyNpc && !isUiLocked ? (
                <button
                  type="button"
                  onClick={() => handleOpenDialogue(nearbyNpc)}
                  className="pixel-btn-primary inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 min-h-[44px] sm:min-h-[48px] text-xs font-bold shadow-2xl whitespace-nowrap cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4 shrink-0" />
                  <span>พูดคุย · {nearbyNpc.name}</span>
                </button>
              ) : nearbyMonster && !isUiLocked ? (
                <button
                  type="button"
                  onClick={() => {
                    persistWorldSave('auto');
                    onOpenBattle(nearbyMonster.id);
                  }}
                  className="pixel-btn-primary inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 min-h-[44px] sm:min-h-[48px] text-xs font-bold shadow-2xl whitespace-nowrap cursor-pointer"
                >
                  <Swords className="w-4 h-4 shrink-0" />
                  <span>ต่อสู้ · {nearbyMonster.nameThai}</span>
                </button>
              ) : (
                <div className="px-2 py-1 bg-[#0D1021]/85 border border-[#344075] text-[9px] font-pixel text-[#9AA6D6] tabular-nums pointer-events-none">
                  X:{Math.round(playerPos.x)} Y:{Math.round(playerPos.y)} ·{' '}
                  {isMoving ? 'WALK' : 'IDLE'}
                </div>
              )}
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
    </section>
  );
}
