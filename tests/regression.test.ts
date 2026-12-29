import assert from 'node:assert/strict';

// Install deterministic in-memory localStorage mock before importing storage helpers.
class MemoryStorage implements Storage {
  private readonly store = new Map<string, string>();

  get length(): number {
    return this.store.size;
  }

  clear(): void {
    this.store.clear();
  }

  getItem(key: string): string | null {
    return this.store.has(key) ? (this.store.get(key) ?? null) : null;
  }

  key(index: number): string | null {
    return Array.from(this.store.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }

  setItem(key: string, value: string): void {
    this.store.set(key, String(value));
  }
}

const memoryStorage = new MemoryStorage();
Object.defineProperty(globalThis, 'localStorage', {
  value: memoryStorage,
  configurable: true,
});
Object.defineProperty(globalThis, 'window', {
  value: {
    localStorage: memoryStorage,
  },
  configurable: true,
});

import {computeEquipmentSetBonuses} from '../src/data/equipmentSetData';
import {
  computeInventoryBagMetrics,
  INVENTORY_BAG_CAPACITY,
  ITEM_CATALOG,
} from '../src/data/itemData';
import {getQuizById} from '../src/data/quizData';
import {
  computeSkillTreePassiveBonuses,
  computeTotalSkillPoints,
} from '../src/data/skillTreeData';
import type {
  CharacterClassId,
  InventoryStackEntry,
  SavedCharacterRecord,
} from '../src/types/rpg';
import {
  computeCharacterProgression,
  computeEffectiveCharacterStats,
} from '../src/utils/characterProgression';
import {
  buildLearningAnalyticsReport,
  classifyMasteryAccuracy,
  getAdaptiveReviewQuestionsForQuiz,
} from '../src/utils/learningAnalytics';
import {
  acceptQuestAndSave,
  buyShopItemAndSave,
  claimQuestRewardAndSave,
  completeLessonAndSave,
  computePlayerGold,
  craftRecipeAndSave,
  createDefaultCombatSave,
  createDefaultCraftingSave,
  createDefaultEnhancementSave,
  createDefaultInventorySave,
  createDefaultLearningProgress,
  createDefaultQuestSave,
  createDefaultQuizSave,
  createDefaultShopSave,
  createDefaultSkillTreeSave,
  createDefaultWorldSave,
  loadInventorySaveState,
  loadLearningProgress,
  loadQuizSaveState,
  loadUnifiedPlayerSnapshot,
  recordBattleOutcomeAndSave,
  recordQuizAttemptAndSave,
  saveCraftingSaveState,
  saveInventorySaveState,
  saveQuestSaveState,
  saveSkillTreeSaveState,
  upgradeSkillNodeAndSave,
} from '../src/utils/storage';

const KNOWN_STORAGE_KEYS = new Set<string>([
  'eduspace_rpg_phase1_profile_v1',
  'eduspace_rpg_character_v2',
  'eduspace_rpg_active_view_v2',
  'eduspace_rpg_world_v3',
  'eduspace_rpg_world_save_v1',
  'eduspace_rpg_minimap_open_v1',
  'eduspace_rpg_phase1_sfx_v1',
  'eduspace_rpg_learning_v1',
  'eduspace_rpg_quiz_v1',
  'eduspace_rpg_quest_v1',
  'eduspace_rpg_inventory_v1',
  'eduspace_rpg_inventory_ui_prefs_v1',
  'eduspace_rpg_shop_v1',
  'eduspace_rpg_combat_v1',
  'eduspace_rpg_enhancement_v1',
  'eduspace_rpg_skill_tree_v1',
  'eduspace_rpg_crafting_v1',
]);

function makeCharacter(
  classId: CharacterClassId = 'mage',
  characterId: string = 'test-hero-01',
): SavedCharacterRecord {
  return {
    characterId,
    callsign: 'HeroQA',
    classId,
    englishName: classId === 'mage' ? 'Arcane Mage' : 'Iron Warrior',
    thaiTitle: classId === 'mage' ? 'จอมเวท' : 'นักรบ',
    level: 1,
    xp: 0,
    stats:
      classId === 'mage'
        ? {hp: 90, mp: 100, atk: 22, def: 8}
        : {hp: 130, mp: 50, atk: 18, def: 14},
    classSkillName: classId === 'mage' ? 'Fireball' : 'Power Strike',
    confirmedAt: '2026-01-01T00:00:00.000Z',
    readyForWorld: true,
  };
}

function resetStorage(): void {
  memoryStorage.clear();
}

function assertOnlyKnownStorageKeys(): void {
  for (let i = 0; i < memoryStorage.length; i++) {
    const key = memoryStorage.key(i);
    assert.ok(key !== null, 'storage key must not be null');
    assert.ok(
      KNOWN_STORAGE_KEYS.has(key),
      `Unexpected localStorage key created: ${key}`,
    );
  }
}

let passed = 0;
let failed = 0;
const failures: Array<{name: string; error: unknown}> = [];

function runTest(name: string, fn: () => void): void {
  resetStorage();
  try {
    fn();
    assertOnlyKnownStorageKeys();
    passed += 1;
    console.log(`PASS  ${name}`);
  } catch (error) {
    failed += 1;
    failures.push({name, error});
    console.error(`FAIL  ${name}`);
    console.error(error);
  }
}

// ---------------------------------------------------------------------------
// 1. Legacy save compatibility (version: 1, no fabricated historical data)
// ---------------------------------------------------------------------------
runTest('Legacy learning & quiz v1 saves load cleanly without fabricated stats', () => {
  const hero = makeCharacter('mage');

  // Seed legacy v1 saves missing Phase 8 fields (lessonCompletedAtById, questionStatsById, attempt.mode/questionResults)
  memoryStorage.setItem(
    'eduspace_rpg_learning_v1',
    JSON.stringify({
      version: 1,
      characterId: hero.characterId,
      classId: hero.classId,
      callsign: hero.callsign,
      completedLessonIds: ['math-01'],
      earnedLearningXp: 25,
      lastSelectedSubjectId: 'mathematics',
      updatedAt: '2026-01-01T00:00:00.000Z',
    }),
  );

  memoryStorage.setItem(
    'eduspace_rpg_quiz_v1',
    JSON.stringify({
      version: 1,
      characterId: hero.characterId,
      classId: hero.classId,
      callsign: hero.callsign,
      resultsByQuizId: {
        'quiz-math-01': {
          quizId: 'quiz-math-01',
          subjectId: 'mathematics',
          bestScore: 3,
          maxScore: 5,
          bestPercent: 60,
          attempts: 1,
          xpAwarded: 30,
          claimedExp: true,
          lastCompletedAt: '2026-01-01T00:00:00.000Z',
        },
      },
      claimedExpQuizIds: ['quiz-math-01'],
      attemptHistory: [
        {
          attemptId: 'legacy-att-1',
          quizId: 'quiz-math-01',
          subjectId: 'mathematics',
          score: 3,
          maxScore: 5,
          percent: 60,
          correctCount: 3,
          wrongCount: 2,
          xpEarnedThisAttempt: 30,
          completedAt: '2026-01-01T00:00:00.000Z',
        },
      ],
      totalQuizXpEarned: 30,
      updatedAt: '2026-01-01T00:00:00.000Z',
    }),
  );

  const learning = loadLearningProgress(hero);
  assert.equal(learning.version, 1);
  assert.deepEqual(learning.completedLessonIds, ['math-01']);

  const quiz = loadQuizSaveState(hero);
  assert.equal(quiz.version, 1);
  assert.equal(quiz.totalQuizXpEarned, 30);
  assert.equal(Object.keys(quiz.questionStatsById ?? {}).length, 0);

  const report = buildLearningAnalyticsReport({
    learningProgress: learning,
    quizSave: quiz,
  });
  assert.equal(report.hasQuestionLevelData, false);
  assert.equal(report.overallStatus, 'no_data');
  assert.equal(report.overallStatusLabelThai, 'ยังไม่มีข้อมูลรายข้อ');
  assert.equal(report.totalQuestionAttempts, 0);
});

runTest('Legacy 5-slot inventory save migrates accessory -> accessory1 safely', () => {
  const hero = makeCharacter('warrior');
  memoryStorage.setItem(
    'eduspace_rpg_inventory_v1',
    JSON.stringify({
      version: 1,
      characterId: hero.characterId,
      classId: hero.classId,
      callsign: hero.callsign,
      items: [
        {
          itemId: 'eq-acc-01',
          quantity: 1,
          source: 'system',
          acquiredAt: '2026-01-01T00:00:00.000Z',
        },
      ],
      equipped: {
        weapon: null,
        armor: null,
        helmet: null,
        boots: null,
        accessory: 'eq-acc-01',
      },
      syncedQuestIds: [],
      updatedAt: '2026-01-01T00:00:00.000Z',
    }),
  );

  const inv = loadInventorySaveState(hero, 0);
  assert.equal(inv.version, 1);
  assert.equal(inv.equipped.accessory1, 'eq-acc-01');
  assert.equal(inv.equipped.accessory2, null);
});

// ---------------------------------------------------------------------------
// 2. Duplicate reward prevention (lesson, quiz, quest, battle, shop, craft)
// ---------------------------------------------------------------------------
runTest('Lesson completion grants EXP strictly once', () => {
  const hero = makeCharacter('mage');
  const start = createDefaultLearningProgress(hero);
  const first = completeLessonAndSave(hero, start, 'math-01');
  assert.equal(first.completedNow, true);
  assert.ok(first.xpEarned > 0);
  assert.ok(first.nextProgress.lessonCompletedAtById?.['math-01']);

  const second = completeLessonAndSave(hero, first.nextProgress, 'math-01');
  assert.equal(second.completedNow, false);
  assert.equal(second.alreadyCompleted, true);
  assert.equal(second.xpEarned, 0);
  assert.equal(
    second.nextProgress.earnedLearningXp,
    first.nextProgress.earnedLearningXp,
  );
});

runTest('Quest reward claim requires acceptance + condition and blocks duplicate claims', () => {
  const hero = makeCharacter('mage');
  const learning0 = createDefaultLearningProgress(hero);
  const quiz = createDefaultQuizSave(hero);
  const world = createDefaultWorldSave(hero, {x: 100, y: 100, direction: 'down'});
  let quest = createDefaultQuestSave(hero);

  // Not accepted yet
  const beforeAccept = claimQuestRewardAndSave(
    hero,
    quest,
    'quest-learn-01',
    learning0,
    quiz,
    world,
  );
  assert.equal(beforeAccept.claimedNow, false);
  assert.equal(beforeAccept.reason, 'not_accepted');

  // Accepted, condition not met yet
  quest = acceptQuestAndSave(hero, quest, 'quest-learn-01').nextSave;
  const beforeComplete = claimQuestRewardAndSave(
    hero,
    quest,
    'quest-learn-01',
    learning0,
    quiz,
    world,
  );
  assert.equal(beforeComplete.claimedNow, false);
  assert.equal(beforeComplete.reason, 'condition_not_met');

  // Complete math-01 and claim
  const learning1 = completeLessonAndSave(hero, learning0, 'math-01').nextProgress;
  const claimed = claimQuestRewardAndSave(
    hero,
    quest,
    'quest-learn-01',
    learning1,
    quiz,
    world,
  );
  assert.equal(claimed.claimedNow, true);
  assert.equal(claimed.xpEarned, 40);
  assert.equal(claimed.goldEarned, 50);

  // Duplicate claim blocked
  const dup = claimQuestRewardAndSave(
    hero,
    claimed.nextSave,
    'quest-learn-01',
    learning1,
    quiz,
    world,
  );
  assert.equal(dup.claimedNow, false);
  assert.equal(dup.reason, 'already_claimed');
  assert.equal(dup.xpEarned, 0);
  assert.equal(dup.goldEarned, 0);
});

runTest('Battle outcome blocks duplicate battleId and awards zero on defeat/escape', () => {
  const hero = makeCharacter('warrior');
  const combat = createDefaultCombatSave(hero);
  const inv = createDefaultInventorySave(hero, 0);
  const world = createDefaultWorldSave(hero, {x: 100, y: 100, direction: 'down'});
  const learning = createDefaultLearningProgress(hero);
  const quiz = createDefaultQuizSave(hero);
  const quest = createDefaultQuestSave(hero);

  const win = recordBattleOutcomeAndSave({
    character: hero,
    battleId: 'battle-dup-test-1',
    monsterId: 'slime',
    outcome: 'victory',
    heroHpRemaining: 100,
    heroMpRemaining: 40,
    durationMs: 4000,
    currentCombatSave: combat,
    currentInventory: inv,
    currentWorldSave: world,
    currentLearningProgress: learning,
    currentQuizSave: quiz,
    currentQuestSave: quest,
  });
  assert.equal(win.recordedNow, true);
  assert.ok(win.expEarned > 0);
  assert.ok(win.goldEarned > 0);

  const dup = recordBattleOutcomeAndSave({
    character: hero,
    battleId: 'battle-dup-test-1',
    monsterId: 'slime',
    outcome: 'victory',
    heroHpRemaining: 100,
    heroMpRemaining: 40,
    durationMs: 4000,
    currentCombatSave: win.nextCombatSave,
    currentInventory: win.nextInventory,
    currentWorldSave: win.nextWorldSave,
    currentLearningProgress: learning,
    currentQuizSave: quiz,
    currentQuestSave: quest,
  });
  assert.equal(dup.recordedNow, false);
  assert.equal(dup.duplicateBlocked, true);
  assert.equal(dup.expEarned, 0);
  assert.equal(dup.goldEarned, 0);

  const defeat = recordBattleOutcomeAndSave({
    character: hero,
    battleId: 'battle-defeat-test-2',
    monsterId: 'slime',
    outcome: 'defeat',
    heroHpRemaining: 0,
    heroMpRemaining: 0,
    durationMs: 2500,
    currentCombatSave: dup.nextCombatSave,
    currentInventory: dup.nextInventory,
    currentWorldSave: dup.nextWorldSave,
    currentLearningProgress: learning,
    currentQuizSave: quiz,
    currentQuestSave: quest,
  });
  assert.equal(defeat.expEarned, 0);
  assert.equal(defeat.goldEarned, 0);
  assert.equal(defeat.droppedItemId, null);
});

runTest('Shop purchase blocks duplicate clientTxId', () => {
  const hero = makeCharacter('mage');
  const quest = saveQuestSaveState(
    {
      ...createDefaultQuestSave(hero),
      goldCoins: 500,
    },
    hero,
  );
  const shop = createDefaultShopSave(hero);
  const inv = createDefaultInventorySave(hero, 0);

  const buy1 = buyShopItemAndSave(
    hero,
    quest,
    shop,
    inv,
    'pot-hp-small',
    1,
    'shop-tx-001',
    0,
  );
  assert.equal(buy1.ok, true);
  assert.ok(buy1.nextGold < 500);

  const buyDup = buyShopItemAndSave(
    hero,
    quest,
    buy1.nextShopSave,
    buy1.nextInventory,
    'pot-hp-small',
    1,
    'shop-tx-001',
    0,
  );
  assert.equal(buyDup.ok, false);
  assert.equal(buyDup.reason, 'duplicate_tx');
  assert.equal(buyDup.nextGold, buy1.nextGold);
});

// ---------------------------------------------------------------------------
// 3. Centralized Character Stat Calculation & H1 consistency
// ---------------------------------------------------------------------------
runTest('H1: Skill Tree passive bonuses apply consistently across inventory & snapshot', () => {
  const hero = makeCharacter('mage');
  assert.equal(computeTotalSkillPoints(5), 4);

  const progLv5 = computeCharacterProgression('mage', 200);
  assert.ok(progLv5.level >= 2, 'mage at 200 XP should be above level 1');

  let skillSave = createDefaultSkillTreeSave(hero);
  const up = upgradeSkillNodeAndSave({
    character: hero,
    currentSave: skillSave,
    nodeId: 'mag-mana-flow',
    heroLevel: progLv5.level,
  });
  assert.equal(up.ok, true);
  skillSave = saveSkillTreeSaveState(up.nextSave, hero);

  const skillBonuses = computeSkillTreePassiveBonuses(
    hero.classId,
    skillSave.ranksBySkillId,
  );
  assert.equal(skillBonuses.mp, 22);
  assert.equal(skillBonuses.def, 3);

  const inv = loadInventorySaveState(hero, 200);
  const direct = computeEffectiveCharacterStats(
    hero.classId,
    200,
    inv.equipped,
    inv.items,
    skillBonuses,
  );
  const snapshot = loadUnifiedPlayerSnapshot(hero, {x: 100, y: 100, direction: 'down'});

  assert.equal(inv.computedTotals?.skillBonusMp, 22);
  assert.equal(inv.computedTotals?.skillBonusDef, 3);
  assert.equal(inv.computedTotals?.maxMp, direct.totals.maxMp);
  assert.equal(inv.computedTotals?.def, direct.totals.def);

  // Confirm single-application (no double counting)
  const withoutSkill = computeEffectiveCharacterStats(
    hero.classId,
    200,
    inv.equipped,
    inv.items,
    null,
  );
  assert.equal(direct.totals.maxMp - withoutSkill.totals.maxMp, 22);
  assert.equal(direct.totals.def - withoutSkill.totals.def, 3);
  assert.equal(snapshot.effectiveStats.totals.skillBonusMp, 22);
  assert.equal(snapshot.effectiveStats.totals.skillBonusDef, 3);
});

// ---------------------------------------------------------------------------
// 4. H2: Crafting inventory capacity & duplicate_tx protection
// ---------------------------------------------------------------------------
runTest('H2: Crafting returns bag_full at 30/30 without consuming materials or Gold', () => {
  const hero = makeCharacter('warrior');
  const quest = saveQuestSaveState(
    {
      ...createDefaultQuestSave(hero),
      goldCoins: 1000,
    },
    hero,
  );
  const shop = createDefaultShopSave(hero);
  const crafting = createDefaultCraftingSave(hero);
  const enhancement = createDefaultEnhancementSave(hero);

  // Build 30 distinct unequipped items INCLUDING craft materials (> required so slots stay occupied)
  // Recipe 'craft-pot-hp-medium' consumes 2x pot-hp-small + 1x mat-forge-stone and outputs pot-hp-medium
  const fillerIds = ITEM_CATALOG.map((item) => item.id).filter(
    (id) =>
      id !== 'pot-hp-medium' &&
      id !== 'pot-hp-small' &&
      id !== 'mat-forge-stone',
  );
  const fullItems: InventoryStackEntry[] = [
    {itemId: 'pot-hp-small', quantity: 5, source: 'system', acquiredAt: '2026-01-01T00:00:00.000Z'},
    {itemId: 'mat-forge-stone', quantity: 5, source: 'system', acquiredAt: '2026-01-01T00:00:00.000Z'},
    ...fillerIds.slice(0, INVENTORY_BAG_CAPACITY - 2).map((itemId) => ({
      itemId,
      quantity: 1,
      source: 'system' as const,
      acquiredAt: '2026-01-01T00:00:00.000Z',
    })),
  ];

  const emptyEquipped = {
    weapon: null,
    armor: null,
    helmet: null,
    boots: null,
    accessory1: null,
    accessory2: null,
  };
  const inv = saveInventorySaveState(
    {
      ...createDefaultInventorySave(hero, 0),
      items: fullItems,
      equipped: emptyEquipped,
    },
    hero,
    0,
  );
  assert.equal(
    computeInventoryBagMetrics(inv.items, inv.equipped, INVENTORY_BAG_CAPACITY)
      .usedSlots,
    INVENTORY_BAG_CAPACITY,
  );

  // Attempt to craft a new item (pot-hp-medium not yet in bag) -> must return bag_full
  const blocked = craftRecipeAndSave({
    character: hero,
    recipeId: 'craft-pot-hp-medium',
    clientTxId: 'craft-bagfull-1',
    questSave: quest,
    shopSave: shop,
    enhancementSave: enhancement,
    currentCraftingSave: crafting,
    currentInventory: inv,
    totalXp: 0,
  });
  assert.equal(blocked.ok, false);
  assert.equal(blocked.reason, 'bag_full');
  assert.equal(blocked.nextGold, 1000);
  assert.equal(
    blocked.nextInventory.items.find((i) => i.itemId === 'pot-hp-small')?.quantity,
    5,
  );
  assert.equal(
    blocked.nextInventory.items.find((i) => i.itemId === 'mat-forge-stone')?.quantity,
    5,
  );
  assert.equal(blocked.nextCraftingSave.totalCrafts, 0);

  // If pot-hp-small has exactly 2, consuming it frees 1 slot so crafting succeeds at 30/30
  const invExactMat = saveInventorySaveState(
    {
      ...inv,
      items: inv.items.map((item) =>
        item.itemId === 'pot-hp-small' ? {...item, quantity: 2} : item,
      ),
    },
    hero,
    0,
  );
  const freedCraft = craftRecipeAndSave({
    character: hero,
    recipeId: 'craft-pot-hp-medium',
    clientTxId: 'craft-freed-slot-1',
    questSave: quest,
    shopSave: shop,
    enhancementSave: enhancement,
    currentCraftingSave: blocked.nextCraftingSave,
    currentInventory: invExactMat,
    totalXp: 0,
  });
  assert.equal(freedCraft.ok, true);
  assert.equal(freedCraft.nextGold, 970);
  assert.equal(
    freedCraft.nextInventory.items.find((i) => i.itemId === 'pot-hp-medium')?.quantity,
    1,
  );

  // Duplicate crafting tx blocked
  const dupCraft = craftRecipeAndSave({
    character: hero,
    recipeId: 'craft-pot-hp-medium',
    clientTxId: 'craft-freed-slot-1',
    questSave: quest,
    shopSave: shop,
    enhancementSave: enhancement,
    currentCraftingSave: freedCraft.nextCraftingSave,
    currentInventory: freedCraft.nextInventory,
    totalXp: 0,
  });
  assert.equal(dupCraft.ok, false);
  assert.equal(dupCraft.reason, 'duplicate_tx');
  assert.equal(dupCraft.nextGold, 970);
});

// ---------------------------------------------------------------------------
// 5. H3: Equipment Set Validation
// ---------------------------------------------------------------------------
runTest('H3: Equipment Set validates slot compatibility, class compatibility, and deduplication', () => {
  // Valid 2-piece Traveler Set
  const valid = computeEquipmentSetBonuses(
    {
      weapon: null,
      helmet: 'eq-helm-01',
      armor: 'eq-arm-01',
      boots: null,
      accessory1: null,
      accessory2: null,
    },
    'warrior',
  );
  assert.equal(valid.activeSets.length, 1);
  assert.equal(valid.activeSets[0].equippedCount, 2);
  assert.deepEqual(valid.totalBonus, {hp: 18, mp: 8, atk: 4, def: 4});

  // Duplicate itemId across two slots counts as 1 piece (no tier bonus)
  const dup = computeEquipmentSetBonuses(
    {
      weapon: null,
      helmet: 'eq-helm-01',
      armor: 'eq-helm-01', // wrong slot AND duplicate itemId
      boots: null,
      accessory1: null,
      accessory2: null,
    },
    'warrior',
  );
  assert.equal(dup.activeSets.length, 1);
  assert.equal(dup.activeSets[0].equippedCount, 1);
  assert.deepEqual(dup.totalBonus, {hp: 0, mp: 0, atk: 0, def: 0});

  // Wrong slot only (boots item placed in helmet, helmet placed in boots)
  const wrongSlot = computeEquipmentSetBonuses(
    {
      weapon: null,
      helmet: 'eq-boot-01',
      armor: null,
      boots: 'eq-helm-01',
      accessory1: null,
      accessory2: null,
    },
    'warrior',
  );
  assert.equal(wrongSlot.activeSets.length, 0);
  assert.deepEqual(wrongSlot.totalBonus, {hp: 0, mp: 0, atk: 0, def: 0});
});

// ---------------------------------------------------------------------------
// 6. M2: computePlayerGold purity (no hidden localStorage read)
// ---------------------------------------------------------------------------
runTest('M2: computePlayerGold is pure and ignores hidden localStorage crafting data when omitted', () => {
  const hero = makeCharacter('mage');
  const quest = {...createDefaultQuestSave(hero), goldCoins: 500};
  const shop = createDefaultShopSave(hero);
  const combat = createDefaultCombatSave(hero);
  const enh = createDefaultEnhancementSave(hero);
  const crafting = saveCraftingSaveState(
    {
      ...createDefaultCraftingSave(hero),
      totalCrafts: 1,
      totalGoldSpentOnCrafting: 120,
    },
    hero,
  );

  // Without passing craftingSave, pure helper MUST NOT read localStorage
  assert.equal(computePlayerGold(quest, shop, combat, enh), 500);
  // Passing craftingSave explicitly deducts the exact crafting Gold spent
  assert.equal(computePlayerGold(quest, shop, combat, enh, crafting), 380);
});

// ---------------------------------------------------------------------------
// 7. Phase 8: Question-level records, thresholds, recommendations, Adaptive Review
// ---------------------------------------------------------------------------
runTest('Phase 8: Weakness analysis thresholds, priority recommendations & zero-EXP Adaptive Review', () => {
  assert.equal(classifyMasteryAccuracy(null, 0), 'no_data');
  assert.equal(classifyMasteryAccuracy(59, 5), 'needs_review');
  assert.equal(classifyMasteryAccuracy(60, 5), 'improving');
  assert.equal(classifyMasteryAccuracy(79, 5), 'improving');
  assert.equal(classifyMasteryAccuracy(80, 5), 'mastered');

  const hero = makeCharacter('mage');
  const quizDef = getQuizById('quiz-math-01');
  assert.ok(quizDef, 'quiz-math-01 must exist');

  // Build real submitted answers: first 2 correct, rest wrong (40% -> needs_review)
  const submitted: Record<string, number> = {};
  quizDef.questions.forEach((q, idx) => {
    submitted[q.id] = idx < 2 ? q.correctIndex : (q.correctIndex + 1) % 4;
  });

  // First attempt in standard mode (tampered correctCount=999 must be ignored in favor of real answers)
  const startQuiz = createDefaultQuizSave(hero);
  const stdRes = recordQuizAttemptAndSave(hero, startQuiz, quizDef, 999, {
    mode: 'standard',
    submittedAnswers: submitted,
  });
  assert.equal(stdRes.attempt.mode, 'standard');
  assert.equal(stdRes.attempt.score, 2);
  assert.equal(stdRes.attempt.questionResults?.length, quizDef.questions.length);

  // Adaptive Review on missed questions MUST grant 0 EXP and preserve rewardClaimed state
  const missed = getAdaptiveReviewQuestionsForQuiz(
    quizDef,
    stdRes.nextSave.questionStatsById,
  );
  assert.equal(missed.length, quizDef.questions.length - 2);

  const reviewAnswers: Record<string, number> = {};
  missed.forEach((q) => {
    reviewAnswers[q.id] = q.correctIndex;
  });
  const reviewRes = recordQuizAttemptAndSave(
    hero,
    stdRes.nextSave,
    quizDef,
    missed.length,
    {
      mode: 'adaptive_review',
      targetQuestionIds: missed.map((q) => q.id),
      submittedAnswers: reviewAnswers,
    },
  );
  assert.equal(reviewRes.attempt.mode, 'adaptive_review');
  assert.equal(reviewRes.xpEarnedThisAttempt, 0);
  assert.equal(
    reviewRes.nextSave.totalQuizXpEarned,
    stdRes.nextSave.totalQuizXpEarned,
  );

  // Adaptive Review on an UNCLAIMED quiz must ALSO grant 0 EXP and leave rewardClaimed=false
  const unclaimedQuizDef = getQuizById('quiz-science-01');
  assert.ok(unclaimedQuizDef, 'quiz-science-01 must exist');
  const unclaimedReviewAnswers: Record<string, number> = {
    [unclaimedQuizDef.questions[0].id]: unclaimedQuizDef.questions[0].correctIndex,
  };
  const unclaimedReview = recordQuizAttemptAndSave(
    hero,
    reviewRes.nextSave,
    unclaimedQuizDef,
    1,
    {
      mode: 'adaptive_review',
      targetQuestionIds: [unclaimedQuizDef.questions[0].id],
      submittedAnswers: unclaimedReviewAnswers,
    },
  );
  assert.equal(unclaimedReview.xpEarnedThisAttempt, 0);
  assert.equal(
    unclaimedReview.nextSave.claimedExpQuizIds.includes('quiz-science-01'),
    false,
  );

  // Verify personalized recommendation strict priority order (1 -> 2 -> 3 -> 4) and Thai explanations
  const questSave = acceptQuestAndSave(
    hero,
    createDefaultQuestSave(hero),
    'quest-learn-01',
  ).nextSave;
  const report = buildLearningAnalyticsReport({
    learningProgress: createDefaultLearningProgress(hero),
    quizSave: stdRes.nextSave,
    questSave,
    worldSave: createDefaultWorldSave(hero, {x: 100, y: 100, direction: 'down'}),
  });
  assert.equal(report.hasQuestionLevelData, true);
  assert.ok(report.recommendations.length > 0);
  assert.equal(report.recommendations[0].priority, 1);
  assert.equal(report.recommendations[0].kind, 'quest_learning');

  for (let i = 1; i < report.recommendations.length; i++) {
    assert.ok(
      report.recommendations[i].priority >= report.recommendations[i - 1].priority,
      'Recommendations must stay sorted by priority 1 -> 2 -> 3 -> 4',
    );
  }
  for (const rec of report.recommendations) {
    assert.ok(rec.reasonThai.trim().length > 0, 'Every recommendation needs a Thai reason');
  }
});

console.log(`\nRegression Summary: ${passed} passed, ${failed} failed`);
if (failed > 0) {
  process.exitCode = 1;
}
