import type {
  AdventurerProfile,
  AppView,
  BattleCompletionRecord,
  CharacterClassId,
  CombatSaveData,
  CraftingActionResult,
  CraftingRecord,
  CraftingSaveData,
  DungeonSaveData,
  EnhancementActionResult,
  EnhancementAttemptRecord,
  EnhancementSaveData,
  EquipmentSlotId,
  EquippedGearMap,
  InventoryCategoryFilter,
  InventorySaveData,
  InventorySortMode,
  InventoryStackEntry,
  InventoryUiPreferences,
  LearningProgressData,
  LessonBlueprint,
  MapId,
  MonsterId,
  NpcId,
  QuestClaimHistoryItem,
  QuestInventoryEntry,
  QuestSaveData,
  QuestionPerformanceRecord,
  QuizAttemptHistoryItem,
  QuizAttemptMode,
  QuizQuestion,
  QuizQuestionAttemptRecord,
  QuizResultRecord,
  QuizSaveData,
  SavedCharacterRecord,
  ShopSaveData,
  ShopTradeResult,
  ShopTransactionRecord,
  SkillTreePointsSummary,
  SkillTreeSaveData,
  SkillUpgradeCheckResult,
  SubjectId,
  SubjectQuizDefinition,
  WorldPositionState,
  WorldSaveData,
} from '../types/rpg';
import {getMonsterById, MONSTERS} from '../data/combatData';
import {
  canCraftRecipe,
  getCraftingRecipeById,
} from '../data/craftingData';
import {
  canUpgradeSkillNode,
  computeSkillPointSummary,
  computeSkillTreePassiveBonuses,
  sanitizeSkillRanksForClass,
} from '../data/skillTreeData';
import {findDungeonByBossMonsterId} from '../data/worldMapData';
import {
  clampEnhancementLevel,
  formatEnhancedItemName,
  getEnhancementRequirement,
  MAX_ENHANCEMENT_LEVEL,
} from '../data/enhancementData';
import {
  computeInventoryBagMetrics,
  getEquipmentSlotMeta,
  getItemDefinition,
  getStarterInventoryEntriesForClass,
  INVENTORY_BAG_CAPACITY,
  INVENTORY_CATEGORY_TABS,
  INVENTORY_SORT_OPTIONS,
  isItemCompatibleWithClass,
  isItemCompatibleWithSlot,
  QUEST_INVENTORY_GRANTS,
} from '../data/itemData';
import {
  createInitialShopStockMap,
  getItemSellPrice,
  getShopListing,
  SHOP_LISTINGS,
} from '../data/shopData';
import {MAX_CHARACTER_LEVEL} from '../data/landingData';
import {LEARNING_SUBJECTS} from '../data/learningData';
import {evaluateQuestProgress, getQuestById, STARTER_QUESTS} from '../data/questData';
import {calculateQuizXpReward, SUBJECT_QUIZZES} from '../data/quizData';
import {
  clampPositionToMap,
  DEFAULT_MAP_ID,
  getMapDefinition,
  isValidMapId,
} from '../data/worldMapData';
import {
  computeCharacterProgression,
  computeEffectiveCharacterStats,
} from './characterProgression';

const PROFILE_KEY = 'eduspace_rpg_phase1_profile_v1';
const CHARACTER_KEY = 'eduspace_rpg_character_v2';
const VIEW_KEY = 'eduspace_rpg_active_view_v2';
const WORLD_KEY = 'eduspace_rpg_world_v3';
const WORLD_SAVE_KEY = 'eduspace_rpg_world_save_v1';
const MINIMAP_KEY = 'eduspace_rpg_minimap_open_v1';
const SOUND_KEY = 'eduspace_rpg_phase1_sfx_v1';
const LEARNING_KEY = 'eduspace_rpg_learning_v1';
const QUIZ_SAVE_KEY = 'eduspace_rpg_quiz_v1';
const QUEST_SAVE_KEY = 'eduspace_rpg_quest_v1';
const INVENTORY_SAVE_KEY = 'eduspace_rpg_inventory_v1';
const INVENTORY_UI_PREFS_KEY = 'eduspace_rpg_inventory_ui_prefs_v1';
const SHOP_SAVE_KEY = 'eduspace_rpg_shop_v1';
const COMBAT_SAVE_KEY = 'eduspace_rpg_combat_v1';
const ENHANCEMENT_SAVE_KEY = 'eduspace_rpg_enhancement_v1';
const SKILL_TREE_SAVE_KEY = 'eduspace_rpg_skill_tree_v1';
const CRAFTING_SAVE_KEY = 'eduspace_rpg_crafting_v1';

const VALID_CLASSES: CharacterClassId[] = ['warrior', 'mage', 'archer', 'healer'];
const VALID_DIRECTIONS = ['up', 'down', 'left', 'right'] as const;
const VALID_NPCS: NpcId[] = [
  'elder',
  'merchant',
  'scholar',
  'questmaster',
  'blacksmith',
  'ranger',
  'druid',
];
const VALID_SUBJECT_IDS: SubjectId[] = [
  'mathematics',
  'science',
  'english',
  'computer-science',
];

const DEFAULT_PROFILE: AdventurerProfile = {
  callsign: '',
  selectedClass: 'warrior',
  previewXp: 0,
  solvedQuestionIds: [],
  updatedAt: new Date().toISOString(),
};

export function loadAdventurerProfile(): AdventurerProfile {
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) {
      return {...DEFAULT_PROFILE};
    }
    const parsed = JSON.parse(raw) as Partial<AdventurerProfile>;
    const selectedClass: CharacterClassId =
      parsed.selectedClass && VALID_CLASSES.includes(parsed.selectedClass)
        ? parsed.selectedClass
        : 'warrior';

    return {
      callsign: typeof parsed.callsign === 'string' ? parsed.callsign : '',
      selectedClass,
      previewXp: typeof parsed.previewXp === 'number' && parsed.previewXp >= 0 ? parsed.previewXp : 0,
      solvedQuestionIds: Array.isArray(parsed.solvedQuestionIds)
        ? parsed.solvedQuestionIds.filter((item): item is string => typeof item === 'string')
        : [],
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return {...DEFAULT_PROFILE};
  }
}

export function saveAdventurerProfile(profile: AdventurerProfile): void {
  try {
    const next: AdventurerProfile = {
      ...profile,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
  } catch {
    // Storage quota or private browsing mode fallback
  }
}

export function resetAdventurerProfile(): AdventurerProfile {
  const fresh: AdventurerProfile = {
    ...DEFAULT_PROFILE,
    updatedAt: new Date().toISOString(),
  };
  saveAdventurerProfile(fresh);
  return fresh;
}

export function loadSavedCharacter(): SavedCharacterRecord | null {
  try {
    const raw = window.localStorage.getItem(CHARACTER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedCharacterRecord>;
    if (
      !parsed ||
      typeof parsed.callsign !== 'string' ||
      !parsed.classId ||
      !VALID_CLASSES.includes(parsed.classId) ||
      !parsed.stats
    ) {
      return null;
    }

    return {
      characterId:
        typeof parsed.characterId === 'string' ? parsed.characterId : `char-${parsed.classId}`,
      callsign: parsed.callsign,
      classId: parsed.classId,
      englishName: typeof parsed.englishName === 'string' ? parsed.englishName : parsed.classId.toUpperCase(),
      thaiTitle: typeof parsed.thaiTitle === 'string' ? parsed.thaiTitle : '',
      level: typeof parsed.level === 'number' && parsed.level >= 1 ? parsed.level : 1,
      xp: typeof parsed.xp === 'number' && parsed.xp >= 0 ? parsed.xp : 0,
      stats: {
        hp: Number(parsed.stats.hp) || 100,
        mp: Number(parsed.stats.mp) || 80,
        atk: Number(parsed.stats.atk) || 70,
        def: Number(parsed.stats.def) || 60,
      },
      classSkillName: typeof parsed.classSkillName === 'string' ? parsed.classSkillName : '',
      confirmedAt:
        typeof parsed.confirmedAt === 'string' ? parsed.confirmedAt : new Date().toISOString(),
      readyForWorld: true,
    };
  } catch {
    return null;
  }
}

export function saveConfirmedCharacter(record: SavedCharacterRecord): void {
  try {
    window.localStorage.setItem(CHARACTER_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage error
  }
}

export function clearSavedCharacter(): void {
  try {
    window.localStorage.removeItem(CHARACTER_KEY);
  } catch {
    // Ignore storage error
  }
}

export function loadActiveView(hasSavedCharacter: boolean): AppView {
  try {
    const hash = window.location.hash;
    if (hash === '#character-select') return 'character-select';
    if (hash === '#character-created' && hasSavedCharacter) return 'character-created';
    if (hash === '#pixel-world' && hasSavedCharacter) return 'pixel-world';
    if (hash === '#learning-hub' && hasSavedCharacter) return 'learning-hub';
    if (hash === '#quest-board' && hasSavedCharacter) return 'quest-board';
    if (hash === '#inventory' && hasSavedCharacter) return 'inventory';
    if (hash === '#shop' && hasSavedCharacter) return 'shop';
    if (hash === '#blacksmith' && hasSavedCharacter) return 'blacksmith';
    if (hash === '#battle' && hasSavedCharacter) return 'pixel-world';

    const raw = window.localStorage.getItem(VIEW_KEY);
    if (raw === 'character-select') return 'character-select';
    if (raw === 'character-created' && hasSavedCharacter) return 'character-created';
    if (raw === 'pixel-world' && hasSavedCharacter) return 'pixel-world';
    if (raw === 'learning-hub' && hasSavedCharacter) return 'learning-hub';
    if (raw === 'quest-board' && hasSavedCharacter) return 'quest-board';
    if (raw === 'inventory' && hasSavedCharacter) return 'inventory';
    if (raw === 'shop' && hasSavedCharacter) return 'shop';
    if (raw === 'blacksmith' && hasSavedCharacter) return 'blacksmith';
    if (raw === 'battle' && hasSavedCharacter) return 'pixel-world';
    return 'home';
  } catch {
    return 'home';
  }
}

export function saveActiveView(view: AppView): void {
  try {
    // Never persist mid-battle state as the active landing route so refreshes never leave phantom combat
    const persistedView: AppView = view === 'battle' ? 'pixel-world' : view;
    window.localStorage.setItem(VIEW_KEY, persistedView);
  } catch {
    // Ignore storage error
  }
}

function sanitizePosition(
  candidate: unknown,
  defaultPos: WorldPositionState,
  validatePos?: (x: number, y: number, mapId?: MapId) => boolean,
  mapId: MapId = DEFAULT_MAP_ID,
): WorldPositionState {
  if (!candidate || typeof candidate !== 'object') {
    return defaultPos;
  }
  const mapDef = getMapDefinition(mapId);
  const maxX = Math.max(0, mapDef.cols - 1);
  const maxY = Math.max(0, mapDef.rows - 1);
  const raw = candidate as {x?: unknown; y?: unknown; direction?: unknown};
  const direction =
    typeof raw.direction === 'string' &&
    (VALID_DIRECTIONS as readonly string[]).includes(raw.direction)
      ? (raw.direction as WorldPositionState['direction'])
      : defaultPos.direction;
  const x =
    typeof raw.x === 'number' && Number.isFinite(raw.x) && raw.x >= 0 && raw.x <= maxX
      ? raw.x
      : defaultPos.x;
  const y =
    typeof raw.y === 'number' && Number.isFinite(raw.y) && raw.y >= 0 && raw.y <= maxY
      ? raw.y
      : defaultPos.y;

  if (validatePos && !validatePos(x, y, mapId)) {
    return defaultPos;
  }
  return {x, y, direction};
}

/**
 * Migrates raw WorldSaveData records to support Multi-Map safely and idempotently.
 * - Legacy saves missing mapId receive mapId: 'starter_village' while preserving position & all other fields.
 * - Unknown or corrupted mapId falls back to 'starter_village' and its defaultSpawn while preserving progress fields.
 * - Preserves extra fields (e.g., inventory, quests, equipment) intact if present in raw input.
 */
export function migrateWorldSaveData<T = Partial<WorldSaveData>>(raw: unknown): T | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }

  const record = raw as Record<string, unknown>;
  const hasMapId = record.mapId !== undefined && record.mapId !== null;

  if (!hasMapId) {
    return {
      ...record,
      mapId: DEFAULT_MAP_ID,
    } as T;
  }

  if (isValidMapId(record.mapId)) {
    return {
      ...record,
      mapId: record.mapId,
    } as T;
  }

  const fallbackMap = getMapDefinition(DEFAULT_MAP_ID);
  return {
    ...record,
    mapId: DEFAULT_MAP_ID,
    position: {...fallbackMap.defaultSpawn},
  } as T;
}

export function loadWorldPosition(
  defaultPos: WorldPositionState,
  validatePos?: (x: number, y: number) => boolean,
  mapId: MapId = DEFAULT_MAP_ID,
): WorldPositionState {
  try {
    const raw = window.localStorage.getItem(WORLD_KEY);
    if (!raw) return defaultPos;
    const parsed = JSON.parse(raw) as unknown;
    return sanitizePosition(parsed, defaultPos, validatePos, mapId);
  } catch {
    return defaultPos;
  }
}

export function saveWorldPosition(pos: WorldPositionState): void {
  try {
    window.localStorage.setItem(WORLD_KEY, JSON.stringify(pos));
  } catch {
    // Ignore storage error
  }
}

export function createDefaultWorldSave(
  character: SavedCharacterRecord,
  defaultPos: WorldPositionState,
  mapId: MapId = DEFAULT_MAP_ID,
): WorldSaveData {
  const prog = computeCharacterProgression(character.classId, character.xp);
  const resolvedMapId = isValidMapId(mapId) ? mapId : DEFAULT_MAP_ID;
  return {
    version: 1,
    mapId: resolvedMapId,
    characterId: character.characterId,
    callsign: character.callsign,
    classId: character.classId,
    level: prog.level,
    xp: prog.totalXp,
    hp: prog.maxHp,
    maxHp: prog.maxHp,
    mp: prog.maxMp,
    maxMp: prog.maxMp,
    position: defaultPos,
    talkedNpcIds: [],
    savedAt: new Date().toISOString(),
    saveMode: 'auto',
  };
}

/**
 * Loads validated WorldSaveData from LocalStorage with full corruption protection.
 * Never mutates Phase 2 SavedCharacterRecord storage.
 */
export function loadWorldSaveState(
  character: SavedCharacterRecord,
  defaultPos: WorldPositionState,
  validatePos?: (x: number, y: number, mapId?: MapId) => boolean,
): WorldSaveData {
  const fallbackPos = loadWorldPosition(defaultPos, validatePos);
  const fallbackSave = createDefaultWorldSave(character, fallbackPos);

  try {
    const raw = window.localStorage.getItem(WORLD_SAVE_KEY);
    if (!raw) {
      return fallbackSave;
    }

    const rawParsed = JSON.parse(raw) as unknown;
    const parsed = migrateWorldSaveData<Partial<WorldSaveData>>(rawParsed);
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) {
      return fallbackSave;
    }

    const matchesPhase2Hero =
      parsed.characterId === character.characterId &&
      parsed.classId === character.classId &&
      parsed.callsign === character.callsign;

    if (!matchesPhase2Hero) {
      return createDefaultWorldSave(character, defaultPos);
    }

    const resolvedMapId: MapId = isValidMapId(parsed.mapId) ? parsed.mapId : DEFAULT_MAP_ID;
    const mapDef = getMapDefinition(resolvedMapId);
    const position = sanitizePosition(
      parsed.position,
      mapDef.defaultSpawn ?? fallbackPos,
      validatePos,
      resolvedMapId,
    );

    const talkedNpcIds: NpcId[] = Array.isArray(parsed.talkedNpcIds)
      ? Array.from(
          new Set(
            parsed.talkedNpcIds.filter(
              (id): id is NpcId => typeof id === 'string' && VALID_NPCS.includes(id as NpcId),
            ),
          ),
        )
      : [];

    const savedXp =
      typeof parsed.xp === 'number' &&
      Number.isFinite(parsed.xp) &&
      parsed.xp >= 0
        ? Math.max(character.xp, Math.floor(parsed.xp))
        : character.xp;

    const prog = computeCharacterProgression(character.classId, savedXp);
    const effectiveCapHp =
      typeof parsed.maxHp === 'number' && Number.isFinite(parsed.maxHp) && parsed.maxHp >= prog.maxHp
        ? Math.floor(parsed.maxHp)
        : prog.maxHp;
    const effectiveCapMp =
      typeof parsed.maxMp === 'number' && Number.isFinite(parsed.maxMp) && parsed.maxMp >= prog.maxMp
        ? Math.floor(parsed.maxMp)
        : prog.maxMp;

    const savedHp =
      matchesPhase2Hero &&
      typeof parsed.hp === 'number' &&
      Number.isFinite(parsed.hp) &&
      parsed.hp >= 1
        ? Math.min(effectiveCapHp, Math.floor(parsed.hp))
        : prog.maxHp;

    const savedMp =
      matchesPhase2Hero &&
      typeof parsed.mp === 'number' &&
      Number.isFinite(parsed.mp) &&
      parsed.mp >= 0
        ? Math.min(effectiveCapMp, Math.floor(parsed.mp))
        : prog.maxMp;

    const savedAt =
      typeof parsed.savedAt === 'string' && !Number.isNaN(Date.parse(parsed.savedAt))
        ? parsed.savedAt
        : new Date().toISOString();

    const saveMode = parsed.saveMode === 'manual' ? 'manual' : 'auto';
    const safeLevel =
      typeof parsed.level === 'number' && Number.isFinite(parsed.level)
        ? Math.max(prog.level, Math.min(MAX_CHARACTER_LEVEL, Math.floor(parsed.level)))
        : prog.level;

    return {
      version: 1,
      mapId: resolvedMapId,
      characterId: character.characterId,
      callsign: character.callsign,
      classId: character.classId,
      level: safeLevel,
      xp: prog.totalXp,
      hp: savedHp,
      maxHp: effectiveCapHp,
      mp: savedMp,
      maxMp: effectiveCapMp,
      position,
      talkedNpcIds,
      savedAt,
      saveMode,
    };
  } catch {
    return fallbackSave;
  }
}

