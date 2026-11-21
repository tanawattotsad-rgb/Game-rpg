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
  | 'shop';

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

export interface WorldPositionState {
  x: number;
  y: number;
  direction: Direction;
}

export type NpcId = 'elder' | 'merchant' | 'scholar' | 'questmaster';

export interface NpcDefinition {
  id: NpcId;
  name: string;
  englishLabel: string;
  role: string;
  accentHex: string;
  x: number;
  y: number;
  facing: Direction;
  dialogueLines: string[];
}

export interface WorldSaveData {
  version: 1;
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
  totalQuizXpEarned: number;
  updatedAt: string;
}

export type QuestType = 'learning' | 'quiz' | 'exploration';

export type QuestDifficulty = 'Easy' | 'Normal' | 'Hard';

export type QuestStatus = 'available' | 'active' | 'completed' | 'claimed';

export type QuestItemIconType =
  | 'crest'
  | 'flask'
  | 'tome'
  | 'rune'
  | 'core'
  | 'map'
  | 'compass';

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
  | 'quest';

export type EquipmentSlotId =
  | 'weapon'
  | 'helmet'
  | 'armor'
  | 'boots'
  | 'accessory';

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
  equipSlot?: EquipmentSlotId;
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
  source: 'starter' | 'quest' | 'shop' | 'system';
  acquiredAt: string;
}

export type EquippedGearMap = Record<EquipmentSlotId, string | null>;

export interface ComputedEquipmentTotals {
  bonusHp: number;
  bonusMp: number;
  bonusAtk: number;
  bonusDef: number;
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

export type InventorySortMode = 'default' | 'rarity' | 'name' | 'quantity';

export type ShopCategoryId =
  | 'weapon'
  | 'armor'
  | 'helmet'
  | 'boots'
  | 'accessory'
  | 'hp_potion'
  | 'mp_potion';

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

