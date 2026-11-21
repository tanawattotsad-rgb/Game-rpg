import type {LessonDiagramId} from '../../types/rpg';

interface LessonDiagramProps {
  diagramId: LessonDiagramId;
  accentHex: string;
  caption?: string;
}

/**
 * Crisp SVG Pixel-RPG Educational Diagrams for all 16 lessons.
 * High-contrast dark navy canvas with vector shapes & clear Thai/English labels.
 */
export function LessonDiagram({
  diagramId,
  accentHex,
  caption,
}: LessonDiagramProps) {
  const renderSvgContent = () => {
    switch (diagramId) {
      case 'number-line':
        return (
          <>
            <line x1="35" y1="95" x2="365" y2="95" stroke="#9AA6D6" strokeWidth="3" />
            <polygon points="365,89 378,95 365,101" fill="#F5B82E" />
            <polygon points="35,89 22,95 35,101" fill="#38BDF8" />
            {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((n, idx) => {
              const x = 60 + idx * 35;
              const isZero = n === 0;
              return (
                <g key={n}>
                  <line
                    x1={x}
                    y1={isZero ? 78 : 86}
                    x2={x}
                    y2={isZero ? 112 : 104}
                    stroke={isZero ? '#F5B82E' : '#CBD5E1'}
                    strokeWidth={isZero ? 3 : 2}
                  />
                  <text
                    x={x}
                    y="130"
                    textAnchor="middle"
                    fill={n < 0 ? '#38BDF8' : n === 0 ? '#F5B82E' : '#2EE59D'}
                    fontSize="13"
                    fontFamily="monospace"
                    fontWeight="bold"
                  >
                    {n}
                  </text>
                </g>
              );
            })}
            <path d="M 130 75 Q 182 40 235 75" fill="none" stroke="#2EE59D" strokeWidth="2.5" strokeDasharray="5 3" />
            <text x="182" y="45" textAnchor="middle" fill="#2EE59D" fontSize="12" fontWeight="bold">
              (-2) + 3 = +1
            </text>
            <text x="72" y="156" textAnchor="middle" fill="#38BDF8" fontSize="11">
              ค่าน้อยลง (ซ้าย)
            </text>
            <text x="328" y="156" textAnchor="middle" fill="#F5B82E" fontSize="11">
              ค่ามากขึ้น (ขวา)
            </text>
          </>
        );

      case 'balance-scale':
        return (
          <>
            <rect x="194" y="55" width="12" height="90" fill="#475569" />
            <rect x="150" y="145" width="100" height="12" fill="#64748B" />
            <line x1="90" y1="62" x2="310" y2="62" stroke="#F5B82E" strokeWidth="5" />
            <circle cx="200" cy="62" r="8" fill="#F5B82E" />
            <rect x="48" y="84" width="104" height="44" fill="#1E293B" stroke="#38BDF8" strokeWidth="2" />
            <text x="100" y="111" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontFamily="monospace" fontWeight="bold">
              2x + 5
            </text>
            <rect x="184" y="88" width="32" height="32" fill="#0D1021" stroke="#F5B82E" strokeWidth="2" />
            <text x="200" y="110" textAnchor="middle" fill="#F5B82E" fontSize="18" fontWeight="bold">
              =
            </text>
            <rect x="248" y="84" width="104" height="44" fill="#1E293B" stroke="#2EE59D" strokeWidth="2" />
            <text x="300" y="111" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontFamily="monospace" fontWeight="bold">
              17
            </text>
            <text x="200" y="34" textAnchor="middle" fill="#FDE68A" fontSize="12" fontWeight="bold">
              ทำสิ่งเดียวกันทั้ง 2 ฝั่ง (สมดุล = เท่ากัน)
            </text>
          </>
        );

      case 'ratio-potion':
        return (
          <>
            {[0, 1, 2, 3].map((idx) => (
              <rect
                key={idx}
                x={65 + idx * 68}
                y="56"
                width="60"
                height="52"
                fill={idx === 0 ? '#2EE59D' : '#1E293B'}
                stroke="#CBD5E1"
                strokeWidth="2.5"
              />
            ))}
            <text x="95" y="87" textAnchor="middle" fill="#0D1021" fontSize="14" fontWeight="bold">
              25%
            </text>
            <text x="163" y="87" textAnchor="middle" fill="#94A3B8" fontSize="13">
              25%
            </text>
            <text x="231" y="87" textAnchor="middle" fill="#94A3B8" fontSize="13">
              25%
            </text>
            <text x="299" y="87" textAnchor="middle" fill="#94A3B8" fontSize="13">
              25%
            </text>
            <text x="200" y="36" textAnchor="middle" fill="#F5B82E" fontSize="13" fontWeight="bold">
              1 ส่วน จาก 4 ส่วน = 1/4 = 25%
            </text>
            <text x="200" y="142" textAnchor="middle" fill="#D6DDF8" fontSize="12">
              เช่น Max HP 180 → 25% = 180 ÷ 4 = 45 HP
            </text>
          </>
        );

      case 'coordinate-grid':
        return (
          <>
            {[0, 1, 2, 3, 4, 5].map((col) => (
              <line
                key={`c-${col}`}
                x1={80 + col * 48}
                y1="30"
                x2={80 + col * 48}
                y2="150"
                stroke="#2C3668"
                strokeWidth="1.5"
              />
            ))}
            {[0, 1, 2, 3].map((row) => (
              <line
                key={`r-${row}`}
                x1="80"
                y1={30 + row * 40}
                x2="320"
                y2={30 + row * 40}
                stroke="#2C3668"
                strokeWidth="1.5"
              />
            ))}
            <line x1="80" y1="30" x2="335" y2="30" stroke="#F5B82E" strokeWidth="2.5" />
            <line x1="80" y1="30" x2="80" y2="160" stroke="#38BDF8" strokeWidth="2.5" />
            <text x="348" y="34" fill="#F5B82E" fontSize="12" fontWeight="bold">
              X
            </text>
            <text x="76" y="172" fill="#38BDF8" fontSize="12" fontWeight="bold">
              Y
            </text>
            <circle cx="176" cy="110" r="7" fill="#2EE59D" />
            <line x1="80" y1="110" x2="176" y2="110" stroke="#2EE59D" strokeDasharray="4 3" strokeWidth="2" />
            <line x1="176" y1="30" x2="176" y2="110" stroke="#2EE59D" strokeDasharray="4 3" strokeWidth="2" />
            <text x="235" y="106" fill="#FFFFFF" fontSize="12" fontFamily="monospace" fontWeight="bold">
              Point (X=2, Y=2)
            </text>
          </>
        );

      case 'states-of-matter':
        return (
          <>
            <rect x="24" y="30" width="102" height="106" fill="#161D3D" stroke="#38BDF8" strokeWidth="2" />
            <text x="75" y="156" textAnchor="middle" fill="#38BDF8" fontSize="12" fontWeight="bold">
              Solid (ของแข็ง)
            </text>
            {[0, 1, 2].map((r) =>
              [0, 1, 2].map((c) => (
                <circle key={`s-${r}-${c}`} cx={52 + c * 22} cy={60 + r * 22} r="7" fill="#38BDF8" />
              )),
            )}

            <rect x="149" y="30" width="102" height="106" fill="#161D3D" stroke="#2EE59D" strokeWidth="2" />
            <text x="200" y="156" textAnchor="middle" fill="#2EE59D" fontSize="12" fontWeight="bold">
              Liquid (ของเหลว)
            </text>
            {[
              [172, 82],
              [198, 76],
              [224, 88],
              [180, 108],
              [210, 114],
              [232, 112],
            ].map(([cx, cy], idx) => (
              <circle key={`l-${idx}`} cx={cx} cy={cy} r="7" fill="#2EE59D" />
            ))}

            <rect x="274" y="30" width="102" height="106" fill="#161D3D" stroke="#F5B82E" strokeWidth="2" />
            <text x="325" y="156" textAnchor="middle" fill="#F5B82E" fontSize="12" fontWeight="bold">
              Gas (แก๊ส)
            </text>
            {[
              [294, 52],
              [348, 48],
              [318, 84],
              [356, 104],
              [296, 118],
            ].map(([cx, cy], idx) => (
              <circle key={`g-${idx}`} cx={cx} cy={cy} r="6" fill="#F5B82E" />
            ))}
          </>
        );

      case 'force-vectors':
        return (
          <>
            <rect x="165" y="65" width="70" height="54" fill="#232A52" stroke="#CBD5E1" strokeWidth="3" />
            <text x="200" y="96" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="bold">
              Object
            </text>
            <line x1="238" y1="92" x2="345" y2="92" stroke="#2EE59D" strokeWidth="5" />
            <polygon points="345,84 362,92 345,100" fill="#2EE59D" />
            <text x="298" y="76" textAnchor="middle" fill="#2EE59D" fontSize="12" fontWeight="bold">
              แรงผลัก +80 N
            </text>
            <line x1="162" y1="92" x2="88" y2="92" stroke="#EF4444" strokeWidth="4" />
            <polygon points="88,85 73,92 88,99" fill="#EF4444" />
            <text x="115" y="76" textAnchor="middle" fill="#FCA5A5" fontSize="12" fontWeight="bold">
              แรงเสียดทาน -25 N
            </text>
            <text x="200" y="152" textAnchor="middle" fill="#F5B82E" fontSize="13" fontWeight="bold">
              แรงลัพธ์ (Net Force) = 80 - 25 = 55 N ไปทางขวา
            </text>
          </>
        );

      case 'photosynthesis-flow':
        return (
          <>
            <circle cx="60" cy="48" r="20" fill="#F5B82E" />
            <text x="60" y="84" textAnchor="middle" fill="#FDE68A" fontSize="11">
              แสงแดด
            </text>
            <rect x="26" y="106" width="84" height="34" fill="#162142" stroke="#38BDF8" strokeWidth="2" />
            <text x="68" y="127" textAnchor="middle" fill="#38BDF8" fontSize="11" fontWeight="bold">
              H2O + CO2
            </text>
            <line x1="116" y1="110" x2="152" y2="92" stroke="#9AA6D6" strokeWidth="3" />
            <rect x="154" y="48" width="96" height="82" fill="#0F2B23" stroke="#2EE59D" strokeWidth="3" />
            <text x="202" y="84" textAnchor="middle" fill="#2EE59D" fontSize="13" fontWeight="bold">
              ใบไม้สีเขียว
            </text>
            <text x="202" y="104" textAnchor="middle" fill="#A7F3D0" fontSize="11">
              (คลอโรฟิลล์)
            </text>
            <line x1="254" y1="90" x2="288" y2="90" stroke="#2EE59D" strokeWidth="3" />
            <rect x="290" y="42" width="92" height="38" fill="#1F2650" stroke="#F5B82E" strokeWidth="2" />
            <text x="336" y="65" textAnchor="middle" fill="#F5B82E" fontSize="11" fontWeight="bold">
              กลูโคส (อาหาร)
            </text>
            <rect x="290" y="96" width="92" height="38" fill="#162142" stroke="#2EE59D" strokeWidth="2" />
            <text x="336" y="119" textAnchor="middle" fill="#A7F3D0" fontSize="11" fontWeight="bold">
              แก๊ส O2
            </text>
          </>
        );

      case 'food-web':
        return (
          <>
            {[
              {x: 24, label: 'ผู้ผลิต', sub: 'ต้นพืช', color: '#2EE59D'},
              {x: 122, label: 'ผู้บริโภค 1', sub: 'กินพืช', color: '#38BDF8'},
              {x: 220, label: 'ผู้บริโภค 2', sub: 'กินสัตว์', color: '#F5B82E'},
              {x: 318, label: 'ผู้ย่อยสลาย', sub: 'เห็ด/รา', color: '#A78BFA'},
            ].map((node, idx) => (
              <g key={node.label}>
                <rect x={node.x} y="56" width="76" height="58" fill="#161D3D" stroke={node.color} strokeWidth="2.5" />
                <text x={node.x + 38} y="81" textAnchor="middle" fill={node.color} fontSize="11" fontWeight="bold">
                  {node.label}
                </text>
                <text x={node.x + 38} y="100" textAnchor="middle" fill="#FFFFFF" fontSize="11">
                  {node.sub}
                </text>
                {idx < 3 && (
                  <polygon
                    points={`${node.x + 81},80 ${node.x + 93},85 ${node.x + 81},90`}
                    fill="#F5B82E"
                  />
                )}
              </g>
            ))}
            <text x="200" y="148" textAnchor="middle" fill="#D6DDF8" fontSize="12">
              ลูกศร (→) ชี้ทิศทางการส่งต่อพลังงานไปยังผู้กิน
            </text>
          </>
        );

      case 'vocab-equip':
        return (
          <>
            {[
              {x: 22, title: 'NOUN (คำนาม)', ex1: 'village หมู่บ้าน', ex2: 'bridge สะพาน', color: '#38BDF8'},
              {x: 146, title: 'VERB (คำกริยา)', ex1: 'explore สำรวจ', ex2: 'cross เดินข้าม', color: '#2EE59D'},
              {x: 270, title: 'ADJ (คุณศัพท์)', ex1: 'wise ฉลาด', ex2: 'ancient โบราณ', color: '#F5B82E'},
            ].map((card) => (
              <g key={card.title}>
                <rect x={card.x} y="32" width="110" height="106" fill="#161D3D" stroke={card.color} strokeWidth="2.5" />
                <text x={card.x + 55} y="56" textAnchor="middle" fill={card.color} fontSize="11" fontWeight="bold">
                  {card.title}
                </text>
                <text x={card.x + 55} y="88" textAnchor="middle" fill="#FFFFFF" fontSize="11">
                  {card.ex1}
                </text>
                <text x={card.x + 55} y="114" textAnchor="middle" fill="#CBD5E1" fontSize="11">
                  {card.ex2}
                </text>
              </g>
            ))}
            <text x="200" y="162" textAnchor="middle" fill="#FDE68A" fontSize="11">
              วาง Adjective หน้า Noun เสมอ เช่น "ancient bridge"
            </text>
          </>
        );

      case 'dialogue-bubble':
        return (
          <>
            <rect x="26" y="26" width="230" height="44" fill="#1A264F" stroke="#38BDF8" strokeWidth="2" />
            <text x="38" y="46" fill="#38BDF8" fontSize="11" fontWeight="bold">
              1. Greeting + Polite Ask
            </text>
            <text x="38" y="61" fill="#FFFFFF" fontSize="11">
              "Excuse me, where is the Academy?"
            </text>
            <rect x="138" y="82" width="236" height="44" fill="#1A2D28" stroke="#2EE59D" strokeWidth="2" />
            <text x="150" y="102" fill="#2EE59D" fontSize="11" fontWeight="bold">
              2. Direction Reply
            </text>
            <text x="150" y="117" fill="#FFFFFF" fontSize="11">
              "Go straight and cross the bridge."
            </text>
            <text x="200" y="156" textAnchor="middle" fill="#F5B82E" fontSize="12" fontWeight="bold">
              3. Thanking: "Thank you very much!"
            </text>
          </>
        );

      case 'grammar-timeline':
        return (
          <>
            <line x1="40" y1="88" x2="360" y2="88" stroke="#9AA6D6" strokeWidth="3" />
            <polygon points="360,82 374,88 360,94" fill="#F5B82E" />
            {[
              {x: 82, title: 'PAST (อดีต)', verb: 'visited / went', color: '#A78BFA'},
              {x: 200, title: 'PRESENT (ปัจจุบัน)', verb: 'visit / visits', color: '#2EE59D'},
              {x: 318, title: 'FUTURE (อนาคต)', verb: 'will visit', color: '#F5B82E'},
            ].map((t) => (
              <g key={t.title}>
                <circle cx={t.x} cy="88" r="9" fill={t.color} />
                <text x={t.x} y="56" textAnchor="middle" fill={t.color} fontSize="11" fontWeight="bold">
                  {t.title}
                </text>
                <text x={t.x} y="124" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontFamily="monospace">
                  {t.verb}
                </text>
              </g>
            ))}
          </>
        );

      case 'reading-clue':
        return (
          <>
            <rect x="44" y="24" width="312" height="44" fill="#1E293B" stroke="#F5B82E" strokeWidth="2.5" />
            <text x="200" y="45" textAnchor="middle" fill="#F5B82E" fontSize="12" fontWeight="bold">
              Main Idea (ใจความหลักของย่อหน้า)
            </text>
            <text x="200" y="61" textAnchor="middle" fill="#CBD5E1" fontSize="11">
              มักพบใน Topic Sentence แรกหรือท้ายย่อหน้า
            </text>
            <line x1="130" y1="68" x2="110" y2="94" stroke="#38BDF8" strokeWidth="2" />
            <line x1="270" y1="68" x2="290" y2="94" stroke="#2EE59D" strokeWidth="2" />
            <rect x="34" y="94" width="152" height="52" fill="#161D3D" stroke="#38BDF8" strokeWidth="2" />
            <text x="110" y="117" textAnchor="middle" fill="#38BDF8" fontSize="11" fontWeight="bold">
              Skimming
            </text>
            <text x="110" y="135" textAnchor="middle" fill="#FFFFFF" fontSize="11">
              อ่านจับภาพรวม
            </text>
            <rect x="214" y="94" width="152" height="52" fill="#161D3D" stroke="#2EE59D" strokeWidth="2" />
            <text x="290" y="117" textAnchor="middle" fill="#2EE59D" fontSize="11" fontWeight="bold">
              Scanning
            </text>
            <text x="290" y="135" textAnchor="middle" fill="#FFFFFF" fontSize="11">
              หา Keyword เฉพาะจุด
            </text>
          </>
        );

      case 'algo-flowchart':
        return (
          <>
            <rect x="24" y="64" width="70" height="44" rx="14" fill="#14332A" stroke="#2EE59D" strokeWidth="2" />
            <text x="59" y="91" textAnchor="middle" fill="#2EE59D" fontSize="12" fontWeight="bold">
              Start
            </text>
            <line x1="94" y1="86" x2="118" y2="86" stroke="#CBD5E1" strokeWidth="2" />
            <rect x="118" y="60" width="90" height="52" fill="#1B2246" stroke="#38BDF8" strokeWidth="2" />
            <text x="163" y="84" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="bold">
              Process
            </text>
            <text x="163" y="100" textAnchor="middle" fill="#9AA6D6" fontSize="10">
              ทำงานตามลำดับ
            </text>
            <line x1="208" y1="86" x2="232" y2="86" stroke="#CBD5E1" strokeWidth="2" />
            <polygon points="274,52 314,86 274,120 234,86" fill="#2A220A" stroke="#F5B82E" strokeWidth="2" />
            <text x="274" y="90" textAnchor="middle" fill="#F5B82E" fontSize="11" fontWeight="bold">
              Check?
            </text>
            <line x1="314" y1="86" x2="336" y2="86" stroke="#CBD5E1" strokeWidth="2" />
            <rect x="336" y="64" width="50" height="44" rx="14" fill="#2B1C45" stroke="#A78BFA" strokeWidth="2" />
            <text x="361" y="91" textAnchor="middle" fill="#A78BFA" fontSize="12" fontWeight="bold">
              End
            </text>
          </>
        );

      case 'memory-boxes':
        return (
          <>
            {[
              {x: 24, name: 'callsign', type: 'string', val: '"Aegis"', color: '#38BDF8'},
              {x: 146, name: 'hp', type: 'number', val: '120', color: '#2EE59D'},
              {x: 268, name: 'isReady', type: 'boolean', val: 'true', color: '#F5B82E'},
            ].map((v) => (
              <g key={v.name}>
                <text x={v.x + 54} y="38" textAnchor="middle" fill={v.color} fontSize="12" fontFamily="monospace" fontWeight="bold">
                  {v.name}
                </text>
                <rect x={v.x} y="48" width="108" height="68" fill="#161D3D" stroke={v.color} strokeWidth="2.5" />
                <text x={v.x + 54} y="82" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontFamily="monospace" fontWeight="bold">
                  {v.val}
                </text>
                <text x={v.x + 54} y="104" textAnchor="middle" fill="#9AA6D6" fontSize="11" fontFamily="monospace">
                  type: {v.type}
                </text>
              </g>
            ))}
            <text x="200" y="150" textAnchor="middle" fill="#D6DDF8" fontSize="12">
              ตัวแปร = กล่องเก็บข้อมูลที่มีชื่อและชนิดข้อมูลกำกับ
            </text>
          </>
        );

      case 'branch-loop':
        return (
          <>
            <rect x="26" y="34" width="166" height="106" fill="#141C3A" stroke="#F5B82E" strokeWidth="2" />
            <text x="109" y="56" textAnchor="middle" fill="#F5B82E" fontSize="12" fontWeight="bold">
              IF / ELSE (ทางแยก)
            </text>
            <text x="109" y="84" textAnchor="middle" fill="#FCA5A5" fontSize="11" fontFamily="monospace">
              water → ห้ามเดิน
            </text>
            <text x="109" y="108" textAnchor="middle" fill="#2EE59D" fontSize="11" fontFamily="monospace">
              bridge → เดินข้ามได้
            </text>

            <rect x="208" y="34" width="166" height="106" fill="#141C3A" stroke="#A78BFA" strokeWidth="2" />
            <text x="291" y="56" textAnchor="middle" fill="#A78BFA" fontSize="12" fontWeight="bold">
              LOOP (ทำซ้ำ)
            </text>
            <circle cx="291" cy="96" r="24" fill="none" stroke="#38BDF8" strokeWidth="3" strokeDasharray="110 30" />
            <polygon points="311,76 320,86 306,89" fill="#38BDF8" />
            <text x="291" y="100" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontFamily="monospace">
              i=1..3
            </text>
          </>
        );

      case 'array-grid':
        return (
          <>
            <text x="28" y="36" fill="#38BDF8" fontSize="12" fontWeight="bold">
              Array (Index เริ่มที่ 0):
            </text>
            {['"Math"', '"Sci"', '"Eng"', '"CS"'].map((val, idx) => (
              <g key={val}>
                <rect x={28 + idx * 86} y="46" width="80" height="40" fill="#161D3D" stroke="#38BDF8" strokeWidth="2" />
                <text x={68 + idx * 86} y="66" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontFamily="monospace">
                  {val}
                </text>
                <text x={68 + idx * 86} y="80" textAnchor="middle" fill="#F5B82E" fontSize="10" fontFamily="monospace">
                  [{idx}]
                </text>
              </g>
            ))}
            <text x="28" y="116" fill="#2EE59D" fontSize="12" fontWeight="bold">
              Object (Key : Value):
            </text>
            <rect x="28" y="124" width="344" height="36" fill="#161D3D" stroke="#2EE59D" strokeWidth="2" />
            <text x="200" y="147" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontFamily="monospace">
              {'{ callsign: "Nova", hp: 90, mp: 140 }'}
            </text>
          </>
        );
    }
  };

  return (
    <figure
      className="pixel-frame p-3 sm:p-4 bg-[#0D1126] space-y-2.5"
      style={{borderColor: accentHex}}
    >
      <div className="w-full overflow-hidden bg-[#090C1C] border border-[#252D57]">
        <svg
          viewBox="0 0 400 180"
          className="w-full h-auto max-h-[210px] block"
          role="img"
          aria-label={caption || 'แผนภาพประกอบบทเรียน'}
        >
          <rect width="400" height="180" fill="#090C1C" />
          {renderSvgContent()}
        </svg>
      </div>
      {caption && (
        <figcaption className="text-xs text-[#C8D0F0] leading-relaxed">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