export function saveWorldSaveState(data: WorldSaveData): WorldSaveData {
  const prog = computeCharacterProgression(data.classId, data.xp);
  const maxHpCap =
    Number.isFinite(data.maxHp) && data.maxHp >= prog.maxHp
      ? Math.floor(data.maxHp)
      : prog.maxHp;
  const maxMpCap =
    Number.isFinite(data.maxMp) && data.maxMp >= prog.maxMp
      ? Math.floor(data.maxMp)
      : prog.maxMp;
  const cleanHp =
    Number.isFinite(data.hp) && data.hp >= 1
      ? Math.min(maxHpCap, Math.floor(data.hp))
      : maxHpCap;
  const cleanMp =
    Number.isFinite(data.mp) && data.mp >= 0
      ? Math.min(maxMpCap, Math.floor(data.mp))
      : maxMpCap;

  const safeLevel =
    typeof data.level === 'number' && Number.isFinite(data.level)
      ? Math.max(prog.level, Math.min(MAX_CHARACTER_LEVEL, Math.floor(data.level)))
      : prog.level;

  const hasInvalidExplicitMapId =
    data.mapId !== undefined && data.mapId !== null && !isValidMapId(data.mapId);
  const resolvedMapId: MapId = isValidMapId(data.mapId) ? data.mapId : DEFAULT_MAP_ID;
  const mapDef = getMapDefinition(resolvedMapId);
  const clampedPos = hasInvalidExplicitMapId
    ? mapDef.defaultSpawn
    : clampPositionToMap(data.position.x, data.position.y, resolvedMapId);

  const clean: WorldSaveData = {
    version: 1,
    mapId: resolvedMapId,
    characterId: data.characterId,
    callsign: data.callsign,
    classId: data.classId,
    level: safeLevel,
    xp: prog.totalXp,
    hp: cleanHp,
    maxHp: maxHpCap,
    mp: cleanMp,
    maxMp: maxMpCap,
    position: {
      x: Number(clampedPos.x.toFixed(3)),
      y: Number(clampedPos.y.toFixed(3)),
      direction: (VALID_DIRECTIONS as readonly string[]).includes(data.position.direction)
        ? data.position.direction
        : mapDef.defaultSpawn.direction,
    },
    talkedNpcIds: Array.from(
      new Set(data.talkedNpcIds.filter((id) => VALID_NPCS.includes(id))),
    ),
    savedAt: new Date().toISOString(),
    saveMode: data.saveMode === 'manual' ? 'manual' : 'auto',
  };

  try {
    window.localStorage.setItem(WORLD_SAVE_KEY, JSON.stringify(clean));
    window.localStorage.setItem(WORLD_KEY, JSON.stringify(clean.position));
  } catch {
    // Ignore storage error
  }

  return clean;
}

export function loadMiniMapOpen(): boolean {
  try {
    const raw = window.localStorage.getItem(MINIMAP_KEY);
    if (raw === null) return true;
    return raw === 'true';
  } catch {
    return true;
  }
}

export function saveMiniMapOpen(isOpen: boolean): void {
  try {
    window.localStorage.setItem(MINIMAP_KEY, String(isOpen));
  } catch {
    // Ignore storage error
  }
}

export function loadSoundEnabled(): boolean {
  try {
    const raw = window.localStorage.getItem(SOUND_KEY);
    if (raw === null) {
      return true;
    }
    return raw === 'true';
  } catch {
    return true;
  }
}

export function saveSoundEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(SOUND_KEY, String(enabled));
  } catch {
    // Ignore storage error
  }
}

export function createDefaultLearningProgress(
  character: SavedCharacterRecord,
): LearningProgressData {
  return {
    version: 1,
    characterId: character.characterId,
    classId: character.classId,
    callsign: character.callsign,
    completedLessonIds: [],
    inProgressLessonIds: [],
    earnedLearningXp: 0,
    lastSelectedSubjectId: null,
    updatedAt: new Date().toISOString(),
  };
}

function getAllValidLessonsMap(): Map<string, LessonBlueprint> {
  const map = new Map<string, LessonBlueprint>();
  for (const subject of LEARNING_SUBJECTS) {
    for (const lesson of subject.lessons) {
      map.set(lesson.id, lesson);
    }
  }
  return map;
}

function getAllValidLessonIds(): Set<string> {
  return new Set(getAllValidLessonsMap().keys());
}

/**
 * Deterministically sums lesson EXP across unique valid completed lesson IDs.
 * - Prevents duplicate EXP rewards for re-completing the same lesson.
 * - Automatically migrates older saves that tracked completedLessonIds without earnedLearningXp.
 */
export function computeLearningXpFromCompletedLessons(
  completedLessonIds: string[],
): number {
  const lessonMap = getAllValidLessonsMap();
  const seen = new Set<string>();
  let total = 0;
  for (const id of completedLessonIds) {
    if (seen.has(id)) continue;
    const lesson = lessonMap.get(id);
    if (!lesson) continue;
    seen.add(id);
    const reward =
      Number.isFinite(lesson.xpReward) && lesson.xpReward > 0
        ? Math.floor(lesson.xpReward)
        : 0;
    total += reward;
  }
  return total;
}

/**
 * Loads validated Phase 4 Learning Hub & Lesson progress from LocalStorage.
 * Never overwrites Phase 2 character or Phase 3 world save data.
 * Resets cleanly if JSON is corrupted or the user switched character/class.
 */
export function loadLearningProgress(
  character: SavedCharacterRecord,
): LearningProgressData {
  const fallback = createDefaultLearningProgress(character);
  const validLessonIds = getAllValidLessonIds();

  try {
    const raw = window.localStorage.getItem(LEARNING_KEY);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw) as Partial<LearningProgressData> | null;
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) {
      return fallback;
    }

    const matchesHero =
      parsed.characterId === character.characterId &&
      parsed.classId === character.classId &&
      parsed.callsign === character.callsign;

    if (!matchesHero) {
      return fallback;
    }

    const completedLessonIds = Array.isArray(parsed.completedLessonIds)
      ? Array.from(
          new Set(
            parsed.completedLessonIds.filter(
              (id): id is string => typeof id === 'string' && validLessonIds.has(id),
            ),
          ),
        )
      : [];

    const completedSet = new Set(completedLessonIds);

    const inProgressLessonIds = Array.isArray(parsed.inProgressLessonIds)
      ? Array.from(
          new Set(
            parsed.inProgressLessonIds.filter(
              (id): id is string =>
                typeof id === 'string' && validLessonIds.has(id) && !completedSet.has(id),
            ),
          ),
        )
      : [];

    const earnedLearningXp =
      computeLearningXpFromCompletedLessons(completedLessonIds);

    const lastSelectedSubjectId: SubjectId | null =
      typeof parsed.lastSelectedSubjectId === 'string' &&
      (VALID_SUBJECT_IDS as readonly string[]).includes(parsed.lastSelectedSubjectId)
        ? (parsed.lastSelectedSubjectId as SubjectId)
        : null;

    const updatedAt =
      typeof parsed.updatedAt === 'string' && !Number.isNaN(Date.parse(parsed.updatedAt))
        ? parsed.updatedAt
        : new Date().toISOString();

    const lessonCompletedAtById: Record<string, string> = {};
    if (
      parsed.lessonCompletedAtById &&
      typeof parsed.lessonCompletedAtById === 'object'
    ) {
      for (const [lessonId, iso] of Object.entries(parsed.lessonCompletedAtById)) {
        if (
          completedSet.has(lessonId) &&
          typeof iso === 'string' &&
          !Number.isNaN(Date.parse(iso))
        ) {
          lessonCompletedAtById[lessonId] = iso;
        }
      }
    }

    return {
      version: 1,
      characterId: character.characterId,
      classId: character.classId,
      callsign: character.callsign,
      completedLessonIds,
      inProgressLessonIds,
      earnedLearningXp,
      lastSelectedSubjectId,
      ...(Object.keys(lessonCompletedAtById).length > 0
        ? {lessonCompletedAtById}
        : {}),
      updatedAt,
    };
  } catch {
    return fallback;
  }
}

export function saveLearningProgress(
  data: LearningProgressData,
): LearningProgressData {
  const validLessonIds = getAllValidLessonIds();
  const completedLessonIds = Array.from(
    new Set(data.completedLessonIds.filter((id) => validLessonIds.has(id))),
  );
  const completedSet = new Set(completedLessonIds);
  const inProgressLessonIds = Array.from(
    new Set(
      (data.inProgressLessonIds ?? []).filter(
        (id) => validLessonIds.has(id) && !completedSet.has(id),
      ),
    ),
  );

  const lessonCompletedAtById: Record<string, string> = {};
  if (data.lessonCompletedAtById && typeof data.lessonCompletedAtById === 'object') {
    for (const [lessonId, iso] of Object.entries(data.lessonCompletedAtById)) {
      if (
        completedSet.has(lessonId) &&
        typeof iso === 'string' &&
        !Number.isNaN(Date.parse(iso))
      ) {
        lessonCompletedAtById[lessonId] = iso;
      }
    }
  }

  const clean: LearningProgressData = {
    version: 1,
    characterId: data.characterId,
    classId: data.classId,
    callsign: data.callsign,
    completedLessonIds,
    inProgressLessonIds,
    earnedLearningXp: computeLearningXpFromCompletedLessons(completedLessonIds),
    lastSelectedSubjectId:
      data.lastSelectedSubjectId && VALID_SUBJECT_IDS.includes(data.lastSelectedSubjectId)
        ? data.lastSelectedSubjectId
        : null,
    ...(Object.keys(lessonCompletedAtById).length > 0
      ? {lessonCompletedAtById}
      : {}),
    updatedAt: new Date().toISOString(),
  };

  try {
    window.localStorage.setItem(LEARNING_KEY, JSON.stringify(clean));
  } catch {
    // Ignore storage error
  }

  return clean;
}

/**
 * Atomically marks a lesson as completed and grants its EXP exactly once.
 * Re-completing or reviewing an already completed lesson yields 0 additional EXP.
 */
export function completeLessonAndSave(
  character: SavedCharacterRecord,
  currentProgress: LearningProgressData,
  lessonId: string,
): {
  nextProgress: LearningProgressData;
  completedNow: boolean;
  alreadyCompleted: boolean;
  xpEarned: number;
} {
  const lessonMap = getAllValidLessonsMap();
  const lesson = lessonMap.get(lessonId);
  if (!lesson) {
    return {
      nextProgress: currentProgress,
      completedNow: false,
      alreadyCompleted: false,
      xpEarned: 0,
    };
  }

  if (currentProgress.completedLessonIds.includes(lessonId)) {
    const synced = saveLearningProgress({
      ...currentProgress,
      characterId: character.characterId,
      classId: character.classId,
      callsign: character.callsign,
      lastSelectedSubjectId: lesson.subjectId,
    });
    return {
      nextProgress: synced,
      completedNow: false,
      alreadyCompleted: true,
      xpEarned: 0,
    };
  }

  const nextCompleted = [...currentProgress.completedLessonIds, lessonId];
  const nextInProgress = currentProgress.inProgressLessonIds.filter(
    (id) => id !== lessonId,
  );
  const xpEarned =
    Number.isFinite(lesson.xpReward) && lesson.xpReward > 0
      ? Math.floor(lesson.xpReward)
      : 0;

  const nextProgress = saveLearningProgress({
    ...currentProgress,
    characterId: character.characterId,
    classId: character.classId,
    callsign: character.callsign,
    lastSelectedSubjectId: lesson.subjectId,
    completedLessonIds: nextCompleted,
    inProgressLessonIds: nextInProgress,
    lessonCompletedAtById: {
      ...(currentProgress.lessonCompletedAtById ?? {}),
      [lessonId]: new Date().toISOString(),
    },
  });

  return {
    nextProgress,
    completedNow: true,
    alreadyCompleted: false,
    xpEarned,
  };
}

export function createDefaultQuizSave(
  character: SavedCharacterRecord,
): QuizSaveData {
  return {
    version: 1,
    characterId: character.characterId,
    classId: character.classId,
    callsign: character.callsign,
    resultsByQuizId: {},
    claimedExpQuizIds: [],
    attemptHistory: [],
    totalQuizXpEarned: 0,
    updatedAt: new Date().toISOString(),
  };
}

function sanitizeQuizSave(
  raw: Partial<QuizSaveData>,
  character: SavedCharacterRecord,
): QuizSaveData {
  const validQuizMap = new Map(SUBJECT_QUIZZES.map((q) => [q.id, q]));
  const cleanResults: Record<string, QuizResultRecord> = {};

  if (raw.resultsByQuizId && typeof raw.resultsByQuizId === 'object') {
    for (const [quizId, rec] of Object.entries(raw.resultsByQuizId)) {
      const quizDef = validQuizMap.get(quizId);
      if (!quizDef || !rec || typeof rec !== 'object') continue;

      const maxScore = quizDef.questions.length;
      const latestScore =
        typeof rec.latestScore === 'number' && Number.isFinite(rec.latestScore)
          ? Math.min(maxScore, Math.max(0, Math.floor(rec.latestScore)))
          : 0;
      const bestScore =
        typeof rec.bestScore === 'number' && Number.isFinite(rec.bestScore)
          ? Math.min(maxScore, Math.max(latestScore, Math.floor(rec.bestScore)))
          : latestScore;
      const attempts =
        typeof rec.attempts === 'number' && Number.isFinite(rec.attempts) && rec.attempts >= 1
          ? Math.floor(rec.attempts)
          : 1;
      const xpAwarded =
        typeof rec.xpAwarded === 'number' && Number.isFinite(rec.xpAwarded)
          ? Math.min(quizDef.maxXpReward, Math.max(0, Math.floor(rec.xpAwarded)))
          : 0;
      const claimedExp = Boolean(rec.claimedExp) && xpAwarded > 0;
      const latestPercent = maxScore > 0 ? Math.round((latestScore / maxScore) * 100) : 0;
      const bestPercent = maxScore > 0 ? Math.round((bestScore / maxScore) * 100) : 0;

      cleanResults[quizId] = {
        quizId,
        subjectId: quizDef.subjectId,
        bestScore,
        latestScore,
        maxScore,
        bestPercent,
        latestPercent,
        latestCorrectCount: latestScore,
        latestWrongCount: Math.max(0, maxScore - latestScore),
        attempts,
        xpAwarded: claimedExp ? xpAwarded : 0,
        claimedExp,
        lastCompletedAt:
          typeof rec.lastCompletedAt === 'string' &&
          !Number.isNaN(Date.parse(rec.lastCompletedAt))
            ? rec.lastCompletedAt
            : new Date().toISOString(),
      };
    }
  }

  const claimedSet = new Set<string>();
  if (Array.isArray(raw.claimedExpQuizIds)) {
    for (const qId of raw.claimedExpQuizIds) {
      if (typeof qId === 'string' && cleanResults[qId]?.claimedExp) {
        claimedSet.add(qId);
      }
    }
  }
  for (const [qId, rec] of Object.entries(cleanResults)) {
    if (rec.claimedExp && rec.xpAwarded > 0) {
      claimedSet.add(qId);
    }
  }
  const claimedExpQuizIds = Array.from(claimedSet);

  const validQuestionMap = new Map<
    string,
    {question: QuizQuestion; subjectId: SubjectId}
  >();
  for (const quizDef of SUBJECT_QUIZZES) {
    for (const q of quizDef.questions) {
      validQuestionMap.set(q.id, {question: q, subjectId: quizDef.subjectId});
    }
  }

  const cleanHistory: QuizAttemptHistoryItem[] = Array.isArray(raw.attemptHistory)
    ? raw.attemptHistory
        .filter((item): item is QuizAttemptHistoryItem => {
          if (!item || typeof item !== 'object') return false;
          const quizDef = validQuizMap.get(item.quizId);
          return (
            Boolean(quizDef) &&
            typeof item.attemptId === 'string' &&
            typeof item.score === 'number' &&
            Number.isFinite(item.score)
          );
        })
        .slice(0, 30)
        .map((item) => {
          const quizDef = validQuizMap.get(item.quizId)!;
          const mode: QuizAttemptMode =
            item.mode === 'adaptive_review' ? 'adaptive_review' : 'standard';
          const rawMax =
            typeof item.maxScore === 'number' && Number.isFinite(item.maxScore) && item.maxScore > 0
              ? Math.min(quizDef.questions.length, Math.max(1, Math.floor(item.maxScore)))
              : quizDef.questions.length;
          const maxScore = mode === 'adaptive_review' ? rawMax : quizDef.questions.length;
          const score = Math.min(maxScore, Math.max(0, Math.floor(item.score)));
          const percent = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
          const xpEarnedThisAttempt =
            mode === 'adaptive_review'
              ? 0
              : typeof item.xpEarnedThisAttempt === 'number' &&
                  Number.isFinite(item.xpEarnedThisAttempt)
                ? Math.min(quizDef.maxXpReward, Math.max(0, Math.floor(item.xpEarnedThisAttempt)))
                : 0;

          let cleanQuestionResults: QuizQuestionAttemptRecord[] | undefined;
          if (Array.isArray(item.questionResults)) {
            const mapped: QuizQuestionAttemptRecord[] = [];
            const seenQIds = new Set<string>();
            for (const qr of item.questionResults) {
              if (!qr || typeof qr !== 'object') continue;
              const qMeta = validQuestionMap.get(qr.questionId);
              if (!qMeta || qMeta.question.quizId !== item.quizId) continue;
              if (seenQIds.has(qr.questionId)) continue;
              if (
                typeof qr.selectedIndex !== 'number' ||
                !Number.isInteger(qr.selectedIndex) ||
                qr.selectedIndex < 0 ||
                qr.selectedIndex > 3
              ) {
                continue;
              }
              seenQIds.add(qr.questionId);
              mapped.push({
                questionId: qr.questionId,
                ...(qMeta.question.lessonRefId
                  ? {lessonRefId: qMeta.question.lessonRefId}
                  : {}),
                subjectId: qMeta.subjectId,
                selectedIndex: qr.selectedIndex,
                correctIndex: qMeta.question.correctIndex,
                isCorrect: qr.selectedIndex === qMeta.question.correctIndex,
              });
            }
            if (mapped.length > 0) {
              cleanQuestionResults = mapped;
            }
          }

          return {
            attemptId: item.attemptId,
            quizId: item.quizId,
            subjectId: quizDef.subjectId,
            score,
            maxScore,
            percent,
            correctCount: score,
            wrongCount: Math.max(0, maxScore - score),
            xpEarnedThisAttempt,
            ...(mode === 'adaptive_review' ? {mode} : {}),
            ...(cleanQuestionResults ? {questionResults: cleanQuestionResults} : {}),
            completedAt:
              typeof item.completedAt === 'string' &&
              !Number.isNaN(Date.parse(item.completedAt))
                ? item.completedAt
                : new Date().toISOString(),
          };
        })
    : [];

  const cleanQuestionStats: Record<string, QuestionPerformanceRecord> = {};
  if (raw.questionStatsById && typeof raw.questionStatsById === 'object') {
    for (const [qId, stat] of Object.entries(raw.questionStatsById)) {
      const qMeta = validQuestionMap.get(qId);
      if (!qMeta || !stat || typeof stat !== 'object') continue;
      const attempts =
        typeof stat.attempts === 'number' && Number.isFinite(stat.attempts) && stat.attempts >= 1
          ? Math.floor(stat.attempts)
          : 0;
      if (attempts <= 0) continue;
      const correctCount =
        typeof stat.correctCount === 'number' && Number.isFinite(stat.correctCount)
          ? Math.min(attempts, Math.max(0, Math.floor(stat.correctCount)))
          : 0;
      const wrongCount = Math.max(0, attempts - correctCount);
      const lastSelectedIndex =
        typeof stat.lastSelectedIndex === 'number' &&
        Number.isInteger(stat.lastSelectedIndex) &&
        stat.lastSelectedIndex >= 0 &&
        stat.lastSelectedIndex <= 3
          ? stat.lastSelectedIndex
          : undefined;
      cleanQuestionStats[qId] = {
        questionId: qId,
        quizId: qMeta.question.quizId,
        subjectId: qMeta.subjectId,
        ...(qMeta.question.lessonRefId
          ? {lessonRefId: qMeta.question.lessonRefId}
          : {}),
        attempts,
        correctCount,
        wrongCount,
        ...(lastSelectedIndex !== undefined ? {lastSelectedIndex} : {}),
        lastIsCorrect:
          lastSelectedIndex !== undefined
            ? lastSelectedIndex === qMeta.question.correctIndex
            : Boolean(stat.lastIsCorrect),
        lastAttemptAt:
          typeof stat.lastAttemptAt === 'string' &&
          !Number.isNaN(Date.parse(stat.lastAttemptAt))
            ? stat.lastAttemptAt
            : new Date().toISOString(),
      };
    }
  }

  // Recompute totalQuizXpEarned strictly from unique claimed quiz IDs to prevent tampering
  const totalQuizXpEarned = claimedExpQuizIds.reduce(
    (sum, quizId) => sum + (cleanResults[quizId]?.xpAwarded ?? 0),
    0,
  );

  return {
    version: 1,
    characterId: character.characterId,
    classId: character.classId,
    callsign: character.callsign,
    resultsByQuizId: cleanResults,
    claimedExpQuizIds,
    attemptHistory: cleanHistory,
    ...(Object.keys(cleanQuestionStats).length > 0
      ? {questionStatsById: cleanQuestionStats}
      : {}),
    totalQuizXpEarned,
    updatedAt:
      typeof raw.updatedAt === 'string' && !Number.isNaN(Date.parse(raw.updatedAt))
        ? raw.updatedAt
        : new Date().toISOString(),
  };
}

