"use client";

import { useMemo, useState } from "react";
import AdvancedGenerator from "./AdvancedGenerator";
import styles from "./simple.module.css";

type Genre = "battle_report" | "dazibao" | "notice" | "memoir";

const genres: Array<{ id: Genre; label: string; note: string }> = [
  { id: "battle_report", label: "战报社论", note: "定性、揭露、号召" },
  { id: "dazibao", label: "大字报檄文", note: "质问、排比、火药味" },
  { id: "notice", label: "群众组织通告", note: "编号、决定、行动要求" },
  { id: "memoir", label: "当事人口述", note: "运动现场与群众语言" },
];

const sampleText = `红旗车间的两个群众组织长期各自开会，行动互不通气。第一次联合座谈因为代表名单问题没有形成协议。一批青年工人随后贴出大字报，要求把双方的分歧公开交给群众讨论。经过连续三天辩论，双方同意成立临时联络组，并提出先抓生产、再讨论组织合并的办法。`;

const transitions = ["事情的起因是清楚的", "就在这个时候", "事情并没有到此结束", "更值得注意的是", "在广大群众的追问下", "经过反复交锋"];
const verdicts = [
  "这不是一个孤立的业务问题，而是两种思想、两种作风的一次正面交锋。",
  "事实把问题提到了路线和立场的高度，也使原来含混不清的界线逐步明朗起来。",
  "表面上看是工作方法问题，实质上却关系到斗争大方向掌握在谁的手里。",
  "旧框框不打破，广大群众的革命主动精神就不能充分发挥出来。",
];
const calls = [
  "广大革命群众必须擦亮眼睛，牢牢掌握斗争的大方向！",
  "要用大鸣、大放、大字报、大辩论的办法，把是非彻底摆到桌面上来！",
  "必须放手发动群众，依靠群众，在斗争中辨明方向，在斗争中实现新的联合！",
  "对错误思想要揭，对错误做法要批，对一切旧框框要坚决冲破！",
];

function hashText(value: string) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) hash = (hash * 33 + value.charCodeAt(index)) >>> 0;
  return hash;
}

function pick<T>(items: T[], seed: number, offset = 0) {
  return items[(seed + offset) % items.length];
}

function finish(value: string) {
  const text = value.trim().replace(/[，,；;：:。！？]+$/, "");
  return text ? `${text}。` : "";
}

function parseText(text: string) {
  const clean = text.trim();
  const lines = clean.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const units = clean.split(/\r?\n+|(?<=[。！？；])/).map((unit) => unit.trim()).filter(Boolean);
  const hasTitle = Boolean(lines[0] && lines[0].length <= 32 && !/[。！？；]$/.test(lines[0]));
  const title = hasTitle ? lines[0] : `${(units[0] || "当前问题").replace(/[。！？；]+$/, "").slice(0, 18)}问题`;
  const facts = hasTitle ? units.filter((unit) => unit !== lines[0]) : units;
  const time = clean.match(/(?:一九|二〇)[〇零一二三四五六七八九]{2}年(?:[一二三四五六七八九十]+月)?|(?:19|20)\d{2}年(?:\d{1,2}月)?/)?.[0] || "时间未详";
  const place = clean.match(/[\u4e00-\u9fff]{2,18}(?:厂|学校|大学|机关|单位|地区|车间|部门|公社)/)?.[0] || "材料所述单位";
  return { title, facts: facts.length ? facts : [clean], time, place };
}

function generateBattleReport(text: string, seed: number) {
  const { title, facts, time, place } = parseText(text);
  const body = facts.map((fact, index) => `${pick(transitions, seed, index)}：${finish(fact)}这一事实，使广大群众进一步看清了问题的来龙去脉。`);
  return [
    `高举毛泽东思想伟大红旗，彻底解决${title}！`,
    `——评${place}的${title}`,
    `（${time}）`,
    "",
    `目前，围绕${title}的一场激烈斗争，正在${place}深入展开。广大革命群众已经行动起来，把问题公开摆到桌面上；可是，少数坚持错误立场的人却仍然抓住旧框框不放，企图转移群众的斗争视线。`,
    "",
    ...body.flatMap((paragraph) => [paragraph, ""]),
    pick(verdicts, seed),
    "",
    pick(calls, seed, 1),
    pick(calls, seed, 3),
    "",
    "抓住大方向，把斗争进行到底！",
  ].join("\n");
}

