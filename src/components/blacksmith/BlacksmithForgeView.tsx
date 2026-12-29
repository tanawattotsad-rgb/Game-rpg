import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Backpack,
  CheckCircle2,
  Coins,
  Flame,
  Hammer,
  History,
  ScrollText,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import {useEffect, useMemo, useRef, useState} from 'react';
import {
  clampEnhancementLevel,
  ENHANCEMENT_CRYSTAL_ITEM_ID,
  ENHANCEMENT_STONE_ITEM_ID,
  formatEnhancedItemName,
  getEffectiveItemStatBonuses,
  getEnhancementRequirement,
  getEnhancementTierStyle,
  getSlotFocusDescriptionThai,
  MAX_ENHANCEMENT_LEVEL,
} from '../../data/enhancementData';
import {
  findEquippedSlotForItem,
  getEquipmentSlotMeta,
  getItemDefinition,
  ITEM_CATEGORY_LABELS,
  RARITY_STYLES,
} from '../../data/itemData';
import {CHARACTER_CLASSES} from '../../data/landingData';
import {computeSkillTreePassiveBonuses} from '../../data/skillTreeData';
import {canOccupyPosition, INITIAL_WORLD_POSITION} from '../../data/worldMapData';
import type {
  CombatSaveData,
  CraftingSaveData,
  EnhancementActionResult,
  EnhancementSaveData,
  GameItemDefinition,
  InventorySaveData,
  InventoryStackEntry,
  QuestSaveData,
  SavedCharacterRecord,
  ShopSaveData,
  WorldSaveData,
} from '../../types/rpg';
import {computeEffectiveCharacterStats} from '../../utils/characterProgression';
import {
  computePlayerGold,
  enhanceEquipmentItemAndSave,
  loadSkillTreeSaveState,
  loadUnifiedPlayerSnapshot,
  saveWorldSaveState,
} from '../../utils/storage';
import {PixelImage} from '../PixelArtIcons';
import {ItemPixelSprite} from '../inventory/ItemPixelSprite';
import {PixelCoinIcon} from '../quest/QuestIconSprite';
import {CraftingPanel} from './CraftingPanel';

type BlacksmithMode = 'enhance' | 'craft';
type GearFilterScope = 'all' | 'equipped' | 'bag';
type ForgeVisualPhase = 'idle' | 'forging' | 'success' | 'failure';

interface BlacksmithForgeViewProps {
  character: SavedCharacterRecord;
  onBackToWorld: () => void;
  onOpenInventory: () => void;
  onOpenShop: () => void;
  onOpenQuestBoard: () => void;
  onPlayClick: () => void;
  onPlaySuccess?: () => void;
  onPlayError?: () => void;
}

interface ForgeableGearRow {
  entry: InventoryStackEntry;
  def: GameItemDefinition;
  equippedSlotId: ReturnType<typeof findEquippedSlotForItem>;
  enhancementLevel: number;
}