/**
 * Loads validated Phase 4.3 Quiz Save data from dedicated LocalStorage key.
 * Never modifies Phase 2 character, Phase 3 world, or Phase 4.2 lesson data.
 */
export function loadQuizSaveState(
  character: SavedCharacterRecord,
): QuizSaveData {
  const fallback = createDefaultQuizSave(character);

  try {
    const raw = window.localStorage.getItem(QUIZ_SAVE_KEY);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw) as Partial<QuizSaveData> | null;
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) {
      return fallback;
    }

    const matchesHero =
      parsed.characterId === character.characterId &&
      parsed.classId === character.classId &&
      parsed.callsign === character.callsign;

    if (!matchesHero) {
      return fallback;
    }

    return sanitizeQuizSave(parsed, character);
  } catch {
    return fallback;
  }
}

export function saveQuizSaveState(
  data: QuizSaveData,
  character: SavedCharacterRecord,
): QuizSaveData {
  const clean = sanitizeQuizSave(
    {
      ...data,
      updatedAt: new Date().toISOString(),
    },
    character,
  );

  try {
    window.localStorage.setItem(QUIZ_SAVE_KEY, JSON.stringify(clean));
  } catch {
    // Ignore storage error
  }

  return clean;
}

/**
 * Records a completed quiz attempt and enforces one-time EXP payout per quizId.
 */
export function recordQuizAttemptAndSave(
  character: SavedCharacterRecord,
  currentSave: QuizSaveData,
  quiz: SubjectQuizDefinition,
  correctCount: number,
  options?: {
    submittedAnswers?: Record<string, number>;
    mode?: QuizAttemptMode;
    targetQuestionIds?: string[];
  },
): {
  nextSave: QuizSaveData;
  attempt: QuizAttemptHistoryItem;
  xpEarnedThisAttempt: number;
  alreadyClaimedBefore: boolean;
} {
  const mode: QuizAttemptMode =
    options?.mode === 'adaptive_review' ? 'adaptive_review' : 'standard';
  const nowIso = new Date().toISOString();

  const targetQuestions =
    mode === 'adaptive_review' && options?.targetQuestionIds?.length
      ? quiz.questions.filter((q) => options.targetQuestionIds!.includes(q.id))
      : quiz.questions;

  const activeQuestions =
    targetQuestions.length > 0 ? targetQuestions : quiz.questions;

  // Build verified per-question records when actual answers are supplied
  const questionResults: QuizQuestionAttemptRecord[] = [];
  if (options?.submittedAnswers && typeof options.submittedAnswers === 'object') {
    for (const q of activeQuestions) {
      const selected = options.submittedAnswers[q.id];
      if (
        typeof selected !== 'number' ||
        !Number.isInteger(selected) ||
        selected < 0 ||
        selected > 3
      ) {
        continue;
      }
      questionResults.push({
        questionId: q.id,
        ...(q.lessonRefId ? {lessonRefId: q.lessonRefId} : {}),
        subjectId: quiz.subjectId,
        selectedIndex: selected,
        correctIndex: q.correctIndex,
        isCorrect: selected === q.correctIndex,
      });
    }
  }

  // Merge verified question outcomes into persistent per-question stats
  const nextQuestionStats: Record<string, QuestionPerformanceRecord> = {
    ...(currentSave.questionStatsById ?? {}),
  };
  for (const qr of questionResults) {
    const prev = nextQuestionStats[qr.questionId];
    const attempts = (prev?.attempts ?? 0) + 1;
    const prevCorrect = prev?.correctCount ?? 0;
    const correctTotal = prevCorrect + (qr.isCorrect ? 1 : 0);
    nextQuestionStats[qr.questionId] = {
      questionId: qr.questionId,
      quizId: quiz.id,
      subjectId: quiz.subjectId,
      ...(qr.lessonRefId ? {lessonRefId: qr.lessonRefId} : {}),
      attempts,
      correctCount: correctTotal,
      wrongCount: Math.max(0, attempts - correctTotal),
      lastSelectedIndex: qr.selectedIndex,
      lastIsCorrect: qr.isCorrect,
      lastAttemptAt: nowIso,
    };
  }

  const maxScore = activeQuestions.length;
  const computedCorrectFromAnswers =
    questionResults.length > 0
      ? questionResults.filter((qr) => qr.isCorrect).length
      : correctCount;
  const clampedScore = Math.min(
    maxScore,
    Math.max(0, Math.floor(computedCorrectFromAnswers)),
  );
  const wrongCount = Math.max(0, maxScore - clampedScore);
  const percent = maxScore > 0 ? Math.round((clampedScore / maxScore) * 100) : 0;

  const existingRecord = currentSave.resultsByQuizId[quiz.id];
  const alreadyClaimedBefore =
    currentSave.claimedExpQuizIds.includes(quiz.id) || Boolean(existingRecord?.claimedExp);

  // Adaptive review NEVER awards EXP, claims EXP, or modifies quest-facing resultsByQuizId
  if (mode === 'adaptive_review') {
    const attempt: QuizAttemptHistoryItem = {
      attemptId: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      quizId: quiz.id,
      subjectId: quiz.subjectId,
      score: clampedScore,
      maxScore,
      percent,
      correctCount: clampedScore,
      wrongCount,
      xpEarnedThisAttempt: 0,
      mode: 'adaptive_review',
      ...(questionResults.length > 0 ? {questionResults} : {}),
      completedAt: nowIso,
    };

    const nextSave = saveQuizSaveState(
      {
        ...currentSave,
        questionStatsById: nextQuestionStats,
        attemptHistory: [attempt, ...currentSave.attemptHistory].slice(0, 30),
      },
      character,
    );

    return {
      nextSave,
      attempt,
      xpEarnedThisAttempt: 0,
      alreadyClaimedBefore,
    };
  }

  const potentialXp = calculateQuizXpReward(quiz, clampedScore);
  const xpEarnedThisAttempt = alreadyClaimedBefore ? 0 : potentialXp;
  const finalClaimedExp = alreadyClaimedBefore || xpEarnedThisAttempt > 0;
  const finalXpAwardedForQuiz = alreadyClaimedBefore
    ? existingRecord?.xpAwarded ?? 0
    : xpEarnedThisAttempt;

  const updatedRecord: QuizResultRecord = {
    quizId: quiz.id,
    subjectId: quiz.subjectId,
    bestScore: Math.max(existingRecord?.bestScore ?? 0, clampedScore),
    latestScore: clampedScore,
    maxScore,
    bestPercent: Math.max(existingRecord?.bestPercent ?? 0, percent),
    latestPercent: percent,
    latestCorrectCount: clampedScore,
    latestWrongCount: wrongCount,
    attempts: (existingRecord?.attempts ?? 0) + 1,
    xpAwarded: finalXpAwardedForQuiz,
    claimedExp: finalClaimedExp,
    lastCompletedAt: nowIso,
  };

  const attempt: QuizAttemptHistoryItem = {
    attemptId: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    quizId: quiz.id,
    subjectId: quiz.subjectId,
    score: clampedScore,
    maxScore,
    percent,
    correctCount: clampedScore,
    wrongCount,
    xpEarnedThisAttempt,
    mode: 'standard',
    ...(questionResults.length > 0 ? {questionResults} : {}),
    completedAt: nowIso,
  };

  const nextClaimedIds = finalClaimedExp
    ? Array.from(new Set([...currentSave.claimedExpQuizIds, quiz.id]))
    : currentSave.claimedExpQuizIds;

  const nextSave = saveQuizSaveState(
    {
      ...currentSave,
      resultsByQuizId: {
        ...currentSave.resultsByQuizId,
        [quiz.id]: updatedRecord,
      },
      claimedExpQuizIds: nextClaimedIds,
      questionStatsById: nextQuestionStats,
      attemptHistory: [attempt, ...currentSave.attemptHistory].slice(0, 30),
    },
    character,
  );

  return {
    nextSave,
    attempt,
    xpEarnedThisAttempt,
    alreadyClaimedBefore,
  };
}

export function createDefaultQuestSave(
  character: SavedCharacterRecord,
): QuestSaveData {
  return {
    version: 1,
    characterId: character.characterId,
    classId: character.classId,
    callsign: character.callsign,
    activeQuestIds: [],
    claimedQuestIds: [],
    goldCoins: 0,
    inventoryItems: [],
    rewardHistory: [],
    visitedZones: ['ลานกลางหมู่บ้านเริ่มต้น'],
    totalQuestXpEarned: 0,
    updatedAt: new Date().toISOString(),
  };
}

function sanitizeQuestSave(
  raw: Partial<QuestSaveData>,
  character: SavedCharacterRecord,
): QuestSaveData {
  const validQuestMap = new Map(STARTER_QUESTS.map((q) => [q.id, q]));

  const claimedQuestIds = Array.isArray(raw.claimedQuestIds)
    ? Array.from(
        new Set(
          raw.claimedQuestIds.filter(
            (id): id is string => typeof id === 'string' && validQuestMap.has(id),
          ),
        ),
      )
    : [];

  const activeQuestSet = new Set<string>(claimedQuestIds);
  if (Array.isArray(raw.activeQuestIds)) {
    for (const id of raw.activeQuestIds) {
      if (typeof id === 'string' && validQuestMap.has(id)) {
        activeQuestSet.add(id);
      }
    }
  }
  const activeQuestIds = Array.from(activeQuestSet);

  // Recompute totalQuestXpEarned strictly from unique claimed quest IDs to guarantee anti-duplication
  const totalQuestXpEarned = claimedQuestIds.reduce(
    (sum, questId) => sum + (validQuestMap.get(questId)?.rewards.xp ?? 0),
    0,
  );

  // Recompute goldCoins safely (>= minimum earned from claimed quests, capped cleanly)
  const expectedGoldFromQuests = claimedQuestIds.reduce(
    (sum, questId) => sum + (validQuestMap.get(questId)?.rewards.gold ?? 0),
    0,
  );
  const goldCoins =
    typeof raw.goldCoins === 'number' &&
    Number.isFinite(raw.goldCoins) &&
    raw.goldCoins >= 0
      ? Math.max(expectedGoldFromQuests, Math.floor(raw.goldCoins))
      : expectedGoldFromQuests;

  // Rebuild/sanitize inventory items deterministically from claimed quests so items match claimed quests
  const existingInvById = new Map<string, QuestInventoryEntry>();
  if (Array.isArray(raw.inventoryItems)) {
    for (const entry of raw.inventoryItems) {
      if (entry && typeof entry === 'object' && entry.item && typeof entry.item.id === 'string') {
        existingInvById.set(entry.item.id, entry);
      }
    }
  }

  const inventoryItems: QuestInventoryEntry[] = claimedQuestIds.map((questId) => {
    const quest = validQuestMap.get(questId)!;
    const prev = existingInvById.get(quest.rewards.item.id);
    return {
      item: quest.rewards.item,
      quantity: 1,
      acquiredFromQuestId: questId,
      acquiredAt:
        prev && typeof prev.acquiredAt === 'string' && !Number.isNaN(Date.parse(prev.acquiredAt))
          ? prev.acquiredAt
          : new Date().toISOString(),
    };
  });

  const rewardHistory: QuestClaimHistoryItem[] = Array.isArray(raw.rewardHistory)
    ? raw.rewardHistory
        .filter((item): item is QuestClaimHistoryItem => {
          if (!item || typeof item !== 'object') return false;
          return (
            typeof item.claimId === 'string' &&
            typeof item.questId === 'string' &&
            validQuestMap.has(item.questId) &&
            claimedQuestIds.includes(item.questId)
          );
        })
        .slice(0, 40)
    : [];

  const visitedZones = Array.isArray(raw.visitedZones)
    ? Array.from(
        new Set(
          ['ลานกลางหมู่บ้านเริ่มต้น', ...raw.visitedZones].filter(
            (z): z is string => typeof z === 'string' && z.trim().length > 0,
          ),
        ),
      )
    : ['ลานกลางหมู่บ้านเริ่มต้น'];

  return {
    version: 1,
    characterId: character.characterId,
    classId: character.classId,
    callsign: character.callsign,
    activeQuestIds,
    claimedQuestIds,
    goldCoins,
    inventoryItems,
    rewardHistory,
    visitedZones,
    totalQuestXpEarned,
    updatedAt:
      typeof raw.updatedAt === 'string' && !Number.isNaN(Date.parse(raw.updatedAt))
        ? raw.updatedAt
        : new Date().toISOString(),
  };
}

/**
 * Loads validated Phase 4.4 Quest Save data from dedicated LocalStorage key.
 * Never overwrites Phase 2 character, Phase 3 world, Phase 4.2 lesson, or Phase 4.3 quiz saves.
 */
export function loadQuestSaveState(
  character: SavedCharacterRecord,
): QuestSaveData {
  const fallback = createDefaultQuestSave(character);

  try {
    const raw = window.localStorage.getItem(QUEST_SAVE_KEY);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw) as Partial<QuestSaveData> | null;
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) {
      return fallback;
    }

    const matchesHero =
      parsed.characterId === character.characterId &&
      parsed.classId === character.classId &&
      parsed.callsign === character.callsign;

    if (!matchesHero) {
      return fallback;
    }

    return sanitizeQuestSave(parsed, character);
  } catch {
    return fallback;
  }
}

export function saveQuestSaveState(
  data: QuestSaveData,
  character: SavedCharacterRecord,
): QuestSaveData {
  const clean = sanitizeQuestSave(
    {
      ...data,
      updatedAt: new Date().toISOString(),
    },
    character,
  );

  try {
    window.localStorage.setItem(QUEST_SAVE_KEY, JSON.stringify(clean));
  } catch {
    // Ignore storage error
  }

  return clean;
}

export function acceptQuestAndSave(
  character: SavedCharacterRecord,
  currentSave: QuestSaveData,
  questId: string,
): {
  nextSave: QuestSaveData;
  acceptedNow: boolean;
} {
  const quest = getQuestById(questId);
  if (!quest) {
    return {nextSave: currentSave, acceptedNow: false};
  }
  if (
    currentSave.activeQuestIds.includes(questId) ||
    currentSave.claimedQuestIds.includes(questId)
  ) {
    return {nextSave: currentSave, acceptedNow: false};
  }
  const hasUnmetPrerequisite = (quest.prerequisiteQuestIds ?? []).some(
    (prereqId) => !currentSave.claimedQuestIds.includes(prereqId),
  );
  if (hasUnmetPrerequisite) {
    return {nextSave: currentSave, acceptedNow: false};
  }

  const nextSave = saveQuestSaveState(
    {
      ...currentSave,
      activeQuestIds: [...currentSave.activeQuestIds, questId],
    },
    character,
  );
  return {nextSave, acceptedNow: true};
}

export function recordVisitedZoneAndSave(
  character: SavedCharacterRecord,
  currentSave: QuestSaveData,
  zoneLabel: string,
): QuestSaveData {
  if (!zoneLabel || currentSave.visitedZones.includes(zoneLabel)) {
    return currentSave;
  }
  return saveQuestSaveState(
    {
      ...currentSave,
      visitedZones: [...currentSave.visitedZones, zoneLabel],
    },
    character,
  );
}

/**
 * Verifies real completion conditions and enforces strictly 1-time reward claim per questId.
 */