function generateDazibao(text: string, seed: number) {
  const { title, facts, time, place } = parseText(text);
  const evidence = facts.map((fact, index) => {
    const questions = ["这究竟是相信群众，还是害怕群众？", "为什么不敢把事实交给群众讨论？", "嘴上说得漂亮，实际行动为什么完全是另一回事？", "究竟是谁在制造分裂、破坏革命大联合？"];
    return `铁证之${["一", "二", "三", "四", "五", "六", "七", "八", "九", "十"][index] || index + 1}：${finish(fact)}${pick(questions, seed, index)}`;
  });
  return [
    `炮轰在${title}上坚持错误立场的人！`,
    `——${place}革命群众联合大字报`,
    `（${time}）`,
    "",
    `同志们！一场要不要坚持群众路线、要不要掌握斗争大方向的严重斗争，已经摆在我们面前。有人千方百计地回避实质、混淆是非，妄图把${title}说成无足轻重的小事。我们严正指出：这种做法完全是徒劳的！`,
    "",
    ...evidence.flatMap((paragraph) => [paragraph, ""]),
    pick(verdicts, seed, 1),
    "",
    "要不要发动群众，是立场问题；敢不敢公开争论，是态度问题；能不能打破旧框框，是方向问题！",
    "",
    pick(calls, seed, 2),
  ].join("\n");
}

function generateNotice(text: string, seed: number) {
  const { title, facts, time, place } = parseText(text);
  const items = facts.map((fact, index) => `${index + 1}．${finish(fact)}`);
  return [
    "通　　告",
    `革筹字〔某年〕第${String((seed % 27) + 1).padStart(3, "0")}号`,
    "",
    `为了进一步贯彻群众路线，推动${place}${title}的深入开展，根据广大群众的要求，经过充分酝酿和讨论，现将有关事项通告如下：`,
    "",
    ...items,
    "",
    "各单位、各战斗队应立即组织讨论，统一认识，明确行动步骤。执行中出现的新情况，应及时报告。",
    "",
    `${place}革命群众联合筹备组`,
    time,
  ].join("\n");
}

function generateMemoir(text: string, seed: number) {
  const { title, facts, time, place } = parseText(text);
  const memories = facts.map((fact, index) => `${pick(["我记得很清楚", "后来事情又起了变化", "紧接着", "这一下大家都议论开了", "再后来", "到了晚上开会的时候"], seed, index)}，${finish(fact)}`);
  return [
    `${title}亲历记`,
    `（${time}，${place}）`,
    "",
    `那时候，什么问题都要讲路线，讲立场，讲是不是相信群众。事情一出来，几个群众组织马上就忙起来了：有人写大字报，有人刻蜡纸印传单，还有人到各处串联。`,
    "",
    ...memories.flatMap((paragraph) => [paragraph, ""]),
    "当时双方争得很厉害。有人说我们把事情闹大了，我们却认为，不把问题摆到群众面前，事情永远也说不清楚。",
    "",
    "以上情况，是我根据当时的记忆整理的。",
  ].join("\n");
}

function generate(text: string, genre: Genre) {
  if (!text.trim()) return "";
  const seed = hashText(`${text}${genre}`);
  if (genre === "dazibao") return generateDazibao(text, seed);
  if (genre === "notice") return generateNotice(text, seed);
  if (genre === "memoir") return generateMemoir(text, seed);
  return generateBattleReport(text, seed);
}

