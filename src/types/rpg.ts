export type CharacterClassId = 'warrior' | 'mage' | 'archer' | 'healer';

export type SystemFeatureId = 'character' | 'learning' | 'level' | 'quest';

export type AppView =
  | 'home'
  | 'character-select'
  | 'character-created'
  | 'pixel-world'
  | 'learning-hub'
  | 'quest-board'
  | 'inventory'
  | 'shop'
  | 'blacksmith'
  | 'battle';

export type Direction = 'up' | 'down' | 'left' | 'right';

export type TileType =
  | 'grass'
  | 'flower'
  | 'road'
  | 'water'
  | 'bridge'
  | 'tree'
  | 'house_roof'
  | 'house_wall'
  | 'house_door';

export type MapId = 'starter_village' | 'emerald_forest' | 'emerald_sanctum';

export interface MapThemeConfig {
  ambientTint: string;
  fogGlowColor: string;
  particleKind: 'motes' | 'fireflies' | 'spores';
  skyGradient: string;
  mountainColor: string;
  hillFarColor: string;
  hillNearColor: string;
  canopySilhouetteColor: string;
  sunbeamColor: string;
  sunbeamOpacity: number;
  portalAccentHex: string;
  portalGlowRgb: string;
}

export interface MapPortal {
  id: string;
  x: number;
  y: number;
  targetMapId: MapId;
  targetX: number;
  targetY: number;
  targetDirection: Direction;
  labelThai: string;
}

export interface MapZoneDef {
  id: string;
  labelThai: string;
  match: (x: number, y: number) => boolean;
}

export interface WorldMapDefinition {
  id: MapId;
  nameThai: string;
  nameEnglish: string;
  cols: number;
  rows: number;
  grid: TileType[][];
  defaultSpawn: WorldPositionState;
  zones: MapZoneDef[];
  portals: MapPortal[];
  theme?: MapThemeConfig;
}

export interface DungeonDefinition {
  id: 'emerald_sanctum';
  mapId: MapId;
  nameThai: string;
  nameEnglish: string;
  recommendedLevel: number;
  bossMonsterId: MonsterId;
  guardMonsterIds: MonsterId[];
  clearRewardItemId: string;
}

export interface DungeonSaveData {
  clearedDungeonIds: string[];
  processedClearRunIds: string[];
  clearCountsByDungeonId: Record<string, number>;
  lastClearedAtByDungeonId: Record<string, string>;
}

export interface WorldPositionState {
  x: number;
  y: number;
  direction: Direction;
}

export type NpcId =
  | 'elder'
  | 'merchant'
  | 'scholar'
  | 'questmaster'
  | 'blacksmith'
  | 'ranger'
  | 'druid';

export interface NpcDefinition {
  id: NpcId;
  name: string;
  englishLabel: string;
  role: string;
  accentHex: string;
  mapId?: MapId;
  x: number;
  y: number;
  facing: Direction;
  dialogueLines: string[];
}

export interface WorldSaveData {
  version: 1;
  mapId?: MapId;
  characterId: string;
  callsign: string;
  classId: CharacterClassId;
  level: number;
  xp: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  position: WorldPositionState;
  talkedNpcIds: NpcId[];
  savedAt: string;
  saveMode: 'auto' | 'manual';
}

export interface MovementVector {
  dx: number;
  dy: number;
}

export interface CharacterStats {
  hp: number;
  mp: number;
  atk: number;
  def: number;
  intl: number;
  spd: number;
}

export interface CharacterClassInfo {
  id: CharacterClassId;
  englishName: string;
  thaiTitle: string;
  playStyleTag: string;
  roleSummary: string;
  learningPerk: string;
  signatureSkill: string;
  classSkillName: string;
  classSkillDescription: string;
  strengths: string[];
  limitations: string[];
  accentHex: string;
  imageSrc: string;
  stats: CharacterStats;
}

export interface SampleLessonQuestion {
  id: string;
  subject: string;
  questionThai: string;
  choices: string[];
  correctIndex: number;
  xpReward: number;
  explanationThai: string;
}