export function claimQuestRewardAndSave(
  character: SavedCharacterRecord,
  currentSave: QuestSaveData,
  questId: string,
  learningProgress: LearningProgressData,
  quizSave: QuizSaveData,
  worldSave: WorldSaveData,
  combatSave?: CombatSaveData,
): {
  nextSave: QuestSaveData;
  claimedNow: boolean;
  reason?: 'not_found' | 'already_claimed' | 'not_accepted' | 'condition_not_met';
  xpEarned: number;
  goldEarned: number;
  itemNameThai?: string;
} {
  const quest = getQuestById(questId);
  if (!quest) {
    return {
      nextSave: currentSave,
      claimedNow: false,
      reason: 'not_found',
      xpEarned: 0,
      goldEarned: 0,
    };
  }

  if (currentSave.claimedQuestIds.includes(quest.id)) {
    return {
      nextSave: currentSave,
      claimedNow: false,
      reason: 'already_claimed',
      xpEarned: 0,
      goldEarned: 0,
    };
  }

  if (!currentSave.activeQuestIds.includes(quest.id)) {
    return {
      nextSave: currentSave,
      claimedNow: false,
      reason: 'not_accepted',
      xpEarned: 0,
      goldEarned: 0,
    };
  }

  const evaluation = evaluateQuestProgress(
    quest,
    currentSave,
    learningProgress,
    quizSave,
    worldSave,
    combatSave,
  );

  if (!evaluation.isConditionMet) {
    return {
      nextSave: currentSave,
      claimedNow: false,
      reason: 'condition_not_met',
      xpEarned: 0,
      goldEarned: 0,
    };
  }

  const nowIso = new Date().toISOString();
  const claimRecord: QuestClaimHistoryItem = {
    claimId: `claim-${quest.id}-${Date.now()}`,
    questId: quest.id,
    questTitleThai: quest.titleThai,
    questType: quest.type,
    xpEarned: quest.rewards.xp,
    goldEarned: quest.rewards.gold,
    itemId: quest.rewards.item.id,
    itemNameThai: quest.rewards.item.nameThai,
    claimedAt: nowIso,
  };

  const nextSave = saveQuestSaveState(
    {
      ...currentSave,
      claimedQuestIds: [...currentSave.claimedQuestIds, quest.id],
      goldCoins: currentSave.goldCoins + quest.rewards.gold,
      inventoryItems: [
        ...currentSave.inventoryItems,
        {
          item: quest.rewards.item,
          quantity: 1,
          acquiredFromQuestId: quest.id,
          acquiredAt: nowIso,
        },
      ],
      rewardHistory: [claimRecord, ...currentSave.rewardHistory].slice(0, 40),
    },
    character,
  );

  return {
    nextSave,
    claimedNow: true,
    xpEarned: quest.rewards.xp,
    goldEarned: quest.rewards.gold,
    itemNameThai: quest.rewards.item.nameThai,
  };
}

const EMPTY_EQUIPPED_GEAR: EquippedGearMap = {
  weapon: null,
  armor: null,
  helmet: null,
  boots: null,
  accessory1: null,
  accessory2: null,
};

const ALL_SLOTS: EquipmentSlotId[] = [
  'weapon',
  'armor',
  'helmet',
  'boots',
  'accessory1',
  'accessory2',
];

function mergeInventoryStacks(
  entries: InventoryStackEntry[],
): InventoryStackEntry[] {
  const map = new Map<string, InventoryStackEntry>();
  for (const entry of entries) {
    if (!entry || typeof entry.itemId !== 'string') continue;
    const def = getItemDefinition(entry.itemId);
    if (!def) continue;
    const qty =
      typeof entry.quantity === 'number' && Number.isFinite(entry.quantity)
        ? Math.floor(entry.quantity)
        : 0;
    if (qty <= 0) continue;

    const lvl = def.equipSlot
      ? clampEnhancementLevel(entry.enhancementLevel)
      : 0;

    const existing = map.get(def.id);
    if (existing) {
      const mergedLevel = def.equipSlot
        ? Math.max(clampEnhancementLevel(existing.enhancementLevel), lvl)
        : 0;
      map.set(def.id, {
        ...existing,
        quantity: def.stackable ? existing.quantity + qty : 1,
        ...(mergedLevel > 0 ? {enhancementLevel: mergedLevel} : {}),
      });
    } else {
      map.set(def.id, {
        itemId: def.id,
        quantity: def.stackable ? qty : 1,
        source:
          entry.source === 'quest' ||
          entry.source === 'shop' ||
          entry.source === 'combat' ||
          entry.source === 'system'
            ? entry.source
            : 'starter',
        acquiredAt:
          typeof entry.acquiredAt === 'string' && !Number.isNaN(Date.parse(entry.acquiredAt))
            ? entry.acquiredAt
            : new Date().toISOString(),
        ...(lvl > 0 ? {enhancementLevel: lvl} : {}),
      });
    }
  }
  return Array.from(map.values());
}

function readSkillTreePassiveBonusesFromStorage(
  character: SavedCharacterRecord,
): {hp: number; mp: number; atk: number; def: number} | undefined {
  try {
    if (typeof window === 'undefined') return undefined;
    const raw = window.localStorage.getItem(SKILL_TREE_SAVE_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as Partial<SkillTreeSaveData> | null;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      parsed.version !== 1 ||
      parsed.characterId !== character.characterId ||
      parsed.classId !== character.classId ||
      parsed.callsign !== character.callsign
    ) {
      return undefined;
    }
    const cleanRanks = sanitizeSkillRanksForClass(
      character.classId,
      parsed.ranksBySkillId,
    );
    return computeSkillTreePassiveBonuses(character.classId, cleanRanks);
  } catch {
    return undefined;
  }
}

export function createDefaultInventorySave(
  character: SavedCharacterRecord,
  totalXp: number = character.xp,
): InventorySaveData {
  const nowIso = new Date().toISOString();
  const starterEntries: InventoryStackEntry[] = getStarterInventoryEntriesForClass(
    character.classId,
  ).map((entry) => ({
    itemId: entry.itemId,
    quantity: entry.quantity,
    source: 'starter',
    acquiredAt: nowIso,
  }));

  const equipped: EquippedGearMap = {...EMPTY_EQUIPPED_GEAR};
  const skillBonuses = readSkillTreePassiveBonusesFromStorage(character);
  const effective = computeEffectiveCharacterStats(
    character.classId,
    totalXp,
    equipped,
    undefined,
    skillBonuses,
  );

  return {
    version: 1,
    characterId: character.characterId,
    classId: character.classId,
    callsign: character.callsign,
    items: mergeInventoryStacks(starterEntries),
    equipped,
    grantedQuestRewardIds: [],
    computedTotals: effective.totals,
    updatedAt: nowIso,
  };
}

function sanitizeInventorySave(
  raw: Partial<InventorySaveData>,
  character: SavedCharacterRecord,
  totalXp: number,
): InventorySaveData {
  const cleanItems = Array.isArray(raw.items)
    ? mergeInventoryStacks(raw.items)
    : createDefaultInventorySave(character, totalXp).items;

  const ownedIds = new Set(cleanItems.map((i) => i.itemId));
  const usedItemIds = new Set<string>();
  const cleanEquipped: EquippedGearMap = {...EMPTY_EQUIPPED_GEAR};

  if (raw.equipped && typeof raw.equipped === 'object') {
    const rawEquipped = raw.equipped as Record<string, unknown>;
    // Backward-compatible migration from legacy 5-slot save (`accessory` -> `accessory1`)
    const migratedEquipped: Record<EquipmentSlotId, unknown> = {
      weapon: rawEquipped.weapon,
      armor: rawEquipped.armor,
      helmet: rawEquipped.helmet,
      boots: rawEquipped.boots,
      accessory1: rawEquipped.accessory1 ?? rawEquipped.accessory,
      accessory2: rawEquipped.accessory2,
    };

    for (const slot of ALL_SLOTS) {
      const candidateId = migratedEquipped[slot];
      if (typeof candidateId !== 'string' || !ownedIds.has(candidateId)) continue;
      if (usedItemIds.has(candidateId)) continue;
      const item = getItemDefinition(candidateId);
      if (!item || !isItemCompatibleWithSlot(item, slot)) continue;
      if (!isItemCompatibleWithClass(item, character.classId)) continue;

      cleanEquipped[slot] = candidateId;
      usedItemIds.add(candidateId);
    }
  }

  const validQuestSet = new Set(STARTER_QUESTS.map((q) => q.id));
  const grantedQuestRewardIds = Array.isArray(raw.grantedQuestRewardIds)
    ? Array.from(
        new Set(
          raw.grantedQuestRewardIds.filter(
            (id): id is string => typeof id === 'string' && validQuestSet.has(id),
          ),
        ),
      )
    : [];

  // Recompute base + equipped bonuses (including enhancement levels) + Skill Tree passives deterministically on every load/save
  const skillBonuses = readSkillTreePassiveBonusesFromStorage(character);
  const effective = computeEffectiveCharacterStats(
    character.classId,
    totalXp,
    cleanEquipped,
    cleanItems,
    skillBonuses,
  );

  return {
    version: 1,
    characterId: character.characterId,
    classId: character.classId,
    callsign: character.callsign,
    items: cleanItems,
    equipped: cleanEquipped,
    grantedQuestRewardIds,
    computedTotals: effective.totals,
    updatedAt:
      typeof raw.updatedAt === 'string' && !Number.isNaN(Date.parse(raw.updatedAt))
        ? raw.updatedAt
        : new Date().toISOString(),
  };
}

/**
 * Loads validated Phase 4.5 Inventory & Equipment save from dedicated LocalStorage key.
 * Never mutates Phase 2 character, Phase 3 world, or Phase 4.1-4.4 saves.
 */
export function loadInventorySaveState(
  character: SavedCharacterRecord,
  totalXp: number = character.xp,
): InventorySaveData {
  const fallback = createDefaultInventorySave(character, totalXp);

  try {
    const raw = window.localStorage.getItem(INVENTORY_SAVE_KEY);
    if (!raw) {
      saveInventorySaveState(fallback, character, totalXp);
      return fallback;
    }

    const parsed = JSON.parse(raw) as Partial<InventorySaveData> | null;
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) {
      saveInventorySaveState(fallback, character, totalXp);
      return fallback;
    }

    const matchesHero =
      parsed.characterId === character.characterId &&
      parsed.classId === character.classId &&
      parsed.callsign === character.callsign;

    if (!matchesHero) {
      saveInventorySaveState(fallback, character, totalXp);
      return fallback;
    }

    return sanitizeInventorySave(parsed, character, totalXp);
  } catch {
    return fallback;
  }
}

export function saveInventorySaveState(
  data: InventorySaveData,
  character: SavedCharacterRecord,
  totalXp: number = character.xp,
): InventorySaveData {
  const clean = sanitizeInventorySave(
    {
      ...data,
      updatedAt: new Date().toISOString(),
    },
    character,
    totalXp,
  );

  try {
    window.localStorage.setItem(INVENTORY_SAVE_KEY, JSON.stringify(clean));
  } catch {
    // Ignore storage error
  }

  return clean;
}

const VALID_INVENTORY_CATEGORIES = new Set<InventoryCategoryFilter>(
  INVENTORY_CATEGORY_TABS.map((t) => t.id),
);
const VALID_INVENTORY_SORTS = new Set<InventorySortMode>(
  INVENTORY_SORT_OPTIONS.map((o) => o.id),
);

