interface RoadmapModule {
  code: string;
  title: string;
  description: string;
  phaseStatus: 'PHASE 1 READY' | 'PHASE 2 READY' | 'PHASE 3 READY';
  isReady: boolean;
}

const ROADMAP_MODULES: RoadmapModule[] = [
  {
    code: '01',
    title: 'Landing & Starter Identity',
    description: 'หน้าแรกธีม 2D Pixel Art, แนะนำ 4 สายอาชีพ, ทดลองควิซรับ XP และบันทึกข้อมูลนักผจญภัยเบื้องต้นด้วย LocalStorage',
    phaseStatus: 'PHASE 1 READY',
    isReady: true,
  },
  {
    code: '02',
    title: 'Character Selection System',
    description: 'ระบบเลือกอาชีพ Warrior, Mage, Archer และ Healer พร้อมค่าพลัง HP/MP/ATK/DEF, สกิลประจำอาชีพ และการยืนยันสร้างตัวละคร',
    phaseStatus: 'PHASE 2 READY',
    isReady: true,
  },
  {
    code: '03',
    title: 'Pixel World (Starter Village)',
    description: 'โลก 2D Top-down หมู่บ้านเริ่มต้นพร้อมพื้นหญ้า ถนน บ้าน ต้นไม้ แม่น้ำ สะพาน และปุ่มบังคับ Virtual D-pad บนมือถือ Android',
    phaseStatus: 'PHASE 3 READY',
    isReady: true,
  },
];

interface RoadmapPhaseSectionProps {
  onStartAdventure: () => void;
}

export function RoadmapPhaseSection({onStartAdventure}: RoadmapPhaseSectionProps) {
  return (
    <section id="roadmap" className="py-12 sm:py-16 border-t-[3px] border-[#1F264A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="font-pixel text-xs sm:text-sm text-[#2EE59D] mb-2">
              DEVELOPMENT PHASES
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white [text-wrap:balance]">
              เส้นทางการพัฒนา EduSpace RPG
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#C8D0F0] leading-relaxed">
              โครงสร้างโปรเจกต์ถูกแบ่งการพัฒนาเป็นระยะอย่างเป็นระบบ เพื่อให้ทุกฟีเจอร์ที่เปิดใช้งานมีความสมบูรณ์และรองรับมือถือ Android อย่างแท้จริง
            </p>
          </div>
          <button
            type="button"
            onClick={onStartAdventure}
            className="pixel-btn-primary font-pixel text-xs sm:text-sm font-bold px-5 py-3.5 min-h-[48px] whitespace-nowrap shrink-0 self-start lg:self-auto cursor-pointer"
          >
            START ADVENTURE
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
          {ROADMAP_MODULES.map((item) => (
            <div
              key={item.code}
              className={`p-5 sm:p-6 flex flex-col justify-between gap-4 ${
                item.isReady ? 'pixel-frame-emerald' : 'pixel-frame'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-pixel text-[#9AA6D6]">STAGE {item.code}</span>
                  <span
                    className={`font-pixel text-[11px] ${
                      item.isReady ? 'text-[#2EE59D]' : 'text-[#9AA6D6]'
                    }`}
                  >
                    {item.phaseStatus}
                  </span>
                </div>
                <h3 className="mt-2 text-lg font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm text-[#C8D0F0] leading-relaxed">
                  {item.description}
                </p>
              </div>
              <div className="pt-3 border-t border-[#262E59] text-xs text-[#9AA6D6]">
                {item.isReady
                  ? 'พร้อมทดลองใช้งานได้ในหน้านี้ทันที'
                  : 'เตรียมเปิดให้เล่นในเฟสถัดไปตามลำดับ'}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