function generateClientAttemptId(itemId: string): string {
  return `enh-${itemId}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function BlacksmithForgeView({
  character,
  onBackToWorld,
  onOpenInventory,
  onOpenShop,
  onOpenQuestBoard,
  onPlayClick,
  onPlaySuccess,
  onPlayError,
}: BlacksmithForgeViewProps) {
  const [initialSnapshot] = useState(() =>
    loadUnifiedPlayerSnapshot(character, INITIAL_WORLD_POSITION, canOccupyPosition),
  );
  const [worldSave, setWorldSave] = useState<WorldSaveData>(
    initialSnapshot.worldSave,
  );
  const [questSave, setQuestSave] = useState<QuestSaveData>(
    initialSnapshot.questSave,
  );
  const [shopSave, setShopSave] = useState<ShopSaveData>(
    initialSnapshot.shopSave,
  );
  const [combatSave, setCombatSave] = useState<CombatSaveData>(
    initialSnapshot.combatSave,
  );
  const [enhancementSave, setEnhancementSave] = useState<EnhancementSaveData>(
    initialSnapshot.enhancementSave,
  );
  const [craftingSave, setCraftingSave] = useState<CraftingSaveData>(
    initialSnapshot.craftingSave,
  );
  const [forgeMode, setForgeMode] = useState<BlacksmithMode>('enhance');
  const [totalCombinedXp, setTotalCombinedXp] = useState<number>(
    initialSnapshot.totalCombinedXp,
  );
  const [inventorySave, setInventorySave] = useState<InventorySaveData>(
    initialSnapshot.inventorySave,
  );

  const [scopeFilter, setScopeFilter] = useState<GearFilterScope>('all');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [confirmingEnhance, setConfirmingEnhance] = useState(false);
  const [forgePhase, setForgePhase] = useState<ForgeVisualPhase>('idle');
  const [lastResult, setLastResult] = useState<EnhancementActionResult | null>(null);

  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const snap = loadUnifiedPlayerSnapshot(
      character,
      INITIAL_WORLD_POSITION,
      canOccupyPosition,
    );
    setWorldSave(snap.worldSave);
    setQuestSave(snap.questSave);
    setShopSave(snap.shopSave);
    setCombatSave(snap.combatSave);
    setEnhancementSave(snap.enhancementSave);
    setCraftingSave(snap.craftingSave);
    setTotalCombinedXp(snap.totalCombinedXp);
    setInventorySave(snap.inventorySave);
    setSelectedItemId(null);
    setConfirmingEnhance(false);
    setForgePhase('idle');
    setLastResult(null);
  }, [character]);

  useEffect(() => {
    return () => {
      for (const id of timersRef.current) {
        window.clearTimeout(id);
      }
      timersRef.current = [];
    };
  }, []);

  const classMeta =
    CHARACTER_CLASSES.find((c) => c.id === character.classId) ??
    CHARACTER_CLASSES[0];

  const playerGold = computePlayerGold(
    questSave,
    shopSave,
    combatSave,
    enhancementSave,
    craftingSave,
  );

  const skillTreePassiveBonuses = useMemo(
    () =>
      computeSkillTreePassiveBonuses(
        character.classId,
        loadSkillTreeSaveState(character).ranksBySkillId,
      ),
    [character],
  );

  const effectiveStats = useMemo(
    () =>
      computeEffectiveCharacterStats(
        character.classId,
        totalCombinedXp,
        inventorySave.equipped,
        inventorySave.items,
        skillTreePassiveBonuses,
      ),
    [
      character.classId,
      totalCombinedXp,
      inventorySave.equipped,
      inventorySave.items,
      skillTreePassiveBonuses,
    ],
  );

  const stoneOwnedQty =
    inventorySave.items.find((e) => e.itemId === ENHANCEMENT_STONE_ITEM_ID)
      ?.quantity ?? 0;
  const crystalOwnedQty =
    inventorySave.items.find((e) => e.itemId === ENHANCEMENT_CRYSTAL_ITEM_ID)
      ?.quantity ?? 0;

  // Strictly filter only equippable equipment (weapon, armor, helmet, boots, accessory)
  const forgeableRows = useMemo<ForgeableGearRow[]>(() => {
    const rows: ForgeableGearRow[] = [];
    for (const entry of inventorySave.items) {
      if (entry.quantity <= 0) continue;
      const def = getItemDefinition(entry.itemId);
      if (!def || !def.equipSlot) continue;
      rows.push({
        entry,
        def,
        equippedSlotId: findEquippedSlotForItem(inventorySave.equipped, def.id),
        enhancementLevel: clampEnhancementLevel(entry.enhancementLevel),
      });
    }
    return rows.sort((a, b) => {
      const aEquipped = a.equippedSlotId ? 1 : 0;
      const bEquipped = b.equippedSlotId ? 1 : 0;
      if (aEquipped !== bEquipped) return bEquipped - aEquipped;
      if (a.enhancementLevel !== b.enhancementLevel) {
        return b.enhancementLevel - a.enhancementLevel;
      }
      return (
        RARITY_STYLES[b.def.rarity].rank - RARITY_STYLES[a.def.rarity].rank ||
        a.def.nameThai.localeCompare(b.def.nameThai, 'th')
      );
    });
  }, [inventorySave.items, inventorySave.equipped]);

  const equippedCount = forgeableRows.filter((r) => Boolean(r.equippedSlotId)).length;
  const bagCount = forgeableRows.filter((r) => !r.equippedSlotId).length;

  const filteredRows = useMemo(() => {
    if (scopeFilter === 'equipped') {
      return forgeableRows.filter((r) => Boolean(r.equippedSlotId));
    }
    if (scopeFilter === 'bag') {
      return forgeableRows.filter((r) => !r.equippedSlotId);
    }
    return forgeableRows;
  }, [forgeableRows, scopeFilter]);

  const activeGear = useMemo(() => {
    if (selectedItemId) {
      const exact = forgeableRows.find((r) => r.def.id === selectedItemId);
      if (exact) return exact;
    }
    return filteredRows[0] ?? forgeableRows[0] ?? null;
  }, [selectedItemId, forgeableRows, filteredRows]);

  const activeLevel = activeGear ? activeGear.enhancementLevel : 0;
  const isMaxLevel = activeLevel >= MAX_ENHANCEMENT_LEVEL;
  const nextReq = activeGear ? getEnhancementRequirement(activeLevel) : null;
  const tierStyle = getEnhancementTierStyle(activeLevel);

  const currentEffectiveBonuses = activeGear
    ? getEffectiveItemStatBonuses(activeGear.def, activeLevel)
    : {hp: 0, mp: 0, atk: 0, def: 0};
  const nextEffectiveBonuses =
    activeGear && !isMaxLevel
      ? getEffectiveItemStatBonuses(activeGear.def, activeLevel + 1)
      : currentEffectiveBonuses;

  const hasEnoughGold = nextReq ? playerGold >= nextReq.goldCost : false;
  const missingMaterials = nextReq
    ? nextReq.materials
        .map((mat) => {
          const owned =
            inventorySave.items.find((e) => e.itemId === mat.itemId)?.quantity ??
            0;
          const def = getItemDefinition(mat.itemId);
          return {
            itemId: mat.itemId,
            nameThai: def?.nameThai ?? mat.itemId,
            required: mat.quantity,
            owned,
            shortfall: Math.max(0, mat.quantity - owned),
          };
        })
        .filter((m) => m.shortfall > 0)
    : [];

  const canEnhanceNow =
    Boolean(activeGear) &&
    Boolean(nextReq) &&
    !isMaxLevel &&
    hasEnoughGold &&
    missingMaterials.length === 0 &&
    forgePhase !== 'forging';

  const handleSelectGear = (itemId: string) => {
    onPlayClick();
    setSelectedItemId(itemId);
    setConfirmingEnhance(false);
    setForgePhase('idle');
  };

  const handleOpenConfirm = () => {
    if (!activeGear || !nextReq || !canEnhanceNow) {
      onPlayError?.();
      return;
    }
    onPlayClick();
    setConfirmingEnhance(true);
  };

  const handleConfirmEnhance = () => {
    if (!activeGear || !nextReq || forgePhase === 'forging') return;
    onPlayClick();
    setConfirmingEnhance(false);
    setForgePhase('forging');

    const timerId = window.setTimeout(() => {
      const attemptId = generateClientAttemptId(activeGear.def.id);
      const result = enhanceEquipmentItemAndSave({
        character,
        questSave,
        shopSave,
        combatSave,
        currentEnhancementSave: enhancementSave,
        currentInventory: inventorySave,
        itemId: activeGear.def.id,
        clientAttemptId: attemptId,
        totalXp: totalCombinedXp,
      });

      setEnhancementSave(result.nextEnhancementSave);
      setInventorySave(result.nextInventory);
      setLastResult(result);

      if (result.outcome === 'success') {
        const nextStats = computeEffectiveCharacterStats(
          character.classId,
          totalCombinedXp,
          result.nextInventory.equipped,
          result.nextInventory.items,
          skillTreePassiveBonuses,
        );
        const savedWorld = saveWorldSaveState({
          ...worldSave,
          level: nextStats.base.level,
          maxHp: nextStats.totals.maxHp,
          maxMp: nextStats.totals.maxMp,
          hp: Math.min(worldSave.hp, nextStats.totals.maxHp),
          mp: Math.min(worldSave.mp, nextStats.totals.maxMp),
          saveMode: 'auto',
        });
        setWorldSave(savedWorld);
        setForgePhase('success');
        onPlaySuccess?.();
      } else if (result.outcome === 'failure') {
        setForgePhase('failure');
        onPlayError?.();
      } else {
        setForgePhase('idle');
        onPlayError?.();
      }

      const resetId = window.setTimeout(() => {
        setForgePhase('idle');
      }, 900);
      timersRef.current.push(resetId);
    }, 360);

    timersRef.current.push(timerId);
  };

  return (
    <section
      aria-label="Blacksmith Item Enhancement Forge"
      className="min-h-screen bg-[#0D1021] text-[#F4F6FF] pb-6"
    >
      {/* Top Forge Command Header */}
      <header className="sticky top-0 z-30 bg-[#12162D]/98 border-b-2 border-[#F97316] shadow-lg">
        <div className="max-w-7xl mx-auto px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                onPlayClick();
                onBackToWorld();
              }}
              className="pixel-btn-secondary inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] text-xs font-bold cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">กลับสู่ Pixel World</span>
              <span className="sm:hidden">กลับ</span>
            </button>

            <div className="flex items-center gap-2 min-w-0">
              <div className="w-9 h-9 bg-[#1B130B] border-2 border-[#F97316] flex items-center justify-center shrink-0">
                <Hammer className="w-5 h-5 text-[#F97316]" />
              </div>
              <div className="min-w-0">
                <h1 className="font-pixel text-xs sm:text-sm text-[#FED7AA] truncate">
                  โรงตีเหล็กโบริน · ITEM ENHANCEMENT FORGE
                </h1>
                <div className="flex items-center gap-2 text-[11px] text-[#9AA6D6] truncate">
                  <span className="font-bold text-[#E2E8F0]">{character.callsign}</span>
                  <span>· Lv.{effectiveStats.base.level}</span>
                  <span>· ATK {effectiveStats.totals.atk}</span>
                  <span>· DEF {effectiveStats.totals.def}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Resource Counters + Cross-System Links */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[44px] bg-[#161B36] border-2 border-[#F5B82E] font-pixel text-xs text-[#FDE68A] tabular-nums">
              <PixelCoinIcon className="w-4 h-4 shrink-0" />
              <span>{playerGold} G</span>
            </div>

            <div
              title="ศิลาตีบวก (Forge Stone)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[44px] bg-[#161B36] border border-[#EA580C] text-xs text-[#FDBA74] tabular-nums"
            >
              <ItemPixelSprite iconType="forge_stone" className="w-4 h-4 shrink-0" />
              <span className="font-pixel">{stoneOwnedQty}</span>
            </div>

            <div
              title="ผลึกดาราเสริมพลัง (Starlight Crystal)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[44px] bg-[#161B36] border border-[#38BDF8] text-xs text-[#BAE6FD] tabular-nums"
            >
              <ItemPixelSprite iconType="star_crystal" className="w-4 h-4 shrink-0" />
              <span className="font-pixel">{crystalOwnedQty}</span>
            </div>

            <button
              type="button"
              onClick={() => {
                onPlayClick();
                onOpenInventory();
              }}
              className="pixel-btn-secondary inline-flex items-center gap-1.5 px-2.5 py-2 min-h-[44px] text-xs font-bold cursor-pointer"
              title="เปิดกระเป๋าและอุปกรณ์"
            >
              <Backpack className="w-4 h-4 text-[#38BDF8]" />
              <span className="hidden md:inline">Inventory</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onPlayClick();
                onOpenShop();
              }}
              className="pixel-btn-secondary inline-flex items-center gap-1.5 px-2.5 py-2 min-h-[44px] text-xs font-bold cursor-pointer"
              title="ซื้อศิลาตีบวกและผลึกดาราจากร้านค้า"
            >
              <ShoppingBag className="w-4 h-4 text-[#FB923C]" />
              <span className="hidden md:inline">Shop</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onPlayClick();
                onOpenQuestBoard();
              }}
              className="pixel-btn-secondary inline-flex items-center gap-1.5 px-2.5 py-2 min-h-[44px] text-xs font-bold cursor-pointer"
              title="กระดานภารกิจ"
            >
              <ScrollText className="w-4 h-4 text-[#A78BFA]" />
              <span className="hidden md:inline">Quest</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onPlayClick();
                onBackToWorld();
              }}
              aria-label="ปิดหน้าต่างตีบวก"
              className="pixel-btn-secondary inline-flex items-center justify-center w-11 h-11 min-h-[44px] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Blacksmith Mode Switcher: Enhance vs Craft */}
      <div className="max-w-7xl mx-auto px-3 sm:px-5 pt-3">
        <div className="grid grid-cols-2 gap-2 p-1.5 bg-[#0D1021] border-2 border-[#27305F]">
          <button
            type="button"
            onClick={() => {
              onPlayClick();
              setForgeMode('enhance');
            }}
            className={`min-h-[44px] px-3 py-2 border-2 font-thai text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              forgeMode === 'enhance'
                ? 'bg-[#2C1B0D] border-[#F97316] text-[#FED7AA]'
                : 'bg-[#141935] border-[#27305F] text-[#9AA6D6] hover:border-[#4B5B9C]'
            }`}
          >
            <Flame className="w-4 h-4 shrink-0" />
            <span>ตีบวกอุปกรณ์ (+0 ถึง +10)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onPlayClick();
              setForgeMode('craft');
            }}
            className={`min-h-[44px] px-3 py-2 border-2 font-thai text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              forgeMode === 'craft'
                ? 'bg-[#2B200B] border-[#F5B82E] text-[#FDE68A]'
                : 'bg-[#141935] border-[#27305F] text-[#9AA6D6] hover:border-[#4B5B9C]'
            }`}
          >
            <Hammer className="w-4 h-4 shrink-0" />
            <span>คราฟต์ไอเทม / ชิ้นเซต (Crafting)</span>
          </button>
        </div>
      </div>

      {forgeMode === 'craft' ? (
        <CraftingPanel
          character={character}
          questSave={questSave}
          shopSave={shopSave}
          combatSave={combatSave}
          enhancementSave={enhancementSave}
          craftingSave={craftingSave}
          inventorySave={inventorySave}
          playerGold={playerGold}
          totalCombinedXp={totalCombinedXp}
          onCraftCompleted={(res) => {
            setCraftingSave(res.nextCraftingSave);
            setInventorySave(res.nextInventory);
          }}
          onPlayClick={onPlayClick}
          onPlaySuccess={onPlaySuccess}
          onPlayError={onPlayError}
        />
      ) : (
      /* Main Responsive Landscape Forge Cockpit */
      <div className="max-w-7xl mx-auto px-3 sm:px-5 pt-4 grid grid-cols-1 lg:grid-cols-12 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-12 gap-4 items-start">
        {/* LEFT PANEL: Equipment Selection */}
        <div className="lg:col-span-5 [@media(orientation:landscape)_and_(max-height:560px)]:col-span-5 pixel-frame p-3 sm:p-4 bg-[#141935] space-y-3">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#27305F]">
            <div>
              <h2 className="font-pixel text-xs text-[#FDE68A]">
                1. เลือกอุปกรณ์สำหรับตีบวก
              </h2>
              <p className="text-[11px] text-[#9AA6D6] mt-0.5">
                เฉพาะอาวุธ เกราะ หมวก รองเท้า และเครื่องประดับเท่านั้น
              </p>
            </div>
            <div className="flex items-center gap-1.5 bg-[#0D1021] border border-[#2C3668] px-2 py-1">
              <PixelImage
                src={classMeta.imageSrc}
                alt={classMeta.englishName}
                fallbackLabel={classMeta.englishName.slice(0, 2).toUpperCase()}
                className="w-6 h-6"
              />
              <span className="font-pixel text-[10px] text-[#E2E8F0]">
                {classMeta.englishName}
              </span>
            </div>
          </div>

          {/* Scope Tabs */}
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                {id: 'all', label: `ทั้งหมด (${forgeableRows.length})`},
                {id: 'equipped', label: `สวมใส่อยู่ (${equippedCount})`},
                {id: 'bag', label: `ในกระเป๋า (${bagCount})`},
              ] as const
            ).map((tab) => {
              const active = scopeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    onPlayClick();
                    setScopeFilter(tab.id);
                  }}
                  className={`px-2 py-2 min-h-[44px] border-2 font-pixel text-[10px] transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#2C1B0D] border-[#F97316] text-[#FED7AA]'
                      : 'bg-[#0D1021] border-[#27305F] text-[#9AA6D6] hover:border-[#475596]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Equipment Rows */}
          <div className="space-y-2 max-h-[58vh] [@media(orientation:landscape)_and_(max-height:560px)]:max-h-[62vh] overflow-y-auto pr-1">
            {filteredRows.length === 0 ? (
              <div className="p-6 bg-[#0D1021] border border-dashed border-[#344075] text-center space-y-2">
                <p className="text-xs text-[#9AA6D6]">
                  ไม่พบอุปกรณ์สวมใส่ในหมวดที่เลือก
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onPlayClick();
                    onOpenShop();
                  }}
                  className="pixel-btn-secondary px-3 py-2 min-h-[44px] text-xs cursor-pointer"
                >
                  ไปซื้ออุปกรณ์ที่ร้านค้าพ่อค้าบารอน
                </button>
              </div>
            ) : (
              filteredRows.map((row) => {
                const isSelected = activeGear?.def.id === row.def.id;
                const rarityStyle = RARITY_STYLES[row.def.rarity];
                const rowTier = getEnhancementTierStyle(row.enhancementLevel);
                const effStats = getEffectiveItemStatBonuses(
                  row.def,
                  row.enhancementLevel,
                );
                const slotLabel = row.equippedSlotId
                  ? getEquipmentSlotMeta(row.equippedSlotId).shortLabel
                  : ITEM_CATEGORY_LABELS[row.def.category];

                return (
                  <button
                    key={row.def.id}
                    type="button"
                    onClick={() => handleSelectGear(row.def.id)}
                    className={`w-full text-left p-2.5 min-h-[60px] border-2 flex items-center gap-3 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#1F1722] border-[#F97316] shadow-[0_0_0_1px_#F97316]'
                        : 'bg-[#0D1021] border-[#27305F] hover:border-[#4B5B9C]'
                    }`}
                  >
                    <div
                      className="w-12 h-12 shrink-0 border-2 flex items-center justify-center relative"
                      style={{
                        borderColor: rarityStyle.borderHex,
                        backgroundColor: rarityStyle.bgHex,
                      }}
                    >
                      <ItemPixelSprite
                        iconType={row.def.iconType}
                        className="w-8 h-8"
                      />
                      {row.enhancementLevel > 0 && (
                        <span
                          className="absolute -top-1.5 -right-1.5 px-1 py-0.5 text-[9px] font-pixel border tabular-nums"
                          style={{
                            color: rowTier.textHex,
                            borderColor: rowTier.borderHex,
                            backgroundColor: rowTier.bgHex,
                          }}
                        >
                          +{row.enhancementLevel}
                        </span>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-xs sm:text-sm text-[#F4F6FF] truncate">
                          {formatEnhancedItemName(
                            row.def.nameThai,
                            row.enhancementLevel,
                          )}
                        </span>
                        <span
                          className="px-1.5 py-0.5 border font-pixel text-[9px] shrink-0 tabular-nums"
                          style={{
                            color: rowTier.textHex,
                            borderColor: rowTier.borderHex,
                            backgroundColor: rowTier.bgHex,
                          }}
                        >
                          {rowTier.tierLabel}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[10px]">
                        <span
                          className="px-1.5 py-0.5 border font-pixel"
                          style={{
                            color: rarityStyle.textHex,
                            borderColor: rarityStyle.borderHex,
                          }}
                        >
                          {row.def.rarity}
                        </span>
                        {row.equippedSlotId ? (
                          <span className="px-1.5 py-0.5 bg-[#0F2B23] border border-[#2EE59D] text-[#A7F3D0] font-pixel">
                            สวมใส่ ({slotLabel})
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.5 bg-[#161B36] border border-[#2C3668] text-[#9AA6D6]">
                            {slotLabel}
                          </span>
                        )}
                        <span className="text-[#CBD5E1] tabular-nums">
                          {effStats.atk > 0 ? `ATK+${effStats.atk} ` : ''}
                          {effStats.def > 0 ? `DEF+${effStats.def} ` : ''}
                          {effStats.hp > 0 ? `HP+${effStats.hp}` : ''}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT PANEL: Forge Anvil, Tiers, Costs, Confirmation & History */}
        <div className="lg:col-span-7 [@media(orientation:landscape)_and_(max-height:560px)]:col-span-7 space-y-4">
          {!activeGear ? (
            <div className="pixel-frame p-6 bg-[#141935] text-center space-y-3">
              <Hammer className="w-10 h-10 text-[#F97316] mx-auto" />
              <p className="font-pixel text-sm text-[#FED7AA]">
                เลือกอุปกรณ์จากรายการด้านซ้ายเพื่อเริ่มตีบวก
              </p>
            </div>
          ) : (
            <div className="pixel-frame p-3.5 sm:p-5 bg-[#141935] space-y-4">
              {/* Showcase + Anvil Pedestal */}
              <div className="p-3.5 sm:p-4 bg-[#0D1021] border-2 border-[#2C3668] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="font-pixel text-sm sm:text-base text-[#FDE68A]">
                        {formatEnhancedItemName(activeGear.def.nameThai, activeLevel)}
                      </h2>
                      <span
                        className="px-2 py-0.5 border font-pixel text-[10px] tabular-nums"
                        style={{
                          color: tierStyle.textHex,
                          borderColor: tierStyle.borderHex,
                          backgroundColor: tierStyle.bgHex,
                        }}
                      >
                        {tierStyle.tierLabel}
                      </span>
                    </div>
                    <p className="text-xs text-[#9AA6D6] mt-0.5">
                      {activeGear.def.nameEnglish} ·{' '}
                      {ITEM_CATEGORY_LABELS[activeGear.def.category]} ·{' '}
                      {getSlotFocusDescriptionThai(activeGear.def.equipSlot)}
                    </p>
                  </div>

                  {activeGear.equippedSlotId && (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#0F2B23] border border-[#2EE59D] text-[#A7F3D0] font-pixel text-[10px]">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>
                        สวมใส่อยู่ ({getEquipmentSlotMeta(activeGear.equippedSlotId).shortLabel}) · อัปเดตค่าพลังอัตโนมัติ
                      </span>
                    </div>
                  )}
                </div>

                {/* Centered Item Pedestal + Animation */}
                <div className="flex flex-col sm:flex-row items-center gap-4 py-2">
                  <div
                    className={`w-24 h-24 shrink-0 border-2 flex flex-col items-center justify-center relative ${
                      forgePhase === 'forging'
                        ? 'forge-hammer-strike'
                        : forgePhase === 'success'
                          ? 'forge-success-burst'
                          : forgePhase === 'failure'
                            ? 'forge-fail-shake'
                            : ''
                    }`}
                    style={{
                      borderColor:
                        forgePhase === 'success'
                          ? '#2EE59D'
                          : forgePhase === 'failure'
                            ? '#FB7185'
                            : tierStyle.borderHex,
                      backgroundColor: tierStyle.bgHex,
                    }}
                  >
                    <ItemPixelSprite
                      iconType={activeGear.def.iconType}
                      className="w-14 h-14"
                    />
                    <span className="mt-1 font-pixel text-[10px] text-[#FDE68A] tabular-nums">
                      +{activeLevel} / +{MAX_ENHANCEMENT_LEVEL}
                    </span>

                    {forgePhase === 'forging' && (
                      <div className="absolute -top-3 -right-3 w-8 h-8 bg-[#EA580C] border-2 border-[#FDE047] flex items-center justify-center">
                        <Hammer className="w-4 h-4 text-[#FEF08A]" />
                      </div>
                    )}
                    {forgePhase === 'success' && (
                      <div className="absolute -top-3 -right-3 w-8 h-8 bg-[#059669] border-2 border-[#A7F3D0] flex items-center justify-center">
                        <Sparkles className="w-4 h-4 text-[#FEF08A]" />
                      </div>
                    )}
                  </div>

                  {/* +0 -> +10 Tier Ladder */}
                  <div className="flex-1 w-full space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-[#C8D0F0]">
                      <span className="font-pixel text-[10px] text-[#F5B82E]">
                        ความคืบหน้าระดับตีบวก (+0 → +{MAX_ENHANCEMENT_LEVEL})
                      </span>
                      <span className="font-pixel text-[10px] tabular-nums">
                        {isMaxLevel
                          ? 'MAX LEVEL (+10)'
                          : `เป้าหมายถัดไป: +${activeLevel + 1}`}
                      </span>
                    </div>
                    <div className="grid grid-cols-11 gap-1">
                      {Array.from({length: 11}, (_, tier) => {
                        const reached = tier <= activeLevel;
                        const isNext = !isMaxLevel && tier === activeLevel + 1;
                        return (
                          <div
                            key={tier}
                            className={`h-8 flex items-center justify-center border font-pixel text-[9px] tabular-nums ${
                              reached
                                ? tier === 10
                                  ? 'bg-[#3B2506] border-[#F5B82E] text-[#FDE047]'
                                  : 'bg-[#0F2B23] border-[#2EE59D] text-[#A7F3D0]'
                                : isNext
                                  ? 'bg-[#2C1B0D] border-[#F97316] text-[#FED7AA]'
                                  : 'bg-[#12162D] border-[#27305F] text-[#64748B]'
                            }`}
                          >
                            +{tier}
                          </div>
                        );
                      })}
                    </div>
                    <p className="text-[11px] text-[#9AA6D6]">
                      {forgePhase === 'forging'
                        ? 'โบรินกำลังทุบค้อนลงบนทั่งตีเหล็ก... กรุณารอสักครู่!'
                        : isMaxLevel
                          ? 'อุปกรณ์ชิ้นนี้ผ่านการหลอมเสริมพลังถึงขีดสุด +10 เรียบร้อยแล้ว!'
                          : 'หากการตีบวกพลาด อุปกรณ์จะไม่เสียหาย ไม่สูญหาย และคงอยู่ที่ระดับเดิมเสมอ'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Outcome Feedback Banner */}
              {lastResult && (
                <div
                  role="status"
                  className={`p-3 border-2 flex items-start gap-2.5 text-xs ${
                    lastResult.outcome === 'success'
                      ? 'bg-[#0D271E] border-[#2EE59D] text-[#A7F3D0]'
                      : lastResult.outcome === 'failure'
                        ? 'bg-[#2B1712] border-[#F59E0B] text-[#FDE68A]'
                        : 'bg-[#2A1019] border-[#FB7185] text-[#FECDD3]'
                  }`}
                >
                  {lastResult.outcome === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#2EE59D]" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-0.5">
                    <div className="font-bold">{lastResult.message}</div>
                    {lastResult.ok && (
                      <div className="text-[11px] opacity-90 tabular-nums">
                        สุ่มได้ {lastResult.rollPercent.toFixed(1)}% (โอกาสสำเร็จ{' '}
                        {lastResult.successRatePercent}%) · ใช้ {lastResult.goldSpent} G
                        {lastResult.materialsConsumed.length > 0
                          ? ` + ${lastResult.materialsConsumed
                              .map((m) => `${m.itemNameThai} x${m.quantity}`)
                              .join(', ')}`
                          : ''}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Stat Preview Table: Current vs Next Tier */}
              <div className="p-3 bg-[#0D1021] border border-[#2C3668] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-pixel text-[10px] text-[#38BDF8]">
                    ค่าพลังอุปกรณ์ (ปัจจุบัน +{activeLevel}
                    {!isMaxLevel ? ` → ถัดไป +${activeLevel + 1}` : ' · MAX'})
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      {label: 'ATK', cur: currentEffectiveBonuses.atk, next: nextEffectiveBonuses.atk, color: '#FB7185'},
                      {label: 'DEF', cur: currentEffectiveBonuses.def, next: nextEffectiveBonuses.def, color: '#38BDF8'},
                      {label: 'HP', cur: currentEffectiveBonuses.hp, next: nextEffectiveBonuses.hp, color: '#2EE59D'},
                      {label: 'MP', cur: currentEffectiveBonuses.mp, next: nextEffectiveBonuses.mp, color: '#A78BFA'},
                    ] as const
                  ).map((stat) => {
                    const delta = stat.next - stat.cur;
                    return (
                      <div
                        key={stat.label}
                        className="p-2 bg-[#141935] border border-[#27305F] tabular-nums"
                      >
                        <div className="font-pixel text-[10px] text-[#9AA6D6]">
                          {stat.label}
                        </div>
                        <div className="flex items-center gap-1 mt-0.5 text-sm font-bold">
                          <span style={{color: stat.color}}>+{stat.cur}</span>
                          {!isMaxLevel && delta > 0 && (
                            <>
                              <ArrowRight className="w-3.5 h-3.5 text-[#64748B]" />
                              <span className="text-[#FDE047]">+{stat.next}</span>
                              <span className="text-[10px] text-[#2EE59D]">
                                (+{delta})
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Costs & Two-Step Confirmation */}
              {isMaxLevel || !nextReq ? (
                <div className="p-4 bg-[#261A07] border-2 border-[#F5B82E] flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div>
                    <div className="font-pixel text-xs text-[#FDE047]">
                      MAX LEVEL REACHED (+{MAX_ENHANCEMENT_LEVEL})
                    </div>
                    <p className="text-xs text-[#FDE68A] mt-0.5">
                      อุปกรณ์ชิ้นนี้ตีบวกถึงระดับสูงสุด +10 แล้ว ไม่สามารถตีบวกเพิ่มได้อีก
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled
                    className="px-4 py-2.5 min-h-[44px] bg-[#1C1917] border-2 border-[#78716C] text-[#A8A29E] font-pixel text-xs cursor-not-allowed"
                  >
                    MAX +10
                  </button>
                </div>
              ) : (
                <div className="p-3.5 bg-[#0D1021] border-2 border-[#F97316]/70 space-y-3">
                  {/* Success Rate & Gold Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="p-2.5 bg-[#141935] border border-[#2C3668] flex items-center justify-between tabular-nums">
                      <span className="text-xs text-[#C8D0F0]">อัตราสำเร็จ (+{nextReq.fromLevel} → +{nextReq.toLevel})</span>
                      <strong
                        className={`font-pixel text-sm ${
                          nextReq.successRatePercent >= 80
                            ? 'text-[#2EE59D]'
                            : nextReq.successRatePercent >= 50
                              ? 'text-[#FDE047]'
                              : 'text-[#FB7185]'
                        }`}
                      >
                        {nextReq.successRatePercent}%
                      </strong>
                    </div>

                    <div
                      className={`p-2.5 bg-[#141935] border flex items-center justify-between tabular-nums ${
                        hasEnoughGold ? 'border-[#2C3668]' : 'border-[#FB7185]'
                      }`}
                    >
                      <span className="text-xs text-[#C8D0F0] flex items-center gap-1.5">
                        <Coins className="w-3.5 h-3.5 text-[#F5B82E]" />
                        <span>ค่าตีบวก Gold</span>
                      </span>
                      <strong
                        className={`font-pixel text-xs ${
                          hasEnoughGold ? 'text-[#FDE68A]' : 'text-[#FB7185]'
                        }`}
                      >
                        {nextReq.goldCost} G (มี {playerGold} G)
                      </strong>
                    </div>
                  </div>

                  {/* Required Materials */}
                  <div className="space-y-1.5">
                    <div className="font-pixel text-[10px] text-[#F97316] flex items-center gap-1.5">
                      <Flame className="w-3.5 h-3.5" />
                      <span>วัตถุดิบที่ต้องใช้</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {nextReq.materials.map((mat) => {
                        const matDef = getItemDefinition(mat.itemId);
                        const owned =
                          inventorySave.items.find((e) => e.itemId === mat.itemId)
                            ?.quantity ?? 0;
                        const enough = owned >= mat.quantity;
                        return (
                          <div
                            key={mat.itemId}
                            className={`p-2 bg-[#141935] border flex items-center justify-between gap-2 tabular-nums ${
                              enough ? 'border-[#2C3668]' : 'border-[#FB7185]'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              {matDef && (
                                <ItemPixelSprite
                                  iconType={matDef.iconType}
                                  className="w-5 h-5 shrink-0"
                                />
                              )}
                              <span className="text-xs text-[#E2E8F0] truncate">
                                {matDef?.nameThai ?? mat.itemId}
                              </span>
                            </div>
                            <span
                              className={`font-pixel text-xs shrink-0 ${
                                enough ? 'text-[#2EE59D]' : 'text-[#FB7185]'
                              }`}
                            >
                              {owned}/{mat.quantity}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Shortfall Guidance */}
                  {(!hasEnoughGold || missingMaterials.length > 0) && (
                    <div className="p-2.5 bg-[#2A1019] border border-[#FB7185] text-[11px] text-[#FECDD3] space-y-1">
                      {!hasEnoughGold && (
                        <div className="tabular-nums">
                          • Gold ไม่พอ: ขาดอีก {nextReq.goldCost - playerGold} G
                          (ทำเควส ต่อสู้มอนสเตอร์ หรือขายของที่ร้านค้า)
                        </div>
                      )}
                      {missingMaterials.map((m) => (
                        <div key={m.itemId} className="tabular-nums">
                          • ขาด {m.nameThai} อีก {m.shortfall} ชิ้น (ซื้อได้ที่ร้านค้าพ่อค้าบารอน หรือดรอปจากมอนสเตอร์)
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Two-Step Explicit Confirmation */}
                  {!confirmingEnhance ? (
                    <button
                      type="button"
                      disabled={!canEnhanceNow}
                      onClick={handleOpenConfirm}
                      className={`w-full py-3 px-4 min-h-[48px] font-pixel text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors ${
                        canEnhanceNow
                          ? 'pixel-btn-primary cursor-pointer'
                          : 'bg-[#1B2038] border-2 border-[#39457A] text-[#64748B] cursor-not-allowed'
                      }`}
                    >
                      <Hammer className="w-4 h-4 shrink-0" />
                      <span>
                        {forgePhase === 'forging'
                          ? 'กำลังตีบวกอุปกรณ์...'
                          : `เริ่มตีบวก (+${nextReq.fromLevel} → +${nextReq.toLevel})`}
                      </span>
                    </button>
                  ) : (
                    <div className="p-3 bg-[#1E1510] border-2 border-[#F5B82E] space-y-2.5">
                      <div className="text-xs text-[#FDE68A] leading-relaxed tabular-nums">
                        <strong>ยืนยันการตีบวก:</strong> ใช้{' '}
                        <strong>{nextReq.goldCost} G</strong> และ{' '}
                        {nextReq.materials
                          .map(
                            (m) =>
                              `${getItemDefinition(m.itemId)?.nameThai ?? m.itemId} x${m.quantity}`,
                          )
                          .join(' + ')}{' '}
                        (โอกาสสำเร็จ <strong>{nextReq.successRatePercent}%</strong> · หากพลาดอุปกรณ์ไม่เสียหาย)
                      </div>

                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                        <button
                          type="button"
                          onClick={handleConfirmEnhance}
                          className="pixel-btn-primary flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer"
                        >
                          <Hammer className="w-4 h-4 shrink-0" />
                          <span>ยืนยันตีบวกทันที</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onPlayClick();
                            setConfirmingEnhance(false);
                          }}
                          className="pixel-btn-secondary inline-flex items-center justify-center px-4 py-2.5 min-h-[44px] text-xs font-bold cursor-pointer"
                        >
                          ยกเลิก
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Forge Attempt History Ledger */}
          <div className="pixel-frame p-3.5 bg-[#141935] space-y-2.5">
            <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#27305F]">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-[#F97316]" />
                <h3 className="font-pixel text-xs text-[#FED7AA]">
                  ประวัติการตีบวก (FORGE LOG)
                </h3>
              </div>
              <span className="font-pixel text-[10px] text-[#9AA6D6] tabular-nums">
                สำเร็จ {enhancementSave.totalSuccesses} · พลาด {enhancementSave.totalFailures} · ใช้รวม {enhancementSave.totalGoldSpentOnEnhancement} G
              </span>
            </div>

            {enhancementSave.attempts.length === 0 ? (
              <p className="text-xs text-[#9AA6D6]">
                ยังไม่มีประวัติการตีบวก — เลือกอุปกรณ์และกดเริ่มตีบวกเพื่อเสริมพลัง!
              </p>
            ) : (
              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {enhancementSave.attempts.slice(0, 8).map((att) => (
                  <div
                    key={att.attemptId}
                    className="p-2 bg-[#0D1021] border border-[#27305F] flex flex-wrap items-center justify-between gap-2 text-[11px] tabular-nums"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-1.5 py-0.5 border font-pixel text-[9px] ${
                          att.succeeded
                            ? 'bg-[#0F2B23] border-[#2EE59D] text-[#A7F3D0]'
                            : 'bg-[#2A1019] border-[#F59E0B] text-[#FDE68A]'
                        }`}
                      >
                        {att.succeeded ? 'SUCCESS' : 'SAFE FAIL'}
                      </span>
                      <span className="text-[#E2E8F0] font-bold">
                        {att.itemNameThai}
                      </span>
                      <span className="text-[#9AA6D6] font-pixel text-[10px]">
                        +{att.fromLevel} → +{att.toLevel}
                      </span>
                    </div>
                    <span className="text-[#FDE68A] font-pixel text-[10px]">
                      -{att.goldSpent} G ({att.successRatePercent}%)
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      )}
    </section>
  );
}