export function loadInventoryUiPreferences(): InventoryUiPreferences {
  const fallback: InventoryUiPreferences = {
    categoryFilter: 'all',
    sortMode: 'rarity_desc',
  };
  try {
    const raw = window.localStorage.getItem(INVENTORY_UI_PREFS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<InventoryUiPreferences> | null;
    if (!parsed || typeof parsed !== 'object') return fallback;
    return {
      categoryFilter:
        parsed.categoryFilter && VALID_INVENTORY_CATEGORIES.has(parsed.categoryFilter)
          ? parsed.categoryFilter
          : fallback.categoryFilter,
      sortMode:
        parsed.sortMode && VALID_INVENTORY_SORTS.has(parsed.sortMode)
          ? parsed.sortMode
          : fallback.sortMode,
    };
  } catch {
    return fallback;
  }
}

export function saveInventoryUiPreferences(
  prefs: InventoryUiPreferences,
): InventoryUiPreferences {
  const safePrefs: InventoryUiPreferences = {
    categoryFilter: VALID_INVENTORY_CATEGORIES.has(prefs.categoryFilter)
      ? prefs.categoryFilter
      : 'all',
    sortMode: VALID_INVENTORY_SORTS.has(prefs.sortMode)
      ? prefs.sortMode
      : 'rarity_desc',
  };
  try {
    window.localStorage.setItem(INVENTORY_UI_PREFS_KEY, JSON.stringify(safePrefs));
  } catch {
    // Ignore storage error
  }
  return safePrefs;
}

export function addInventoryItemAndSave(
  character: SavedCharacterRecord,
  currentInventory: InventorySaveData,
  itemId: string,
  quantity: number,
  source: 'starter' | 'quest' | 'shop' | 'combat' | 'system' = 'system',
  totalXp: number = character.xp,
): InventorySaveData {
  const def = getItemDefinition(itemId);
  if (!def || !Number.isFinite(quantity) || quantity <= 0) {
    return currentInventory;
  }
  const nowIso = new Date().toISOString();
  const nextItems = mergeInventoryStacks([
    ...currentInventory.items,
    {itemId: def.id, quantity: Math.floor(quantity), source, acquiredAt: nowIso},
  ]);

  return saveInventorySaveState(
    {...currentInventory, items: nextItems},
    character,
    totalXp,
  );
}

export function removeInventoryItemAndSave(
  character: SavedCharacterRecord,
  currentInventory: InventorySaveData,
  itemId: string,
  quantity: number,
  totalXp: number = character.xp,
): InventorySaveData {
  if (!Number.isFinite(quantity) || quantity <= 0) return currentInventory;
  const decrement = Math.floor(quantity);

  const nextItems: InventoryStackEntry[] = [];
  let removedAll = false;
  for (const entry of currentInventory.items) {
    if (entry.itemId !== itemId) {
      nextItems.push(entry);
      continue;
    }
    const remaining = entry.quantity - decrement;
    if (remaining > 0) {
      nextItems.push({...entry, quantity: remaining});
    } else {
      removedAll = true;
    }
  }

  const nextEquipped = {...currentInventory.equipped};
  if (removedAll) {
    for (const slot of ALL_SLOTS) {
      if (nextEquipped[slot] === itemId) {
        nextEquipped[slot] = null;
      }
    }
  }

  return saveInventorySaveState(
    {...currentInventory, items: nextItems, equipped: nextEquipped},
    character,
    totalXp,
  );
}

/**
 * Syncs newly claimed Phase 4.4 Quest Rewards into Inventory once and only once per questId.
 */
export function syncQuestRewardsToInventory(
  character: SavedCharacterRecord,
  currentInventory: InventorySaveData,
  questSave: QuestSaveData,
  totalXp: number = character.xp,
): {
  nextInventory: InventorySaveData;
  newlySyncedItemNames: string[];
} {
  const pendingQuestIds = questSave.claimedQuestIds.filter(
    (qId) => !currentInventory.grantedQuestRewardIds.includes(qId),
  );

  if (pendingQuestIds.length === 0) {
    return {nextInventory: currentInventory, newlySyncedItemNames: []};
  }

  const nowIso = new Date().toISOString();
  const additions: InventoryStackEntry[] = [];
  const newlySyncedItemNames: string[] = [];

  for (const qId of pendingQuestIds) {
    const grants = QUEST_INVENTORY_GRANTS[qId];
    if (!grants) continue;
    for (const grant of grants) {
      const def = getItemDefinition(grant.itemId);
      if (!def) continue;
      additions.push({
        itemId: def.id,
        quantity: grant.quantity,
        source: 'quest',
        acquiredAt: nowIso,
      });
      newlySyncedItemNames.push(
        grant.quantity > 1 ? `${def.nameThai} x${grant.quantity}` : def.nameThai,
      );
    }
  }

  const nextInventory = saveInventorySaveState(
    {
      ...currentInventory,
      items: mergeInventoryStacks([...currentInventory.items, ...additions]),
      grantedQuestRewardIds: Array.from(
        new Set([...currentInventory.grantedQuestRewardIds, ...pendingQuestIds]),
      ),
    },
    character,
    totalXp,
  );

  return {nextInventory, newlySyncedItemNames};
}

function ensureItemPresentInBag(
  items: InventoryStackEntry[],
  itemId: string | null | undefined,
): InventoryStackEntry[] {
  if (!itemId) return items;
  const def = getItemDefinition(itemId);
  if (!def) return items;
  if (items.some((entry) => entry.itemId === def.id && entry.quantity > 0)) {
    return items;
  }
  return mergeInventoryStacks([
    ...items,
    {
      itemId: def.id,
      quantity: 1,
      source: 'system',
      acquiredAt: new Date().toISOString(),
    },
  ]);
}

export function equipInventoryItemAndSave(
  character: SavedCharacterRecord,
  currentInventory: InventorySaveData,
  itemId: string,
  totalXp: number = character.xp,
  targetSlot?: EquipmentSlotId,
): {
  ok: boolean;
  nextInventory: InventorySaveData;
  targetSlot?: EquipmentSlotId;
  previousItemId?: string | null;
  message: string;
} {
  const item = getItemDefinition(itemId);
  if (!item) {
    return {ok: false, nextInventory: currentInventory, message: 'ไม่พบข้อมูลไอเทมนี้'};
  }

  const owned = currentInventory.items.find((entry) => entry.itemId === itemId);
  if (!owned || owned.quantity <= 0) {
    return {ok: false, nextInventory: currentInventory, message: 'คุณไม่มีไอเทมนี้ในกระเป๋า'};
  }

  if (!item.equipSlot) {
    return {
      ok: false,
      nextInventory: currentInventory,
      message: `"${item.nameThai}" ไม่ใช่อุปกรณ์สวมใส่`,
    };
  }

  if (!isItemCompatibleWithClass(item, character.classId)) {
    return {
      ok: false,
      nextInventory: currentInventory,
      message: `อาชีพ ${character.englishName} ไม่สามารถสวมใส่ "${item.nameThai}" ได้`,
    };
  }

  const resolvedSlot: EquipmentSlotId =
    targetSlot ??
    (item.equipSlot === 'accessory'
      ? !currentInventory.equipped.accessory1
        ? 'accessory1'
        : !currentInventory.equipped.accessory2
          ? 'accessory2'
          : 'accessory1'
      : item.equipSlot);

  const slotMeta = getEquipmentSlotMeta(resolvedSlot);

  if (!isItemCompatibleWithSlot(item, resolvedSlot)) {
    return {
      ok: false,
      nextInventory: currentInventory,
      message: `ไม่สามารถสวมใส่ "${item.nameThai}" ในช่อง ${slotMeta.labelThai} ได้`,
    };
  }

  if (currentInventory.equipped[resolvedSlot] === item.id) {
    return {
      ok: false,
      nextInventory: currentInventory,
      message: `"${item.nameThai}" กำลังสวมใส่อยู่ในช่อง ${slotMeta.labelThai} แล้ว`,
    };
  }

  const previousItemId = currentInventory.equipped[resolvedSlot] ?? null;
  const previousItem = previousItemId ? getItemDefinition(previousItemId) : undefined;

  // Prevent equipping the same unique item in two slots at once (e.g., moving Accessory 1 -> Accessory 2)
  const nextEquipped: EquippedGearMap = {...currentInventory.equipped};
  for (const slot of ALL_SLOTS) {
    if (slot !== resolvedSlot && nextEquipped[slot] === item.id) {
      nextEquipped[slot] = null;
    }
  }
  nextEquipped[resolvedSlot] = item.id;

  // Safeguard: guarantee replaced item remains safely stored in inventory bag without loss or duplication
  const safeItems = ensureItemPresentInBag(currentInventory.items, previousItemId);

  const nextInventory = saveInventorySaveState(
    {
      ...currentInventory,
      items: safeItems,
      equipped: nextEquipped,
    },
    character,
    totalXp,
  );

  const equippedDisplayName = formatEnhancedItemName(
    item.nameThai,
    owned.enhancementLevel ?? 0,
  );
  const prevOwned = previousItemId
    ? safeItems.find((entry) => entry.itemId === previousItemId)
    : undefined;
  const previousDisplayName = previousItem
    ? formatEnhancedItemName(
        previousItem.nameThai,
        prevOwned?.enhancementLevel ?? 0,
      )
    : '';

  const message = previousItem
    ? `ถอด "${previousDisplayName}" กลับเข้ากระเป๋า และสวมใส่ "${equippedDisplayName}" ในช่อง ${slotMeta.labelThai} สำเร็จ`
    : `สวมใส่ "${equippedDisplayName}" ในช่อง ${slotMeta.labelThai} สำเร็จ`;

  return {
    ok: true,
    nextInventory,
    targetSlot: resolvedSlot,
    previousItemId,
    message,
  };
}

export function unequipSlotAndSave(
  character: SavedCharacterRecord,
  currentInventory: InventorySaveData,
  slot: EquipmentSlotId,
  totalXp: number = character.xp,
): {
  ok: boolean;
  nextInventory: InventorySaveData;
  message: string;
} {
  const equippedId = currentInventory.equipped[slot];
  if (!equippedId) {
    return {
      ok: false,
      nextInventory: currentInventory,
      message: 'ช่องนี้ไม่มีอุปกรณ์ที่สวมใส่อยู่',
    };
  }

  const item = getItemDefinition(equippedId);
  const slotMeta = getEquipmentSlotMeta(slot);
  const safeItems = ensureItemPresentInBag(currentInventory.items, equippedId);

  const nextInventory = saveInventorySaveState(
    {
      ...currentInventory,
      items: safeItems,
      equipped: {
        ...currentInventory.equipped,
        [slot]: null,
      },
    },
    character,
    totalXp,
  );

  return {
    ok: true,
    nextInventory,
    message: `ถอด "${item?.nameThai ?? equippedId}" ออกจากช่อง ${slotMeta.labelThai} กลับเข้ากระเป๋าเรียบร้อยแล้ว`,
  };
}

export function useConsumableItemAndSave(
  character: SavedCharacterRecord,
  currentInventory: InventorySaveData,
  itemId: string,
  currentHp: number,
  currentMp: number,
  maxHp: number,
  maxMp: number,
  totalXp: number = character.xp,
): {
  ok: boolean;
  nextInventory: InventorySaveData;
  nextHp: number;
  nextMp: number;
  message: string;
} {
  const item = getItemDefinition(itemId);
  if (!item || (item.category !== 'hp_potion' && item.category !== 'mp_potion')) {
    return {
      ok: false,
      nextInventory: currentInventory,
      nextHp: currentHp,
      nextMp: currentMp,
      message: 'ไอเทมนี้ไม่สามารถกดใช้งานฟื้นฟูได้',
    };
  }

  const owned = currentInventory.items.find((entry) => entry.itemId === itemId);
  if (!owned || owned.quantity <= 0) {
    return {
      ok: false,
      nextInventory: currentInventory,
      nextHp: currentHp,
      nextMp: currentMp,
      message: `ไม่มี "${item.nameThai}" เหลือในกระเป๋า`,
    };
  }

  if (item.category === 'hp_potion') {
    if (currentHp >= maxHp) {
      return {
        ok: false,
        nextInventory: currentInventory,
        nextHp: currentHp,
        nextMp: currentMp,
        message: 'HP เต็มอยู่แล้ว ไม่สามารถใช้ HP Potion ได้',
      };
    }
    const heal = item.restoreAmount?.hp ?? 0;
    const nextHp = Math.min(maxHp, currentHp + heal);
    const gained = nextHp - currentHp;
    const nextInventory = removeInventoryItemAndSave(
      character,
      currentInventory,
      item.id,
      1,
      totalXp,
    );
    return {
      ok: true,
      nextInventory,
      nextHp,
      nextMp: currentMp,
      message: `ใช้ "${item.nameThai}" ฟื้นฟู +${gained} HP (${currentHp} → ${nextHp})`,
    };
  }

  // mp_potion
  if (currentMp >= maxMp) {
    return {
      ok: false,
      nextInventory: currentInventory,
      nextHp: currentHp,
      nextMp: currentMp,
      message: 'MP เต็มอยู่แล้ว ไม่สามารถใช้ MP Potion ได้',
    };
  }
  const mana = item.restoreAmount?.mp ?? 0;
  const nextMp = Math.min(maxMp, currentMp + mana);
  const gained = nextMp - currentMp;
  const nextInventory = removeInventoryItemAndSave(
    character,
    currentInventory,
    item.id,
    1,
    totalXp,
  );
  return {
    ok: true,
    nextInventory,
    nextHp: currentHp,
    nextMp,
    message: `ใช้ "${item.nameThai}" ฟื้นฟู +${gained} MP (${currentMp} → ${nextMp})`,
  };
}

export function createDefaultShopSave(
  character: SavedCharacterRecord,
): ShopSaveData {
  return {
    version: 1,
    characterId: character.characterId,
    classId: character.classId,
    callsign: character.callsign,
    stockByItemId: createInitialShopStockMap(),
    transactions: [],
    processedTxIds: [],
    totalGoldSpentOnPurchases: 0,
    totalGoldEarnedFromSales: 0,
    updatedAt: new Date().toISOString(),
  };
}

function sanitizeShopSave(
  raw: Partial<ShopSaveData>,
  character: SavedCharacterRecord,
): ShopSaveData {
  const defaultStock = createInitialShopStockMap();
  const cleanStock: Record<string, number> = {};

  for (const listing of SHOP_LISTINGS) {
    const candidate =
      raw.stockByItemId && typeof raw.stockByItemId === 'object'
        ? raw.stockByItemId[listing.itemId]
        : undefined;
    cleanStock[listing.itemId] =
      typeof candidate === 'number' && Number.isFinite(candidate)
        ? Math.max(0, Math.min(listing.maxStock, Math.floor(candidate)))
        : defaultStock[listing.itemId];
  }

  const seenClientTx = new Set<string>();
  const cleanTransactions: ShopTransactionRecord[] = Array.isArray(raw.transactions)
    ? raw.transactions
        .filter((tx): tx is ShopTransactionRecord => {
          if (!tx || typeof tx !== 'object') return false;
          if (typeof tx.clientTxId !== 'string' || !tx.clientTxId.trim()) return false;
          if (seenClientTx.has(tx.clientTxId)) return false;
          if (tx.type !== 'buy' && tx.type !== 'sell') return false;
          const itemDef = getItemDefinition(tx.itemId);
          if (!itemDef) return false;
          if (
            typeof tx.quantity !== 'number' ||
            !Number.isFinite(tx.quantity) ||
            tx.quantity <= 0
          ) {
            return false;
          }
          if (
            typeof tx.unitPrice !== 'number' ||
            !Number.isFinite(tx.unitPrice) ||
            tx.unitPrice <= 0
          ) {
            return false;
          }
          seenClientTx.add(tx.clientTxId);
          return true;
        })
        .slice(0, 300)
        .map((tx) => {
          const itemDef = getItemDefinition(tx.itemId)!;
          const qty = Math.floor(tx.quantity);
          const unitPrice = Math.floor(tx.unitPrice);
          const totalGold = qty * unitPrice;
          const goldDelta = tx.type === 'buy' ? -totalGold : totalGold;
          return {
            txId:
              typeof tx.txId === 'string' && tx.txId.trim()
                ? tx.txId
                : `tx-${tx.clientTxId}`,
            clientTxId: tx.clientTxId,
            type: tx.type,
            itemId: itemDef.id,
            itemNameThai: itemDef.nameThai,
            quantity: qty,
            unitPrice,
            totalGold,
            goldDelta,
            balanceAfter:
              typeof tx.balanceAfter === 'number' && Number.isFinite(tx.balanceAfter)
                ? Math.max(0, Math.floor(tx.balanceAfter))
                : 0,
            timestamp:
              typeof tx.timestamp === 'string' && !Number.isNaN(Date.parse(tx.timestamp))
                ? tx.timestamp
                : new Date().toISOString(),
          };
        })
    : [];

  const processedSet = new Set<string>(seenClientTx);
  if (Array.isArray(raw.processedTxIds)) {
    for (const id of raw.processedTxIds) {
      if (typeof id === 'string' && id.trim()) {
        processedSet.add(id);
      }
    }
  }

  let totalGoldSpentOnPurchases = 0;
  let totalGoldEarnedFromSales = 0;
  for (const tx of cleanTransactions) {
    if (tx.type === 'buy') {
      totalGoldSpentOnPurchases += tx.totalGold;
    } else {
      totalGoldEarnedFromSales += tx.totalGold;
    }
  }

  return {
    version: 1,
    characterId: character.characterId,
    classId: character.classId,
    callsign: character.callsign,
    stockByItemId: cleanStock,
    transactions: cleanTransactions,
    processedTxIds: Array.from(processedSet).slice(0, 300),
    totalGoldSpentOnPurchases,
    totalGoldEarnedFromSales,
    updatedAt:
      typeof raw.updatedAt === 'string' && !Number.isNaN(Date.parse(raw.updatedAt))
        ? raw.updatedAt
        : new Date().toISOString(),
  };
}

/**
 * Loads validated Phase 4.6 Shop & Economy save from dedicated LocalStorage key.
 * Never mutates Quest, Inventory, World, or Character saves.
 */
export function loadShopSaveState(character: SavedCharacterRecord): ShopSaveData {
  const fallback = createDefaultShopSave(character);

  try {
    const raw = window.localStorage.getItem(SHOP_SAVE_KEY);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw) as Partial<ShopSaveData> | null;
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) {
      return fallback;
    }

    const matchesHero =
      parsed.characterId === character.characterId &&
      parsed.classId === character.classId &&
      parsed.callsign === character.callsign;

    if (!matchesHero) {
      return fallback;
    }

    return sanitizeShopSave(parsed, character);
  } catch {
    return fallback;
  }
}

export function saveShopSaveState(
  data: ShopSaveData,
  character: SavedCharacterRecord,
): ShopSaveData {
  const clean = sanitizeShopSave(
    {
      ...data,
      updatedAt: new Date().toISOString(),
    },
    character,
  );

  try {
    window.localStorage.setItem(SHOP_SAVE_KEY, JSON.stringify(clean));
  } catch {
    // Ignore storage error
  }

  return clean;
}

/**
 * Single source of truth for player Gold across the entire RPG:
 * Links Phase 4.4 Quest Gold Rewards (`questSave.goldCoins`),
 * Phase 4.7 Combat Gold Rewards (`combatSave.totalCombatGoldEarned`),
 * Phase 4.6 Shop Buy/Sell deltas,
 * and Phase 4.9 Enhancement Gold Spent (`enhancementSave.totalGoldSpentOnEnhancement`), strictly clamped >= 0.
 */
export function computePlayerGold(
  questSave: QuestSaveData,
  shopSave: ShopSaveData,
  combatSave?: CombatSaveData,
  enhancementSave?: EnhancementSaveData,
  craftingSave?: CraftingSaveData,
): number {
  const combatGold = safeNonNegativeXp(combatSave?.totalCombatGoldEarned ?? 0);
  const enhancementGoldSpent = safeNonNegativeXp(
    enhancementSave?.totalGoldSpentOnEnhancement ?? 0,
  );
  const craftingGoldSpent = safeNonNegativeXp(
    craftingSave?.totalGoldSpentOnCrafting ?? 0,
  );
  const questGold = safeNonNegativeXp(questSave?.goldCoins ?? 0);
  const salesGold = safeNonNegativeXp(shopSave?.totalGoldEarnedFromSales ?? 0);
  const purchasesGold = safeNonNegativeXp(shopSave?.totalGoldSpentOnPurchases ?? 0);
  const rawBalance =
    questGold +
    combatGold +
    salesGold -
    purchasesGold -
    enhancementGoldSpent -
    craftingGoldSpent;
  return Math.max(0, Math.floor(rawBalance));
}

export function buyShopItemAndSave(
  character: SavedCharacterRecord,
  questSave: QuestSaveData,
  currentShopSave: ShopSaveData,
  currentInventory: InventorySaveData,
  itemId: string,
  quantity: number,
  clientTxId: string,
  totalXp: number = character.xp,
  combatSave?: CombatSaveData,
  enhancementSave?: EnhancementSaveData,
): ShopTradeResult {
  const activeEnhancementSave =
    enhancementSave ?? loadEnhancementSaveState(character);
  const currentGold = computePlayerGold(
    questSave,
    currentShopSave,
    combatSave,
    activeEnhancementSave,
    loadCraftingSaveState(character),
  );

  if (
    !clientTxId ||
    typeof clientTxId !== 'string' ||
    currentShopSave.processedTxIds.includes(clientTxId)
  ) {
    return {
      ok: false,
      reason: 'duplicate_tx',
      message: 'คำสั่งซื้อซ้ำซ้อนถูกป้องกันไว้แล้ว (Duplicate transaction blocked)',
      nextShopSave: currentShopSave,
      nextInventory: currentInventory,
      nextGold: currentGold,
    };
  }

  const listing = getShopListing(itemId);
  const itemDef = getItemDefinition(itemId);
  if (!listing || !itemDef) {
    return {
      ok: false,
      reason: 'invalid_item',
      message: 'ไม่พบสินค้านี้ในร้านค้าพ่อค้าบารอน',
      nextShopSave: currentShopSave,
      nextInventory: currentInventory,
      nextGold: currentGold,
    };
  }

  if (!Number.isFinite(quantity) || !Number.isInteger(quantity) || quantity <= 0) {
    return {
      ok: false,
      reason: 'invalid_quantity',
      message: 'จำนวนสินค้าที่ต้องการซื้อไม่ถูกต้อง',
      nextShopSave: currentShopSave,
      nextInventory: currentInventory,
      nextGold: currentGold,
    };
  }

  if (!itemDef.stackable && quantity !== 1) {
    return {
      ok: false,
      reason: 'invalid_quantity',
      message: 'อุปกรณ์สวมใส่สามารถซื้อได้ครั้งละ 1 ชิ้นเท่านั้น',
      nextShopSave: currentShopSave,
      nextInventory: currentInventory,
      nextGold: currentGold,
    };
  }

  if (!itemDef.stackable && currentInventory.items.some((e) => e.itemId === itemId)) {
    return {
      ok: false,
      reason: 'already_owned_gear',
      message: `คุณมี "${itemDef.nameThai}" อยู่ในกระเป๋าแล้ว ไม่สามารถซื้ออุปกรณ์ชนิดเดียวกันซ้ำได้`,
      nextShopSave: currentShopSave,
      nextInventory: currentInventory,
      nextGold: currentGold,
    };
  }

  const availableStock = currentShopSave.stockByItemId[itemId] ?? 0;
  if (availableStock <= 0 || quantity > availableStock) {
    return {
      ok: false,
      reason: 'out_of_stock',
      message:
        availableStock <= 0
          ? `"${itemDef.nameThai}" สินค้าหมดสต็อกแล้ว`
          : `สินค้า "${itemDef.nameThai}" คงเหลือเพียง ${availableStock} ชิ้น`,
      nextShopSave: currentShopSave,
      nextInventory: currentInventory,
      nextGold: currentGold,
    };
  }

  const totalPrice = listing.buyPrice * quantity;
  if (currentGold < totalPrice) {
    return {
      ok: false,
      reason: 'insufficient_gold',
      message: `Gold ไม่เพียงพอ (ต้องการ ${totalPrice} G แต่มี ${currentGold} G)`,
      nextShopSave: currentShopSave,
      nextInventory: currentInventory,
      nextGold: currentGold,
    };
  }

  const nextGold = currentGold - totalPrice;
  const nowIso = new Date().toISOString();
  const txRecord: ShopTransactionRecord = {
    txId: `buy-${itemDef.id}-${Date.now()}`,
    clientTxId,
    type: 'buy',
    itemId: itemDef.id,
    itemNameThai: itemDef.nameThai,
    quantity,
    unitPrice: listing.buyPrice,
    totalGold: totalPrice,
    goldDelta: -totalPrice,
    balanceAfter: nextGold,
    timestamp: nowIso,
  };

  const nextShopSave = saveShopSaveState(
    {
      ...currentShopSave,
      stockByItemId: {
        ...currentShopSave.stockByItemId,
        [itemId]: Math.max(0, availableStock - quantity),
      },
      transactions: [txRecord, ...currentShopSave.transactions].slice(0, 300),
      processedTxIds: [clientTxId, ...currentShopSave.processedTxIds].slice(0, 300),
    },
    character,
  );

  const nextInventory = addInventoryItemAndSave(
    character,
    currentInventory,
    itemDef.id,
    quantity,
    'shop',
    totalXp,
  );

  return {
    ok: true,
    message: `ซื้อ "${itemDef.nameThai}" x${quantity} สำเร็จ (-${totalPrice} G · คงเหลือ ${nextGold} G)`,
    nextShopSave,
    nextInventory,
    nextGold,
    transaction: txRecord,
  };
}

