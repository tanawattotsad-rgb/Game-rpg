import type {NpcDefinition} from '../types/rpg';

export const NPC_HITBOX_HALF = 0.25;
export const NPC_INTERACT_RADIUS = 1.65;

export const VILLAGE_NPCS: NpcDefinition[] = [
  {
    id: 'elder',
    name: 'ผู้อาวุโสอารัน',
    englishLabel: 'ELDER',
    role: 'ผู้อาวุโสประจำหมู่บ้าน',
    accentHex: '#F5B82E',
    x: 11,
    y: 8,
    facing: 'down',
    dialogueLines: [
      'ยินดีต้อนรับสู่หมู่บ้านเริ่มต้นแห่ง EduSpace นักผจญภัยหน้าใหม่! ที่นี่คือจุดตั้งต้นของการเรียนรู้และฝึกฝนทักษะทุกสายอาชีพ',
      'ทางทิศตะวันตกเฉียงเหนือคือหอวิชาการ ส่วนทางตะวันออกเมื่อเดินข้ามสะพานไม้ไป จะพบกับย่านกิลด์และร้านค้าของหมู่บ้าน',
      'ลองสำรวจเส้นทางให้คุ้นเคยและแวะพูดคุยกับนักปราชญ์ลิเลียกับพ่อค้าบารอนดูก่อนนะ ความรู้คือกุญแจสำคัญของการเดินทาง!',
    ],
  },
  {
    id: 'merchant',
    name: 'พ่อค้าบารอน',
    englishLabel: 'MERCHANT',
    role: 'พ่อค้าไอเทมและเสบียง',
    accentHex: '#FB923C',
    x: 18,
    y: 9,
    facing: 'left',
    dialogueLines: [
      'สวัสดีท่านนักผจญภัย! ข้าคือบารอน พ่อค้าประจำฝั่งตะวันออกของหมู่บ้าน ยินดีที่ได้ต้อนรับผู้กล้าข้ามสะพานไม้มาเยือน',
      'ในคาราวานของข้าเตรียมทั้งอาวุธ เกราะ หมวก รองเท้า เครื่องราง และยาฟื้นฟู HP/MP ไว้พร้อมสำหรับเหล่านักเรียนผู้มุ่งมั่น',
      'วันนี้ร้านค้าเปิดให้บริการเต็มรูปแบบแล้ว! เจ้าสามารถเลือกซื้อเสบียง อาวุธอัปเกรด หรือนำไอเทมที่ไม่ได้ใช้มาขายแลก Gold ได้เลย!',
    ],
  },
  {
    id: 'scholar',
    name: 'นักปราชญ์ลิเลีย',
    englishLabel: 'SCHOLAR',
    role: 'นักปราชญ์แห่งหอวิชาการ',
    accentHex: '#38BDF8',
    x: 8,
    y: 5,
    facing: 'down',
    dialogueLines: [
      'อรุณสวัสดิ์! ด้านหลังนี้คือหอวิชาการ EduSpace Academy ศูนย์รวมตำราเวทมนตร์ ตรรกะ และศาสตร์แห่งการเรียนรู้ของหมู่บ้าน',
      'ไม่ว่าเจ้าจะเลือกเส้นทาง Warrior, Mage, Archer หรือ Healer ความเข้าใจในพื้นฐานและการฝึกฝนอย่างสม่ำเสมอจะทำให้เจ้าแข็งแกร่งขึ้น',
      'การเดินทางที่ยิ่งใหญ่เริ่มจากการตั้งคำถามและค้นหาคำตอบด้วยตนเอง ขอให้สนุกกับการสำรวจหมู่บ้านแห่งนี้นะ!',
    ],
  },
  {
    id: 'questmaster',
    name: 'หัวหน้ากิลด์ไครอน',
    englishLabel: 'QUEST NPC',
    role: 'ผู้ดูแลกระดานภารกิจหมู่บ้าน',
    accentHex: '#A78BFA',
    x: 12,
    y: 11,
    facing: 'up',
    dialogueLines: [
      'ยินดีต้อนรับสู่จุดประสานงานกิลด์นักผจญภัยแห่ง EduSpace! ข้าคือไครอน ผู้ดูแลภารกิจและรางวัลประจำหมู่บ้านเริ่มต้น',
      'เจ้าสามารถรับภารกิจทั้งสายการเรียน บททดสอบ และสำรวจหมู่บ้านได้จากข้าโดยตรง เมื่อทำเงื่อนไขครบแล้วให้กลับมาส่งภารกิจเพื่อรับ EXP, Gold และไอเทมพิเศษ!',
      'หากต้องการดูภาพรวมทั้งหมดหรือประวัติรางวัล สามารถเปิดกระดานภารกิจ (Quest Board) ได้ทุกเมื่อเลยนะ!',
    ],
  },
];

export function findNearestInteractableNpc(px: number, py: number): NpcDefinition | null {
  let closest: NpcDefinition | null = null;
  let closestDist = NPC_INTERACT_RADIUS;

  for (const npc of VILLAGE_NPCS) {
    const dist = Math.hypot(px - npc.x, py - npc.y);
    if (dist <= closestDist) {
      closestDist = dist;
      closest = npc;
    }
  }
  return closest;
}
