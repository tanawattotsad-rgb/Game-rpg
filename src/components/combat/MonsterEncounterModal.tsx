import {Swords, X} from 'lucide-react';
import {MONSTERS} from '../../data/combatData';
import {getItemDefinition} from '../../data/itemData';
import type {CombatSaveData, MonsterDefinition, MonsterId} from '../../types/rpg';
import {MonsterPixelSprite} from './MonsterPixelSprite';

interface MonsterEncounterModalProps {
  heroLevel: number;
  combatSave: CombatSaveData;
  onStartBattle: (monsterId: MonsterId) => void;
  onClose: () => void;
}

const DIFF_COLORS: Record<MonsterDefinition['difficulty'], string> = {
  Easy: '#2EE59D',
  Normal: '#38BDF8',
  Hard: '#A78BFA',
  Boss: '#F5B82E',
};

export function MonsterEncounterModal({
  heroLevel,
  combatSave,
  onStartBattle,
  onClose,
}: MonsterEncounterModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="เลือกพื้นที่ต่อสู้กับมอนสเตอร์"
      className="fixed inset-0 z-50 bg-[#070914]/82 flex items-center justify-center p-2 sm:p-4 safe-inset-hud"
    >
      <div className="pixel-modal-enter pixel-frame-gold max-w-3xl w-full bg-[#12162F] flex flex-col overflow-hidden max-h-[calc(100dvh-16px)] shadow-2xl">
        {/* Pinned Header */}
        <header className="shrink-0 flex items-center justify-between gap-2 px-4 py-2.5 sm:px-5 sm:py-3.5 border-b-2 border-[#252D57] bg-[#161B36]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 bg-[#2A1818] border-2 border-[#FB7185] flex items-center justify-center shrink-0">
              <Swords className="w-5 h-5 text-[#FB7185]" />
            </div>
            <div className="min-w-0">
              <h2 className="font-pixel text-sm sm:text-base text-[#F5B82E] truncate">
                MONSTER BATTLE ZONES
              </h2>
              <p className="text-xs text-[#C8D0F0] truncate">
                เลือกมอนสเตอร์ในพื้นที่รอบหมู่บ้านเพื่อเข้าสู่การต่อสู้แบบ Real-time 2D (LV.{heroLevel})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างเลือกมอนสเตอร์"
            className="pixel-btn-secondary w-11 h-11 inline-flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4 text-white" />
          </button>
        </header>

        {/* Scrollable Monster List Grid */}
        <div className="flex-1 min-h-0 overflow-y-auto modal-scroll-safe p-3.5 sm:p-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {MONSTERS.map((monster) => {
            const defeated = combatSave.defeatedCountsByMonsterId[monster.id] ?? 0;
            const dropDef = getItemDefinition(monster.dropItemId);
            const diffColor = DIFF_COLORS[monster.difficulty];

            return (
              <article
                key={monster.id}
                className="p-3 bg-[#161B36] border-2 border-[#313B70] flex flex-col justify-between gap-2.5"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`${
                      monster.difficulty === 'Boss' ? 'w-16 h-16' : 'w-14 h-14'
                    } bg-[#0D1021] border-2 flex items-center justify-center shrink-0 p-1`}
                    style={{borderColor: monster.accentHex}}
                  >
                    <MonsterPixelSprite
                      monsterId={monster.id}
                      className="w-full h-full"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5 flex-wrap">
                      <h3 className="text-sm font-bold text-white truncate">
                        {monster.nameThai} ({monster.nameEnglish})
                      </h3>
                      <span
                        className="font-pixel text-[9px] px-1.5 py-0.5 bg-[#0D1021] border"
                        style={{borderColor: diffColor, color: diffColor}}
                      >
                        {monster.difficulty}
                      </span>
                    </div>

                    <div className="text-[11px] text-[#9AA6D6] mt-0.5">
                      พื้นที่: <span className="text-[#E2E8F0]">{monster.zoneNameThai}</span> · พิกัด ({monster.spawnX}, {monster.spawnY})
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-pixel text-[10px] text-[#C8D0F0] tabular-nums">
                      <span className="text-[#EF4444]">HP {monster.maxHp}</span>
                      <span>ATK {monster.atk}</span>
                      <span>DEF {monster.def}</span>
                      <span className="text-[#38BDF8]">+{monster.expReward} EXP</span>
                      <span className="text-[#FDE68A]">+{monster.goldReward} G</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#252D57] text-[11px]">
                  <div className="min-w-0 text-[#A5B1DE] truncate">
                    <span>ดรอป: </span>
                    <strong className="text-[#A7F3D0]">
                      {dropDef?.nameThai ?? monster.dropItemId}
                    </strong>
                    {defeated > 0 && (
                      <span className="ml-2 font-pixel text-[9px] text-[#2EE59D]">
                        · ชนะแล้ว {defeated}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onStartBattle(monster.id)}
                    className="pixel-btn-primary inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] text-xs font-bold shrink-0 cursor-pointer"
                  >
                    <Swords className="w-3.5 h-3.5 shrink-0" />
                    <span>ต่อสู้!</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
        </div>
      </div>
    </div>
  );
}