export interface LevelTier {
  level: number;
  rankTitle: string;
  requiredXp: number;
  unlockNote: string;
}

export interface BossEncounterPreview {
  englishName: string;
  thaiName: string;
  stageName: string;
  recommendedLevel: number;
  bossHp: number;
  rewardXp: number;
  rewardItem: string;
  mechanicSummary: string;
  imageSrc: string;
}

export interface AdventurerProfile {
  callsign: string;
  selectedClass: CharacterClassId;
  previewXp: number;
  solvedQuestionIds: string[];
  updatedAt: string;
}

export interface SavedCharacterRecord {
  characterId: string;
  callsign: string;
  classId: CharacterClassId;
  englishName: string;
  thaiTitle: string;
  level: number;
  xp: number;
  stats: {
    hp: number;
    mp: number;
    atk: number;
    def: number;
  };
  classSkillName: string;
  confirmedAt: string;
  readyForWorld: boolean;
}

export type SubjectId =
  | 'mathematics'
  | 'science'
  | 'english'
  | 'computer-science';

export type LessonDiagramId =
  | 'number-line'
  | 'balance-scale'
  | 'ratio-potion'
  | 'coordinate-grid'
  | 'states-of-matter'
  | 'force-vectors'
  | 'photosynthesis-flow'
  | 'food-web'
  | 'vocab-equip'
  | 'dialogue-bubble'
  | 'grammar-timeline'
  | 'reading-clue'
  | 'algo-flowchart'
  | 'memory-boxes'
  | 'branch-loop'
  | 'array-grid';

export interface LessonKeyTerm {
  term: string;
  meaningThai: string;
}

export interface LessonContentSection {
  id: string;
  headingThai: string;
  headingEnglish?: string;
  bodyThai: string;
  keyTerms?: LessonKeyTerm[];
  calloutThai?: string;
}

export interface LessonExample {
  id: string;
  titleThai: string;
  scenarioThai: string;
  stepsThai: string[];
  resultThai: string;
}

export interface QuizQuestionStub {
  id: string;
  prompt: string;
  choices: string[];
  correctIndex: number;
  explanation?: string;
}

export interface LessonBlueprint {
  id: string;
  subjectId: SubjectId;
  order: number;
  titleThai: string;
  titleEnglish: string;
  summaryThai: string;
  durationMinutes: number;
  xpReward: number;
  diagramId?: LessonDiagramId;
  diagramCaptionThai?: string;
  learningObjectivesThai?: string[];
  sections?: LessonContentSection[];
  examples?: LessonExample[];
  /** Prepared slots for future Phase 4.3+ quiz banks */
  contentBlocks?: string[];
  quizPool?: QuizQuestionStub[];
}

export interface SubjectDefinition {
  id: SubjectId;
  englishName: string;
  thaiName: string;
  academyTag: string;
  descriptionThai: string;
  accentHex: string;
  recommendedClassNote: string;
  lessons: LessonBlueprint[];
}

export interface LearningProgressData {
  version: 1;
  characterId: string;
  classId: CharacterClassId;
  callsign: string;
  completedLessonIds: string[];
  inProgressLessonIds: string[];
  earnedLearningXp: number;
  lastSelectedSubjectId: SubjectId | null;
  lessonCompletedAtById?: Record<string, string>;
  updatedAt: string;
}

export interface QuizQuestion {
  id: string;
  quizId: string;
  lessonRefId?: string;
  promptThai: string;
  choices: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanationThai: string;
}

export interface QuizQuestionAttemptRecord {
  questionId: string;
  lessonRefId?: string;
  subjectId: SubjectId;
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
}

export interface QuestionPerformanceRecord {
  questionId: string;
  quizId: string;
  subjectId: SubjectId;
  lessonRefId?: string;
  attempts: number;
  correctCount: number;
  wrongCount: number;
  lastSelectedIndex?: number;
  lastIsCorrect: boolean;
  lastAttemptAt: string;
}

export interface SubjectQuizDefinition {
  id: string;
  subjectId: SubjectId;
  titleThai: string;
  titleEnglish: string;
  descriptionThai: string;
  maxXpReward: number;
  passingPercent: number;
  questions: QuizQuestion[];
}

