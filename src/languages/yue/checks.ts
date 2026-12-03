import { SENTENCES } from './sentences';
import { WORDS } from './words';

/** Common characters that only exist in Simplified Chinese (each has a different Traditional form) */
const SIMPLIFIED_ONLY = new Set(
  [...'识们这说话么来时点钱买卖贵东车机场转远开头医门对问题马鸡鱼饭饮汤见电视学习书写读听语认谢请让给还没为国会过实间应边发风热饿样欢爱妈儿亲饺饼猪鸭鲜岁两个钟广冻体动带区处号红蓝绿纸单图华圆园张总员难离尔经验级种关备务业产厂队阳阴乡帮'],
);

function simplifiedIn(text: string): string {
  return [...new Set([...text].filter((c) => SIMPLIFIED_ONLY.has(c)))].join(' ');
}

/** Cantonese-only content checks: Simplified characters sneaking in (the course is Traditional, Hong Kong style) */
export function checks(): string[] {
  const problems: string[] = [];
  for (const w of WORDS) {
    const found = simplifiedIn(w.target + (w.note ?? ''));
    if (found) problems.push(`word "${w.id}" contains simplified character(s): ${found}`);
  }
  for (const s of SENTENCES) {
    const found = simplifiedIn(s.note ?? '');
    if (found) problems.push(`sentence "${s.id}" note contains simplified character(s): ${found}`);
  }
  return problems;
}
