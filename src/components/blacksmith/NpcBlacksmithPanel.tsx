import {Backpack, Coins, Flame, Hammer, ShoppingBag} from 'lucide-react';
import {
  ENHANCEMENT_CRYSTAL_ITEM_ID,
  ENHANCEMENT_STONE_ITEM_ID,
} from '../../data/enhancementData';
import type {EnhancementSaveData, InventorySaveData} from '../../types/rpg';
import {PixelCoinIcon} from '../quest/QuestIconSprite';

interface NpcBlacksmithPanelProps {
  playerGold: number;
  inventorySave: InventorySaveData;
  enhancementSave: EnhancementSaveData;
  onOpenBlacksmith: () => void;
  onOpenShop: () => void;
  onOpenInventory: () => void;
}

export function NpcBlacksmithPanel({
  playerGold,
  inventorySave,
  enhancementSave,
  onOpenBlacksmith,
  onOpenShop,
  onOpenInventory,
}: NpcBlacksmithPanelProps) {
  const stoneCount =
    inventorySave.items.find((e) => e.itemId === ENHANCEMENT_STONE_ITEM_ID)
      ?.quantity ?? 0;
  const crystalCount =
    inventorySave.items.find((e) => e.itemId === ENHANCEMENT_CRYSTAL_ITEM_ID)
      ?.quantity ?? 0;
  const equippedCount = Object.values(inventorySave.equipped).filter(Boolean).length;

  return (
    <div className="mt-3 p-3 sm:p-3.5 bg-[#0D1021] border-2 border-[#F97316] space-y-3">
      {/* Header Summary */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#27305F]">
        <div className="flex items-center gap-2">
          <Hammer className="w-4 h-4 text-[#F97316] shrink-0" />
          <span className="font-pixel text-xs text-[#FED7AA]">
            โรงตีเหล็กโบริน (BORIN&apos;S ENHANCEMENT FORGE)
          </span>
        </div>

        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#161B36] border border-[#2C3668] text-[#FDE68A] font-pixel text-xs tabular-nums">
          <PixelCoinIcon className="w-3.5 h-3.5 shrink-0" />
          <span>{playerGold} Gold</span>
        </div>
      </div>

      {/* Material & Forge Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
        <div className="p-2.5 bg-[#141935] border border-[#2C3668] space-y-1">
          <div className="font-pixel text-[10px] text-[#F97316] flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5" />
            <span>วัตถุดิบตีบวกในกระเป๋า</span>
          </div>
          <div className="flex items-center justify-between text-[#C8D0F0] tabular-nums">
            <span>ศิลาตีบวก (Forge Stone):</span>
            <strong className="font-pixel text-[#FDBA74]">{stoneCount} ชิ้น</strong>
          </div>
          <div className="flex items-center justify-between text-[#C8D0F0] tabular-nums">
            <span>ผลึกดารา (+5 ขึ้นไป):</span>
            <strong className="font-pixel text-[#7DD3FC]">{crystalCount} ชิ้น</strong>
          </div>
        </div>

        <div className="p-2.5 bg-[#141935] border border-[#2C3668] flex flex-col justify-between gap-1">
          <div className="flex items-center justify-between text-[#C8D0F0] tabular-nums">
            <span>อุปกรณ์ที่สวมใส่อยู่:</span>
            <strong className="font-pixel text-[#2EE59D]">
              {equippedCount}/6 ช่อง
            </strong>
          </div>
          <div className="flex items-center justify-between text-[#9AA6D6] tabular-nums">
            <span>สถิติการตีบวก:</span>
            <span className="font-pixel text-[#FDE68A]">
              สำเร็จ {enhancementSave.totalSuccesses}/{enhancementSave.totalAttempts} ครั้ง
            </span>
          </div>
        </div>
      </div>

      {/* Direct Action Buttons */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenInventory}
            className="pixel-btn-secondary flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[44px] text-xs font-bold cursor-pointer"
          >
            <Backpack className="w-4 h-4 text-[#38BDF8] shrink-0" />
            <span>กระเป๋าอุปกรณ์</span>
          </button>

          <button
            type="button"
            onClick={onOpenShop}
            className="pixel-btn-secondary flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[44px] text-xs font-bold cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 text-[#FB923C] shrink-0" />
            <span>ซื้อศิลาตีบวก</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenBlacksmith}
          className="pixel-btn-primary inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer"
        >
          <Hammer className="w-4 h-4 shrink-0" />
          <span>เปิดหน้าต่างตีบวก (Forge +0 → +10)</span>
          <Coins className="w-4 h-4 shrink-0" />
        </button>
      </div>
    </div>
  );
}
