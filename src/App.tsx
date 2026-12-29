import {Suspense, useEffect, useState} from 'react';
import {ChunkErrorBoundary} from './components/ChunkErrorBoundary';
import {CharacterRosterSection} from './components/CharacterRosterSection';
import {Footer} from './components/Footer';
import {GameSystemsSection} from './components/GameSystemsSection';
import {HeroSection} from './components/HeroSection';
import {Navbar} from './components/Navbar';
import {OrientationBanner} from './components/OrientationBanner';
import {RoadmapPhaseSection} from './components/RoadmapPhaseSection';
import {lazyWithRetry} from './utils/lazyWithRetry';

const CharacterCreatedView = lazyWithRetry(() =>
  import('./components/CharacterCreatedView').then((m) => ({
    default: m.CharacterCreatedView,
  })),
);
const CharacterSelectionView = lazyWithRetry(() =>
  import('./components/CharacterSelectionView').then((m) => ({
    default: m.CharacterSelectionView,
  })),
);
const LearningHubView = lazyWithRetry(() =>
  import('./components/learning/LearningHubView').then((m) => ({
    default: m.LearningHubView,
  })),
);
const QuestBoardView = lazyWithRetry(() =>
  import('./components/quest/QuestBoardView').then((m) => ({
    default: m.QuestBoardView,
  })),
);
const InventoryEquipmentView = lazyWithRetry(() =>
  import('./components/inventory/InventoryEquipmentView').then((m) => ({
    default: m.InventoryEquipmentView,
  })),
);
const ShopView = lazyWithRetry(() =>
  import('./components/shop/ShopView').then((m) => ({
    default: m.ShopView,
  })),
);
const BlacksmithForgeView = lazyWithRetry(() =>
  import('./components/blacksmith/BlacksmithForgeView').then((m) => ({
    default: m.BlacksmithForgeView,
  })),
);
const GameWorld = lazyWithRetry(() =>
  import('./components/world/GameWorld').then((m) => ({
    default: m.GameWorld,
  })),
);
const BattleArenaView = lazyWithRetry(() =>
  import('./components/combat/BattleArenaView').then((m) => ({
    default: m.BattleArenaView,
  })),
);
const SkillTreeView = lazyWithRetry(() =>
  import('./components/skill/SkillTreeView').then((m) => ({
    default: m.SkillTreeView,
  })),
);
import type {
  AdventurerProfile,
  AppView,
  CharacterClassId,
  CharacterClassInfo,
  MonsterId,
  SavedCharacterRecord,
} from './types/rpg';
import {
  playClickSfx,
  playErrorSfx,
  playLevelUpSfx,
  playSelectSfx,
} from './utils/soundFx';
import {
  loadActiveView,
  loadAdventurerProfile,
  loadSavedCharacter,
  loadSoundEnabled,
  loadUnifiedPlayerSnapshot,
  saveActiveView,
  saveAdventurerProfile,
  saveConfirmedCharacter,
  saveSoundEnabled,
} from './utils/storage';
import {INITIAL_WORLD_POSITION} from './data/worldMapData';
import {useScreenOrientation} from './utils/useScreenOrientation';

