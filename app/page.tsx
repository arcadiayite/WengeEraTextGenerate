"use client";

import { useMemo, useState } from "react";

type Genre = "battle_report" | "dazibao" | "notice" | "memoir";
type Density = "documentary" | "typical" | "saturated";
type Length = "brief" | "standard" | "extended";

type FormState = {
  topic: string;
  time: string;
  place: string;
  initiators: string;
  target: string;
  facts: string;
  stance: string;
  genre: Genre;
  density: Density;
  length: Length;
};

const genres: Array<{ id: Genre; label: string; note: string }> = [
  { id: "battle_report", label: "战报社论", note: "定性、揭露、号召" },
  { id: "dazibao", label: "大字报檄文", note: "质问、排比、火药味" },
  { id: "notice", label: "群众组织通告", note: "编号、决定、行动要求" },
  { id: "memoir", label: "当事人口述", note: "运动现场与群众语言" },
];

const densities: Array<{ id: Density; label: string; note: string }> = [
  { id: "documentary", label: "史料化", note: "保留年代词，少喊口号" },
  { id: "typical", label: "典型年代感", note: "默认，读来即有时代特征" },
  { id: "saturated", label: "高密度口号", note: "政治标签与排比最强" },
];

const initialForm: FormState = {
  topic: "红旗车间联合问题",
  time: "一九六七年六月",
  place: "新港机器厂",
  initiators: "红旗战斗队、工人造反团",
  target: "少数坚持旧秩序的负责人",
  facts:
    "厂里两支群众组织长期各自开会，行动互不通气\n第一次联合座谈因代表名单问题没有形成协议\n一批青年工人贴出大字报，要求公开讨论分歧\n经过连续三天辩论，双方同意成立临时联络组\n联络组提出先抓生产、再讨论组织合并的办法",
  stance: "主张打破各自为战的局面，在公开辩论的基础上实现革命大联合。",
  genre: "battle_report",
  density: "typical",
  length: "standard",
};

const transitions = [
  "就在这个时候",
  "事情并没有到此结束",
  "更值得注意的是",
  "与此同时",
  "在广大群众的追问下",
  "经过反复交锋",
];

const ideologicalVerdicts = [
  "这不是一个孤立的业务问题，而是两种思想、两种作风的一次正面交锋。",
  "事实把问题提到了路线和立场的高度，也使原来含混不清的界线逐步明朗起来。",
  "表面上看，这是一个工作方法问题；从实质上看，却关系到斗争大方向掌握在谁的手里。",
  "这场争论说明，旧框框不打破，群众的革命主动精神就不能充分发挥出来。",
  "事情的发展再次证明，脱离群众、压制不同意见的办法是站不住脚的。",
];

const exposureLines = [
  "把问题的实质暴露在光天化日之下",
  "撕下了种种漂亮口号的外衣",
  "使广大群众进一步看清了分歧的来龙去脉",
  "把暗中活动变成了公开的政治问题",
  "使原来模糊的阵线迅速分明起来",
];

const mobilizations = [
  "广大革命群众必须擦亮眼睛，牢牢掌握斗争的大方向。",
  "一切愿意革命的同志，都应当站出来讲话，站出来揭露，站出来捍卫群众的正当要求。",
  "要用大鸣、大放、大字报、大辩论的办法，把是非彻底摆到桌面上来。",
  "必须放手发动群众，依靠群众，在斗争中辨明方向，在斗争中实现新的联合。",
  "对错误思想要揭，对错误做法要批，对一切妨碍群众行动的旧框框要坚决冲破。",
];

const slogans = [
  "团结一切可以团结的力量，把斗争进行到底！",
  "坚持群众路线，粉碎一切新的反扑！",
  "打破旧框框，建立革命的新秩序！",
  "抓住大方向，迎接群众运动的新高潮！",
  "让事实说话，让广大群众作出自己的判断！",
];

