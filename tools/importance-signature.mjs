// 重要度的内容签名按实际参与计算的数据生成，不依赖文件修改时间。
import { createHash } from 'node:crypto';

export function importanceSignature(subject, bank, mathBank) {
  return createHash('sha256').update(JSON.stringify(['unique-neighbors-v1', subject, bank || { questions: [] }, mathBank || null])).digest('hex');
}