export interface QuizResultRecord {
  quizId: string;
  subjectId: SubjectId;
  bestScore: number;
  latestScore: number;
  maxScore: number;
  bestPercent: number;
  latestPercent: number;
  latestCorrectCount: number;
  latestWrongCount: number;
  attempts: number;
  xpAwarded: number;
  claimedExp: boolean;
  lastCompletedAt: string;
}

export type QuizAttemptMode = 'standard' | 'adaptive_review';

export interface QuizAttemptHistoryItem {
  attemptId: string;
  quizId: string;
  subjectId: SubjectId;
  score: number;
  maxScore: number;
  percent: number;
  correctCount: number;
  wrongCount: number;
  xpEarnedThisAttempt: number;
  mode?: QuizAttemptMode;
  questionResults?: QuizQuestionAttemptRecord[];
  completedAt: string;
}

export interface QuizSaveData {
  version: 1;
  characterId: string;
  classId: CharacterClassId;
  callsign: string;
  resultsByQuizId: Record<string, QuizResultRecord>;
  claimedExpQuizIds: string[];
  attemptHistory: QuizAttemptHistoryItem[];
  questionStatsById?: Record<string, QuestionPerformanceRecord>;
  totalQuizXpEarned: number;
  updatedAt: string;
}

export type QuestType = 'learning' | 'quiz' | 'exploration' | 'combat';

export type QuestDifficulty = 'Easy' | 'Normal' | 'Hard';

export type QuestStatus = 'available' | 'active' | 'completed' | 'claimed';

export type QuestItemIconType =
  | 'crest'
  | 'flask'
  | 'tome'
  | 'rune'
  | 'core'
  | 'map'
  | 'compass'
  | 'guardian_crest'
  | 'hunter_badge';

export interface QuestRewardItem {
  id: string;
  nameThai: string;
  nameEnglish: string;
  descriptionThai: string;
  rarity: 'Common' | 'Rare' | 'Epic';
  iconType: QuestItemIconType;
}

export interface QuestRewardSpec {
  xp: number;
  gold: number;
  item: QuestRewardItem;
}

export interface QuestConditionSpec {
  requiredLessonIds?: string[];
  requiredQuizRequirements?: Array<{
    quizId: string;
    minPercent: number;
  }>;
  requiredNpcIds?: NpcId[];
  requiredZoneLabels?: string[];
  requiredMonsterDefeats?: Array<{
    monsterId: MonsterId;
    count: number;
  }>;
}

export interface QuestDefinition {
  id: string;
  titleThai: string;
  titleEnglish: string;
  descriptionThai: string;
  difficulty: QuestDifficulty;
  type: QuestType;
  conditionSummaryThai: string;
  giverNpcId: NpcId;
  prerequisiteQuestIds?: string[];
  conditions: QuestConditionSpec;
  rewards: QuestRewardSpec;
}

export interface QuestChecklistStep {
  id: string;
  labelThai: string;
  done: boolean;
}

export interface QuestEvaluationResult {
  quest: QuestDefinition;
  status: QuestStatus;
  isConditionMet: boolean;
  isLocked?: boolean;
  missingPrerequisiteQuestIds?: string[];
  currentCount: number;
  targetCount: number;
  progressPercent: number;
  checklist: QuestChecklistStep[];
}

export interface QuestClaimHistoryItem {
  claimId: string;
  questId: string;
  questTitleThai: string;
  questType: QuestType;
  xpEarned: number;
  goldEarned: number;
  itemId: string;
  itemNameThai: string;
  claimedAt: string;
}

export interface QuestInventoryEntry {
  item: QuestRewardItem;
  quantity: number;
  acquiredFromQuestId: string;
  acquiredAt: string;
}

export interface QuestSaveData {
  version: 1;
  characterId: string;
  classId: CharacterClassId;
  callsign: string;
  activeQuestIds: string[];
  claimedQuestIds: string[];
  goldCoins: number;
  inventoryItems: QuestInventoryEntry[];
  rewardHistory: QuestClaimHistoryItem[];
  visitedZones: string[];
  visitedZoneIds?: string[];
  totalQuestXpEarned: number;
  updatedAt: string;
}

