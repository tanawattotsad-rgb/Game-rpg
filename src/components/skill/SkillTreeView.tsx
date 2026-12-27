import {
  ArrowRight,
  Check,
  Heart,
  Lock,
  RotateCcw,
  Shield,
  Sparkles,
  Sword,
  X,
  Zap,
} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {getSkillsForClass} from '../../data/combatData';
import {CHARACTER_CLASSES} from '../../data/landingData';
import {
  canUpgradeSkillNode,
  computeSkillPointSummary,
  computeSkillTreePassiveBonuses,
  getEffectiveSkillsForClass,
  getSkillTreeForClass,
  getSkillTreeNodeById,
} from '../../data/skillTreeData';
import type {
  CombatSkillDefinition,
  SavedCharacterRecord,
  SkillTreeNodeDefinition,
  SkillTreeSaveData,
} from '../../types/rpg';
import {
  loadSkillTreeSaveState,
  resetSkillTreeAndSave,
  upgradeSkillNodeAndSave,
} from '../../utils/storage';

interface SkillTreeViewProps {
  character: SavedCharacterRecord;
  heroLevel: number;
  initialSave?: SkillTreeSaveData;
  onSaveChanged?: (nextSave: SkillTreeSaveData) => void;
  onPlayClick?: () => void;
  onPlaySuccess?: () => void;
  onPlayError?: () => void;
  onClose: () => void;
}

interface StatDiffRow {
  label: string;
  before: string;
  after: string;
}

function buildActiveDiffRows(
  beforeSkill: CombatSkillDefinition,
  afterSkill: CombatSkillDefinition,
): StatDiffRow[] {
  const rows: StatDiffRow[] = [];
  if (beforeSkill.powerMultiplier !== afterSkill.powerMultiplier) {
    rows.push({
      label: 'ความแรง',
      before: `${beforeSkill.powerMultiplier.toFixed(2)}x`,
      after: `${afterSkill.powerMultiplier.toFixed(2)}x`,
    });
  }
  if (beforeSkill.cooldownMs !== afterSkill.cooldownMs) {
    rows.push({
      label: 'คูลดาวน์',
      before: `${(beforeSkill.cooldownMs / 1000).toFixed(2)}s`,
      after: `${(afterSkill.cooldownMs / 1000).toFixed(2)}s`,
    });
  }
  if (beforeSkill.mpCost !== afterSkill.mpCost) {
    rows.push({
      label: 'ใช้ MP',
      before: `${beforeSkill.mpCost}`,
      after: `${afterSkill.mpCost}`,
    });
  }
  if (beforeSkill.critChanceBonus !== afterSkill.critChanceBonus) {
    rows.push({
      label: 'คริติคอล',
      before: `+${Math.round(beforeSkill.critChanceBonus * 1000) / 10}%`,
      after: `+${Math.round(afterSkill.critChanceBonus * 1000) / 10}%`,
    });
  }
  if ((beforeSkill.healHpAmount ?? 0) !== (afterSkill.healHpAmount ?? 0)) {
    rows.push({
      label: 'ฟื้น HP',
      before: `+${beforeSkill.healHpAmount ?? 0}`,
      after: `+${afterSkill.healHpAmount ?? 0}`,
    });
  }
  if ((beforeSkill.healHpScalingAtk ?? 0) !== (afterSkill.healHpScalingAtk ?? 0)) {
    rows.push({
      label: 'สเกลฮีล ATK',
      before: `${Math.round((beforeSkill.healHpScalingAtk ?? 0) * 100)}%`,
      after: `${Math.round((afterSkill.healHpScalingAtk ?? 0) * 100)}%`,
    });
  }
  if ((beforeSkill.ignoreDefFraction ?? 0) !== (afterSkill.ignoreDefFraction ?? 0)) {
    rows.push({
      label: 'เจาะเกราะ',
      before: `${Math.round((beforeSkill.ignoreDefFraction ?? 0) * 100)}%`,
      after: `${Math.round((afterSkill.ignoreDefFraction ?? 0) * 100)}%`,
    });
  }
  if ((beforeSkill.defenseBuffPercent ?? 0) !== (afterSkill.defenseBuffPercent ?? 0)) {
    rows.push({
      label: 'ลดดาเมจ',
      before: `${beforeSkill.defenseBuffPercent ?? 0}%`,
      after: `${afterSkill.defenseBuffPercent ?? 0}%`,
    });
  }
  if ((beforeSkill.defenseBuffDurationMs ?? 0) !== (afterSkill.defenseBuffDurationMs ?? 0)) {
    rows.push({
      label: 'ระยะเวลาโล่',
      before: `${((beforeSkill.defenseBuffDurationMs ?? 0) / 1000).toFixed(1)}s`,
      after: `${((afterSkill.defenseBuffDurationMs ?? 0) / 1000).toFixed(1)}s`,
    });
  }
  return rows;
}