function hashText(value: string) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 33 + value.charCodeAt(index)) >>> 0;
  }
  return hash;
}

function pick<T>(items: T[], seed: number, offset = 0) {
  return items[(seed + offset) % items.length];
}

function finishSentence(value: string) {
  const text = value.trim().replace(/[，,；;：:]+$/, "");
  if (!text) return "";
  return /[。！？]$/.test(text) ? text : `${text}。`;
}

function splitFacts(value: string) {
  return value
    .split(/\r?\n|[；;]/)
    .map((item) => item.replace(/^\s*[一二三四五六七八九十0-9①②③④⑤⑥⑦⑧⑨]+[、.．)]?\s*/, "").trim())
    .filter(Boolean);
}

function densityCount(density: Density) {
  return density === "documentary" ? 1 : density === "saturated" ? 3 : 2;
}

function factNarration(fact: string, index: number, seed: number, form: FormState) {
  const transition = index === 0 ? "事情的起因是清楚的" : pick(transitions, seed, index);
  const exposure = pick(exposureLines, seed, index + 2);
  const base = `${transition}：${finishSentence(fact)}`;
  if (form.density === "documentary") return base;
  if (form.density === "saturated") {
    return `${base}这一事实，${exposure}，也给了${form.target || "那些坚持错误立场的人"}一个有力的回答。`;
  }
  return `${base}这一事实，${exposure}。`;
}

function makeBanner(form: FormState, seed: number) {
  const topic = form.topic || "当前问题";
  const banners = [
    `高举毛泽东思想伟大红旗，彻底解决${topic}！`,
    `让群众在斗争中掌握自己的命运！`,
    `抓革命，促联合，打开${topic}的新局面！`,
    `坚持斗争大方向，粉碎一切干扰和破坏！`,
  ];
  return pick(banners, seed);
}

function generateBattleReport(form: FormState, facts: string[], seed: number) {
  const topic = form.topic || "当前斗争";
  const place = form.place || "本单位";
  const time = form.time || "时间未详";
  const initiators = form.initiators || "广大革命群众";
  const target = form.target || "少数坚持错误立场的人";
  const limit = form.length === "brief" ? 2 : form.length === "extended" ? 8 : 5;
  const body = facts.slice(0, limit).map((fact, index) => factNarration(fact, index, seed, form));
  const verdicts = ideologicalVerdicts.slice(0, densityCount(form.density)).map((_, index) => pick(ideologicalVerdicts, seed, index));
  const calls = mobilizations.slice(0, densityCount(form.density)).map((_, index) => pick(mobilizations, seed, index + 1));

  return [
    makeBanner(form, seed),
    `——评${place}的${topic}`,
    `（${time}）`,
    "",
    `目前，围绕${topic}的一场激烈斗争，正在${place}深入展开。${initiators}已经行动起来，把长期被掩盖的问题公开摆到群众面前。可是，${target}却仍然抓住旧框框不放，企图把群众的革命要求引向枝节。`,
    "",
    ...body.flatMap((paragraph) => [paragraph, ""]),
    ...verdicts.flatMap((paragraph) => [paragraph, ""]),
    `${finishSentence(form.stance) || "我们的态度是鲜明的：支持群众起来讲话，反对任何压制群众意见的做法。"}`,
    "",
    ...calls,
    "",
    pick(slogans, seed, 1),
    pick(slogans, seed, 3),
  ].join("\n");
}