export type ItemCategory =
  | 'weapon'
  | 'helmet'
  | 'armor'
  | 'boots'
  | 'accessory'
  | 'hp_potion'
  | 'mp_potion'
  | 'material'
  | 'other'
  | 'quest';

export type InventoryCategoryFilter =
  | 'all'
  | 'weapon'
  | 'armor'
  | 'helmet'
  | 'boots'
  | 'accessory'
  | 'consumable'
  | 'material'
  | 'other';

export type EquipCategorySlot =
  | 'weapon'
  | 'armor'
  | 'helmet'
  | 'boots'
  | 'accessory';

export type EquipmentSlotId =
  | 'weapon'
  | 'armor'
  | 'helmet'
  | 'boots'
  | 'accessory1'
  | 'accessory2';

export type ItemRarity = 'Common' | 'Uncommon' | 'Rare' | 'Epic';

export type ItemPixelIconType =
  | 'sword_iron'
  | 'sword_solar'
  | 'staff_arcane'
  | 'staff_celestial'
  | 'bow_wind'
  | 'bow_silver'
  | 'rod_dawn'
  | 'rod_seraph'
  | 'helm_leather'
  | 'helm_knight'
  | 'helm_crown'
  | 'armor_tunic'
  | 'armor_scale'
  | 'armor_robe'
  | 'boots_leather'
  | 'boots_gale'
  | 'ring_stone'
  | 'amulet_brass'
  | 'potion_hp'
  | 'potion_hp_hi'
  | 'potion_mp'
  | 'potion_mp_hi'
  | 'forge_stone'
  | 'star_crystal'
  | QuestItemIconType;

export interface ItemStatBonuses {
  hp: number;
  mp: number;
  atk: number;
  def: number;
}

export interface GameItemDefinition {
  id: string;
  nameThai: string;
  nameEnglish: string;
  iconType: ItemPixelIconType;
  category: ItemCategory;
  equipSlot?: EquipCategorySlot;
  itemLevel?: number;
  allowedClasses?: CharacterClassId[];
  descriptionThai: string;
  rarity: ItemRarity;
  stackable: boolean;
  statBonuses: ItemStatBonuses;
  restoreAmount?: {
    hp?: number;
    mp?: number;
  };
}

export interface InventoryStackEntry {
  itemId: string;
  quantity: number;
  source: 'starter' | 'quest' | 'shop' | 'combat' | 'system';
  acquiredAt: string;
  enhancementLevel?: number;
}

export type EquippedGearMap = Record<EquipmentSlotId, string | null>;

export interface ComputedEquipmentTotals {
  bonusHp: number;
  bonusMp: number;
  bonusAtk: number;
  bonusDef: number;
  skillBonusHp?: number;
  skillBonusMp?: number;
  skillBonusAtk?: number;
  skillBonusDef?: number;
  setBonusHp?: number;
  setBonusMp?: number;
  setBonusAtk?: number;
  setBonusDef?: number;
  maxHp: number;
  maxMp: number;
  atk: number;
  def: number;
}

export interface InventorySaveData {
  version: 1;
  characterId: string;
  classId: CharacterClassId;
  callsign: string;
  items: InventoryStackEntry[];
  equipped: EquippedGearMap;
  grantedQuestRewardIds: string[];
  computedTotals: ComputedEquipmentTotals;
  updatedAt: string;
}

export type InventorySortMode =
  | 'name_asc'
  | 'name_desc'
  | 'level_asc'
  | 'level_desc'
  | 'rarity_asc'
  | 'rarity_desc'
  | 'atk_desc'
  | 'def_desc';

export interface InventoryUiPreferences {
  categoryFilter: InventoryCategoryFilter;
  sortMode: InventorySortMode;
}

export type ShopCategoryId =
  | 'weapon'
  | 'armor'
  | 'helmet'
  | 'boots'
  | 'accessory'
  | 'hp_potion'
  | 'mp_potion'
  | 'material';