export function sellShopItemAndSave(
  character: SavedCharacterRecord,
  questSave: QuestSaveData,
  currentShopSave: ShopSaveData,
  currentInventory: InventorySaveData,
  itemId: string,
  quantity: number,
  clientTxId: string,
  totalXp: number = character.xp,
  combatSave?: CombatSaveData,
  enhancementSave?: EnhancementSaveData,
): ShopTradeResult {
  const activeEnhancementSave =
    enhancementSave ?? loadEnhancementSaveState(character);
  const currentGold = computePlayerGold(
    questSave,
    currentShopSave,
    combatSave,
    activeEnhancementSave,
    loadCraftingSaveState(character),
  );

  if (
    !clientTxId ||
    typeof clientTxId !== 'string' ||
    currentShopSave.processedTxIds.includes(clientTxId)
  ) {
    return {
      ok: false,
      reason: 'duplicate_tx',
      message: 'คำสั่งขายซ้ำซ้อนถูกป้องกันไว้แล้ว (Duplicate transaction blocked)',
      nextShopSave: currentShopSave,
      nextInventory: currentInventory,
      nextGold: currentGold,
    };
  }

  const itemDef = getItemDefinition(itemId);
  if (!itemDef) {
    return {
      ok: false,
      reason: 'invalid_item',
      message: 'ไม่พบข้อมูลไอเทมที่ต้องการขาย',
      nextShopSave: currentShopSave,
      nextInventory: currentInventory,
      nextGold: currentGold,
    };
  }

  if (itemDef.category === 'quest') {
    return {
      ok: false,
      reason: 'quest_item_locked',
      message: `"${itemDef.nameThai}" เป็นไอเทมภารกิจ ไม่สามารถขายได้`,
      nextShopSave: currentShopSave,
      nextInventory: currentInventory,
      nextGold: currentGold,
    };
  }

  const isEquipped = Object.values(currentInventory.equipped).includes(itemId);
  if (isEquipped) {
    return {
      ok: false,
      reason: 'equipped_item',
      message: `กรุณาถอด "${itemDef.nameThai}" ออกจากช่องอุปกรณ์ก่อนนำไปขาย`,
      nextShopSave: currentShopSave,
      nextInventory: currentInventory,
      nextGold: currentGold,
    };
  }

  const unitSellPrice = getItemSellPrice(itemId);
  if (unitSellPrice <= 0) {
    return {
      ok: false,
      reason: 'quest_item_locked',
      message: `ร้านค้าไม่รับซื้อไอเทม "${itemDef.nameThai}"`,
      nextShopSave: currentShopSave,
      nextInventory: currentInventory,
      nextGold: currentGold,
    };
  }

  const owned = currentInventory.items.find((entry) => entry.itemId === itemId);
  if (!owned || owned.quantity <= 0) {
    return {
      ok: false,
      reason: 'not_owned',
      message: `ไม่มี "${itemDef.nameThai}" ในกระเป๋า`,
      nextShopSave: currentShopSave,
      nextInventory: currentInventory,
      nextGold: currentGold,
    };
  }

  if (
    !Number.isFinite(quantity) ||
    !Number.isInteger(quantity) ||
    quantity <= 0 ||
    quantity > owned.quantity
  ) {
    return {
      ok: false,
      reason: 'invalid_quantity',
      message: `จำนวนที่ต้องการขายไม่ถูกต้อง (มีในกระเป๋า ${owned.quantity} ชิ้น)`,
      nextShopSave: currentShopSave,
      nextInventory: currentInventory,
      nextGold: currentGold,
    };
  }

  const totalGold = unitSellPrice * quantity;
  const nextGold = currentGold + totalGold;
  const nowIso = new Date().toISOString();
  const txRecord: ShopTransactionRecord = {
    txId: `sell-${itemDef.id}-${Date.now()}`,
    clientTxId,
    type: 'sell',
    itemId: itemDef.id,
    itemNameThai: itemDef.nameThai,
    quantity,
    unitPrice: unitSellPrice,
    totalGold,
    goldDelta: totalGold,
    balanceAfter: nextGold,
    timestamp: nowIso,
  };

  const nextShopSave = saveShopSaveState(
    {
      ...currentShopSave,
      transactions: [txRecord, ...currentShopSave.transactions].slice(0, 300),
      processedTxIds: [clientTxId, ...currentShopSave.processedTxIds].slice(0, 300),
    },
    character,
  );

  const nextInventory = removeInventoryItemAndSave(
    character,
    currentInventory,
    itemDef.id,
    quantity,
    totalXp,
  );

  return {
    ok: true,
    message: `ขาย "${itemDef.nameThai}" x${quantity} สำเร็จ (+${totalGold} G · คงเหลือ ${nextGold} G)`,
    nextShopSave,
    nextInventory,
    nextGold,
    transaction: txRecord,
  };
}

function createEmptyDungeonSave(): DungeonSaveData {
  return {
    clearedDungeonIds: [],
    processedClearRunIds: [],
    clearCountsByDungeonId: {},
    lastClearedAtByDungeonId: {},
  };
}

function sanitizeDungeonSave(raw: unknown): DungeonSaveData {
  if (!raw || typeof raw !== 'object') {
    return createEmptyDungeonSave();
  }
  const obj = raw as Partial<DungeonSaveData>;
  const clearedDungeonIds = Array.isArray(obj.clearedDungeonIds)
    ? Array.from(new Set(obj.clearedDungeonIds.filter((id): id is string => typeof id === 'string' && id.trim().length > 0)))
    : [];
  const processedClearRunIds = Array.isArray(obj.processedClearRunIds)
    ? Array.from(new Set(obj.processedClearRunIds.filter((id): id is string => typeof id === 'string' && id.trim().length > 0))).slice(0, 200)
    : [];
  const clearCountsByDungeonId: Record<string, number> = {};
  if (obj.clearCountsByDungeonId && typeof obj.clearCountsByDungeonId === 'object') {
    for (const [k, v] of Object.entries(obj.clearCountsByDungeonId)) {
      if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
        clearCountsByDungeonId[k] = Math.floor(v);
      }
    }
  }
  const lastClearedAtByDungeonId: Record<string, string> = {};
  if (obj.lastClearedAtByDungeonId && typeof obj.lastClearedAtByDungeonId === 'object') {
    for (const [k, v] of Object.entries(obj.lastClearedAtByDungeonId)) {
      if (typeof v === 'string' && !Number.isNaN(Date.parse(v))) {
        lastClearedAtByDungeonId[k] = v;
      }
    }
  }
  return {
    clearedDungeonIds,
    processedClearRunIds,
    clearCountsByDungeonId,
    lastClearedAtByDungeonId,
  };
}

function createEmptyMonsterDefeatedMap(): Record<MonsterId, number> {
  return {
    slime: 0,
    goblin: 0,
    wolf: 0,
    skeleton: 0,
    forest_guardian: 0,
    moss_sprite: 0,
    ancient_treant: 0,
    sanctum_sentinel: 0,
    emerald_archon: 0,
  };
}

export function createDefaultCombatSave(
  character: SavedCharacterRecord,
): CombatSaveData {
  return {
    version: 1,
    characterId: character.characterId,
    classId: character.classId,
    callsign: character.callsign,
    processedBattleIds: [],
    defeatedCountsByMonsterId: createEmptyMonsterDefeatedMap(),
    totalBattlesWon: 0,
    totalBattlesLost: 0,
    totalBattlesEscaped: 0,
    totalCombatXpEarned: 0,
    totalCombatGoldEarned: 0,
    battleHistory: [],
    dungeonSave: createEmptyDungeonSave(),
    updatedAt: new Date().toISOString(),
  };
}

function sanitizeCombatSave(
  raw: Partial<CombatSaveData>,
  character: SavedCharacterRecord,
): CombatSaveData {
  const validMonsterIds = new Set<string>(MONSTERS.map((m) => m.id));
  const seenBattleIds = new Set<string>();
  const cleanHistory: BattleCompletionRecord[] = Array.isArray(raw.battleHistory)
    ? raw.battleHistory
        .filter((rec): rec is BattleCompletionRecord => {
          if (!rec || typeof rec !== 'object') return false;
          if (typeof rec.battleId !== 'string' || !rec.battleId.trim()) return false;
          if (seenBattleIds.has(rec.battleId)) return false;
          if (!validMonsterIds.has(rec.monsterId)) return false;
          if (
            rec.outcome !== 'victory' &&
            rec.outcome !== 'defeat' &&
            rec.outcome !== 'escaped'
          ) {
            return false;
          }
          seenBattleIds.add(rec.battleId);
          return true;
        })
        .slice(0, 120)
        .map((rec) => {
          const monster = getMonsterById(rec.monsterId)!;
          const isWin = rec.outcome === 'victory';
          return {
            battleId: rec.battleId,
            monsterId: monster.id,
            monsterNameThai: monster.nameThai,
            outcome: rec.outcome,
            heroLevelAtEnd:
              typeof rec.heroLevelAtEnd === 'number' &&
              Number.isFinite(rec.heroLevelAtEnd) &&
              rec.heroLevelAtEnd >= 1
                ? Math.floor(rec.heroLevelAtEnd)
                : 1,
            heroHpRemaining:
              typeof rec.heroHpRemaining === 'number' &&
              Number.isFinite(rec.heroHpRemaining)
                ? Math.max(0, Math.floor(rec.heroHpRemaining))
                : 1,
            heroMpRemaining:
              typeof rec.heroMpRemaining === 'number' &&
              Number.isFinite(rec.heroMpRemaining)
                ? Math.max(0, Math.floor(rec.heroMpRemaining))
                : 0,
            expEarned: isWin ? monster.expReward : 0,
            goldEarned: isWin ? monster.goldReward : 0,
            droppedItemId:
              isWin && typeof rec.droppedItemId === 'string' ? rec.droppedItemId : null,
            droppedItemNameThai:
              isWin && typeof rec.droppedItemNameThai === 'string'
                ? rec.droppedItemNameThai
                : null,
            bonusMaterialId:
              isWin &&
              typeof rec.bonusMaterialId === 'string' &&
              getItemDefinition(rec.bonusMaterialId)
                ? rec.bonusMaterialId
                : null,
            bonusMaterialNameThai:
              isWin && typeof rec.bonusMaterialNameThai === 'string'
                ? rec.bonusMaterialNameThai
                : null,
            bonusMaterialQty:
              isWin &&
              typeof rec.bonusMaterialQty === 'number' &&
              Number.isFinite(rec.bonusMaterialQty) &&
              rec.bonusMaterialQty > 0
                ? Math.floor(rec.bonusMaterialQty)
                : 0,
            durationMs:
              typeof rec.durationMs === 'number' && Number.isFinite(rec.durationMs)
                ? Math.max(0, Math.floor(rec.durationMs))
                : 0,
            completedAt:
              typeof rec.completedAt === 'string' &&
              !Number.isNaN(Date.parse(rec.completedAt))
                ? rec.completedAt
                : new Date().toISOString(),
          };
        })
    : [];

  const defeatedCountsByMonsterId = createEmptyMonsterDefeatedMap();
  let totalBattlesWon = 0;
  let totalBattlesLost = 0;
  let totalBattlesEscaped = 0;
  let totalCombatXpEarned = 0;
  let totalCombatGoldEarned = 0;

  for (const rec of cleanHistory) {
    if (rec.outcome === 'victory') {
      totalBattlesWon += 1;
      defeatedCountsByMonsterId[rec.monsterId] += 1;
      totalCombatXpEarned += rec.expEarned;
      totalCombatGoldEarned += rec.goldEarned;
    } else if (rec.outcome === 'defeat') {
      totalBattlesLost += 1;
    } else {
      totalBattlesEscaped += 1;
    }
  }

  const processedSet = new Set<string>(seenBattleIds);
  if (Array.isArray(raw.processedBattleIds)) {
    for (const id of raw.processedBattleIds) {
      if (typeof id === 'string' && id.trim()) {
        processedSet.add(id);
      }
    }
  }

  return {
    version: 1,
    characterId: character.characterId,
    classId: character.classId,
    callsign: character.callsign,
    processedBattleIds: Array.from(processedSet).slice(0, 200),
    defeatedCountsByMonsterId,
    totalBattlesWon,
    totalBattlesLost,
    totalBattlesEscaped,
    totalCombatXpEarned,
    totalCombatGoldEarned,
    battleHistory: cleanHistory,
    dungeonSave: sanitizeDungeonSave(raw.dungeonSave),
    updatedAt:
      typeof raw.updatedAt === 'string' && !Number.isNaN(Date.parse(raw.updatedAt))
        ? raw.updatedAt
        : new Date().toISOString(),
  };
}

/**
 * Loads validated Phase 4.7 Combat Save data from dedicated LocalStorage key.
 * Recomputes all EXP, Gold, and win counts deterministically from unique battleHistory records.
 */
export function loadCombatSaveState(character: SavedCharacterRecord): CombatSaveData {
  const fallback = createDefaultCombatSave(character);

  try {
    const raw = window.localStorage.getItem(COMBAT_SAVE_KEY);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw) as Partial<CombatSaveData> | null;
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) {
      return fallback;
    }

    const matchesHero =
      parsed.characterId === character.characterId &&
      parsed.classId === character.classId &&
      parsed.callsign === character.callsign;

    if (!matchesHero) {
      return fallback;
    }

    return sanitizeCombatSave(parsed, character);
  } catch {
    return fallback;
  }
}

export function saveCombatSaveState(
  data: CombatSaveData,
  character: SavedCharacterRecord,
): CombatSaveData {
  const clean = sanitizeCombatSave(
    {
      ...data,
      updatedAt: new Date().toISOString(),
    },
    character,
  );

  try {
    window.localStorage.setItem(COMBAT_SAVE_KEY, JSON.stringify(clean));
  } catch {
    // Ignore storage error
  }

  return clean;
}

/**
 * Single combined EXP helper linking World/Exploration + Academy Lessons + Quiz + Quest + Combat EXP.
 */
function safeNonNegativeXp(value: number): number {
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
}

export function computeCombinedCharacterXp(params: {
  worldXp: number;
  learningXp: number;
  quizXp: number;
  questXp: number;
  combatXp: number;
}): number {
  return (
    safeNonNegativeXp(params.worldXp) +
    safeNonNegativeXp(params.learningXp) +
    safeNonNegativeXp(params.quizXp) +
    safeNonNegativeXp(params.questXp) +
    safeNonNegativeXp(params.combatXp)
  );
}

/**
 * Atomically records a finished battle (victory, defeat, or escaped):
 * - Blocks duplicate battleId reward claims strictly.
 * - Grants zero EXP / zero Gold / zero drops for defeat or escape.
 * - Grants EXP, Gold, Drop Item (added into real Inventory), and updates WorldSave vitals safely.
 */
export function recordBattleOutcomeAndSave(params: {
  character: SavedCharacterRecord;
  battleId: string;
  monsterId: MonsterId;
  outcome: 'victory' | 'defeat' | 'escaped';
  heroHpRemaining: number;
  heroMpRemaining: number;
  durationMs: number;
  currentCombatSave: CombatSaveData;
  currentInventory: InventorySaveData;
  currentWorldSave: WorldSaveData;
  currentLearningProgress: LearningProgressData;
  currentQuizSave: QuizSaveData;
  currentQuestSave: QuestSaveData;
}): {
  recordedNow: boolean;
  duplicateBlocked: boolean;
  leveledUp: boolean;
  newLevel: number;
  expEarned: number;
  goldEarned: number;
  droppedItemId: string | null;
  droppedItemNameThai: string | null;
  bonusMaterialId: string | null;
  bonusMaterialNameThai: string | null;
  bonusMaterialQty: number;
  nextCombatSave: CombatSaveData;
  nextInventory: InventorySaveData;
  nextWorldSave: WorldSaveData;
  nextPlayerGold: number;
  dungeonClearedId?: string | null;
  dungeonNameThai?: string | null;
  isFirstDungeonClear?: boolean;
  record?: BattleCompletionRecord;
} {
  const {
    character,
    battleId,
    monsterId,
    outcome,
    heroHpRemaining,
    heroMpRemaining,
    durationMs,
    currentCombatSave,
    currentInventory,
    currentWorldSave,
    currentLearningProgress,
    currentQuizSave,
    currentQuestSave,
  } = params;

  const shopSave = loadShopSaveState(character);
  const enhancementSave = loadEnhancementSaveState(character);
  const skillTreeSave = loadSkillTreeSaveState(character);
  const skillBonuses = computeSkillTreePassiveBonuses(
    character.classId,
    skillTreeSave.ranksBySkillId,
  );
  const monster = getMonsterById(monsterId);
  const currentCombinedXp = computeCombinedCharacterXp({
    worldXp: currentWorldSave.xp,
    learningXp: currentLearningProgress.earnedLearningXp,
    quizXp: currentQuizSave.totalQuizXpEarned,
    questXp: currentQuestSave.totalQuestXpEarned,
    combatXp: currentCombatSave.totalCombatXpEarned,
  });
  const prevEffective = computeEffectiveCharacterStats(
    character.classId,
    currentCombinedXp,
    currentInventory.equipped,
    currentInventory.items,
    skillBonuses,
  );

  if (
    !monster ||
    !battleId ||
    typeof battleId !== 'string' ||
    currentCombatSave.processedBattleIds.includes(battleId)
  ) {
    return {
      recordedNow: false,
      duplicateBlocked: Boolean(
        battleId && currentCombatSave.processedBattleIds.includes(battleId),
      ),
      leveledUp: false,
      newLevel: prevEffective.base.level,
      expEarned: 0,
      goldEarned: 0,
      droppedItemId: null,
      droppedItemNameThai: null,
      bonusMaterialId: null,
      bonusMaterialNameThai: null,
      bonusMaterialQty: 0,
      nextCombatSave: currentCombatSave,
      nextInventory: currentInventory,
      nextWorldSave: currentWorldSave,
      nextPlayerGold: computePlayerGold(
        currentQuestSave,
        shopSave,
        currentCombatSave,
        enhancementSave,
        loadCraftingSaveState(character),
      ),
    };
  }

  const isVictory = outcome === 'victory';
  const expEarned = isVictory ? monster.expReward : 0;
  const goldEarned = isVictory ? monster.goldReward : 0;

  let droppedItemId: string | null = null;
  let droppedItemNameThai: string | null = null;
  let bonusMaterialId: string | null = null;
  let bonusMaterialNameThai: string | null = null;
  let bonusMaterialQty = 0;

  if (isVictory) {
    const primaryDef = getItemDefinition(monster.dropItemId);
    const alreadyOwnsUnique =
      primaryDef &&
      !primaryDef.stackable &&
      currentInventory.items.some((entry) => entry.itemId === primaryDef.id);

    const chosenDropId =
      alreadyOwnsUnique && monster.fallbackDropItemId
        ? monster.fallbackDropItemId
        : monster.dropItemId;
    const chosenDef = getItemDefinition(chosenDropId);
    if (chosenDef) {
      droppedItemId = chosenDef.id;
      droppedItemNameThai = chosenDef.nameThai;
    }

    if (monster.materialDrop && monster.materialDrop.quantity > 0) {
      const matDef = getItemDefinition(monster.materialDrop.itemId);
      if (matDef) {
        bonusMaterialId = matDef.id;
        bonusMaterialNameThai = matDef.nameThai;
        bonusMaterialQty = Math.floor(monster.materialDrop.quantity);
      }
    }
  }

  const nextCombatXp = currentCombatSave.totalCombatXpEarned + expEarned;
  const nextCombinedXp = computeCombinedCharacterXp({
    worldXp: currentWorldSave.xp,
    learningXp: currentLearningProgress.earnedLearningXp,
    quizXp: currentQuizSave.totalQuizXpEarned,
    questXp: currentQuestSave.totalQuestXpEarned,
    combatXp: nextCombatXp,
  });

  const nowIso = new Date().toISOString();
  const combatDropAdditions: InventoryStackEntry[] = [];
  if (droppedItemId) {
    combatDropAdditions.push({
      itemId: droppedItemId,
      quantity: 1,
      source: 'combat',
      acquiredAt: nowIso,
    });
  }
  if (bonusMaterialId && bonusMaterialQty > 0) {
    combatDropAdditions.push({
      itemId: bonusMaterialId,
      quantity: bonusMaterialQty,
      source: 'combat',
      acquiredAt: nowIso,
    });
  }

  const nextInventory =
    combatDropAdditions.length > 0
      ? saveInventorySaveState(
          {
            ...currentInventory,
            items: mergeInventoryStacks([
              ...currentInventory.items,
              ...combatDropAdditions,
            ]),
          },
          character,
          nextCombinedXp,
        )
      : currentInventory;

  const nextEffective = computeEffectiveCharacterStats(
    character.classId,
    nextCombinedXp,
    nextInventory.equipped,
    nextInventory.items,
    skillBonuses,
  );
  const leveledUp = isVictory && nextEffective.base.level > prevEffective.base.level;

  const safeRemainingHp =
    outcome === 'defeat'
      ? Math.max(1, Math.round(nextEffective.totals.maxHp * 0.5))
      : leveledUp
        ? nextEffective.totals.maxHp
        : Math.max(1, Math.min(nextEffective.totals.maxHp, Math.floor(heroHpRemaining)));

  const safeRemainingMp =
    outcome === 'defeat'
      ? Math.max(
          Math.floor(heroMpRemaining),
          Math.round(nextEffective.totals.maxMp * 0.5),
        )
      : leveledUp
        ? nextEffective.totals.maxMp
        : Math.max(0, Math.min(nextEffective.totals.maxMp, Math.floor(heroMpRemaining)));

  const record: BattleCompletionRecord = {
    battleId,
    monsterId: monster.id,
    monsterNameThai: monster.nameThai,
    outcome,
    heroLevelAtEnd: nextEffective.base.level,
    heroHpRemaining: safeRemainingHp,
    heroMpRemaining: safeRemainingMp,
    expEarned,
    goldEarned,
    droppedItemId,
    droppedItemNameThai,
    bonusMaterialId,
    bonusMaterialNameThai,
    bonusMaterialQty,
    durationMs: Math.max(0, Math.floor(durationMs)),
    completedAt: nowIso,
  };

  const prevDungeonSave = sanitizeDungeonSave(currentCombatSave.dungeonSave);
  let nextDungeonSave: DungeonSaveData = prevDungeonSave;
  let dungeonClearedId: string | null = null;
  let dungeonNameThai: string | null = null;
  let isFirstDungeonClear = false;

  if (isVictory) {
    const clearedDungeon = findDungeonByBossMonsterId(monster.id);
    if (clearedDungeon && !prevDungeonSave.processedClearRunIds.includes(battleId)) {
      dungeonClearedId = clearedDungeon.id;
      dungeonNameThai = clearedDungeon.nameThai;
      isFirstDungeonClear = !prevDungeonSave.clearedDungeonIds.includes(clearedDungeon.id);
      nextDungeonSave = {
        clearedDungeonIds: isFirstDungeonClear
          ? [...prevDungeonSave.clearedDungeonIds, clearedDungeon.id]
          : prevDungeonSave.clearedDungeonIds,
        processedClearRunIds: [battleId, ...prevDungeonSave.processedClearRunIds].slice(0, 200),
        clearCountsByDungeonId: {
          ...prevDungeonSave.clearCountsByDungeonId,
          [clearedDungeon.id]: (prevDungeonSave.clearCountsByDungeonId[clearedDungeon.id] ?? 0) + 1,
        },
        lastClearedAtByDungeonId: {
          ...prevDungeonSave.lastClearedAtByDungeonId,
          [clearedDungeon.id]: nowIso,
        },
      };
    }
  }

  const nextCombatSave = saveCombatSaveState(
    {
      ...currentCombatSave,
      processedBattleIds: [battleId, ...currentCombatSave.processedBattleIds],
      battleHistory: [record, ...currentCombatSave.battleHistory],
      dungeonSave: nextDungeonSave,
    },
    character,
  );

  const nextWorldSave = saveWorldSaveState({
    ...currentWorldSave,
    level: nextEffective.base.level,
    hp: safeRemainingHp,
    maxHp: nextEffective.totals.maxHp,
    mp: safeRemainingMp,
    maxMp: nextEffective.totals.maxMp,
    saveMode: 'auto',
  });

  return {
    recordedNow: true,
    duplicateBlocked: false,
    leveledUp,
    newLevel: nextEffective.base.level,
    expEarned,
    goldEarned,
    droppedItemId,
    droppedItemNameThai,
    bonusMaterialId,
    bonusMaterialNameThai,
    bonusMaterialQty,
    nextCombatSave,
    nextInventory,
    nextWorldSave,
    nextPlayerGold: computePlayerGold(
      currentQuestSave,
      shopSave,
      nextCombatSave,
      enhancementSave,
      loadCraftingSaveState(character),
    ),
    dungeonClearedId,
    dungeonNameThai,
    isFirstDungeonClear,
    record,
  };
}

