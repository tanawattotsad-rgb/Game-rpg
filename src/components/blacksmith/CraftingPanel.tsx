import {
  CheckCircle2,
  Coins,
  Hammer,
  History,
  Sparkles,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import {
  canCraftRecipe,
  CRAFTING_RECIPES,
  getOwnedItemQuantity,
} from '../../data/craftingData';
import {getEquipmentSetsForItem} from '../../data/equipmentSetData';
import {getItemDefinition, RARITY_STYLES} from '../../data/itemData';
import type {
  CombatSaveData,
  CraftingActionResult,
  CraftingCategory,
  CraftingSaveData,
  EnhancementSaveData,
  InventorySaveData,
  QuestSaveData,
  SavedCharacterRecord,
  ShopSaveData,
} from '../../types/rpg';
import {craftRecipeAndSave} from '../../utils/storage';
import {ItemPixelSprite} from '../inventory/ItemPixelSprite';
import {PixelCoinIcon} from '../quest/QuestIconSprite';

type RecipeFilter = 'all' | CraftingCategory;

interface CraftingPanelProps {
  character: SavedCharacterRecord;
  questSave: QuestSaveData;
  shopSave: ShopSaveData;
  combatSave: CombatSaveData;
  enhancementSave: EnhancementSaveData;
  craftingSave: CraftingSaveData;
  inventorySave: InventorySaveData;
  playerGold: number;
  totalCombinedXp: number;
  onCraftCompleted: (result: CraftingActionResult) => void;
  onPlayClick: () => void;
  onPlaySuccess?: () => void;
  onPlayError?: () => void;
}

function generateCraftTxId(recipeId: string): string {
  return `craft-${recipeId}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function CraftingPanel({
  character,
  questSave,
  shopSave,
  combatSave,
  enhancementSave,
  craftingSave,
  inventorySave,
  playerGold,
  totalCombinedXp,
  onCraftCompleted,
  onPlayClick,
  onPlaySuccess,
  onPlayError,
}: CraftingPanelProps) {
  const [filter, setFilter] = useState<RecipeFilter>('all');
  const [selectedRecipeId, setSelectedRecipeId] = useState<string>(
    () => CRAFTING_RECIPES[0]?.id ?? '',
  );
  const [lastResult, setLastResult] = useState<CraftingActionResult | null>(null);

  const filteredRecipes = useMemo(() => {
    if (filter === 'all') return CRAFTING_RECIPES;
    return CRAFTING_RECIPES.filter((r) => r.category === filter);
  }, [filter]);

  const activeRecipe = useMemo(
    () =>
      filteredRecipes.find((r) => r.id === selectedRecipeId) ??
      filteredRecipes[0] ??
      CRAFTING_RECIPES[0],
    [filteredRecipes, selectedRecipeId],
  );

  const outputDef = activeRecipe
    ? getItemDefinition(activeRecipe.outputItemId)
    : undefined;
  const outputRarity = outputDef ? RARITY_STYLES[outputDef.rarity] : null;
  const outputSets = outputDef ? getEquipmentSetsForItem(outputDef.id) : [];

  const craftCheck = useMemo(
    () =>
      canCraftRecipe({
        recipe: activeRecipe,
        inventoryItems: inventorySave.items,
        playerGold,
      }),
    [activeRecipe, inventorySave.items, playerGold],
  );

  const handleCraft = () => {
    if (!activeRecipe) return;
    const result = craftRecipeAndSave({
      character,
      recipeId: activeRecipe.id,
      clientTxId: generateCraftTxId(activeRecipe.id),
      questSave,
      shopSave,
      combatSave,
      enhancementSave,
      currentCraftingSave: craftingSave,
      currentInventory: inventorySave,
      totalXp: totalCombinedXp,
    });
    setLastResult(result);
    if (result.ok) {
      onPlaySuccess?.();
      onCraftCompleted(result);
    } else {
      onPlayError?.();
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-5 pt-4 grid grid-cols-1 lg:grid-cols-12 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-12 gap-4 items-start">
      {/* LEFT: Recipe Selector */}
      <div className="lg:col-span-5 [@media(orientation:landscape)_and_(max-height:560px)]:col-span-5 pixel-frame p-3 sm:p-4 bg-[#141935] space-y-3">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#27305F]">
          <div>
            <h2 className="font-pixel text-xs text-[#FDE68A]">
              1. เลือกสูตรคราฟต์ (CRAFTING)
            </h2>
            <p className="text-[11px] text-[#9AA6D6] mt-0.5">
              หลอมวัตถุดิบจากป่ามรกตและดันเจียนเป็นไอเทมและชิ้นเซต
            </p>
          </div>
          <span className="font-pixel text-[10px] text-[#F5B82E] bg-[#0D1021] border border-[#2C3668] px-2 py-1 tabular-nums">
            {CRAFTING_RECIPES.length} สูตร
          </span>
        </div>

        {/* Category Filter Tabs */}
        <div className="grid grid-cols-4 gap-1.5">
          {(
            [
              {id: 'all', label: 'ทั้งหมด'},
              {id: 'consumable', label: 'ยา'},
              {id: 'equipment', label: 'อุปกรณ์'},
              {id: 'accessory', label: 'ประดับ'},
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  onPlayClick();
                  setFilter(tab.id);
                  setLastResult(null);
                }}
                className={`px-2 py-2 min-h-[42px] border-2 font-pixel text-[10px] transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#2B200B] border-[#F5B82E] text-[#FDE68A]'
                    : 'bg-[#0D1021] border-[#27305F] text-[#9AA6D6] hover:border-[#475596]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Recipe List */}
        <div className="space-y-2 max-h-[56vh] [@media(orientation:landscape)_and_(max-height:560px)]:max-h-[60vh] overflow-y-auto pr-1">
          {filteredRecipes.map((recipe) => {
            const def = getItemDefinition(recipe.outputItemId);
            const rarity = def ? RARITY_STYLES[def.rarity] : RARITY_STYLES.Common;
            const check = canCraftRecipe({
              recipe,
              inventoryItems: inventorySave.items,
              playerGold,
            });
            const isSelected = activeRecipe?.id === recipe.id;
            const sets = def ? getEquipmentSetsForItem(def.id) : [];

            return (
              <button
                key={recipe.id}
                type="button"
                onClick={() => {
                  onPlayClick();
                  setSelectedRecipeId(recipe.id);
                  setLastResult(null);
                }}
                className={`w-full text-left p-2.5 min-h-[62px] border-2 flex items-center gap-3 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#1D2448] border-[#F5B82E] shadow-[0_0_0_1px_#F5B82E]'
                    : 'bg-[#0D1021] border-[#27305F] hover:border-[#4B5B9C]'
                }`}
              >
                <div
                  className="w-11 h-11 shrink-0 border-2 flex items-center justify-center"
                  style={{
                    borderColor: rarity.borderHex,
                    backgroundColor: rarity.bgHex,
                  }}
                >
                  {def && (
                    <ItemPixelSprite iconType={def.iconType} className="w-7 h-7" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-xs sm:text-sm text-[#F4F6FF] truncate">
                      {recipe.nameThai}
                    </span>
                    <span
                      className={`px-1.5 py-0.5 border font-pixel text-[8px] shrink-0 ${
                        check.ok
                          ? 'bg-[#0B2A20] border-[#2EE59D] text-[#A7F3D0]'
                          : 'bg-[#1E243B] border-[#475569] text-[#94A3B8]'
                      }`}
                    >
                      {check.ok ? 'READY' : 'LOCKED'}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[10px]">
                    <span className="text-[#FDE68A] font-pixel inline-flex items-center gap-1 tabular-nums">
                      <Coins className="w-3 h-3" />
                      {recipe.goldCost}G
                    </span>
                    {sets.length > 0 && (
                      <span className="px-1 py-[1px] border border-[#38BDF8] bg-[#0C2538] text-[#BAE6FD] font-pixel text-[8px]">
                        SET: {sets[0].nameEnglish.replace(' Set', '')}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* RIGHT: Recipe Detail, Materials, Craft Button & History */}
      <div className="lg:col-span-7 [@media(orientation:landscape)_and_(max-height:560px)]:col-span-7 space-y-4">
        {activeRecipe && outputDef && outputRarity && (
          <div className="pixel-frame-gold p-3.5 sm:p-5 bg-[#12162F] space-y-4">
            <div className="flex items-start gap-3 pb-3 border-b border-[#27305F]">
              <div
                className="w-16 h-16 shrink-0 border-2 flex items-center justify-center"
                style={{
                  borderColor: outputRarity.borderHex,
                  backgroundColor: outputRarity.bgHex,
                }}
              >
                <ItemPixelSprite
                  iconType={outputDef.iconType}
                  className="w-10 h-10"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className="px-1.5 py-0.5 border font-pixel text-[9px]"
                    style={{
                      color: outputRarity.textHex,
                      borderColor: outputRarity.borderHex,
                      backgroundColor: outputRarity.bgHex,
                    }}
                  >
                    {outputDef.rarity}
                  </span>
                  <span className="font-pixel text-[10px] text-[#F5B82E]">
                    ×{activeRecipe.outputQuantity}
                  </span>
                  {outputSets.length > 0 && (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 border border-[#38BDF8] bg-[#0C2538] text-[#BAE6FD] font-pixel text-[9px]">
                      <Sparkles className="w-2.5 h-2.5" />
                      {outputSets[0].nameThai}
                    </span>
                  )}
                </div>
                <h3 className="mt-1 text-base sm:text-lg font-bold text-white">
                  {activeRecipe.nameThai}
                </h3>
                <p className="text-xs text-[#CBD5E1] mt-0.5">
                  {activeRecipe.descriptionThai}
                </p>
              </div>
            </div>

            {/* Output Item Stats */}
            {(outputDef.statBonuses.hp > 0 ||
              outputDef.statBonuses.mp > 0 ||
              outputDef.statBonuses.atk > 0 ||
              outputDef.statBonuses.def > 0) && (
              <div className="grid grid-cols-4 gap-2 p-2.5 bg-[#0D1021] border-2 border-[#27305F] text-center">
                <div>
                  <div className="font-pixel text-[9px] text-[#FCA5A5]">HP</div>
                  <div className="font-pixel text-xs text-white tabular-nums">
                    +{outputDef.statBonuses.hp}
                  </div>
                </div>
                <div>
                  <div className="font-pixel text-[9px] text-[#7DD3FC]">MP</div>
                  <div className="font-pixel text-xs text-white tabular-nums">
                    +{outputDef.statBonuses.mp}
                  </div>
                </div>
                <div>
                  <div className="font-pixel text-[9px] text-[#FCD34D]">ATK</div>
                  <div className="font-pixel text-xs text-white tabular-nums">
                    +{outputDef.statBonuses.atk}
                  </div>
                </div>
                <div>
                  <div className="font-pixel text-[9px] text-[#6EE7B7]">DEF</div>
                  <div className="font-pixel text-xs text-white tabular-nums">
                    +{outputDef.statBonuses.def}
                  </div>
                </div>
              </div>
            )}

            {/* Required Materials & Gold */}
            <div className="space-y-2">
              <div className="font-pixel text-[10px] text-[#F5B82E]">
                วัตถุดิบและค่าใช้จ่ายที่ต้องใช้
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeRecipe.materials.map((mat) => {
                  const matDef = getItemDefinition(mat.itemId);
                  const owned = getOwnedItemQuantity(
                    inventorySave.items,
                    mat.itemId,
                  );
                  const enough = owned >= mat.quantity;
                  return (
                    <div
                      key={mat.itemId}
                      className={`p-2.5 border-2 flex items-center gap-2.5 ${
                        enough
                          ? 'bg-[#0D1F1B] border-[#2EE59D]/70'
                          : 'bg-[#1D1219] border-[#FB7185]/70'
                      }`}
                    >
                      <div className="w-9 h-9 bg-[#0D1021] border border-[#2C3668] flex items-center justify-center shrink-0">
                        {matDef && (
                          <ItemPixelSprite
                            iconType={matDef.iconType}
                            className="w-6 h-6"
                          />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-semibold text-white truncate">
                          {matDef?.nameThai ?? mat.itemId}
                        </div>
                        <div
                          className={`font-pixel text-[10px] tabular-nums ${
                            enough ? 'text-[#2EE59D]' : 'text-[#FDA4AF]'
                          }`}
                        >
                          มี {owned} / ใช้ {mat.quantity}
                        </div>
                      </div>
                    </div>
                  );
                })}

                <div
                  className={`p-2.5 border-2 flex items-center gap-2.5 ${
                    playerGold >= activeRecipe.goldCost
                      ? 'bg-[#1E1A0D] border-[#F5B82E]/80'
                      : 'bg-[#1D1219] border-[#FB7185]/70'
                  }`}
                >
                  <div className="w-9 h-9 bg-[#0D1021] border border-[#F5B82E]/60 flex items-center justify-center shrink-0">
                    <PixelCoinIcon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-white">
                      ค่าบริการตีเหล็ก (Gold)
                    </div>
                    <div
                      className={`font-pixel text-[10px] tabular-nums ${
                        playerGold >= activeRecipe.goldCost
                          ? 'text-[#FDE68A]'
                          : 'text-[#FDA4AF]'
                      }`}
                    >
                      มี {playerGold} G / ใช้ {activeRecipe.goldCost} G
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {lastResult && (
              <div
                className={`p-2.5 border-2 text-xs font-semibold flex items-center gap-2 ${
                  lastResult.ok
                    ? 'bg-[#0B2A20] border-[#2EE59D] text-[#A7F3D0]'
                    : 'bg-[#2A1118] border-[#FB7185] text-[#FECDD3]'
                }`}
              >
                {lastResult.ok && (
                  <CheckCircle2 className="w-4 h-4 text-[#2EE59D] shrink-0" />
                )}
                <span>{lastResult.message}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleCraft}
              disabled={!craftCheck.ok}
              className={`w-full min-h-[48px] py-3 px-4 inline-flex items-center justify-center gap-2 text-sm font-bold ${
                craftCheck.ok
                  ? 'pixel-btn-primary cursor-pointer'
                  : 'pixel-btn-disabled'
              }`}
            >
              <Hammer className="w-4 h-4 shrink-0" />
              <span>
                {craftCheck.ok
                  ? `คราฟต์ ${activeRecipe.nameThai} (-${activeRecipe.goldCost} G)`
                  : craftCheck.reason === 'insufficient_gold'
                    ? 'Gold ไม่เพียงพอสำหรับการคราฟต์'
                    : 'วัตถุดิบยังไม่ครบสำหรับสูตรนี้'}
              </span>
            </button>
          </div>
        )}

        {/* Recent Crafting History */}
        <div className="pixel-frame p-3 sm:p-4 bg-[#141935] space-y-2">
          <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#27305F]">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-[#F5B82E]" />
              <h3 className="font-pixel text-[11px] text-[#FDE68A]">
                ประวัติการคราฟต์ ({craftingSave.totalCrafts})
              </h3>
            </div>
            <span className="font-pixel text-[10px] text-[#9AA6D6] tabular-nums">
              ใช้รวม {craftingSave.totalGoldSpentOnCrafting} G
            </span>
          </div>
          {craftingSave.history.length === 0 ? (
            <p className="text-xs text-[#9AA6D6] py-2">
              ยังไม่มีประวัติการคราฟต์ ลองเลือกสูตรด้านซ้ายแล้วกดคราฟต์ได้เลย
            </p>
          ) : (
            <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
              {craftingSave.history.slice(0, 8).map((rec) => (
                <div
                  key={rec.clientTxId}
                  className="px-2.5 py-1.5 bg-[#0D1021] border border-[#27305F] flex items-center justify-between gap-2 text-xs"
                >
                  <span className="text-white font-semibold truncate">
                    {rec.outputItemNameThai} ×{rec.outputQuantity}
                  </span>
                  <span className="font-pixel text-[10px] text-[#FDE68A] tabular-nums shrink-0">
                    -{rec.goldSpent} G
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