export interface ShopListingDefinition {
  itemId: string;
  category: ShopCategoryId;
  buyPrice: number;
  sellPrice: number;
  maxStock: number;
}

export type ShopTransactionType = 'buy' | 'sell';

export interface ShopTransactionRecord {
  txId: string;
  clientTxId: string;
  type: ShopTransactionType;
  itemId: string;
  itemNameThai: string;
  quantity: number;
  unitPrice: number;
  totalGold: number;
  goldDelta: number;
  balanceAfter: number;
  timestamp: string;
}

export interface ShopSaveData {
  version: 1;
  characterId: string;
  classId: CharacterClassId;
  callsign: string;
  stockByItemId: Record<string, number>;
  transactions: ShopTransactionRecord[];
  processedTxIds: string[];
  totalGoldSpentOnPurchases: number;
  totalGoldEarnedFromSales: number;
  updatedAt: string;
}

export interface ShopTradeResult {
  ok: boolean;
  reason?:
    | 'duplicate_tx'
    | 'invalid_item'
    | 'invalid_quantity'
    | 'out_of_stock'
    | 'insufficient_gold'
    | 'already_owned_gear'
    | 'not_owned'
    | 'equipped_item'
    | 'quest_item_locked';
  message: string;
  nextShopSave: ShopSaveData;
  nextInventory: InventorySaveData;
  nextGold: number;
  transaction?: ShopTransactionRecord;
}

export type MonsterId =
  | 'slime'
  | 'goblin'
  | 'wolf'
  | 'skeleton'
  | 'forest_guardian'
  | 'moss_sprite'
  | 'ancient_treant'
  | 'sanctum_sentinel'
  | 'emerald_archon';

export type MonsterDifficulty = 'Easy' | 'Normal' | 'Hard' | 'Boss';

export interface EnemyAttackPattern {
  id: string;
  nameThai: string;
  nameEnglish: string;
  powerMultiplier: number;
  windupMs: number;
  recoveryMs: number;
  critChanceBonus: number;
}

export interface MonsterDefinition {
  id: MonsterId;
  nameThai: string;
  nameEnglish: string;
  titleThai: string;
  difficulty: MonsterDifficulty;
  recommendedLevel: number;
  maxHp: number;
  atk: number;
  def: number;
  expReward: number;
  goldReward: number;
  dropItemId: string;
  fallbackDropItemId?: string;
  materialDrop?: {
    itemId: string;
    quantity: number;
  };
  zoneNameThai: string;
  mapId?: MapId;
  spawnX: number;
  spawnY: number;
  accentHex: string;
  descriptionThai: string;
  attackPatterns: EnemyAttackPattern[];
}

export type CombatSkillEffectType =
  | 'damage'
  | 'heavy_damage'
  | 'defense_stance'
  | 'pierce_damage'
  | 'multi_hit'
  | 'heal_self'
  | 'holy_burst_heal'
  | 'aoe_damage';

export type CombatSkillDelivery =
  | 'melee'
  | 'projectile'
  | 'aoe_self'
  | 'line_pierce'
  | 'lightning'
  | 'heal';

export type CombatVfxType =
  | 'slash'
  | 'whirlwind'
  | 'power_slash'
  | 'fireball'
  | 'ice_shard'
  | 'lightning'
  | 'arrow'
  | 'multi_arrow'
  | 'piercing_arrow'
  | 'holy_light'
  | 'heal'
  | 'holy_nova'
  | 'shield';

export type MonsterStatusEffectType = 'slow' | 'freeze';

export interface MonsterStatusEffectDef {
  type: MonsterStatusEffectType;
  chance: number;
  durationMs: number;
  speedMultiplier: number;
}