function getLockMessage(
  node: SkillTreeNodeDefinition,
  reason: ReturnType<typeof canUpgradeSkillNode>['reason'],
  missingPrereq?: string,
): string {
  switch (reason) {
    case 'max_rank':
      return 'อัปเกรดถึงระดับสูงสุด (MAX) แล้ว';
    case 'level_locked':
      return `ต้องถึง LV.${node.requiredLevel} เพื่อปลดล็อก`;
    case 'prerequisite_locked':
      return `ต้องอัป "${missingPrereq ?? 'สกิลก่อนหน้า'}" อย่างน้อย LV.1`;
    case 'no_points':
      return 'แต้มสกิลไม่เพียงพอ (เลื่อนเลเวลเพื่อรับเพิ่ม +1 แต้ม/เลเวล)';
    default:
      return 'ยังไม่สามารถอัปเกรดได้';
  }
}

export function SkillTreeView({
  character,
  heroLevel,
  initialSave,
  onSaveChanged,
  onPlayClick,
  onPlaySuccess,
  onPlayError,
  onClose,
}: SkillTreeViewProps) {
  const [skillSave, setSkillSave] = useState<SkillTreeSaveData>(
    () => initialSave ?? loadSkillTreeSaveState(character),
  );
  const nodes = useMemo(
    () => getSkillTreeForClass(character.classId),
    [character.classId],
  );
  const classInfo = useMemo(
    () =>
      CHARACTER_CLASSES.find((c) => c.id === character.classId) ??
      CHARACTER_CLASSES[0],
    [character.classId],
  );
  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    () => nodes[0]?.id ?? '',
  );
  const [feedback, setFeedback] = useState<{text: string; ok: boolean} | null>(
    null,
  );
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const pointsSummary = useMemo(
    () =>
      computeSkillPointSummary(
        character.classId,
        heroLevel,
        skillSave.ranksBySkillId,
      ),
    [character.classId, heroLevel, skillSave.ranksBySkillId],
  );

  const passiveBonuses = useMemo(
    () =>
      computeSkillTreePassiveBonuses(
        character.classId,
        skillSave.ranksBySkillId,
      ),
    [character.classId, skillSave.ranksBySkillId],
  );

  const selectedNode = useMemo(
    () =>
      getSkillTreeNodeById(character.classId, selectedNodeId) ?? nodes[0],
    [character.classId, nodes, selectedNodeId],
  );

  const selectedRank = selectedNode
    ? (skillSave.ranksBySkillId[selectedNode.id] ?? 0)
    : 0;

  const selectedCheck = useMemo(
    () =>
      selectedNode
        ? canUpgradeSkillNode(
            character.classId,
            heroLevel,
            skillSave.ranksBySkillId,
            selectedNode.id,
          )
        : {ok: false, reason: 'node_not_found' as const},
    [character.classId, heroLevel, selectedNode, skillSave.ranksBySkillId],
  );

  const diffRows = useMemo<StatDiffRow[]>(() => {
    if (!selectedNode) return [];
    const nextRank = Math.min(selectedNode.maxRank, selectedRank + 1);

    if (selectedNode.kind === 'passive' && selectedNode.passivePerRank) {
      const p = selectedNode.passivePerRank;
      const rows: StatDiffRow[] = [];
      if (p.hp) {
        rows.push({
          label: 'MAX HP',
          before: `+${p.hp * selectedRank}`,
          after: `+${p.hp * nextRank}`,
        });
      }
      if (p.mp) {
        rows.push({
          label: 'MAX MP',
          before: `+${p.mp * selectedRank}`,
          after: `+${p.mp * nextRank}`,
        });
      }
      if (p.atk) {
        rows.push({
          label: 'ATK',
          before: `+${p.atk * selectedRank}`,
          after: `+${p.atk * nextRank}`,
        });
      }
      if (p.def) {
        rows.push({
          label: 'DEF',
          before: `+${p.def * selectedRank}`,
          after: `+${p.def * nextRank}`,
        });
      }
      return rows;
    }

    if (
      selectedNode.kind === 'active_upgrade' &&
      selectedNode.activeUpgradePerRank
    ) {
      const targetId = selectedNode.activeUpgradePerRank.targetSkillId;
      const currentSkills = getEffectiveSkillsForClass(
        character.classId,
        skillSave.ranksBySkillId,
      );
      const nextRanks = {
        ...skillSave.ranksBySkillId,
        [selectedNode.id]: nextRank,
      };
      const nextSkills = getEffectiveSkillsForClass(character.classId, nextRanks);
      const beforeSkill = currentSkills.find((s) => s.id === targetId);
      const afterSkill = nextSkills.find((s) => s.id === targetId);
      if (beforeSkill && afterSkill) {
        return buildActiveDiffRows(beforeSkill, afterSkill);
      }
    }
    return [];
  }, [character.classId, selectedNode, selectedRank, skillSave.ranksBySkillId]);

  const targetActiveSkillName = useMemo(() => {
    if (!selectedNode?.activeUpgradePerRank) return null;
    const base = getSkillsForClass(character.classId).find(
      (s) => s.id === selectedNode.activeUpgradePerRank?.targetSkillId,
    );
    return base ? `${base.nameThai} (${base.nameEnglish})` : null;
  }, [character.classId, selectedNode]);

  const lanes: Array<0 | 1> = [0, 1];
  const tiers: Array<1 | 2 | 3> = [1, 2, 3];

  const handleUpgrade = () => {
    if (!selectedNode) return;
    const result = upgradeSkillNodeAndSave({
      character,
      currentSave: skillSave,
      nodeId: selectedNode.id,
      heroLevel,
    });
    if (!result.ok) {
      onPlayError?.();
      setFeedback({
        text: getLockMessage(
          selectedNode,
          result.reason,
          result.missingPrerequisiteNameThai,
        ),
        ok: false,
      });
      return;
    }
    onPlaySuccess?.();
    setSkillSave(result.nextSave);
    setConfirmReset(false);
    onSaveChanged?.(result.nextSave);
    const nextRank = result.nextSave.ranksBySkillId[selectedNode.id] ?? 0;
    setFeedback({
      text: `อัปเกรด ${selectedNode.nameThai} เป็นแรงก์ ${nextRank}/${selectedNode.maxRank} สำเร็จ!`,
      ok: true,
    });
  };

  const handleResetAll = () => {
    if (pointsSummary.spentPoints === 0) return;
    if (!confirmReset) {
      onPlayClick?.();
      setConfirmReset(true);
      return;
    }
    const nextSave = resetSkillTreeAndSave(character, skillSave);
    onPlaySuccess?.();
    setSkillSave(nextSave);
    setConfirmReset(false);
    onSaveChanged?.(nextSave);
    setFeedback({
      text: 'รีเซ็ต Skill Tree และคืนแต้มสกิลทั้งหมดเรียบร้อยแล้ว',
      ok: true,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="skill-tree-title"
      className="fixed inset-0 z-50 bg-[#070914]/90 flex items-center justify-center p-2 sm:p-4 safe-inset-hud"
    >
      <div className="pixel-modal-enter w-full max-w-5xl max-h-[calc(100dvh-16px)] flex flex-col overflow-hidden pixel-frame-gold bg-[#12162F] shadow-2xl">
        {/* Header */}
        <header className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 sm:px-5 sm:py-3 border-b-2 border-[#27305F] bg-[#161B36]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-10 h-10 sm:w-11 sm:h-11 bg-[#0D1021] border-2 flex items-center justify-center shrink-0"
              style={{borderColor: classInfo.accentHex}}
            >
              <Sparkles className="w-5 h-5" style={{color: classInfo.accentHex}} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className="font-pixel text-[10px] px-1.5 py-0.5 bg-[#0D1021] border"
                  style={{
                    color: classInfo.accentHex,
                    borderColor: classInfo.accentHex,
                  }}
                >
                  {classInfo.englishName}
                </span>
                <span className="font-pixel text-[10px] text-[#F5B82E] tabular-nums">
                  LV.{pointsSummary.level}
                </span>
              </div>
              <h2
                id="skill-tree-title"
                className="text-sm sm:text-lg font-bold text-white truncate"
              >
                ผังทักษะ · Skill Tree ({classInfo.thaiTitle})
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="px-2.5 py-1.5 bg-[#0D1021] border-2 border-[#F5B82E]/80 text-right">
              <div className="font-pixel text-[9px] text-[#FDE68A] leading-none">
                SKILL POINTS
              </div>
              <div className="mt-0.5 font-pixel text-xs sm:text-sm text-[#F5B82E] tabular-nums">
                {pointsSummary.availablePoints} / {pointsSummary.totalPoints}
              </div>
            </div>

            <button
              type="button"
              onClick={handleResetAll}
              disabled={pointsSummary.spentPoints === 0}
              className={`${
                pointsSummary.spentPoints === 0
                  ? 'pixel-btn-disabled'
                  : confirmReset
                    ? 'bg-[#7F1D1D] border-2 border-[#EF4444] text-white hover:bg-[#991B1B] cursor-pointer'
                    : 'pixel-btn-secondary cursor-pointer'
              } inline-flex items-center gap-1.5 px-2.5 sm:px-3 min-h-[44px] text-[11px] sm:text-xs font-bold`}
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>{confirmReset ? 'ยืนยันรีเซ็ต' : 'รีเซ็ต'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="ปิดหน้า Skill Tree"
              className="pixel-btn-secondary inline-flex items-center justify-center w-11 h-11 shrink-0 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Body: Landscape 2-column (Tree Left, Inspector Right) */}
        <div className="flex-1 min-h-0 overflow-y-auto modal-scroll-safe p-3 sm:p-4">
          <div className="grid grid-cols-1 md:grid-cols-12 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-12 gap-3 sm:gap-4 items-start">
            {/* Tree Lanes */}
            <div className="md:col-span-7 [@media(orientation:landscape)_and_(max-height:560px)]:col-span-7 space-y-2.5">
              {/* Total Passive Bonus Strip */}
              <div className="grid grid-cols-4 gap-1.5 p-2 bg-[#0D1021] border-2 border-[#27305F] text-center">
                <div>
                  <div className="flex items-center justify-center gap-1 text-[10px] text-[#FCA5A5]">
                    <Heart className="w-3 h-3" />
                    <span className="font-pixel">HP</span>
                  </div>
                  <div className="font-pixel text-xs text-white tabular-nums">
                    +{passiveBonuses.hp}
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-center gap-1 text-[10px] text-[#7DD3FC]">
                    <Zap className="w-3 h-3" />
                    <span className="font-pixel">MP</span>
                  </div>
                  <div className="font-pixel text-xs text-white tabular-nums">
                    +{passiveBonuses.mp}
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-center gap-1 text-[10px] text-[#FCD34D]">
                    <Sword className="w-3 h-3" />
                    <span className="font-pixel">ATK</span>
                  </div>
                  <div className="font-pixel text-xs text-white tabular-nums">
                    +{passiveBonuses.atk}
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-center gap-1 text-[10px] text-[#6EE7B7]">
                    <Shield className="w-3 h-3" />
                    <span className="font-pixel">DEF</span>
                  </div>
                  <div className="font-pixel text-xs text-white tabular-nums">
                    +{passiveBonuses.def}
                  </div>
                </div>
              </div>

              {/* 2 Parallel Branches with Connector Lines */}
              <div className="space-y-3">
                {lanes.map((lane) => {
                  const laneNodes = tiers
                    .map((tier) =>
                      nodes.find((n) => n.lane === lane && n.tier === tier),
                    )
                    .filter((n): n is SkillTreeNodeDefinition => Boolean(n));

                  return (
                    <div
                      key={lane}
                      className="p-2.5 bg-[#0D1021]/90 border-2 border-[#27305F]"
                    >
                      <div className="mb-2 flex items-center justify-between text-[10px] font-pixel text-[#9AA6D6]">
                        <span>
                          {lane === 0 ? 'BRANCH I · สายสมดุล/ป้องกัน' : 'BRANCH II · สายพลัง/สกิลหลัก'}
                        </span>
                        <span>TIER 1 → TIER 3</span>
                      </div>
                      <div className="flex items-stretch gap-1.5 sm:gap-2">
                        {laneNodes.map((node, idx) => {
                          const rank = skillSave.ranksBySkillId[node.id] ?? 0;
                          const isMax = rank >= node.maxRank;
                          const check = canUpgradeSkillNode(
                            character.classId,
                            heroLevel,
                            skillSave.ranksBySkillId,
                            node.id,
                          );
                          const isSelected = selectedNode?.id === node.id;
                          const prereqMet =
                            !node.prerequisiteSkillId ||
                            (skillSave.ranksBySkillId[node.prerequisiteSkillId] ??
                              0) >= 1;
                          const isUnlocked =
                            heroLevel >= node.requiredLevel && prereqMet;

                          const statusLabel = isMax
                            ? 'MAX'
                            : rank > 0
                              ? 'ACTIVE'
                              : isUnlocked
                                ? 'READY'
                                : 'LOCK';

                          const statusColor = isMax
                            ? 'text-[#F5B82E] border-[#F5B82E] bg-[#2B200B]'
                            : rank > 0
                              ? 'text-[#2EE59D] border-[#2EE59D] bg-[#0B2A20]'
                              : isUnlocked
                                ? 'text-[#38BDF8] border-[#38BDF8] bg-[#0C2538]'
                                : 'text-[#94A3B8] border-[#475569] bg-[#1E293B]';

                          return (
                            <div
                              key={node.id}
                              className="flex-1 min-w-0 flex items-center gap-1.5 sm:gap-2"
                            >
                              {idx > 0 && (
                                <div className="shrink-0 flex items-center">
                                  <div
                                    className="w-3 sm:w-5 h-1"
                                    style={{
                                      backgroundColor: prereqMet
                                        ? '#F5B82E'
                                        : '#334155',
                                    }}
                                  />
                                </div>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  onPlayClick?.();
                                  setSelectedNodeId(node.id);
                                  setConfirmReset(false);
                                  setFeedback(null);
                                }}
                                className={`flex-1 min-w-0 min-h-[92px] p-2 text-left border-2 transition-all cursor-pointer flex flex-col justify-between ${
                                  isSelected
                                    ? 'bg-[#1C244A] shadow-[0_0_0_2px_#F5B82E]'
                                    : rank > 0
                                      ? 'bg-[#151D3D] hover:bg-[#1C244A]'
                                      : isUnlocked
                                        ? 'bg-[#12162F] hover:bg-[#1A2144]'
                                        : 'bg-[#0B0F1E] opacity-75 hover:opacity-100'
                                }`}
                                style={{
                                  borderColor: isSelected
                                    ? '#F5B82E'
                                    : rank > 0
                                      ? node.accentHex
                                      : isUnlocked
                                        ? '#3B4880'
                                        : '#252C4A',
                                }}
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <span
                                    className={`font-pixel text-[8px] sm:text-[9px] px-1 py-0.5 border leading-none ${statusColor}`}
                                  >
                                    {statusLabel}
                                  </span>
                                  <span className="font-pixel text-[9px] text-[#E2E8F0] tabular-nums">
                                    {rank}/{node.maxRank}
                                  </span>
                                </div>

                                <div className="my-1 min-w-0">
                                  <div className="text-[11px] sm:text-xs font-bold text-white leading-tight truncate">
                                    {node.nameThai}
                                  </div>
                                  <div className="font-pixel text-[8px] text-[#9AA6D6] truncate mt-0.5">
                                    {node.kind === 'passive'
                                      ? 'PASSIVE'
                                      : 'ACTIVE+'}
                                    {' · '}LV.{node.requiredLevel}
                                  </div>
                                </div>

                                <div className="flex items-center justify-between gap-1">
                                  <div className="flex-1 h-1.5 bg-[#090C18] border border-[#27305F] overflow-hidden">
                                    <div
                                      className="h-full transition-all"
                                      style={{
                                        width: `${Math.round((rank / node.maxRank) * 100)}%`,
                                        backgroundColor: isMax
                                          ? '#F5B82E'
                                          : node.accentHex,
                                      }}
                                    />
                                  </div>
                                  {check.ok ? (
                                    <Sparkles className="w-3 h-3 text-[#F5B82E] shrink-0" />
                                  ) : isMax ? (
                                    <Check className="w-3 h-3 text-[#F5B82E] shrink-0" />
                                  ) : !isUnlocked ? (
                                    <Lock className="w-3 h-3 text-[#64748B] shrink-0" />
                                  ) : null}
                                </div>
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Inspector Panel */}
            {selectedNode && (
              <div className="md:col-span-5 [@media(orientation:landscape)_and_(max-height:560px)]:col-span-5 p-3 sm:p-3.5 bg-[#0D1021] border-2 border-[#344075] space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className="font-pixel text-[9px] px-1.5 py-0.5 bg-[#161B36] border"
                        style={{
                          color: selectedNode.accentHex,
                          borderColor: selectedNode.accentHex,
                        }}
                      >
                        {selectedNode.kind === 'passive'
                          ? 'PASSIVE STAT'
                          : 'ACTIVE UPGRADE'}
                      </span>
                      <span className="font-pixel text-[9px] text-[#9AA6D6]">
                        TIER {selectedNode.tier} · LV.{selectedNode.requiredLevel}+
                      </span>
                    </div>
                    <h3 className="mt-1 text-base font-bold text-white">
                      {selectedNode.nameThai}
                    </h3>
                    <div className="font-pixel text-[10px] text-[#9AA6D6]">
                      {selectedNode.nameEnglish}
                    </div>
                  </div>
                  <div className="px-2 py-1 bg-[#161B36] border border-[#F5B82E] font-pixel text-xs text-[#F5B82E] shrink-0 tabular-nums">
                    {selectedRank}/{selectedNode.maxRank}
                  </div>
                </div>

                <p className="text-xs text-[#CBD5E1] leading-relaxed">
                  {selectedNode.descriptionThai}
                </p>

                {targetActiveSkillName && (
                  <div className="px-2.5 py-1.5 bg-[#161B36] border border-[#2C3668] text-[11px] text-[#E2E8F0]">
                    <span className="text-[#9AA6D6]">อัปเกรดสกิล: </span>
                    <strong className="text-[#38BDF8]">{targetActiveSkillName}</strong>
                  </div>
                )}

                {selectedNode.prerequisiteSkillId && (
                  <div className="text-[11px] text-[#9AA6D6]">
                    เงื่อนไขก่อนหน้า:{' '}
                    <span className="text-[#FDE68A] font-semibold">
                      {getSkillTreeNodeById(
                        character.classId,
                        selectedNode.prerequisiteSkillId,
                      )?.nameThai ?? selectedNode.prerequisiteSkillId}{' '}
                      (LV.1+)
                    </span>
                  </div>
                )}

                {/* Before -> After Table */}
                <div className="space-y-1.5">
                  <div className="font-pixel text-[9px] text-[#F5B82E]">
                    {selectedRank >= selectedNode.maxRank
                      ? 'MAX RANK REACHED'
                      : `PREVIEW RANK ${selectedRank} → ${selectedRank + 1}`}
                  </div>
                  <div className="bg-[#12162F] border border-[#27305F] divide-y divide-[#1E2547]">
                    {diffRows.map((row) => (
                      <div
                        key={row.label}
                        className="px-2.5 py-1.5 flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="text-[#CBD5E1]">{row.label}</span>
                        <span className="font-pixel text-[11px] inline-flex items-center gap-1.5 tabular-nums">
                          <span className="text-[#94A3B8]">{row.before}</span>
                          {selectedRank < selectedNode.maxRank && (
                            <>
                              <ArrowRight className="w-3 h-3 text-[#F5B82E]" />
                              <span className="text-[#2EE59D]">{row.after}</span>
                            </>
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {feedback && (
                  <div
                    className={`px-2.5 py-2 border text-xs font-semibold ${
                      feedback.ok
                        ? 'bg-[#0B2A20] border-[#2EE59D] text-[#A7F3D0]'
                        : 'bg-[#2A1118] border-[#FB7185] text-[#FECDD3]'
                    }`}
                  >
                    {feedback.text}
                  </div>
                )}

                {!selectedCheck.ok && (
                  <div className="px-2.5 py-1.5 bg-[#161B36] border border-[#334155] text-[11px] text-[#FDE68A]">
                    {getLockMessage(
                      selectedNode,
                      selectedCheck.reason,
                      selectedCheck.missingPrerequisiteNameThai,
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleUpgrade}
                  disabled={!selectedCheck.ok}
                  className={`w-full min-h-[46px] py-2.5 px-4 text-sm font-bold ${
                    selectedCheck.ok
                      ? 'pixel-btn-primary cursor-pointer'
                      : 'pixel-btn-disabled'
                  }`}
                >
                  {selectedRank >= selectedNode.maxRank
                    ? 'อัปเกรดสูงสุดแล้ว (MAX)'
                    : selectedCheck.ok
                      ? `อัปเกรดเป็นแรงก์ ${selectedRank + 1} (ใช้ 1 แต้ม)`
                      : 'ยังไม่สามารถอัปเกรดได้'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <footer className="shrink-0 px-3.5 py-2 sm:px-5 sm:py-2.5 border-t-2 border-[#27305F] bg-[#0F1329] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#9AA6D6]">
          <span>สูตรแต้ม: LV - 1 (LV.1 = 0 · สูงสุด LV.50 = 49 แต้ม) · ใช้ไปแล้ว {pointsSummary.spentPoints} แต้ม</span>
          <button
            type="button"
            onClick={onClose}
            className="pixel-btn-secondary px-4 min-h-[40px] text-xs font-bold cursor-pointer"
          >
            ปิดหน้าต่าง
          </button>
        </footer>
      </div>
    </div>
  );
}