function generateDazibao(form: FormState, facts: string[], seed: number) {
  const topic = form.topic || "当前问题";
  const target = form.target || "少数坚持错误立场的人";
  const initiators = form.initiators || "广大革命群众";
  const limit = form.length === "brief" ? 2 : form.length === "extended" ? 7 : 4;
  const accusations = facts.slice(0, limit).map((fact, index) => {
    const questions = [
      `请问${target}：你们为什么不敢把事情的真相交给群众讨论？`,
      `这究竟是相信群众，还是害怕群众？`,
      `嘴上说得漂亮，实际行动为什么完全是另一回事？`,
      `究竟是谁在制造分裂，又是谁在破坏革命大联合？`,
    ];
    return `铁证之${["一", "二", "三", "四", "五", "六", "七"][index]}：${finishSentence(fact)}${pick(questions, seed, index)}`;
  });

  return [
    `炮轰${target}在${topic}上的错误立场！`,
    `——${form.place || "本单位"}${initiators}联合大字报`,
    `（${form.time || "时间未详"}）`,
    "",
    `同志们！一场要不要坚持群众路线、要不要掌握斗争大方向的严重斗争，已经摆在我们面前。${target}千方百计地回避实质、混淆是非，妄图把${topic}说成无足轻重的小事。我们严正指出：这种做法完全是徒劳的！`,
    "",
    ...accusations.flatMap((paragraph) => [paragraph, ""]),
    pick(ideologicalVerdicts, seed, 1),
    "",
    form.density === "saturated" ? "要不要发动群众，是立场问题；敢不敢公开争论，是态度问题；能不能打破旧框框，是方向问题！" : "群众的眼睛是雪亮的，任何含糊其辞都不能代替公开的回答。",
    "",
    finishSentence(form.stance) || "我们的立场是：让事实说话，让群众判断，决不允许少数人包办一切。",
    "",
    pick(mobilizations, seed, 2),
    pick(slogans, seed, 2),
  ].join("\n");
}

function generateNotice(form: FormState, facts: string[], seed: number) {
  const topic = form.topic || "当前工作";
  const initiators = form.initiators || "本组织";
  const limit = form.length === "brief" ? 3 : form.length === "extended" ? 8 : 5;
  const items = facts.slice(0, limit).map((fact, index) => `${index + 1}．${finishSentence(fact)}`);

  return [
    "通　　告",
    `革筹字〔${(form.time.match(/\d{4}|[一二三四五六七八九十〇零]{4}/)?.[0] || "某年").slice(-2)}〕第${String((seed % 27) + 1).padStart(3, "0")}号`,
    "",
    `为了进一步贯彻群众路线，推动${form.place || "本单位"}${topic}的深入开展，${initiators}根据广大群众的要求，经过充分酝酿和讨论，现将有关事项通告如下：`,
    "",
    ...items,
    "",
    finishSentence(form.stance) || "各单位、各战斗队应立即组织讨论，统一认识，明确行动步骤。",
    "",
    form.density === "documentary" ? "执行中出现的新情况，应及时报告。" : pick(mobilizations, seed, 1),
    "",
    `${initiators}`,
    `${form.time || "日期未详"}`,
  ].join("\n");
}

function generateMemoir(form: FormState, facts: string[], seed: number) {
  const topic = form.topic || "那次事情";
  const limit = form.length === "brief" ? 2 : form.length === "extended" ? 8 : 5;
  const memories = facts.slice(0, limit).map((fact, index) => {
    const leads = ["我记得很清楚", "后来事情又起了变化", "紧接着", "这一下大家都议论开了", "再后来", "到了晚上开会的时候"];
    return `${pick(leads, seed, index)}，${finishSentence(fact)}`;
  });

  return [
    `${topic}亲历记`,
    `（${form.time || "时间未详"}，${form.place || "地点未详"}）`,
    "",
    `那时候，什么问题都要讲路线，讲立场，讲是不是相信群众。${topic}一出来，${form.initiators || "几个群众组织"}马上就忙起来了：有人写大字报，有人刻蜡纸印传单，还有人到各车间串联。`,
    "",
    ...memories.flatMap((paragraph) => [paragraph, ""]),
    `当时双方争得很厉害。${form.target || "对方的一些负责人"}说我们把事情闹大了，我们却认为，不把问题摆到群众面前，事情永远也说不清楚。`,
    "",
    finishSentence(form.stance) || "现在回过头看，那场争论有它特定的时代背景，也留下了许多值得说明的问题。",
    "",
    form.density === "saturated" ? pick(slogans, seed, 4) : "以上情况，是我根据当时的记忆整理的。",
  ].join("\n");
}