export interface CombatSkillDefinition {
  id: string;
  classId: CharacterClassId;
  nameEnglish: string;
  nameThai: string;
  descriptionThai: string;
  mpCost: number;
  cooldownMs: number;
  powerMultiplier: number;
  hitCount: number;
  critChanceBonus: number;
  ignoreDefFraction?: number;
  healHpAmount?: number;
  healHpScalingAtk?: number;
  defenseBuffPercent?: number;
  defenseBuffDurationMs?: number;
  effectType: CombatSkillEffectType;
  accentHex: string;
  isBasicAttack?: boolean;
  delivery?: CombatSkillDelivery;
  vfxType?: CombatVfxType;
  range?: number;
  aoeRadius?: number;
  statusEffect?: MonsterStatusEffectDef;
}

export type BattleStatus = 'fighting' | 'victory' | 'defeat' | 'escaped';

export type EnemyAiPhase = 'idle' | 'walk' | 'telegraph' | 'attack' | 'recovering' | 'dead';

export interface DamageCalculationResult {
  totalDamage: number;
  perHitDamages: number[];
  isCritical: boolean;
  mitigatedByDefense: number;
}

export interface BattleLogEntry {
  id: string;
  actor: 'hero' | 'monster' | 'system';
  messageThai: string;
  timestampMs: number;
}

export interface BattleCompletionRecord {
  battleId: string;
  monsterId: MonsterId;
  monsterNameThai: string;
  outcome: 'victory' | 'defeat' | 'escaped';
  heroLevelAtEnd: number;
  heroHpRemaining: number;
  heroMpRemaining: number;
  expEarned: number;
  goldEarned: number;
  droppedItemId: string | null;
  droppedItemNameThai: string | null;
  bonusMaterialId?: string | null;
  bonusMaterialNameThai?: string | null;
  bonusMaterialQty?: number;
  durationMs: number;
  completedAt: string;
}

export interface CombatSaveData {
  version: 1;
  characterId: string;
  classId: CharacterClassId;
  callsign: string;
  processedBattleIds: string[];
  defeatedCountsByMonsterId: Record<MonsterId, number>;
  totalBattlesWon: number;
  totalBattlesLost: number;
  totalBattlesEscaped: number;
  totalCombatXpEarned: number;
  totalCombatGoldEarned: number;
  battleHistory: BattleCompletionRecord[];
  dungeonSave?: DungeonSaveData;
  updatedAt: string;
}

export interface EnhancementRequirement {
  fromLevel: number;
  toLevel: number;
  successRatePercent: number;
  goldCost: number;
  materials: Array<{
    itemId: string;
    quantity: number;
  }>;
}

export interface EnhancementAttemptRecord {
  attemptId: string;
  clientAttemptId: string;
  itemId: string;
  itemNameThai: string;
  fromLevel: number;
  toLevel: number;
  succeeded: boolean;
  rollPercent: number;
  successRatePercent: number;
  goldSpent: number;
  materialsConsumed: Array<{
    itemId: string;
    itemNameThai: string;
    quantity: number;
  }>;
  timestamp: string;
}

export interface EnhancementSaveData {
  version: 1;
  characterId: string;
  classId: CharacterClassId;
  callsign: string;
  totalAttempts: number;
  totalSuccesses: number;
  totalFailures: number;
  totalGoldSpentOnEnhancement: number;
  processedAttemptIds: string[];
  attempts: EnhancementAttemptRecord[];
  updatedAt: string;
}

export interface EnhancementActionResult {
  ok: boolean;
  outcome: 'success' | 'failure' | 'blocked';
  reason?:
    | 'duplicate_attempt'
    | 'not_equippable'
    | 'not_owned'
    | 'max_level'
    | 'insufficient_gold'
    | 'insufficient_material';
  message: string;
  itemId: string;
  previousLevel: number;
  newLevel: number;
  successRatePercent: number;
  rollPercent: number;
  goldSpent: number;
  materialsConsumed: Array<{
    itemId: string;
    itemNameThai: string;
    quantity: number;
  }>;
  nextEnhancementSave: EnhancementSaveData;
  nextInventory: InventorySaveData;
  nextGold: number;
  attempt?: EnhancementAttemptRecord;
}

// === PHASE 7.1: SKILL TREE SYSTEM ===

export type SkillNodeKind = 'passive' | 'active_upgrade';

export interface SkillTreePassiveBonuses {
  hp: number;
  mp: number;
  atk: number;
  def: number;
}

