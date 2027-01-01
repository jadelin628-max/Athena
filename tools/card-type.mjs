const TYPE_W = { concept: 1, formula: 1, theorem: 1, distinction: 0.9, procedure: 0.7, application: 0.9 };
// 技能 / 语言类的「程序卡」就是核心（句型、步骤、写法），不该按学业类的 0.7 打折
const TYPE_W_BY_GROUP = {
  skill: { concept: 1, formula: 1, theorem: 1, distinction: 0.9, procedure: 1, application: 0.95 },
  lang: { concept: 1, formula: 1, theorem: 1, distinction: 0.9, procedure: 0.95, application: 0.95 }
};

export function inferType(card, phrase) {
  const hay = String((card && card.title) || '') + ' ' + String(phrase || '');
  if (/辨析|区别|易混|对比|不同|混淆|辨异/.test(hay)) return 'distinction';
  if (/流程|步骤|方法|套路|思路|解法|程序|写法|识别|判定|框架|选型|答题|做题|顺序|策略|判别|通用/.test(hay)) return 'procedure';
  if (/公式|恒等式|表达式|展开式/.test(hay)) return 'formula';
  if (/定理|性质|规律|法则|原理|定律|推论|中值/.test(hay)) return 'theorem';
  if (/应用|题型|情境|场景|实务/.test(hay)) return 'application';
  return 'concept';
}

export function typeWeight(subject,card,type=inferType(card,subject.META?.[card.id]?.[1])) {
  const weights=TYPE_W_BY_GROUP[subject.group] || TYPE_W;
  return weights[type] ?? 0.8;
}