function generateText(form: FormState) {
  const facts = splitFacts(form.facts);
  const safeFacts = facts.length ? facts : ["有关方面尚未公开说明事情经过", "群众要求把不同意见摆到桌面上讨论"];
  const seed = hashText(`${form.topic}${form.time}${form.target}${form.genre}${form.density}`);

  if (form.genre === "dazibao") return generateDazibao(form, safeFacts, seed);
  if (form.genre === "notice") return generateNotice(form, safeFacts, seed);
  if (form.genre === "memoir") return generateMemoir(form, safeFacts, seed);
  return generateBattleReport(form, safeFacts, seed);
}

export default function Home() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [result, setResult] = useState(() => generateText(initialForm));
  const [copied, setCopied] = useState(false);
  const selectedGenre = useMemo(() => genres.find((genre) => genre.id === form.genre), [form.genre]);

  function update<Key extends keyof FormState>(key: Key, value: FormState[Key]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function generate() {
    setResult(generateText(form));
    setCopied(false);
  }

  async function copyResult() {
    await navigator.clipboard.writeText(result);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  function clearForm() {
    setForm({ topic: "", time: "", place: "", initiators: "", target: "", facts: "", stance: "", genre: "battle_report", density: "typical", length: "standard" });
    setResult("");
  }

  return (
    <main>
      <header className="masthead">
        <div className="brand-mark" aria-hidden="true">革</div>
        <div className="brand-copy">
          <span className="eyebrow">PERIOD RHETORIC LAB · 年代语体试验室</span>
          <h1>不只像史料，更要一读就知道是哪个年代</h1>
          <p className="lede">从两份文献中提炼政治词汇、定性方法、排比节奏与动员结构，生成带有鲜明文革时期语感的战报、檄文、通告或口述材料。</p>
        </div>
        <aside className="fingerprint" aria-label="年代语言指纹">
          <div className="fingerprint-title"><span>年代语言指纹</span><small>词汇比版式更重要</small></div>
          <dl>
            <div><dt>定性轴</dt><dd>路线 · 阶级 · 立场</dd></div>
            <div><dt>动作词</dt><dd>揭 · 批 · 斗 · 破 · 立</dd></div>
            <div><dt>主语群</dt><dd>我们 · 广大群众 · 同志们</dd></div>
            <div><dt>文章路数</dt><dd>定性→铁证→上纲→号召</dd></div>
          </dl>
        </aside>
      </header>

      <section className="workspace" aria-label="年代文风生成工作台">
        <form className="source-panel" onSubmit={(event) => { event.preventDefault(); generate(); }}>
          <div className="panel-heading">
            <div><span className="section-index">01</span><h2>斗争材料卡</h2></div>
            <button type="button" className="text-button" onClick={clearForm}>清空</button>
          </div>

          <label className="field wide">
            <span>事件 / 斗争问题</span>
            <input value={form.topic} onChange={(event) => update("topic", event.target.value)} placeholder="例如：某车间联合问题" />
          </label>

          <div className="field-grid">
            <label className="field"><span>时间</span><input value={form.time} onChange={(event) => update("time", event.target.value)} placeholder="一九六七年五月" /></label>
            <label className="field"><span>地点 / 单位</span><input value={form.place} onChange={(event) => update("place", event.target.value)} placeholder="某厂、某校、某地区" /></label>
          </div>

          <div className="field-grid">
            <label className="field"><span>我方 / 发起组织</span><input value={form.initiators} onChange={(event) => update("initiators", event.target.value)} placeholder="群众组织或联合署名" /></label>
            <label className="field"><span>批判 / 斗争对象</span><input value={form.target} onChange={(event) => update("target", event.target.value)} placeholder="某种势力、某类负责人" /></label>
          </div>

          <label className="field wide">
            <span>事实材料 <em>每行一条，按先后排列</em></span>
            <textarea rows={7} value={form.facts} onChange={(event) => update("facts", event.target.value)} placeholder={"发生了什么\n对方采取了什么行动\n群众如何反应\n经过怎样的辩论或冲突\n最后形成什么局面"} />
          </label>

          <label className="field wide">
            <span>基本立场 / 最后主张</span>
            <textarea rows={3} value={form.stance} onChange={(event) => update("stance", event.target.value)} placeholder="支持什么、反对什么、要求采取什么行动" />
          </label>

          <fieldset className="mode-picker">
            <legend>文种</legend>
            <div className="mode-grid">
              {genres.map((genre) => (
                <label key={genre.id} className={form.genre === genre.id ? "mode-card selected" : "mode-card"}>
                  <input type="radio" name="genre" value={genre.id} checked={form.genre === genre.id} onChange={() => update("genre", genre.id)} />
                  <span className="mode-dot" aria-hidden="true" /><strong>{genre.label}</strong><small>{genre.note}</small>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="mode-picker">
            <legend>年代词密度</legend>
            <div className="mode-grid">
              {densities.map((density) => (
                <label key={density.id} className={form.density === density.id ? "mode-card selected" : "mode-card"}>
                  <input type="radio" name="density" value={density.id} checked={form.density === density.id} onChange={() => update("density", density.id)} />
                  <span className="mode-dot" aria-hidden="true" /><strong>{density.label}</strong><small>{density.note}</small>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="form-footer">
            <label className="length-picker"><span>篇幅</span><select value={form.length} onChange={(event) => update("length", event.target.value as Length)}><option value="brief">短篇</option><option value="standard">标准</option><option value="extended">长篇</option></select></label>
            <button type="submit" className="generate-button"><span>生成年代文本</span><b aria-hidden="true">→</b></button>
          </div>
        </form>

        <section className="output-panel" aria-live="polite">
          <div className="panel-heading output-heading">
            <div><span className="section-index">02</span><h2>油印稿</h2><small>{selectedGenre?.label} · {densities.find((item) => item.id === form.density)?.label}</small></div>
            <button type="button" className="copy-button" onClick={copyResult} disabled={!result}>{copied ? "已复制" : "复制全文"}</button>
          </div>
          <article className={result ? "paper has-content" : "paper empty"}>
            <div className="paper-rule" aria-hidden="true"><span>内部材料</span></div>
            {result ? <><span className="paper-kicker">历史语体模拟 · 本地生成</span><div className="document-text">{result}</div><div className="paper-footer"><span>—— 完 ——</span><small>政治标签由输入生成，不构成现实事实判断</small></div></> : <div className="empty-state"><span>纸上尚无文字</span><p>填好左侧材料卡，点击“生成年代文本”。</p></div>}
          </article>
        </section>
      </section>

      <section className="method-note">
        <div className="method-title"><span className="section-index">03</span><h2>这次真正学的是“年代语言”</h2></div>
        <div className="method-grid">
          <div><b>一</b><h3>先作政治定性</h3><p>把具体纠纷提升为路线、立场、方向和群众关系问题。</p></div>
          <div><b>二</b><h3>再列事实铁证</h3><p>用“事实之一”“请问”“究竟是谁”等句式连续推进。</p></div>
          <div><b>三</b><h3>最后排比动员</h3><p>以“揭、批、破、立”式动词链和感叹句形成强烈收束。</p></div>
        </div>
      </section>

      <footer className="site-footer">
        <span>年代文风生成器</span>
        <p>不含参考文档原文；仅保留抽象词库、句式规则与文种结构。</p>
      </footer>
    </main>
  );
}