export interface SkillTreeActiveUpgradePerRank {
  targetSkillId: string;
  powerMultiplierDelta?: number;
  cooldownMsDelta?: number;
  mpCostDelta?: number;
  critChanceBonusDelta?: number;
  healHpAmountDelta?: number;
  healHpScalingAtkDelta?: number;
  ignoreDefFractionDelta?: number;
  defenseBuffPercentDelta?: number;
  defenseBuffDurationMsDelta?: number;
}

export interface SkillTreeNodeDefinition {
  id: string;
  classId: CharacterClassId;
  nameThai: string;
  nameEnglish: string;
  descriptionThai: string;
  kind: SkillNodeKind;
  tier: 1 | 2 | 3;
  lane: 0 | 1;
  maxRank: number;
  requiredLevel: number;
  prerequisiteSkillId?: string;
  accentHex: string;
  passivePerRank?: Partial<SkillTreePassiveBonuses>;
  activeUpgradePerRank?: SkillTreeActiveUpgradePerRank;
}

export interface SkillTreeSaveData {
  version: 1;
  characterId: string;
  classId: CharacterClassId;
  callsign: string;
  ranksBySkillId: Record<string, number>;
  totalResets: number;
  updatedAt: string;
}

export interface SkillTreePointsSummary {
  level: number;
  totalPoints: number;
  spentPoints: number;
  availablePoints: number;
}

export interface SkillUpgradeCheckResult {
  ok: boolean;
  reason?:
    | 'node_not_found'
    | 'max_rank'
    | 'level_locked'
    | 'prerequisite_locked'
    | 'no_points';
  missingPrerequisiteNameThai?: string;
}

// === PHASE 7.2: EQUIPMENT SET BONUSES & CRAFTING SYSTEM ===

export interface EquipmentSetTierBonus {
  requiredPieces: number;
  labelThai: string;
  bonuses: ItemStatBonuses;
}

export interface EquipmentSetDefinition {
  id: string;
  nameThai: string;
  nameEnglish: string;
  descriptionThai: string;
  accentHex: string;
  itemIds: string[];
  tiers: EquipmentSetTierBonus[];
}

export interface ActiveEquipmentSetSummary {
  set: EquipmentSetDefinition;
  equippedCount: number;
  totalPieces: number;
  activeTiers: EquipmentSetTierBonus[];
  nextTier: EquipmentSetTierBonus | null;
  bonus: ItemStatBonuses;
}

export interface ComputedSetBonusResult {
  activeSets: ActiveEquipmentSetSummary[];
  totalBonus: ItemStatBonuses;
}

export type CraftingCategory = 'consumable' | 'equipment' | 'accessory';

export interface CraftingMaterialCost {
  itemId: string;
  quantity: number;
}

export interface CraftingRecipeDefinition {
  id: string;
  nameThai: string;
  nameEnglish: string;
  category: CraftingCategory;
  outputItemId: string;
  outputQuantity: number;
  goldCost: number;
  materials: CraftingMaterialCost[];
  descriptionThai: string;
  accentHex: string;
}

export interface CraftingRecord {
  recipeId: string;
  clientTxId: string;
  outputItemId: string;
  outputItemNameThai: string;
  outputQuantity: number;
  goldSpent: number;
  materialsConsumed: Array<{
    itemId: string;
    itemNameThai: string;
    quantity: number;
  }>;
  craftedAt: string;
}

export interface CraftingSaveData {
  version: 1;
  characterId: string;
  classId: CharacterClassId;
  callsign: string;
  totalCrafts: number;
  totalGoldSpentOnCrafting: number;
  processedTxIds: string[];
  history: CraftingRecord[];
  updatedAt: string;
}

export interface CraftingActionResult {
  ok: boolean;
  reason?:
    | 'recipe_not_found'
    | 'duplicate_tx'
    | 'insufficient_gold'
    | 'insufficient_material'
    | 'bag_full';
  message: string;
  nextCraftingSave: CraftingSaveData;
  nextInventory: InventorySaveData;
  nextGold: number;
  record?: CraftingRecord;
}

