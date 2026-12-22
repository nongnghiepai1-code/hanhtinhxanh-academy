import { build } from './util';
import { PRODUCT } from './product';
import { STAGE } from './stage';
import { SALES } from './sales';
import { TABOO } from './taboo';
import { SEASON } from './season';
import { COMPANY } from './company';
import { PRICING } from './pricing';
import { EXTRA } from './extra';
// Kho câu hỏi mở rộng (id b-xxx). Kho cũ q1..q40 nằm trong data.ts.
export const BANK = [
  ...build(PRODUCT, 'bp'), ...build(STAGE, 'bs'), ...build(SALES, 'bt'), ...build(TABOO, 'bk'),
  ...build(SEASON, 'bm'), ...build(COMPANY, 'bc'), ...build(PRICING, 'bg'), ...build(EXTRA, 'bx'),
];
