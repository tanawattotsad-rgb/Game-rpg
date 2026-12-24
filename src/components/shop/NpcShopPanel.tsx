import {Backpack, Coins, ShoppingBag, Store} from 'lucide-react';
import {SHOP_CATEGORIES, SHOP_LISTINGS} from '../../data/shopData';
import type {ShopSaveData} from '../../types/rpg';
import {PixelCoinIcon} from '../quest/QuestIconSprite';

interface NpcShopPanelProps {
  playerGold: number;
  shopSave: ShopSaveData;
  onOpenShop: () => void;
  onOpenInventory: () => void;
}

export function NpcShopPanel({
  playerGold,
  shopSave,
  onOpenShop,
  onOpenInventory,
}: NpcShopPanelProps) {
  const availableItemCount = SHOP_LISTINGS.filter(
    (l) => (shopSave.stockByItemId[l.itemId] ?? 0) > 0,
  ).length;
  const totalUnitsInStock = SHOP_LISTINGS.reduce(
    (sum, l) => sum + (shopSave.stockByItemId[l.itemId] ?? 0),
    0,
  );

  return (
    <div className="pixel-panel-enter mt-3 p-3 sm:p-3.5 bg-[#0D1021] border-2 border-[#F5B82E]/80 space-y-3">
      {/* Header Summary */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#27305F]">
        <div className="flex items-center gap-2">
          <Store className="w-4 h-4 text-[#FB923C] shrink-0" />
          <span className="font-pixel text-xs text-[#FED7AA]">
            ร้านค้าคาราวานพ่อค้าบารอน (BARON MERCHANT SHOP)
          </span>
        </div>

        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#161B36] border border-[#2C3668] text-[#FDE68A] font-pixel text-xs tabular-nums">
          <PixelCoinIcon className="w-3.5 h-3.5 shrink-0" />
          <span>{playerGold} Gold</span>
        </div>
      </div>

      {/* Category Preview & Stock Info */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
        <div className="p-2.5 bg-[#141935] border border-[#2C3668] space-y-1">
          <div className="font-pixel text-[10px] text-[#F5B82E]">
            คลังสินค้าเปิดขาย ({SHOP_CATEGORIES.length} หมวดหมู่)
          </div>
          <div className="text-[#C8D0F0] leading-relaxed">
            {SHOP_CATEGORIES.map((c) => c.labelThai).join(' · ')}
          </div>
        </div>

        <div className="p-2.5 bg-[#141935] border border-[#2C3668] flex flex-col justify-between gap-1">
          <div className="flex items-center justify-between text-[#C8D0F0]">
            <span>สินค้าพร้อมจำหน่าย:</span>
            <strong className="font-pixel text-[#2EE59D] tabular-nums">
              {availableItemCount}/{SHOP_LISTINGS.length} รายการ ({totalUnitsInStock} ชิ้น)
            </strong>
          </div>
          <div className="flex items-center justify-between text-[#9AA6D6]">
            <span>ประวัติซื้อ–ขายของท่าน:</span>
            <span className="font-pixel text-[#FDE68A] tabular-nums">
              {shopSave.transactions.length} รายการ
            </span>
          </div>
        </div>
      </div>

      {/* Direct Action Buttons */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
        <button
          type="button"
          onClick={onOpenInventory}
          className="pixel-btn-secondary inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[44px] text-xs font-bold cursor-pointer"
        >
          <Backpack className="w-4 h-4 text-[#38BDF8] shrink-0" />
          <span>เช็คกระเป๋า &amp; ถอดอุปกรณ์ก่อนขาย</span>
        </button>

        <button
          type="button"
          onClick={onOpenShop}
          className="pixel-btn-primary inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4 shrink-0" />
          <span>เปิดร้านค้า (Buy &amp; Sell)</span>
          <Coins className="w-4 h-4 shrink-0" />
        </button>
      </div>
    </div>
  );
}