export default function App() {
  const [profile, setProfile] = useState<AdventurerProfile>(() => loadAdventurerProfile());
  const [savedCharacter, setSavedCharacter] = useState<SavedCharacterRecord | null>(() =>
    loadSavedCharacter(),
  );
  const [activeView, setActiveView] = useState<AppView>(() =>
    loadActiveView(loadSavedCharacter() !== null),
  );
  const [activeBattleMonsterId, setActiveBattleMonsterId] =
    useState<MonsterId>('slime');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => loadSoundEnabled());
  const [skillTreeModalOpen, setSkillTreeModalOpen] = useState(false);
  const {isMobileLandscape, isMobilePortrait, requestLandscapeMode} = useScreenOrientation();

  useEffect(() => {
    saveActiveView(activeView);
  }, [activeView]);

  const navigateToView = (nextView: AppView) => {
    setActiveView(nextView);
    if (nextView === 'home') {
      window.history.replaceState(null, '', '#hero');
    } else {
      window.history.replaceState(null, '', `#${nextView}`);
    }
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    saveSoundEnabled(next);
    if (next) {
      playSelectSfx(true);
    }
  };

  const handleOpenCharacterSelection = () => {
    playSelectSfx(soundEnabled);
    navigateToView('character-select');
  };

  const handleEnterPixelWorld = () => {
    playSelectSfx(soundEnabled);
    if (!savedCharacter) {
      navigateToView('character-select');
      return;
    }
    navigateToView('pixel-world');
  };

  const handleEnterLearningHub = () => {
    playSelectSfx(soundEnabled);
    if (!savedCharacter) {
      navigateToView('character-select');
      return;
    }
    navigateToView('learning-hub');
  };

  const handleEnterQuestBoard = () => {
    playSelectSfx(soundEnabled);
    if (!savedCharacter) {
      navigateToView('character-select');
      return;
    }
    navigateToView('quest-board');
  };

  const handleEnterInventory = () => {
    playSelectSfx(soundEnabled);
    if (!savedCharacter) {
      navigateToView('character-select');
      return;
    }
    navigateToView('inventory');
  };

  const handleEnterShop = () => {
    playSelectSfx(soundEnabled);
    if (!savedCharacter) {
      navigateToView('character-select');
      return;
    }
    navigateToView('shop');
  };

  const handleEnterBlacksmith = () => {
    playSelectSfx(soundEnabled);
    if (!savedCharacter) {
      navigateToView('character-select');
      return;
    }
    navigateToView('blacksmith');
  };

  const handleEnterBattle = (monsterId: MonsterId = 'slime') => {
    playSelectSfx(soundEnabled);
    if (!savedCharacter) {
      navigateToView('character-select');
      return;
    }
    setActiveBattleMonsterId(monsterId);
    navigateToView('battle');
  };

  const handleNavigateHomeSection = (sectionId: string) => {
    playClickSfx(soundEnabled);
    if (activeView !== 'home') {
      setActiveView('home');
      window.history.replaceState(null, '', `#${sectionId}`);
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({behavior: 'smooth'});
        } else {
          window.scrollTo({top: 0, behavior: 'smooth'});
        }
      }, 40);
      return;
    }

    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({behavior: 'smooth'});
    }
  };

  const handleSelectClass = (classId: CharacterClassId) => {
    playSelectSfx(soundEnabled);
    const updated: AdventurerProfile = {
      ...profile,
      selectedClass: classId,
    };
    setProfile(updated);
    saveAdventurerProfile(updated);
  };

  const handleSolveSampleQuestion = (
    questionId: string,
    xpReward: number,
    isCorrect: boolean,
  ) => {
    if (!isCorrect) {
      playErrorSfx(soundEnabled);
      return;
    }

    if (profile.solvedQuestionIds.includes(questionId)) {
      playSelectSfx(soundEnabled);
      return;
    }

    playLevelUpSfx(soundEnabled);
    const updated: AdventurerProfile = {
      ...profile,
      previewXp: profile.previewXp + xpReward,
      solvedQuestionIds: [...profile.solvedQuestionIds, questionId],
    };
    setProfile(updated);
    saveAdventurerProfile(updated);
  };

  const handleConfirmCharacter = (callsign: string, character: CharacterClassInfo) => {
    playLevelUpSfx(soundEnabled);

    const record: SavedCharacterRecord = {
      characterId: savedCharacter?.characterId ?? `hero-${Date.now()}`,
      callsign,
      classId: character.id,
      englishName: character.englishName,
      thaiTitle: character.thaiTitle,
      level: 1,
      xp: profile.previewXp,
      stats: {
        hp: character.stats.hp,
        mp: character.stats.mp,
        atk: character.stats.atk,
        def: character.stats.def,
      },
      classSkillName: character.classSkillName,
      confirmedAt: new Date().toISOString(),
      readyForWorld: true,
    };

    const updatedProfile: AdventurerProfile = {
      ...profile,
      callsign,
      selectedClass: character.id,
    };

    setSavedCharacter(record);
    saveConfirmedCharacter(record);
    setProfile(updatedProfile);
    saveAdventurerProfile(updatedProfile);
    navigateToView('character-created');
  };

  const isGameView =
    activeView === 'pixel-world' ||
    activeView === 'learning-hub' ||
    activeView === 'quest-board' ||
    activeView === 'inventory' ||
    activeView === 'shop' ||
    activeView === 'blacksmith' ||
    activeView === 'battle';
  const hideNavbarForWorldCockpit =
    isMobileLandscape && (activeView === 'pixel-world' || activeView === 'battle');

  return (
    <div className="min-h-dvh-safe flex flex-col bg-[#0D1021] text-[#F4F6FF] overflow-x-clip">
      {!hideNavbarForWorldCockpit && (
        <Navbar
          onStartAdventure={handleOpenCharacterSelection}
          onNavigateHomeSection={handleNavigateHomeSection}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          onNavSound={() => playClickSfx(soundEnabled)}
        />
      )}

      <OrientationBanner
        isMobilePortrait={isMobilePortrait && isGameView}
        onRequestLandscape={requestLandscapeMode}
        fullOverlay={activeView === 'pixel-world' || activeView === 'battle'}
      />

      <main className="flex-1">
        <ChunkErrorBoundary key={activeView} label="ฉากเกม">
        <Suspense
          fallback={
            <div className="min-h-[50dvh] flex items-center justify-center p-6">
              <div className="pixel-frame px-6 py-4 bg-[#12162F] text-center space-y-1.5">
                <div className="font-pixel text-xs text-[#F5B82E]">LOADING...</div>
                <div className="text-xs text-[#C8D0F0]">กำลังโหลดฉากผจญภัย EduSpace RPG</div>
              </div>
            </div>
          }
        >
        {activeView === 'home' && (
          <>
            {savedCharacter && (
              <div className="bg-[#121836] border-b-2 border-[#2EE59D]/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm">
                  <div className="text-[#D1FAE5]">
                    <span className="font-pixel text-[#2EE59D] mr-2">SAVED HERO:</span>
                    <strong>{savedCharacter.callsign}</strong> · {savedCharacter.englishName} ({savedCharacter.thaiTitle})
                  </div>
                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={handleEnterPixelWorld}
                      className="font-pixel text-[11px] text-[#2EE59D] hover:underline py-1 min-h-[36px] cursor-pointer"
                    >
                      เข้าสู่ Pixel World
                    </button>
                    <button
                      type="button"
                      onClick={handleEnterLearningHub}
                      className="font-pixel text-[11px] text-[#A78BFA] hover:underline py-1 min-h-[36px] cursor-pointer"
                    >
                      Learning Academy
                    </button>
                    <button
                      type="button"
                      onClick={handleEnterQuestBoard}
                      className="font-pixel text-[11px] text-[#FDE68A] hover:underline py-1 min-h-[36px] cursor-pointer"
                    >
                      Quest Board
                    </button>
                    <button
                      type="button"
                      onClick={handleEnterInventory}
                      className="font-pixel text-[11px] text-[#38BDF8] hover:underline py-1 min-h-[36px] cursor-pointer"
                    >
                      Inventory &amp; Gear
                    </button>
                    <button
                      type="button"
                      onClick={handleEnterShop}
                      className="font-pixel text-[11px] text-[#FB923C] hover:underline py-1 min-h-[36px] cursor-pointer"
                    >
                      Merchant Shop
                    </button>
                    <button
                      type="button"
                      onClick={handleEnterBlacksmith}
                      className="font-pixel text-[11px] text-[#F97316] hover:underline py-1 min-h-[36px] cursor-pointer"
                    >
                      Blacksmith Forge
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEnterBattle('slime')}
                      className="font-pixel text-[11px] text-[#FB7185] hover:underline py-1 min-h-[36px] cursor-pointer"
                    >
                      Combat Arena
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playSelectSfx(soundEnabled);
                        setSkillTreeModalOpen(true);
                      }}
                      className="font-pixel text-[11px] text-[#F5B82E] hover:underline py-1 min-h-[36px] cursor-pointer"
                    >
                      Skill Tree
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playClickSfx(soundEnabled);
                        navigateToView('character-created');
                      }}
                      className="font-pixel text-[11px] text-[#F5B82E] hover:underline py-1 min-h-[36px] cursor-pointer"
                    >
                      ดูข้อมูลตัวละคร
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenCharacterSelection}
                      className="font-pixel text-[11px] text-[#38BDF8] hover:underline py-1 min-h-[36px] cursor-pointer"
                    >
                      เปลี่ยนอาชีพ
                    </button>
                  </div>
                </div>
              </div>
            )}

            <HeroSection
              profile={profile}
              onStartAdventure={handleOpenCharacterSelection}
              onSelectClassQuick={handleSelectClass}
              soundEnabled={soundEnabled}
              onToggleSound={handleToggleSound}
            />

            <GameSystemsSection
              profile={profile}
              onSelectClass={handleSelectClass}
              onSolveSampleQuestion={handleSolveSampleQuestion}
              onPlayClick={() => playClickSfx(soundEnabled)}
            />

            <CharacterRosterSection
              selectedClassId={profile.selectedClass}
              onSelectClass={handleSelectClass}
              onOpenAdventureModal={handleOpenCharacterSelection}
            />

            <RoadmapPhaseSection onStartAdventure={handleOpenCharacterSelection} />
          </>
        )}

        {activeView === 'character-select' && (
          <CharacterSelectionView
            selectedClassId={profile.selectedClass}
            initialCallsign={savedCharacter?.callsign || profile.callsign}
            savedCharacter={savedCharacter}
            onSelectClass={handleSelectClass}
            onConfirmCharacter={handleConfirmCharacter}
            onBackHome={() => {
              playClickSfx(soundEnabled);
              navigateToView('home');
            }}
            onViewSavedCharacter={() => {
              playClickSfx(soundEnabled);
              navigateToView('character-created');
            }}
            onPlayClick={() => playClickSfx(soundEnabled)}
          />
        )}

        {activeView === 'character-created' && savedCharacter && (
          <CharacterCreatedView
            characterRecord={savedCharacter}
            onEnterWorld={handleEnterPixelWorld}
            onChangeCharacter={() => {
              playClickSfx(soundEnabled);
              navigateToView('character-select');
            }}
            onBackHome={() => {
              playClickSfx(soundEnabled);
              navigateToView('home');
            }}
          />
        )}

        {activeView === 'pixel-world' && savedCharacter && (
          <GameWorld
            character={savedCharacter}
            soundEnabled={soundEnabled}
            onToggleSound={handleToggleSound}
            onBackHome={() => {
              playClickSfx(soundEnabled);
              navigateToView('home');
            }}
            onChangeCharacter={() => {
              playClickSfx(soundEnabled);
              navigateToView('character-select');
            }}
            onOpenLearningHub={handleEnterLearningHub}
            onOpenQuestBoard={handleEnterQuestBoard}
            onOpenInventory={handleEnterInventory}
            onOpenShop={handleEnterShop}
            onOpenBlacksmith={handleEnterBlacksmith}
            onOpenBattle={handleEnterBattle}
            onStepSound={() => playClickSfx(soundEnabled)}
            onBumpSound={() => playErrorSfx(soundEnabled)}
            onLevelUpSound={() => playLevelUpSfx(soundEnabled)}
          />
        )}

        {activeView === 'learning-hub' && savedCharacter && (
          <LearningHubView
            character={savedCharacter}
            onBackToWorld={() => {
              playClickSfx(soundEnabled);
              navigateToView('pixel-world');
            }}
            onOpenQuestBoard={handleEnterQuestBoard}
            onPlayClick={() => playClickSfx(soundEnabled)}
            onPlaySuccess={() => playLevelUpSfx(soundEnabled)}
            onPlayError={() => playErrorSfx(soundEnabled)}
          />
        )}

        {activeView === 'quest-board' && savedCharacter && (
          <QuestBoardView
            character={savedCharacter}
            onBackToWorld={() => {
              playClickSfx(soundEnabled);
              navigateToView('pixel-world');
            }}
            onOpenLearningHub={handleEnterLearningHub}
            onOpenInventory={handleEnterInventory}
            onPlayClick={() => playClickSfx(soundEnabled)}
            onPlaySuccess={() => playLevelUpSfx(soundEnabled)}
            onPlayError={() => playErrorSfx(soundEnabled)}
          />
        )}

        {activeView === 'inventory' && savedCharacter && (
          <InventoryEquipmentView
            character={savedCharacter}
            onBackToWorld={() => {
              playClickSfx(soundEnabled);
              navigateToView('pixel-world');
            }}
            onOpenQuestBoard={handleEnterQuestBoard}
            onOpenLearningHub={handleEnterLearningHub}
            onOpenShop={handleEnterShop}
            onOpenBlacksmith={handleEnterBlacksmith}
            onPlayClick={() => playClickSfx(soundEnabled)}
            onPlaySuccess={() => playLevelUpSfx(soundEnabled)}
            onPlayError={() => playErrorSfx(soundEnabled)}
          />
        )}

        {activeView === 'shop' && savedCharacter && (
          <ShopView
            character={savedCharacter}
            onBackToWorld={() => {
              playClickSfx(soundEnabled);
              navigateToView('pixel-world');
            }}
            onOpenInventory={handleEnterInventory}
            onOpenQuestBoard={handleEnterQuestBoard}
            onOpenBlacksmith={handleEnterBlacksmith}
            onPlayClick={() => playClickSfx(soundEnabled)}
            onPlaySuccess={() => playLevelUpSfx(soundEnabled)}
            onPlayError={() => playErrorSfx(soundEnabled)}
          />
        )}

        {activeView === 'blacksmith' && savedCharacter && (
          <BlacksmithForgeView
            character={savedCharacter}
            onBackToWorld={() => {
              playClickSfx(soundEnabled);
              navigateToView('pixel-world');
            }}
            onOpenInventory={handleEnterInventory}
            onOpenShop={handleEnterShop}
            onOpenQuestBoard={handleEnterQuestBoard}
            onPlayClick={() => playClickSfx(soundEnabled)}
            onPlaySuccess={() => playLevelUpSfx(soundEnabled)}
            onPlayError={() => playErrorSfx(soundEnabled)}
          />
        )}

        {activeView === 'battle' && savedCharacter && (
          <BattleArenaView
            character={savedCharacter}
            monsterId={activeBattleMonsterId}
            onSelectMonster={(nextMonsterId) => setActiveBattleMonsterId(nextMonsterId)}
            onBackToWorld={() => {
              playClickSfx(soundEnabled);
              navigateToView('pixel-world');
            }}
            onOpenInventory={handleEnterInventory}
            onOpenQuestBoard={handleEnterQuestBoard}
            onPlayAttackSound={() => playSelectSfx(soundEnabled)}
            onPlayHitSound={() => playErrorSfx(soundEnabled)}
            onPlayVictorySound={() => playLevelUpSfx(soundEnabled)}
            onPlayDefeatSound={() => playErrorSfx(soundEnabled)}
            onPlayClick={() => playClickSfx(soundEnabled)}
          />
        )}
        </Suspense>
        </ChunkErrorBoundary>
      </main>

      {skillTreeModalOpen && savedCharacter && (
        <ChunkErrorBoundary label="หน้า Skill Tree">
        <Suspense
          fallback={
            <div className="fixed inset-0 z-50 bg-[#070914]/86 flex items-center justify-center p-4">
              <div className="pixel-frame px-6 py-4 bg-[#12162F] text-center">
                <div className="font-pixel text-xs text-[#F5B82E]">LOADING SKILL TREE...</div>
              </div>
            </div>
          }
        >
          <SkillTreeView
            character={savedCharacter}
            heroLevel={
              loadUnifiedPlayerSnapshot(savedCharacter, INITIAL_WORLD_POSITION)
                .effectiveStats.base.level
            }
            onPlayClick={() => playClickSfx(soundEnabled)}
            onPlaySuccess={() => playLevelUpSfx(soundEnabled)}
            onPlayError={() => playErrorSfx(soundEnabled)}
            onClose={() => {
              playClickSfx(soundEnabled);
              setSkillTreeModalOpen(false);
            }}
          />
        </Suspense>
        </ChunkErrorBoundary>
      )}

      {activeView !== 'pixel-world' &&
        activeView !== 'learning-hub' &&
        activeView !== 'quest-board' &&
        activeView !== 'inventory' &&
        activeView !== 'shop' &&
        activeView !== 'blacksmith' &&
        activeView !== 'battle' && (
          <Footer
            soundEnabled={soundEnabled}
            onToggleSound={handleToggleSound}
            onNavigateHomeSection={handleNavigateHomeSection}
          />
        )}
    </div>
  );
}