export default function Home() {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [genre, setGenre] = useState<Genre>("battle_report");
  const [fullText, setFullText] = useState(sampleText);
  const [result, setResult] = useState(() => generate(sampleText, "battle_report"));
  const [copied, setCopied] = useState(false);
  const selectedGenre = useMemo(() => genres.find((item) => item.id === genre), [genre]);

  if (showAdvanced) {
    return <><div className={styles.advancedBar}><button type="button" onClick={() => setShowAdvanced(false)}>← 返回一键模式</button><span>当前为高级模式</span></div><AdvancedGenerator /></>;
  }

  function runGenerate() {
    setResult(generate(fullText, genre));
    setCopied(false);
  }

  async function copyResult() {
    await navigator.clipboard.writeText(result);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <main>
      <header className="masthead">
        <div className="brand-mark" aria-hidden="true">革</div>
        <div className="brand-copy"><span className="eyebrow">PERIOD RHETORIC LAB · 一键年代改写</span><h1>选一种文体，粘贴全文，一键改写</h1><p className="lede">不用拆分人物、时间、地点和事实。系统会从完整文本中自动识别材料顺序，再转换成鲜明的文革时期语体。</p></div>
        <aside className="fingerprint" aria-label="使用方法"><div className="fingerprint-title"><span>只需两步</span><small>默认一键模式</small></div><dl><div><dt>第一步</dt><dd>选择文体</dd></div><div><dt>第二步</dt><dd>粘贴全文</dd></div><div><dt>自动处理</dt><dd>标题 · 时间 · 事实</dd></div><div><dt>需要更多</dt><dd>再开高级模式</dd></div></dl></aside>
      </header>

      <section className="workspace" aria-label="一键年代文风生成器">
        <form className="source-panel" onSubmit={(event) => { event.preventDefault(); runGenerate(); }}>
          <div className="panel-heading"><div><span className="section-index">01</span><h2>一键改写</h2></div><button type="button" className="text-button" onClick={() => setShowAdvanced(true)}>进入高级模式</button></div>
          <fieldset className="mode-picker"><legend>选择文体</legend><div className="mode-grid">{genres.map((item) => <label key={item.id} className={genre === item.id ? "mode-card selected" : "mode-card"}><input type="radio" name="genre" value={item.id} checked={genre === item.id} onChange={() => setGenre(item.id)} /><span className="mode-dot" aria-hidden="true" /><strong>{item.label}</strong><small>{item.note}</small></label>)}</div></fieldset>
          <label className={`field wide ${styles.pasteField}`}><span>完整文本 <em>直接粘贴，不必拆分</em></span><textarea rows={16} value={fullText} onChange={(event) => setFullText(event.target.value)} placeholder="把需要改写的完整文本粘贴到这里……" /></label>
          <p className={styles.hint}>时间、地点、组织和事实顺序会自动从原稿中提取；默认使用“典型年代感”和自动篇幅。</p>
          <div className={`form-footer ${styles.simpleFooter}`}><button type="button" className="text-button" onClick={() => { setFullText(""); setResult(""); }}>清空</button><button type="submit" className="generate-button"><span>一键生成年代文本</span><b aria-hidden="true">→</b></button></div>
        </form>

        <section className="output-panel" aria-live="polite">
          <div className="panel-heading output-heading"><div><span className="section-index">02</span><h2>油印稿</h2><small>{selectedGenre?.label} · 一键模式</small></div><button type="button" className="copy-button" onClick={copyResult} disabled={!result}>{copied ? "已复制" : "复制全文"}</button></div>
          <article className={result ? "paper has-content" : "paper empty"}><div className="paper-rule" aria-hidden="true"><span>内部材料</span></div>{result ? <><span className="paper-kicker">历史语体模拟 · 本地生成</span><div className="document-text">{result}</div><div className="paper-footer"><span>—— 完 ——</span><small>政治标签由输入生成，不构成现实事实判断</small></div></> : <div className="empty-state"><span>纸上尚无文字</span><p>粘贴完整文本，点击“一键生成”。</p></div>}</article>
        </section>
      </section>

      <section className="method-note"><div className="method-title"><span className="section-index">03</span><h2>默认简单，需要时才复杂</h2></div><div className="method-grid"><div><b>一</b><h3>全文直接粘贴</h3><p>不用再手工拆分时间、地点、组织和事实。</p></div><div><b>二</b><h3>系统自动整理</h3><p>识别标题与叙事顺序，再加入对应文种的年代句式。</p></div><div><b>三</b><h3>高级模式仍在</h3><p>需要精确控制对象、立场、密度和篇幅时再打开。</p></div></div></section>
      <footer className="site-footer"><span>年代文风生成器</span><p>默认一键改写；高级材料卡作为可选功能保留。</p></footer>
    </main>
  );
}