// === PHASE 4.9: ITEM ENHANCEMENT & BLACKSMITH SYSTEM ===

export function createDefaultEnhancementSave(
  character: SavedCharacterRecord,
): EnhancementSaveData {
  return {
    version: 1,
    characterId: character.characterId,
    classId: character.classId,
    callsign: character.callsign,
    totalAttempts: 0,
    totalSuccesses: 0,
    totalFailures: 0,
    totalGoldSpentOnEnhancement: 0,
    processedAttemptIds: [],
    attempts: [],
    updatedAt: new Date().toISOString(),
  };
}

function sanitizeEnhancementSave(
  raw: Partial<EnhancementSaveData>,
  character: SavedCharacterRecord,
): EnhancementSaveData {
  const seenAttemptIds = new Set<string>();
  const cleanAttempts: EnhancementAttemptRecord[] = Array.isArray(raw.attempts)
    ? raw.attempts
        .filter((rec): rec is EnhancementAttemptRecord => {
          if (!rec || typeof rec !== 'object') return false;
          if (typeof rec.clientAttemptId !== 'string' || !rec.clientAttemptId.trim()) {
            return false;
          }
          if (seenAttemptIds.has(rec.clientAttemptId)) return false;
          const itemDef = getItemDefinition(rec.itemId);
          if (!itemDef || !itemDef.equipSlot) return false;
          if (
            typeof rec.fromLevel !== 'number' ||
            !Number.isFinite(rec.fromLevel) ||
            rec.fromLevel < 0 ||
            rec.fromLevel >= MAX_ENHANCEMENT_LEVEL
          ) {
            return false;
          }
          seenAttemptIds.add(rec.clientAttemptId);
          return true;
        })
        .slice(0, 300)
        .map((rec) => {
          const itemDef = getItemDefinition(rec.itemId)!;
          const fromLevel = clampEnhancementLevel(rec.fromLevel);
          const succeeded = Boolean(rec.succeeded);
          const toLevel = succeeded ? Math.min(MAX_ENHANCEMENT_LEVEL, fromLevel + 1) : fromLevel;
          const goldSpent =
            typeof rec.goldSpent === 'number' && Number.isFinite(rec.goldSpent)
              ? Math.max(0, Math.floor(rec.goldSpent))
              : 0;
          const materialsConsumed = Array.isArray(rec.materialsConsumed)
            ? rec.materialsConsumed
                .filter(
                  (m) =>
                    m &&
                    typeof m.itemId === 'string' &&
                    typeof m.quantity === 'number' &&
                    m.quantity > 0,
                )
                .map((m) => ({
                  itemId: m.itemId,
                  itemNameThai:
                    getItemDefinition(m.itemId)?.nameThai ??
                    (typeof m.itemNameThai === 'string' ? m.itemNameThai : m.itemId),
                  quantity: Math.floor(m.quantity),
                }))
            : [];

          return {
            attemptId:
              typeof rec.attemptId === 'string' && rec.attemptId.trim()
                ? rec.attemptId
                : `enh-${rec.clientAttemptId}`,
            clientAttemptId: rec.clientAttemptId,
            itemId: itemDef.id,
            itemNameThai: itemDef.nameThai,
            fromLevel,
            toLevel,
            succeeded,
            rollPercent:
              typeof rec.rollPercent === 'number' && Number.isFinite(rec.rollPercent)
                ? Math.max(0, Math.min(100, rec.rollPercent))
                : 0,
            successRatePercent:
              typeof rec.successRatePercent === 'number' &&
              Number.isFinite(rec.successRatePercent)
                ? Math.max(0, Math.min(100, rec.successRatePercent))
                : 100,
            goldSpent,
            materialsConsumed,
            timestamp:
              typeof rec.timestamp === 'string' &&
              !Number.isNaN(Date.parse(rec.timestamp))
                ? rec.timestamp
                : new Date().toISOString(),
          };
        })
    : [];

  let totalAttempts = 0;
  let totalSuccesses = 0;
  let totalFailures = 0;
  let totalGoldSpentOnEnhancement = 0;

  for (const att of cleanAttempts) {
    totalAttempts += 1;
    if (att.succeeded) {
      totalSuccesses += 1;
    } else {
      totalFailures += 1;
    }
    totalGoldSpentOnEnhancement += att.goldSpent;
  }

  const processedSet = new Set<string>(seenAttemptIds);
  if (Array.isArray(raw.processedAttemptIds)) {
    for (const id of raw.processedAttemptIds) {
      if (typeof id === 'string' && id.trim()) {
        processedSet.add(id);
      }
    }
  }

  return {
    version: 1,
    characterId: character.characterId,
    classId: character.classId,
    callsign: character.callsign,
    totalAttempts,
    totalSuccesses,
    totalFailures,
    totalGoldSpentOnEnhancement,
    processedAttemptIds: Array.from(processedSet).slice(0, 300),
    attempts: cleanAttempts,
    updatedAt:
      typeof raw.updatedAt === 'string' && !Number.isNaN(Date.parse(raw.updatedAt))
        ? raw.updatedAt
        : new Date().toISOString(),
  };
}

export function loadEnhancementSaveState(
  character: SavedCharacterRecord,
): EnhancementSaveData {
  const fallback = createDefaultEnhancementSave(character);

  try {
    const raw = window.localStorage.getItem(ENHANCEMENT_SAVE_KEY);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw) as Partial<EnhancementSaveData> | null;
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) {
      return fallback;
    }

    const matchesHero =
      parsed.characterId === character.characterId &&
      parsed.classId === character.classId &&
      parsed.callsign === character.callsign;

    if (!matchesHero) {
      return fallback;
    }

    return sanitizeEnhancementSave(parsed, character);
  } catch {
    return fallback;
  }
}

export function saveEnhancementSaveState(
  data: EnhancementSaveData,
  character: SavedCharacterRecord,
): EnhancementSaveData {
  const clean = sanitizeEnhancementSave(
    {
      ...data,
      updatedAt: new Date().toISOString(),
    },
    character,
  );

  try {
    window.localStorage.setItem(ENHANCEMENT_SAVE_KEY, JSON.stringify(clean));
  } catch {
    // Ignore storage error
  }

  return clean;
}

/**
 * Atomically executes an equipment enhancement (+0 -> +10):
 * - Rejects non-equippable, unowned, max-level (+10), duplicate clientAttemptId, insufficient Gold, or insufficient materials BEFORE deducting anything.
 * - Deducts Gold and required materials strictly once confirmed and checks pass.
 * - On success: increments enhancementLevel (+1), saves inventory, and recomputes stats deterministically.
 * - On failure: keeps item intact at current enhancementLevel (never destroys or downgrades), consumes Gold + materials.
 */
export function enhanceEquipmentItemAndSave(params: {
  character: SavedCharacterRecord;
  questSave: QuestSaveData;
  shopSave: ShopSaveData;
  combatSave?: CombatSaveData;
  currentEnhancementSave: EnhancementSaveData;
  currentInventory: InventorySaveData;
  itemId: string;
  clientAttemptId: string;
  totalXp?: number;
  rng?: () => number;
}): EnhancementActionResult {
  const {
    character,
    questSave,
    shopSave,
    combatSave,
    currentEnhancementSave,
    currentInventory,
    itemId,
    clientAttemptId,
    totalXp = character.xp,
    rng,
  } = params;

  const currentGold = computePlayerGold(
    questSave,
    shopSave,
    combatSave,
    currentEnhancementSave,
    loadCraftingSaveState(character),
  );

  if (
    !clientAttemptId ||
    typeof clientAttemptId !== 'string' ||
    currentEnhancementSave.processedAttemptIds.includes(clientAttemptId)
  ) {
    return {
      ok: false,
      outcome: 'blocked',
      reason: 'duplicate_attempt',
      message: 'คำสั่งตีบวกซ้ำซ้อนถูกป้องกันไว้แล้ว',
      itemId,
      previousLevel: 0,
      newLevel: 0,
      successRatePercent: 0,
      rollPercent: 0,
      goldSpent: 0,
      materialsConsumed: [],
      nextEnhancementSave: currentEnhancementSave,
      nextInventory: currentInventory,
      nextGold: currentGold,
    };
  }

  const itemDef = getItemDefinition(itemId);
  if (!itemDef || !itemDef.equipSlot) {
    return {
      ok: false,
      outcome: 'blocked',
      reason: 'not_equippable',
      message: itemDef
        ? `"${itemDef.nameThai}" ไม่ใช่อุปกรณ์สวมใส่ จึงไม่สามารถนำไปตีบวกได้`
        : 'ไม่พบข้อมูลอุปกรณ์ที่ต้องการตีบวก',
      itemId,
      previousLevel: 0,
      newLevel: 0,
      successRatePercent: 0,
      rollPercent: 0,
      goldSpent: 0,
      materialsConsumed: [],
      nextEnhancementSave: currentEnhancementSave,
      nextInventory: currentInventory,
      nextGold: currentGold,
    };
  }

  const ownedEntry = currentInventory.items.find(
    (entry) => entry.itemId === itemDef.id && entry.quantity > 0,
  );
  if (!ownedEntry) {
    return {
      ok: false,
      outcome: 'blocked',
      reason: 'not_owned',
      message: `คุณไม่ได้ครอบครอง "${itemDef.nameThai}" จึงไม่สามารถตีบวกได้`,
      itemId: itemDef.id,
      previousLevel: 0,
      newLevel: 0,
      successRatePercent: 0,
      rollPercent: 0,
      goldSpent: 0,
      materialsConsumed: [],
      nextEnhancementSave: currentEnhancementSave,
      nextInventory: currentInventory,
      nextGold: currentGold,
    };
  }

  const previousLevel = clampEnhancementLevel(ownedEntry.enhancementLevel);
  const req = getEnhancementRequirement(previousLevel);
  if (!req || previousLevel >= MAX_ENHANCEMENT_LEVEL) {
    return {
      ok: false,
      outcome: 'blocked',
      reason: 'max_level',
      message: `"${itemDef.nameThai}" อยู่ที่ระดับสูงสุด +${MAX_ENHANCEMENT_LEVEL} แล้ว`,
      itemId: itemDef.id,
      previousLevel,
      newLevel: previousLevel,
      successRatePercent: 0,
      rollPercent: 0,
      goldSpent: 0,
      materialsConsumed: [],
      nextEnhancementSave: currentEnhancementSave,
      nextInventory: currentInventory,
      nextGold: currentGold,
    };
  }

  if (currentGold < req.goldCost) {
    return {
      ok: false,
      outcome: 'blocked',
      reason: 'insufficient_gold',
      message: `Gold ไม่เพียงพอสำหรับตีบวก +${req.fromLevel} → +${req.toLevel} (ต้องการ ${req.goldCost} G แต่มี ${currentGold} G)`,
      itemId: itemDef.id,
      previousLevel,
      newLevel: previousLevel,
      successRatePercent: req.successRatePercent,
      rollPercent: 0,
      goldSpent: 0,
      materialsConsumed: [],
      nextEnhancementSave: currentEnhancementSave,
      nextInventory: currentInventory,
      nextGold: currentGold,
    };
  }

  for (const matReq of req.materials) {
    const ownedMatQty =
      currentInventory.items.find((entry) => entry.itemId === matReq.itemId)
        ?.quantity ?? 0;
    if (ownedMatQty < matReq.quantity) {
      const matName = getItemDefinition(matReq.itemId)?.nameThai ?? matReq.itemId;
      return {
        ok: false,
        outcome: 'blocked',
        reason: 'insufficient_material',
        message: `วัตถุดิบ "${matName}" ไม่เพียงพอ (ต้องการ ${matReq.quantity} ชิ้น แต่มี ${ownedMatQty} ชิ้น)`,
        itemId: itemDef.id,
        previousLevel,
        newLevel: previousLevel,
        successRatePercent: req.successRatePercent,
        rollPercent: 0,
        goldSpent: 0,
        materialsConsumed: [],
        nextEnhancementSave: currentEnhancementSave,
        nextInventory: currentInventory,
        nextGold: currentGold,
      };
    }
  }

  const rawRoll = (rng ?? Math.random)();
  const boundedRoll = Number.isFinite(rawRoll)
    ? Math.max(0, Math.min(0.9999, rawRoll))
    : 0;
  const rollPercent = Number((boundedRoll * 100).toFixed(2));
  const succeeded = rollPercent < req.successRatePercent;
  const newLevel = succeeded ? req.toLevel : previousLevel;

  const materialDeductMap = new Map<string, number>(
    req.materials.map((m) => [m.itemId, m.quantity]),
  );

  const updatedItems: InventoryStackEntry[] = [];
  for (const entry of currentInventory.items) {
    const deductQty = materialDeductMap.get(entry.itemId) ?? 0;
    if (deductQty > 0) {
      const remaining = entry.quantity - deductQty;
      if (remaining > 0) {
        updatedItems.push({...entry, quantity: remaining});
      }
      continue;
    }

    if (entry.itemId === itemDef.id) {
      updatedItems.push({
        ...entry,
        ...(newLevel > 0 ? {enhancementLevel: newLevel} : {}),
      });
      continue;
    }

    updatedItems.push(entry);
  }

  const nextInventory = saveInventorySaveState(
    {
      ...currentInventory,
      items: updatedItems,
    },
    character,
    totalXp,
  );

  const materialsConsumed = req.materials.map((m) => ({
    itemId: m.itemId,
    itemNameThai: getItemDefinition(m.itemId)?.nameThai ?? m.itemId,
    quantity: m.quantity,
  }));

  const nowIso = new Date().toISOString();
  const attemptRecord: EnhancementAttemptRecord = {
    attemptId: `enh-${itemDef.id}-${Date.now()}`,
    clientAttemptId,
    itemId: itemDef.id,
    itemNameThai: itemDef.nameThai,
    fromLevel: previousLevel,
    toLevel: newLevel,
    succeeded,
    rollPercent,
    successRatePercent: req.successRatePercent,
    goldSpent: req.goldCost,
    materialsConsumed,
    timestamp: nowIso,
  };

  const nextEnhancementSave = saveEnhancementSaveState(
    {
      ...currentEnhancementSave,
      processedAttemptIds: [
        clientAttemptId,
        ...currentEnhancementSave.processedAttemptIds,
      ].slice(0, 300),
      attempts: [attemptRecord, ...currentEnhancementSave.attempts].slice(0, 300),
    },
    character,
  );

  const nextGold = computePlayerGold(
    questSave,
    shopSave,
    combatSave,
    nextEnhancementSave,
    loadCraftingSaveState(character),
  );

  const displayNameAfter = formatEnhancedItemName(itemDef.nameThai, newLevel);
  const message = succeeded
    ? `ตีบวกสำเร็จ! "${itemDef.nameThai}" อัปเกรดเป็น +${newLevel} (${displayNameAfter})`
    : `ตีบวกล้มเหลว! "${displayNameAfter}" ยังคงอยู่ครบที่ระดับ +${previousLevel} (ไม่สูญหาย)`;

  return {
    ok: true,
    outcome: succeeded ? 'success' : 'failure',
    message,
    itemId: itemDef.id,
    previousLevel,
    newLevel,
    successRatePercent: req.successRatePercent,
    rollPercent,
    goldSpent: req.goldCost,
    materialsConsumed,
    nextEnhancementSave,
    nextInventory,
    nextGold,
    attempt: attemptRecord,
  };
}

