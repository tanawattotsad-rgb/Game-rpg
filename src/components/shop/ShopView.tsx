import {
  AlertTriangle,
  ArrowLeft,
  Backpack,
  CheckCircle2,
  Coins,
  History,
  Lock,
  Minus,
  Plus,
  ScrollText,
  Shield,
  ShoppingBag,
  Store,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {
  formatEnhancedItemName,
  getEnhancementTierStyle,
} from '../../data/enhancementData';
import {
  formatAllowedClassesThai,
  getItemDefinition,
  isItemCompatibleWithClass,
  ITEM_CATEGORY_LABELS,
  RARITY_STYLES,
} from '../../data/itemData';
import {CHARACTER_CLASSES} from '../../data/landingData';
import {
  getItemSellPrice,
  SHOP_CATEGORIES,
  SHOP_LISTINGS,
} from '../../data/shopData';
import {canOccupyPosition, INITIAL_WORLD_POSITION} from '../../data/worldMapData';
import type {
  GameItemDefinition,
  InventorySaveData,
  InventoryStackEntry,
  QuestSaveData,
  SavedCharacterRecord,
  ShopCategoryId,
  ShopListingDefinition,
  ShopSaveData,
} from '../../types/rpg';
import {
  buyShopItemAndSave,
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
  loadWorldSaveState,
  sellShopItemAndSave,
  syncQuestRewardsToInventory,
} from '../../utils/storage';
import {PixelImage} from '../PixelArtIcons';
import {ItemPixelSprite} from '../inventory/ItemPixelSprite';
import {PixelCoinIcon} from '../quest/QuestIconSprite';
import {getRarityCardClass} from '../ui/PixelUi';

type ShopTab = 'buy' | 'sell' | 'history';

interface ShopViewProps {
  character: SavedCharacterRecord;
  onBackToWorld: () => void;
  onOpenInventory: () => void;
  onOpenQuestBoard: () => void;
  onOpenBlacksmith?: () => void;
  onPlayClick: () => void;
  onPlaySuccess?: () => void;
  onPlayError?: () => void;
}

function generateClientTxId(prefix: 'buy' | 'sell', itemId: string): string {
  return `${prefix}-${itemId}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function formatStatSummary(def: GameItemDefinition): string[] {
  const list: string[] = [];
  if (def.statBonuses.hp > 0) list.push(`+${def.statBonuses.hp} HP`);
  if (def.statBonuses.mp > 0) list.push(`+${def.statBonuses.mp} MP`);
  if (def.statBonuses.atk > 0) list.push(`+${def.statBonuses.atk} ATK`);
  if (def.statBonuses.def > 0) list.push(`+${def.statBonuses.def} DEF`);
  if (def.restoreAmount?.hp) list.push(`ฟื้นฟู +${def.restoreAmount.hp} HP`);
  if (def.restoreAmount?.mp) list.push(`ฟื้นฟู +${def.restoreAmount.mp} MP`);
  return list;
}

export function ShopView({
  character,
  onBackToWorld,
  onOpenInventory,
  onOpenQuestBoard,
  onOpenBlacksmith,
  onPlayClick,
  onPlaySuccess,
  onPlayError,
}: ShopViewProps) {
  const [questSave, setQuestSave] = useState<QuestSaveData>(() =>
    loadQuestSaveState(character),
  );
  const [shopSave, setShopSave] = useState<ShopSaveData>(() =>
    loadShopSaveState(character),
  );
  const [combatSave, setCombatSave] = useState(() => loadCombatSaveState(character));
  const [enhancementSave, setEnhancementSave] = useState(() =>
    loadEnhancementSaveState(character),
  );
  const [totalCombinedXp, setTotalCombinedXp] = useState<number>(() => {
    const worldSave = loadWorldSaveState(
      character,
      INITIAL_WORLD_POSITION,
      canOccupyPosition,
    );
    const learn = loadLearningProgress(character);
    const quiz = loadQuizSaveState(character);
    const quest = loadQuestSaveState(character);
    const combat = loadCombatSaveState(character);
    return computeCombinedCharacterXp({
      worldXp: worldSave.xp,
      learningXp: learn.earnedLearningXp,
      quizXp: quiz.totalQuizXpEarned,
      questXp: quest.totalQuestXpEarned,
      combatXp: combat.totalCombatXpEarned,
    });
  });

  const [inventorySave, setInventorySave] = useState<InventorySaveData>(() => {
    const worldSave = loadWorldSaveState(
      character,
      INITIAL_WORLD_POSITION,
      canOccupyPosition,
    );
    const learn = loadLearningProgress(character);
    const quiz = loadQuizSaveState(character);
    const quest = loadQuestSaveState(character);
    const combat = loadCombatSaveState(character);
    const xpSum = computeCombinedCharacterXp({
      worldXp: worldSave.xp,
      learningXp: learn.earnedLearningXp,
      quizXp: quiz.totalQuizXpEarned,
      questXp: quest.totalQuestXpEarned,
      combatXp: combat.totalCombatXpEarned,
    });
    const baseInv = loadInventorySaveState(character, xpSum);
    return syncQuestRewardsToInventory(character, baseInv, quest, xpSum).nextInventory;
  });

  const [activeTab, setActiveTab] = useState<ShopTab>('buy');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ShopCategoryId>('all');
  const [selectedBuyItemId, setSelectedBuyItemId] = useState<string>(
    SHOP_LISTINGS[0]?.itemId ?? 'pot-hp-small',
  );
  const [buyQty, setBuyQty] = useState<number>(1);
  const [selectedSellItemId, setSelectedSellItemId] = useState<string | null>(() => {
    return inventorySave.items[0]?.itemId ?? null;
  });
  const [sellQty, setSellQty] = useState<number>(1);
  const [isTrading, setIsTrading] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{
    kind: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  const buyClientTxIdRef = useRef<string>(
    generateClientTxId('buy', SHOP_LISTINGS[0]?.itemId ?? 'pot-hp-small'),
  );
  const sellClientTxIdRef = useRef<string>(
    generateClientTxId('sell', inventorySave.items[0]?.itemId ?? 'none'),
  );
  const txCooldownTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (txCooldownTimerRef.current !== null) {
        window.clearTimeout(txCooldownTimerRef.current);
      }
    };
  }, []);

  const releaseTradeLock = () => {
    if (txCooldownTimerRef.current !== null) {
      window.clearTimeout(txCooldownTimerRef.current);
    }
    txCooldownTimerRef.current = window.setTimeout(() => {
      setIsTrading(false);
      txCooldownTimerRef.current = null;
    }, 200);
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
    const freshShop = loadShopSaveState(character);
    const freshCombat = loadCombatSaveState(character);
    const freshEnhancement = loadEnhancementSaveState(character);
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
    setQuestSave(freshQuest);
    setShopSave(freshShop);
    setCombatSave(freshCombat);
    setEnhancementSave(freshEnhancement);
    setTotalCombinedXp(xpSum);
    setInventorySave(synced.nextInventory);
  }, [character]);

  const classInfo =
    CHARACTER_CLASSES.find((c) => c.id === character.classId) ??
    CHARACTER_CLASSES[0];
  const playerGold = computePlayerGold(
    questSave,
    shopSave,
    combatSave,
    enhancementSave,
    loadCraftingSaveState(character),
  );
  const equippedSet = new Set(
    Object.values(inventorySave.equipped).filter((id): id is string => Boolean(id)),
  );
  const ownedMap = new Map<string, InventoryStackEntry>(
    inventorySave.items.map((entry) => [entry.itemId, entry]),
  );

  const visibleListings = SHOP_LISTINGS.filter((listing) =>
    categoryFilter === 'all' ? true : listing.category === categoryFilter,
  );

  const activeBuyListing: ShopListingDefinition | undefined =
    SHOP_LISTINGS.find((l) => l.itemId === selectedBuyItemId) ?? visibleListings[0];
  const activeBuyDef = activeBuyListing
    ? getItemDefinition(activeBuyListing.itemId)
    : undefined;
  const activeBuyStock = activeBuyListing
    ? shopSave.stockByItemId[activeBuyListing.itemId] ?? 0
    : 0;
  const activeBuyOwnedQty = activeBuyListing
    ? ownedMap.get(activeBuyListing.itemId)?.quantity ?? 0
    : 0;
  const activeBuyIsDuplicateGear =
    Boolean(activeBuyDef && !activeBuyDef.stackable && activeBuyOwnedQty > 0);
  const activeBuyClassCompatible = activeBuyDef
    ? isItemCompatibleWithClass(activeBuyDef, character.classId)
    : true;
  const maxBuyAllowed =
    activeBuyDef && !activeBuyDef.stackable
      ? Math.min(1, activeBuyStock)
      : Math.max(0, activeBuyStock);
  const effectiveBuyQty =
    maxBuyAllowed > 0 ? Math.min(Math.max(1, buyQty), maxBuyAllowed) : 1;
  const totalBuyCost = activeBuyListing
    ? activeBuyListing.buyPrice * effectiveBuyQty
    : 0;
  const hasEnoughGoldForBuy = playerGold >= totalBuyCost;

  const canConfirmBuy =
    !isTrading &&
    Boolean(activeBuyListing) &&
    Boolean(activeBuyDef) &&
    activeBuyStock >= effectiveBuyQty &&
    !activeBuyIsDuplicateGear &&
    hasEnoughGoldForBuy;

  const sellEntries = inventorySave.items
    .map((entry) => {
      const def = getItemDefinition(entry.itemId);
      return def ? {entry, def} : null;
    })
    .filter((x): x is {entry: InventoryStackEntry; def: GameItemDefinition} => x !== null);

  const selectedSellPair =
    sellEntries.find((x) => x.def.id === selectedSellItemId) ?? sellEntries[0] ?? null;
  const activeSellDef = selectedSellPair?.def ?? null;
  const activeSellOwnedQty = selectedSellPair?.entry.quantity ?? 0;
  const activeSellIsQuest = activeSellDef?.category === 'quest';
  const activeSellIsEquipped = activeSellDef ? equippedSet.has(activeSellDef.id) : false;
  const activeSellUnitPrice = activeSellDef ? getItemSellPrice(activeSellDef.id) : 0;
  const effectiveSellQty =
    activeSellOwnedQty > 0 ? Math.min(Math.max(1, sellQty), activeSellOwnedQty) : 1;
  const totalSellRevenue = activeSellUnitPrice * effectiveSellQty;
  const canConfirmSell =
    !isTrading &&
    Boolean(activeSellDef) &&
    activeSellOwnedQty >= effectiveSellQty &&
    !activeSellIsQuest &&
    !activeSellIsEquipped &&
    activeSellUnitPrice > 0;

  const handleSelectBuyItem = (itemId: string) => {
    onPlayClick();
    setSelectedBuyItemId(itemId);
    setBuyQty(1);
    buyClientTxIdRef.current = generateClientTxId('buy', itemId);
    setFeedback(null);
  };

  const handleSelectSellItem = (itemId: string) => {
    onPlayClick();
    setSelectedSellItemId(itemId);
    setSellQty(1);
    sellClientTxIdRef.current = generateClientTxId('sell', itemId);
    setFeedback(null);
  };

  const handleConfirmBuy = () => {
    if (!activeBuyListing || !activeBuyDef || isTrading) return;
    setIsTrading(true);

    const txId = buyClientTxIdRef.current;
    const res = buyShopItemAndSave(
      character,
      questSave,
      shopSave,
      inventorySave,
      activeBuyListing.itemId,
      effectiveBuyQty,
      txId,
      totalCombinedXp,
      combatSave,
      enhancementSave,
    );

    setShopSave(res.nextShopSave);
    setInventorySave(res.nextInventory);

    if (!res.ok) {
      onPlayError?.();
      setFeedback({kind: 'error', message: res.message});
      buyClientTxIdRef.current = generateClientTxId('buy', activeBuyListing.itemId);
      releaseTradeLock();
      return;
    }

    onPlaySuccess?.();
    setFeedback({kind: 'success', message: res.message});
    setBuyQty(1);
    buyClientTxIdRef.current = generateClientTxId('buy', activeBuyListing.itemId);
    releaseTradeLock();
  };

  const handleConfirmSell = () => {
    if (!activeSellDef || isTrading) return;
    setIsTrading(true);

    const txId = sellClientTxIdRef.current;
    const res = sellShopItemAndSave(
      character,
      questSave,
      shopSave,
      inventorySave,
      activeSellDef.id,
      effectiveSellQty,
      txId,
      totalCombinedXp,
      combatSave,
      enhancementSave,
    );

    setShopSave(res.nextShopSave);
    setInventorySave(res.nextInventory);

    if (!res.ok) {
      onPlayError?.();
      setFeedback({kind: 'error', message: res.message});
      sellClientTxIdRef.current = generateClientTxId('sell', activeSellDef.id);
      releaseTradeLock();
      return;
    }

    onPlaySuccess?.();
    setFeedback({kind: 'success', message: res.message});
    setSellQty(1);

    const nextFirstId = res.nextInventory.items[0]?.itemId ?? null;
    const stillExists = res.nextInventory.items.some(
      (i) => i.itemId === activeSellDef.id && i.quantity > 0,
    );
    const nextFocusId = stillExists ? activeSellDef.id : nextFirstId;
    setSelectedSellItemId(nextFocusId);
    sellClientTxIdRef.current = generateClientTxId('sell', nextFocusId ?? 'none');
    releaseTradeLock();
  };

  return (
    <section
      aria-label="ร้านค้าพ่อค้าบารอน Shop & Economy"
      className="py-4 sm:py-6 lg:py-8 [@media(orientation:landscape)_and_(max-height:560px)]:py-3 safe-pb"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 safe-px space-y-4 sm:space-y-5 [@media(orientation:landscape)_and_(max-height:560px)]:space-y-3">
        {/* Top Merchant Header + Gold Ledger Bar */}
        <header className="pixel-frame-gold p-3.5 sm:p-5 [@media(orientation:landscape)_and_(max-height:560px)]:p-3.5 bg-[#12162F] space-y-3">
          <div className="flex flex-col md:flex-row [@media(orientation:landscape)_and_(max-height:560px)]:flex-row md:items-center [@media(orientation:landscape)_and_(max-height:560px)]:items-center justify-between gap-3 pb-3 border-b border-[#252D57]">
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-11 h-11 sm:w-12 sm:h-12 bg-[#1D244B] border-2 border-[#FB923C] flex items-center justify-center shrink-0">
                <Store className="w-6 h-6 text-[#FB923C]" />
              </div>
              <div>
                <p className="font-pixel text-[10px] sm:text-xs text-[#FB923C] tracking-wider uppercase">
                  VILLAGE CARAVAN · SHOP &amp; ECONOMY
                </p>
                <h1 className="font-pixel text-xl sm:text-2xl lg:text-3xl [@media(orientation:landscape)_and_(max-height:560px)]:text-lg text-[#F5B82E] leading-tight">
                  ร้านค้าพ่อค้าบารอน
                </h1>
                <p className="text-xs sm:text-sm [@media(orientation:landscape)_and_(max-height:560px)]:hidden text-[#C8D0F0] mt-0.5">
                  ซื้ออุปกรณ์และยาฟื้นฟูหรือขายไอเทมที่ไม่ใช้งานด้วย Gold จากภารกิจ
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  onPlayClick();
                  onOpenInventory();
                }}
                className="pixel-btn-secondary inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer"
              >
                <Backpack className="w-4 h-4 text-[#38BDF8] shrink-0" />
                <span>Inventory</span>
              </button>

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

              {onOpenBlacksmith && (
                <button
                  type="button"
                  onClick={() => {
                    onPlayClick();
                    onOpenBlacksmith();
                  }}
                  className="pixel-btn-secondary inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] text-xs sm:text-sm font-bold border-[#F97316] text-[#FED7AA] cursor-pointer"
                >
                  <span>Blacksmith</span>
                </button>
              )}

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

          {/* Hero Identity + Gold Ledger Summary */}
          <div className="grid grid-cols-1 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-12 lg:grid-cols-12 gap-3 items-stretch">
            <div className="[@media(orientation:landscape)_and_(max-height:560px)]:col-span-5 lg:col-span-5 pixel-frame p-3 bg-[#161B36] flex items-center gap-3">
              <div
                className="w-12 h-12 sm:w-14 sm:h-14 border-2 bg-[#0D1021] shrink-0 overflow-hidden"
                style={{borderColor: classInfo.accentHex}}
              >
                <PixelImage
                  src={classInfo.imageSrc}
                  alt={`ตัวละคร ${character.callsign}`}
                  fallbackLabel={character.englishName}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-bold text-white truncate">{character.callsign}</span>
                  <span style={{color: classInfo.accentHex}} className="font-pixel text-[11px]">
                    {character.englishName}
                  </span>
                </div>
                <div className="text-[11px] text-[#9AA6D6]">
                  ไอเทมในกระเป๋า{' '}
                  {inventorySave.items.filter((e) => !equippedSet.has(e.itemId)).length} ชนิด · สวมใส่อยู่{' '}
                  {equippedSet.size}/6 ช่อง
                </div>
              </div>
            </div>

            <div className="[@media(orientation:landscape)_and_(max-height:560px)]:col-span-7 lg:col-span-7 grid grid-cols-3 gap-2 sm:gap-3">
              <div className="pixel-frame p-2.5 sm:p-3 bg-[#161B36] border-[#F5B82E] flex flex-col justify-between">
                <div className="flex items-center justify-between text-[11px] text-[#FDE68A]">
                  <span>Gold คงเหลือ</span>
                  <PixelCoinIcon className="w-4 h-4 shrink-0" />
                </div>
                <div className="mt-1 font-pixel text-base sm:text-xl text-[#F5B82E] tabular-nums">
                  {playerGold} G
                </div>
              </div>

              <div className="pixel-frame p-2.5 sm:p-3 bg-[#161B36] flex flex-col justify-between">
                <div className="flex items-center justify-between text-[11px] text-[#9AA6D6]">
                  <span>รับจากภารกิจ</span>
                  <TrendingUp className="w-3.5 h-3.5 text-[#2EE59D] shrink-0" />
                </div>
                <div className="mt-1 font-pixel text-sm sm:text-base text-[#2EE59D] tabular-nums">
                  +{questSave.goldCoins} G
                </div>
              </div>

              <div className="pixel-frame p-2.5 sm:p-3 bg-[#161B36] flex flex-col justify-between">
                <div className="flex items-center justify-between text-[11px] text-[#9AA6D6]">
                  <span>ใช้ซื้อ / ขายได้</span>
                  <TrendingDown className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                </div>
                <div className="mt-1 font-pixel text-xs sm:text-sm text-white tabular-nums">
                  -{shopSave.totalGoldSpentOnPurchases} / +{shopSave.totalGoldEarnedFromSales} G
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

        {/* Primary Shop Mode Tabs: Buy / Sell / History */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={activeTab === 'buy'}
            onClick={() => {
              onPlayClick();
              setActiveTab('buy');
              setFeedback(null);
            }}
            className={`pixel-tab inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer ${
              activeTab === 'buy' ? 'pixel-tab-active' : 'pixel-tab-idle'
            }`}
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span>ซื้อสินค้า ({SHOP_LISTINGS.length})</span>
          </button>

          <button
            type="button"
            aria-pressed={activeTab === 'sell'}
            onClick={() => {
              onPlayClick();
              setActiveTab('sell');
              setFeedback(null);
              if (!selectedSellItemId && sellEntries[0]) {
                setSelectedSellItemId(sellEntries[0].def.id);
                sellClientTxIdRef.current = generateClientTxId(
                  'sell',
                  sellEntries[0].def.id,
                );
              }
            }}
            className={`pixel-tab inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer ${
              activeTab === 'sell' ? 'pixel-btn-emerald' : 'pixel-tab-idle'
            }`}
          >
            <Coins className="w-4 h-4 shrink-0" />
            <span>ขายไอเทม ({sellEntries.length})</span>
          </button>

          <button
            type="button"
            aria-pressed={activeTab === 'history'}
            onClick={() => {
              onPlayClick();
              setActiveTab('history');
              setFeedback(null);
            }}
            className={`pixel-tab inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer ${
              activeTab === 'history' ? 'pixel-tab-active' : 'pixel-tab-idle'
            }`}
          >
            <History className="w-4 h-4 shrink-0" />
            <span>ประวัติธุรกรรม ({shopSave.transactions.length})</span>
          </button>
        </div>

        {/* TAB 1: BUY SHOP (2-Column Landscape + Desktop) */}
        {activeTab === 'buy' && (
          <div className="grid grid-cols-1 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-12 lg:grid-cols-12 gap-3 sm:gap-4 items-start">
            {/* Left Column: 7-Category Filter + Item Grid */}
            <div className="[@media(orientation:landscape)_and_(max-height:560px)]:col-span-7 lg:col-span-7 pixel-frame p-3.5 sm:p-4 bg-[#12162F] space-y-3.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onPlayClick();
                    setCategoryFilter('all');
                  }}
                  className={`px-3 py-2 min-h-[44px] text-xs border cursor-pointer ${
                    categoryFilter === 'all'
                      ? 'bg-[#1F274D] border-[#F5B82E] text-[#F5B82E] font-bold'
                      : 'bg-[#0D1021] border-[#27305F] text-[#C8D0F0]'
                  }`}
                >
                  ทั้งหมด ({SHOP_LISTINGS.length})
                </button>
                {SHOP_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      onPlayClick();
                      setCategoryFilter(cat.id);
                    }}
                    className={`px-3 py-2 min-h-[44px] text-xs border cursor-pointer ${
                      categoryFilter === cat.id
                        ? 'bg-[#1F274D] border-[#F5B82E] text-[#F5B82E] font-bold'
                        : 'bg-[#0D1021] border-[#27305F] text-[#C8D0F0]'
                    }`}
                  >
                    {cat.labelThai}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-2 gap-2.5 max-h-[54dvh] overflow-y-auto modal-scroll-safe pr-1">
                {visibleListings.map((listing) => {
                  const def = getItemDefinition(listing.itemId);
                  if (!def) return null;
                  const rarity = RARITY_STYLES[def.rarity];
                  const stock = shopSave.stockByItemId[listing.itemId] ?? 0;
                  const isSelected = activeBuyListing?.itemId === listing.itemId;
                  const alreadyOwned = !def.stackable && ownedMap.has(def.id);
                  const classOk = isItemCompatibleWithClass(def, character.classId);

                  return (
                    <button
                      key={listing.itemId}
                      type="button"
                      onClick={() => handleSelectBuyItem(listing.itemId)}
                      className={`p-2.5 sm:p-3 text-left flex flex-col justify-between gap-2 border-2 active:scale-[0.98] cursor-pointer min-h-[124px] ${getRarityCardClass(
                        def.rarity,
                        isSelected,
                      )}`}
                    >
                      <div className="flex items-start justify-between gap-1.5">
                        <div
                          className="w-10 h-10 bg-[#0D1021] border flex items-center justify-center shrink-0"
                          style={{borderColor: rarity.borderHex}}
                        >
                          <ItemPixelSprite iconType={def.iconType} className="w-7 h-7" />
                        </div>

                        <div className="text-right space-y-0.5">
                          <div className="font-pixel text-[11px] text-[#F5B82E] tabular-nums">
                            {listing.buyPrice} G
                          </div>
                          <div
                            className={`font-pixel text-[9px] tabular-nums ${
                              stock > 0 ? 'text-[#2EE59D]' : 'text-[#FB7185]'
                            }`}
                          >
                            {stock > 0 ? `คลัง ${stock}` : 'หมด'}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-0.5 min-w-0">
                        <div
                          className="font-pixel text-[9px] truncate"
                          style={{color: rarity.textHex}}
                        >
                          {def.rarity} · {ITEM_CATEGORY_LABELS[def.category]}
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-white truncate">
                          {def.nameThai}
                        </div>
                        {alreadyOwned ? (
                          <div className="font-pixel text-[9px] text-[#A7F3D0]">
                            มีในกระเป๋าแล้ว
                          </div>
                        ) : !classOk ? (
                          <div className="font-pixel text-[9px] text-[#FB7185]">
                            ต่างอาชีพ
                          </div>
                        ) : null}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Buy Inspector + Quantity + Atomic Purchase */}
            <div className="[@media(orientation:landscape)_and_(max-height:560px)]:col-span-5 lg:col-span-5 pixel-frame-gold p-4 bg-[#12162F] space-y-3.5">
              {activeBuyListing && activeBuyDef ? (
                <>
                  <div className="flex items-start gap-3 pb-3 border-b border-[#252D57]">
                    <div
                      className="w-14 h-14 bg-[#0D1021] border-2 flex items-center justify-center shrink-0"
                      style={{borderColor: RARITY_STYLES[activeBuyDef.rarity].borderHex}}
                    >
                      <ItemPixelSprite iconType={activeBuyDef.iconType} className="w-10 h-10" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div
                        className="font-pixel text-[10px]"
                        style={{color: RARITY_STYLES[activeBuyDef.rarity].textHex}}
                      >
                        {activeBuyDef.rarity} · {ITEM_CATEGORY_LABELS[activeBuyDef.category]}
                      </div>
                      <h2 className="text-base sm:text-lg font-bold text-white truncate">
                        {activeBuyDef.nameThai}
                      </h2>
                      <div className="font-pixel text-[10px] text-[#9AA6D6] truncate">
                        {activeBuyDef.nameEnglish} · {activeBuyDef.id}
                      </div>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-[#D6DDF8] leading-relaxed p-2.5 bg-[#0D1021] border border-[#27305F]">
                    {activeBuyDef.descriptionThai}
                  </p>

                  {/* Stats / Effect + Allowed Classes */}
                  <div className="p-2.5 bg-[#0D1021] border border-[#27305F] space-y-1.5 text-xs">
                    <div className="flex flex-wrap items-center gap-2 font-pixel text-[11px] text-[#2EE59D]">
                      {formatStatSummary(activeBuyDef).map((stat) => (
                        <span key={stat}>{stat}</span>
                      ))}
                    </div>
                    {activeBuyDef.equipSlot && (
                      <div className="flex items-center gap-1.5 text-[#C8D0F0]">
                        <Shield className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                        <span>อาชีพ: {formatAllowedClassesThai(activeBuyDef)}</span>
                      </div>
                    )}
                    {!activeBuyClassCompatible && (
                      <div className="text-[#FECDD3] font-semibold">
                        คำเตือน: อาชีพปัจจุบัน ({character.englishName}) ไม่สามารถสวมใส่ชิ้นนี้ได้
                      </div>
                    )}
                    {activeBuyIsDuplicateGear && (
                      <div className="text-[#FDE68A] font-semibold">
                        คุณมีอุปกรณ์ชิ้นนี้ในกระเป๋าแล้ว (ซื้ออุปกรณ์ชนิดเดียวกันซ้ำไม่ได้)
                      </div>
                    )}
                  </div>

                  {/* Price, Stock, Quantity Selector */}
                  <div className="p-3 bg-[#161B36] border border-[#2C3668] space-y-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[#9AA6D6]">ราคาต่อชิ้น / คงเหลือในร้าน</span>
                      <span className="font-pixel text-[#F5B82E] tabular-nums">
                        {activeBuyListing.buyPrice} G · คลัง {activeBuyStock} ชิ้น
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#C8D0F0] font-semibold">จำนวนที่ซื้อ:</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label="ลดจำนวนซื้อ"
                          onClick={() => setBuyQty((q) => Math.max(1, q - 1))}
                          disabled={effectiveBuyQty <= 1}
                          className="pixel-btn-secondary w-11 h-11 flex items-center justify-center disabled:opacity-40 cursor-pointer"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="font-pixel text-sm text-white w-8 text-center tabular-nums">
                          {effectiveBuyQty}
                        </span>
                        <button
                          type="button"
                          aria-label="เพิ่มจำนวนซื้อ"
                          onClick={() =>
                            setBuyQty((q) => Math.min(Math.max(1, maxBuyAllowed), q + 1))
                          }
                          disabled={
                            !activeBuyDef.stackable || effectiveBuyQty >= maxBuyAllowed
                          }
                          className="pixel-btn-secondary w-11 h-11 flex items-center justify-center disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#252D57] flex items-center justify-between">
                      <span className="text-[#C8D0F0]">ยอดรวมที่ต้องชำระ:</span>
                      <span
                        className={`font-pixel text-sm tabular-nums ${
                          hasEnoughGoldForBuy ? 'text-[#F5B82E]' : 'text-[#FB7185]'
                        }`}
                      >
                        {totalBuyCost} G
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#9AA6D6]">Gold คงเหลือหลังซื้อ:</span>
                      <span className="font-pixel text-white tabular-nums">
                        {hasEnoughGoldForBuy
                          ? `${playerGold - totalBuyCost} G`
                          : `ขาดอีก ${totalBuyCost - playerGold} G`}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleConfirmBuy}
                    disabled={!canConfirmBuy || isTrading}
                    className={`w-full min-h-[48px] px-4 py-3 text-sm font-bold inline-flex items-center justify-center gap-2 ${
                      canConfirmBuy && !isTrading
                        ? 'pixel-btn-primary cursor-pointer'
                        : 'pixel-btn-disabled cursor-not-allowed'
                    }`}
                  >
                    <ShoppingBag className="w-4 h-4 shrink-0" />
                    <span>
                      {activeBuyStock <= 0
                        ? 'สินค้าหมดสต็อก'
                        : activeBuyIsDuplicateGear
                          ? 'มีอุปกรณ์นี้ในกระเป๋าแล้ว'
                          : !hasEnoughGoldForBuy
                            ? `Gold ไม่เพียงพอ (ต้องใช้ ${totalBuyCost} G)`
                            : `ยืนยันซื้อ x${effectiveBuyQty} (${totalBuyCost} G)`}
                    </span>
                  </button>
                </>
              ) : (
                <div className="p-4 text-sm text-[#9AA6D6]">เลือกสินค้าจากรายการด้านซ้าย</div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: SELL PLAYER INVENTORY ITEMS */}
        {activeTab === 'sell' && (
          <div className="grid grid-cols-1 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-12 lg:grid-cols-12 gap-3 sm:gap-4 items-start">
            <div className="[@media(orientation:landscape)_and_(max-height:560px)]:col-span-7 lg:col-span-7 pixel-frame p-3.5 sm:p-4 bg-[#12162F] space-y-3">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#252D57]">
                <h2 className="font-pixel text-xs sm:text-sm text-[#F5B82E]">
                  ไอเทมในกระเป๋าของคุณ (เลือกเพื่อขาย)
                </h2>
                <span className="text-[11px] text-[#9AA6D6]">
                  ราคารับซื้อ ~40%–46% · ห้ามขายไอเทมภารกิจหรือของที่สวมใส่อยู่
                </span>
              </div>

              {sellEntries.length === 0 ? (
                <div className="p-6 bg-[#0D1021] border border-[#27305F] text-center text-sm text-[#9AA6D6]">
                  กระเป๋าของคุณยังไม่มีไอเทมสำหรับขาย
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-2 gap-2.5 max-h-[54dvh] overflow-y-auto modal-scroll-safe pr-1">
                  {sellEntries.map(({entry, def}) => {
                    const rarity = RARITY_STYLES[def.rarity];
                    const isEquipped = equippedSet.has(def.id);
                    const isQuestItem = def.category === 'quest';
                    const sellPrice = getItemSellPrice(def.id);
                    const isSelected = activeSellDef?.id === def.id;

                    return (
                      <button
                        key={def.id}
                        type="button"
                        onClick={() => handleSelectSellItem(def.id)}
                        className={`p-2.5 sm:p-3 text-left flex flex-col justify-between gap-2 border-2 active:scale-[0.98] cursor-pointer min-h-[120px] ${getRarityCardClass(
                          def.rarity,
                          isSelected,
                        )}`}
                      >
                        <div className="flex items-start justify-between gap-1.5">
                          <div
                            className="w-10 h-10 bg-[#0D1021] border flex items-center justify-center shrink-0"
                            style={{borderColor: rarity.borderHex}}
                          >
                            <ItemPixelSprite iconType={def.iconType} className="w-7 h-7" />
                          </div>

                          <div className="text-right space-y-0.5">
                            <div className="font-pixel text-[10px] text-[#F5B82E] tabular-nums">
                              x{entry.quantity}
                            </div>
                            <div className="font-pixel text-[10px] text-[#2EE59D] tabular-nums">
                              {isQuestItem ? 'LOCKED' : `+${sellPrice} G`}
                            </div>
                          </div>
                        </div>

                        <div className="space-y-0.5 min-w-0">
                          <div className="text-xs sm:text-sm font-bold text-white truncate">
                            {formatEnhancedItemName(
                              def.nameThai,
                              entry.enhancementLevel ?? 0,
                            )}
                          </div>
                          {isQuestItem ? (
                            <div className="font-pixel text-[9px] text-[#A78BFA]">
                              ไอเทมภารกิจ (ห้ามขาย)
                            </div>
                          ) : isEquipped ? (
                            <div className="font-pixel text-[9px] text-[#FB7185]">
                              สวมใส่อยู่ (ถอดก่อนขาย)
                            </div>
                          ) : (
                            <div
                              className="font-pixel text-[9px] truncate"
                              style={{color: rarity.textHex}}
                            >
                              {ITEM_CATEGORY_LABELS[def.category]}
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Column: Sell Inspector */}
            <div className="[@media(orientation:landscape)_and_(max-height:560px)]:col-span-5 lg:col-span-5 pixel-frame-gold p-4 bg-[#12162F] space-y-3.5">
              {activeSellDef ? (
                <>
                  <div className="flex items-start gap-3 pb-3 border-b border-[#252D57]">
                    <div
                      className="w-14 h-14 bg-[#0D1021] border-2 flex items-center justify-center shrink-0"
                      style={{borderColor: RARITY_STYLES[activeSellDef.rarity].borderHex}}
                    >
                      <ItemPixelSprite iconType={activeSellDef.iconType} className="w-10 h-10" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div
                        className="font-pixel text-[10px]"
                        style={{color: RARITY_STYLES[activeSellDef.rarity].textHex}}
                      >
                        {activeSellDef.rarity} · {ITEM_CATEGORY_LABELS[activeSellDef.category]}
                      </div>
                      <h2 className="text-base sm:text-lg font-bold text-white truncate">
                        {formatEnhancedItemName(
                          activeSellDef.nameThai,
                          selectedSellPair?.entry.enhancementLevel ?? 0,
                        )}
                      </h2>
                      {(selectedSellPair?.entry.enhancementLevel ?? 0) > 0 && (
                        <div
                          className="inline-block px-1.5 py-0.5 border font-pixel text-[9px]"
                          style={{
                            color: getEnhancementTierStyle(
                              selectedSellPair?.entry.enhancementLevel ?? 0,
                            ).textHex,
                            borderColor: getEnhancementTierStyle(
                              selectedSellPair?.entry.enhancementLevel ?? 0,
                            ).borderHex,
                            backgroundColor: getEnhancementTierStyle(
                              selectedSellPair?.entry.enhancementLevel ?? 0,
                            ).bgHex,
                          }}
                        >
                          อุปกรณ์ตีบวก +{selectedSellPair?.entry.enhancementLevel}
                        </div>
                      )}
                      <div className="font-pixel text-[10px] text-[#9AA6D6] tabular-nums">
                        มีในกระเป๋า {activeSellOwnedQty} ชิ้น
                      </div>
                    </div>
                  </div>

                  {activeSellIsQuest && (
                    <div className="p-3 bg-[#1D1838] border border-[#A78BFA] text-xs text-[#DDD6FE] flex items-center gap-2">
                      <Lock className="w-4 h-4 text-[#A78BFA] shrink-0" />
                      <span>ไอเทมภารกิจไม่สามารถนำมาขายได้</span>
                    </div>
                  )}

                  {activeSellIsEquipped && (
                    <div className="p-3 bg-[#36141F] border border-[#FB7185] text-xs text-[#FECDD3] space-y-2">
                      <div className="flex items-center gap-2">
                        <Lock className="w-4 h-4 text-[#FB7185] shrink-0" />
                        <span>
                          อุปกรณ์ชิ้นนี้กำลังสวมใส่อยู่ ต้องถอดออกจากหน้า Inventory ก่อนจึงจะขายได้
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onPlayClick();
                          onOpenInventory();
                        }}
                        className="pixel-btn-secondary px-3 py-2 min-h-[40px] text-xs font-bold cursor-pointer"
                      >
                        ไปหน้า Inventory เพื่อถอดอุปกรณ์
                      </button>
                    </div>
                  )}

                  <div className="p-3 bg-[#161B36] border border-[#2C3668] space-y-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[#9AA6D6]">ราคารับซื้อต่อชิ้น:</span>
                      <span className="font-pixel text-[#2EE59D] tabular-nums">
                        {activeSellUnitPrice > 0 ? `+${activeSellUnitPrice} G` : 'ไม่รับซื้อ'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#C8D0F0] font-semibold">จำนวนที่ขาย:</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label="ลดจำนวนขาย"
                          onClick={() => setSellQty((q) => Math.max(1, q - 1))}
                          disabled={effectiveSellQty <= 1}
                          className="pixel-btn-secondary w-11 h-11 flex items-center justify-center disabled:opacity-40 cursor-pointer"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="font-pixel text-sm text-white w-8 text-center tabular-nums">
                          {effectiveSellQty}
                        </span>
                        <button
                          type="button"
                          aria-label="เพิ่มจำนวนขาย"
                          onClick={() =>
                            setSellQty((q) => Math.min(activeSellOwnedQty, q + 1))
                          }
                          disabled={effectiveSellQty >= activeSellOwnedQty}
                          className="pixel-btn-secondary w-11 h-11 flex items-center justify-center disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#252D57] flex items-center justify-between">
                      <span className="text-[#C8D0F0]">Gold ที่จะได้รับ:</span>
                      <span className="font-pixel text-sm text-[#2EE59D] tabular-nums">
                        +{totalSellRevenue} G
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#9AA6D6]">Gold หลังขาย:</span>
                      <span className="font-pixel text-[#F5B82E] tabular-nums">
                        {playerGold + (canConfirmSell ? totalSellRevenue : 0)} G
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleConfirmSell}
                    disabled={!canConfirmSell || isTrading}
                    className={`w-full min-h-[48px] px-4 py-3 text-sm font-bold inline-flex items-center justify-center gap-2 ${
                      canConfirmSell && !isTrading
                        ? 'pixel-btn-emerald cursor-pointer'
                        : 'pixel-btn-disabled cursor-not-allowed'
                    }`}
                  >
                    <Coins className="w-4 h-4 shrink-0" />
                    <span>
                      {activeSellIsQuest
                        ? 'ห้ามขายไอเทมภารกิจ'
                        : activeSellIsEquipped
                          ? 'กรุณาถอดอุปกรณ์ก่อนขาย'
                          : `ยืนยันขาย x${effectiveSellQty} (+${totalSellRevenue} G)`}
                    </span>
                  </button>
                </>
              ) : (
                <div className="p-4 text-sm text-[#9AA6D6]">ไม่มีไอเทมที่เลือก</div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: TRANSACTION HISTORY */}
        {activeTab === 'history' && (
          <div className="pixel-frame p-4 sm:p-5 bg-[#12162F] space-y-3">
            <h2 className="font-pixel text-sm sm:text-base text-[#F5B82E]">
              ประวัติธุรกรรมร้านค้า (TRANSACTION HISTORY)
            </h2>
            {shopSave.transactions.length === 0 ? (
              <p className="text-sm text-[#9AA6D6] py-6 text-center">
                ยังไม่มีประวัติการซื้อ–ขายกับพ่อค้าบารอน
              </p>
            ) : (
              <ul className="grid grid-cols-1 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-2 lg:grid-cols-2 gap-2.5">
                {shopSave.transactions.map((tx) => (
                  <li
                    key={tx.txId}
                    className="p-3 bg-[#161B36] border border-[#2C3668] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-pixel text-[10px] ${
                            tx.type === 'buy' ? 'text-[#38BDF8]' : 'text-[#2EE59D]'
                          }`}
                        >
                          {tx.type === 'buy' ? 'BUY' : 'SELL'}
                        </span>
                        <span className="font-bold text-white truncate">
                          {tx.itemNameThai} x{tx.quantity}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#9AA6D6] tabular-nums">
                        ราคาต่อชิ้น {tx.unitPrice} G · ยอดคงเหลือหลังทำรายการ {tx.balanceAfter} G
                      </div>
                    </div>

                    <div className="flex items-center gap-3 font-pixel text-xs tabular-nums shrink-0">
                      <span
                        className={
                          tx.goldDelta >= 0 ? 'text-[#2EE59D]' : 'text-[#FB7185]'
                        }
                      >
                        {tx.goldDelta >= 0 ? `+${tx.goldDelta}` : tx.goldDelta} G
                      </span>
                      <span className="text-[10px] text-[#9AA6D6]">
                        {new Date(tx.timestamp).toLocaleTimeString('th-TH', {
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
      </div>
    </section>
  );
}