// === PHASE 7.1: SKILL TREE PERSISTENCE ===

export function createDefaultSkillTreeSave(
  character: SavedCharacterRecord,
): SkillTreeSaveData {
  return {
    version: 1,
    characterId: character.characterId,
    classId: character.classId,
    callsign: character.callsign,
    ranksBySkillId: {},
    totalResets: 0,
    updatedAt: new Date().toISOString(),
  };
}

export function loadSkillTreeSaveState(
  character: SavedCharacterRecord,
): SkillTreeSaveData {
  const fallback = createDefaultSkillTreeSave(character);
  try {
    const raw = window.localStorage.getItem(SKILL_TREE_SAVE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<SkillTreeSaveData>;
    if (!parsed || typeof parsed !== 'object') return fallback;
    if (
      parsed.characterId !== character.characterId ||
      parsed.classId !== character.classId ||
      parsed.callsign !== character.callsign
    ) {
      return fallback;
    }

    const cleanRanks = sanitizeSkillRanksForClass(
      character.classId,
      parsed.ranksBySkillId,
    );
    const totalResets =
      typeof parsed.totalResets === 'number' &&
      Number.isFinite(parsed.totalResets) &&
      parsed.totalResets >= 0
        ? Math.floor(parsed.totalResets)
        : 0;

    return {
      version: 1,
      characterId: character.characterId,
      classId: character.classId,
      callsign: character.callsign,
      ranksBySkillId: cleanRanks,
      totalResets,
      updatedAt:
        typeof parsed.updatedAt === 'string' && !Number.isNaN(Date.parse(parsed.updatedAt))
          ? parsed.updatedAt
          : fallback.updatedAt,
    };
  } catch {
    return fallback;
  }
}

export function saveSkillTreeSaveState(
  data: SkillTreeSaveData,
  character: SavedCharacterRecord,
): SkillTreeSaveData {
  const clean: SkillTreeSaveData = {
    version: 1,
    characterId: character.characterId,
    classId: character.classId,
    callsign: character.callsign,
    ranksBySkillId: sanitizeSkillRanksForClass(character.classId, data.ranksBySkillId),
    totalResets:
      typeof data.totalResets === 'number' &&
      Number.isFinite(data.totalResets) &&
      data.totalResets >= 0
        ? Math.floor(data.totalResets)
        : 0,
    updatedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(SKILL_TREE_SAVE_KEY, JSON.stringify(clean));
  } catch {
    // Ignore storage quota errors
  }
  return clean;
}

export function upgradeSkillNodeAndSave(params: {
  character: SavedCharacterRecord;
  currentSave: SkillTreeSaveData;
  nodeId: string;
  heroLevel: number;
}): {
  ok: boolean;
  reason?: SkillUpgradeCheckResult['reason'];
  missingPrerequisiteNameThai?: string;
  nextSave: SkillTreeSaveData;
  pointsSummary: SkillTreePointsSummary;
} {
  const {character, currentSave, nodeId, heroLevel} = params;
  const cleanCurrentRanks = sanitizeSkillRanksForClass(
    character.classId,
    currentSave.ranksBySkillId,
  );
  const check = canUpgradeSkillNode(
    character.classId,
    heroLevel,
    cleanCurrentRanks,
    nodeId,
  );
  if (!check.ok) {
    return {
      ok: false,
      reason: check.reason,
      missingPrerequisiteNameThai: check.missingPrerequisiteNameThai,
      nextSave: currentSave,
      pointsSummary: computeSkillPointSummary(
        character.classId,
        heroLevel,
        cleanCurrentRanks,
      ),
    };
  }

  const nextRanks = {
    ...cleanCurrentRanks,
    [nodeId]: (cleanCurrentRanks[nodeId] ?? 0) + 1,
  };
  const nextSave = saveSkillTreeSaveState(
    {
      ...currentSave,
      ranksBySkillId: nextRanks,
    },
    character,
  );

  return {
    ok: true,
    nextSave,
    pointsSummary: computeSkillPointSummary(
      character.classId,
      heroLevel,
      nextSave.ranksBySkillId,
    ),
  };
}

export function resetSkillTreeAndSave(
  character: SavedCharacterRecord,
  currentSave: SkillTreeSaveData,
): SkillTreeSaveData {
  return saveSkillTreeSaveState(
    {
      ...currentSave,
      ranksBySkillId: {},
      totalResets: Math.max(0, Math.floor(currentSave.totalResets || 0)) + 1,
    },
    character,
  );
}

// === PHASE 7.2: CRAFTING SYSTEM PERSISTENCE ===

export function createDefaultCraftingSave(
  character: SavedCharacterRecord,
): CraftingSaveData {
  return {
    version: 1,
    characterId: character.characterId,
    classId: character.classId,
    callsign: character.callsign,
    totalCrafts: 0,
    totalGoldSpentOnCrafting: 0,
    processedTxIds: [],
    history: [],
    updatedAt: new Date().toISOString(),
  };
}

export function loadCraftingSaveState(
  character: SavedCharacterRecord,
): CraftingSaveData {
  const fallback = createDefaultCraftingSave(character);
  try {
    const raw = window.localStorage.getItem(CRAFTING_SAVE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<CraftingSaveData>;
    if (!parsed || typeof parsed !== 'object') return fallback;
    if (
      parsed.characterId !== character.characterId ||
      parsed.classId !== character.classId ||
      parsed.callsign !== character.callsign
    ) {
      return fallback;
    }

    const processedTxIds = Array.isArray(parsed.processedTxIds)
      ? Array.from(
          new Set(
            parsed.processedTxIds.filter(
              (id): id is string => typeof id === 'string' && id.trim().length > 0,
            ),
          ),
        ).slice(0, 200)
      : [];

    const history = Array.isArray(parsed.history)
      ? parsed.history
          .filter(
            (rec): rec is CraftingRecord =>
              Boolean(
                rec &&
                  typeof rec === 'object' &&
                  typeof rec.recipeId === 'string' &&
                  typeof rec.clientTxId === 'string' &&
                  typeof rec.outputItemId === 'string',
              ),
          )
          .slice(0, 60)
      : [];

    return {
      version: 1,
      characterId: character.characterId,
      classId: character.classId,
      callsign: character.callsign,
      totalCrafts:
        typeof parsed.totalCrafts === 'number' &&
        Number.isFinite(parsed.totalCrafts) &&
        parsed.totalCrafts >= 0
          ? Math.floor(parsed.totalCrafts)
          : history.length,
      totalGoldSpentOnCrafting: safeNonNegativeXp(
        parsed.totalGoldSpentOnCrafting ?? 0,
      ),
      processedTxIds,
      history,
      updatedAt:
        typeof parsed.updatedAt === 'string' && !Number.isNaN(Date.parse(parsed.updatedAt))
          ? parsed.updatedAt
          : fallback.updatedAt,
    };
  } catch {
    return fallback;
  }
}

export function saveCraftingSaveState(
  data: CraftingSaveData,
  character: SavedCharacterRecord,
): CraftingSaveData {
  const clean: CraftingSaveData = {
    version: 1,
    characterId: character.characterId,
    classId: character.classId,
    callsign: character.callsign,
    totalCrafts: Math.max(0, Math.floor(data.totalCrafts || 0)),
    totalGoldSpentOnCrafting: safeNonNegativeXp(
      data.totalGoldSpentOnCrafting ?? 0,
    ),
    processedTxIds: Array.from(new Set(data.processedTxIds)).slice(0, 200),
    history: data.history.slice(0, 60),
    updatedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(CRAFTING_SAVE_KEY, JSON.stringify(clean));
  } catch {
    // Ignore storage quota errors
  }
  return clean;
}

export function craftRecipeAndSave(params: {
  character: SavedCharacterRecord;
  recipeId: string;
  clientTxId: string;
  questSave: QuestSaveData;
  shopSave: ShopSaveData;
  combatSave?: CombatSaveData;
  enhancementSave?: EnhancementSaveData;
  currentCraftingSave: CraftingSaveData;
  currentInventory: InventorySaveData;
  totalXp?: number;
}): CraftingActionResult {
  const {
    character,
    recipeId,
    clientTxId,
    questSave,
    shopSave,
    combatSave,
    enhancementSave,
    currentCraftingSave,
    currentInventory,
    totalXp = character.xp,
  } = params;

  const currentGold = computePlayerGold(
    questSave,
    shopSave,
    combatSave,
    enhancementSave,
    currentCraftingSave,
  );

  const recipe = getCraftingRecipeById(recipeId);
  if (!recipe) {
    return {
      ok: false,
      reason: 'recipe_not_found',
      message: 'ไม่พบสูตรคราฟต์ที่เลือก',
      nextCraftingSave: currentCraftingSave,
      nextInventory: currentInventory,
      nextGold: currentGold,
    };
  }

  if (
    !clientTxId ||
    typeof clientTxId !== 'string' ||
    currentCraftingSave.processedTxIds.includes(clientTxId)
  ) {
    return {
      ok: false,
      reason: 'duplicate_tx',
      message: 'ป้องกันการคราฟต์ซ้ำ (transaction นี้ถูกดำเนินการไปแล้ว)',
      nextCraftingSave: currentCraftingSave,
      nextInventory: currentInventory,
      nextGold: currentGold,
    };
  }

  const check = canCraftRecipe({
    recipe,
    inventoryItems: currentInventory.items,
    playerGold: currentGold,
  });
  if (!check.ok) {
    const missingDef = check.missingMaterialItemId
      ? getItemDefinition(check.missingMaterialItemId)
      : undefined;
    return {
      ok: false,
      reason:
        check.reason === 'insufficient_gold'
          ? 'insufficient_gold'
          : 'insufficient_material',
      message:
        check.reason === 'insufficient_gold'
          ? `Gold ไม่เพียงพอ (ต้องใช้ ${recipe.goldCost} G)`
          : `วัตถุดิบไม่ครบ: ขาด ${missingDef?.nameThai ?? check.missingMaterialItemId ?? 'วัตถุดิบ'}`,
      nextCraftingSave: currentCraftingSave,
      nextInventory: currentInventory,
      nextGold: currentGold,
    };
  }

  const outputDef = getItemDefinition(recipe.outputItemId);
  if (!outputDef) {
    return {
      ok: false,
      reason: 'recipe_not_found',
      message: 'ไม่พบข้อมูลไอเทมผลลัพธ์',
      nextCraftingSave: currentCraftingSave,
      nextInventory: currentInventory,
      nextGold: currentGold,
    };
  }

  // Deduct required materials cleanly
  const nextItemsMap = new Map<string, InventoryStackEntry>();
  for (const entry of currentInventory.items) {
    const existing = nextItemsMap.get(entry.itemId);
    if (existing) {
      nextItemsMap.set(entry.itemId, {
        ...existing,
        quantity: existing.quantity + entry.quantity,
      });
    } else {
      nextItemsMap.set(entry.itemId, {...entry});
    }
  }

  const materialsConsumed: CraftingRecord['materialsConsumed'] = [];
  for (const mat of recipe.materials) {
    const matDef = getItemDefinition(mat.itemId);
    const existing = nextItemsMap.get(mat.itemId);
    if (!existing || existing.quantity < mat.quantity) {
      return {
        ok: false,
        reason: 'insufficient_material',
        message: `วัตถุดิบไม่ครบ: ขาด ${matDef?.nameThai ?? mat.itemId}`,
        nextCraftingSave: currentCraftingSave,
        nextInventory: currentInventory,
        nextGold: currentGold,
      };
    }
    const remaining = existing.quantity - mat.quantity;
    if (remaining <= 0) {
      nextItemsMap.delete(mat.itemId);
    } else {
      nextItemsMap.set(mat.itemId, {...existing, quantity: remaining});
    }
    materialsConsumed.push({
      itemId: mat.itemId,
      itemNameThai: matDef?.nameThai ?? mat.itemId,
      quantity: mat.quantity,
    });
  }

  const outputExisting = nextItemsMap.get(outputDef.id);
  const nowIso = new Date().toISOString();
  if (outputExisting) {
    nextItemsMap.set(outputDef.id, {
      ...outputExisting,
      quantity: outputExisting.quantity + recipe.outputQuantity,
    });
  } else {
    nextItemsMap.set(outputDef.id, {
      itemId: outputDef.id,
      quantity: recipe.outputQuantity,
      source: 'system',
      acquiredAt: nowIso,
    });
  }

  const projectedItems = Array.from(nextItemsMap.values());
  if (!outputExisting) {
    const projectedMetrics = computeInventoryBagMetrics(
      projectedItems,
      currentInventory.equipped,
      INVENTORY_BAG_CAPACITY,
    );
    if (projectedMetrics.usedSlots > INVENTORY_BAG_CAPACITY) {
      return {
        ok: false,
        reason: 'bag_full',
        message: `กระเป๋าเต็ม (${INVENTORY_BAG_CAPACITY}/${INVENTORY_BAG_CAPACITY} ช่อง) กรุณาเคลียร์ช่องว่างก่อนคราฟต์ไอเทมใหม่`,
        nextCraftingSave: currentCraftingSave,
        nextInventory: currentInventory,
        nextGold: currentGold,
      };
    }
  }

  const nextInventory = saveInventorySaveState(
    {
      ...currentInventory,
      items: projectedItems,
    },
    character,
    totalXp,
  );

  const record: CraftingRecord = {
    recipeId: recipe.id,
    clientTxId,
    outputItemId: outputDef.id,
    outputItemNameThai: outputDef.nameThai,
    outputQuantity: recipe.outputQuantity,
    goldSpent: recipe.goldCost,
    materialsConsumed,
    craftedAt: nowIso,
  };

  const nextCraftingSave = saveCraftingSaveState(
    {
      ...currentCraftingSave,
      totalCrafts: currentCraftingSave.totalCrafts + 1,
      totalGoldSpentOnCrafting:
        currentCraftingSave.totalGoldSpentOnCrafting + recipe.goldCost,
      processedTxIds: [clientTxId, ...currentCraftingSave.processedTxIds],
      history: [record, ...currentCraftingSave.history],
    },
    character,
  );

  const nextGold = computePlayerGold(
    questSave,
    shopSave,
    combatSave,
    enhancementSave,
    nextCraftingSave,
  );

  return {
    ok: true,
    message: `คราฟต์สำเร็จ! ได้รับ ${outputDef.nameThai} x${recipe.outputQuantity}`,
    nextCraftingSave,
    nextInventory,
    nextGold,
    record,
  };
}

export interface UnifiedPlayerSnapshot {
  worldSave: WorldSaveData;
  learningProgress: LearningProgressData;
  quizSave: QuizSaveData;
  questSave: QuestSaveData;
  shopSave: ShopSaveData;
  combatSave: CombatSaveData;
  enhancementSave: EnhancementSaveData;
  skillTreeSave: SkillTreeSaveData;
  craftingSave: CraftingSaveData;
  inventorySave: InventorySaveData;
  newlySyncedQuestItemNames: string[];
  totalCombinedXp: number;
  effectiveStats: ReturnType<typeof computeEffectiveCharacterStats>;
  gold: number;
}

/**
 * Loads all persisted RPG save slices together as a single consistent snapshot.
 * - Auto-syncs newly claimed quest rewards into Inventory (idempotent, anti-duplication).
 * - Computes combined EXP across World, Learning Lessons, Quizzes, Quests, and Combat.
 * - Computes effective character stats (base + equipped gear + enhancement + skill tree passives + set bonuses) and Gold.
 */
export function loadUnifiedPlayerSnapshot(
  character: SavedCharacterRecord,
  defaultPos: WorldPositionState,
  validatePos?: (x: number, y: number) => boolean,
): UnifiedPlayerSnapshot {
  const worldSave = loadWorldSaveState(character, defaultPos, validatePos);
  const learningProgress = loadLearningProgress(character);
  const quizSave = loadQuizSaveState(character);
  const questSave = loadQuestSaveState(character);
  const shopSave = loadShopSaveState(character);
  const combatSave = loadCombatSaveState(character);
  const enhancementSave = loadEnhancementSaveState(character);
  const skillTreeSave = loadSkillTreeSaveState(character);
  const craftingSave = loadCraftingSaveState(character);

  const totalCombinedXp = computeCombinedCharacterXp({
    worldXp: worldSave.xp,
    learningXp: learningProgress.earnedLearningXp,
    quizXp: quizSave.totalQuizXpEarned,
    questXp: questSave.totalQuestXpEarned,
    combatXp: combatSave.totalCombatXpEarned,
  });

  const baseInventory = loadInventorySaveState(character, totalCombinedXp);
  const synced = syncQuestRewardsToInventory(
    character,
    baseInventory,
    questSave,
    totalCombinedXp,
  );
  const inventorySave = synced.nextInventory;

  const skillBonuses = computeSkillTreePassiveBonuses(
    character.classId,
    skillTreeSave.ranksBySkillId,
  );

  const effectiveStats = computeEffectiveCharacterStats(
    character.classId,
    totalCombinedXp,
    inventorySave.equipped,
    inventorySave.items,
    skillBonuses,
  );

  const gold = computePlayerGold(
    questSave,
    shopSave,
    combatSave,
    enhancementSave,
    craftingSave,
  );

  return {
    worldSave,
    learningProgress,
    quizSave,
    questSave,
    shopSave,
    combatSave,
    enhancementSave,
    skillTreeSave,
    craftingSave,
    inventorySave,
    newlySyncedQuestItemNames: synced.newlySyncedItemNames,
    totalCombinedXp,
    effectiveStats,
    gold,
  };
}
