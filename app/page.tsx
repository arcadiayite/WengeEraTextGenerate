"use client";

import { useMemo, useState } from "react";

type Mode = "chronicle" | "editorial" | "memoir" | "record";
type Length = "brief" | "standard" | "extended";

type FormState = {
  topic: string;
  time: string;
  place: string;
  actors: string;
  facts: string;
  position: string;
  mode: Mode;
  length: Length;
};

const modes: Array<{ id: Mode; label: string; note: string }> = [
  { id: "chronicle", label: "纪事综述", note: "中性、按时序推进" },
  { id: "editorial", label: "编者按语", note: "交代出处与判断" },
  { id: "memoir", label: "回忆整理", note: "口述感、细节较多" },
  { id: "record", label: "情况记录", note: "分节、条理清楚" },
];

const initialForm: FormState = {
  topic: "河湾旧仓改造",
  time: "某年初夏",
  place: "河湾镇",
  actors: "筹备小组、居民代表与施工单位",
  facts:
    "旧仓长期闲置，各方对用途有不同意见\n第一次协商只形成了临时方案\n现场勘察后，安全与经费问题被重新提出\n第二次会议确定先修缮、后开放的安排",
  position: "重点写清意见变化、协商过程与最后形成的安排，不夸大结果。",
  mode: "chronicle",
  length: "standard",
};

const transitions = ["其后", "与此同时", "在这一过程中", "不久", "经过再次核对", "从现有情况看"];
const evidencePhrases = ["据所列材料", "从现有线索看", "按有关记录", "综合各项情况", "就目前材料而言"];
const closingPhrases = [
  "事情至此才有了较为明确的轮廓。",
  "这一安排并未消除全部分歧，却使后续工作有了可循的次序。",
  "由此可见，结果并非一次形成，而是在反复协商中逐步确定的。",
  "此后情况仍有变化，尚待新的材料补充。",
];

function hashText(value: string) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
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

function factParagraphs(facts: string[], seed: number, limit: number) {
  return facts.slice(0, limit).map((fact, index) => {
    const lead = index === 0 ? "起初" : pick(transitions, seed, index);
    return `${lead}，${finishSentence(fact)}`;
  });
}

function generateText(form: FormState) {
  const topic = form.topic.trim() || "有关事项";
  const time = form.time.trim() || "时间未详";
  const place = form.place.trim() || "地点未详";
  const actors = form.actors.trim() || "有关人员";
  const position = finishSentence(form.position) || "本文只据现有材料叙述，不作超出材料范围的推断。";
  const facts = splitFacts(form.facts);
  const safeFacts = facts.length ? facts : ["事情的基本经过尚待补充", "各方意见和后续安排仍需核对"];
  const seed = hashText(`${topic}${time}${place}${form.mode}`);
  const factLimit = form.length === "brief" ? 2 : form.length === "extended" ? 8 : 5;
  const paragraphs = factParagraphs(safeFacts, seed, factLimit);
  const title = form.mode === "record" ? `关于${topic}情况的记录` : form.mode === "memoir" ? `${topic}片段回忆` : `${topic}纪事`;
  const dateLine = `（${time}）`;
  const evidence = pick(evidencePhrases, seed);
  const closing = pick(closingPhrases, seed, 2);

  if (form.mode === "editorial") {
    return [
      `${topic}材料说明`,
      dateLine,
      "",
      `编者按：本篇依照使用者所列要点重新编排。材料涉及${place}的${actors}，主要围绕“${topic}”一事展开。${position}`,
      "",
      `${evidence}，事情并不是在一个时刻突然形成的。${paragraphs[0]}`,
      ...paragraphs.slice(1).map((item) => `\n${item}`),
      "",
      `从材料之间的先后关系看，各方的认识和安排都有一个变化过程。${closing}`,
    ].join("\n");
  }

  if (form.mode === "memoir") {
    return [
      title,
      dateLine,
      "",
      `整理说明：以下文字采用回忆口吻，内容只以所填材料为限。地点在${place}，与此事有关的主要是${actors}。`,
      "",
      `现在回想起来，${topic}并不是一开始就有了定论。那时正值${time}，许多情况还没有弄清，各方面的说法也不完全一致。`,
      ...paragraphs.map((item) => `\n${item}`),
      "",
      `后来再看这件事，最值得记下的不是某一句话，而是意见怎样一步步发生变化。${position}${closing}`,
    ].join("\n");
  }

  if (form.mode === "record") {
    const sections = [
      `一、事情的缘起\n\n${time}，${place}围绕${topic}出现了需要处理的情况。参加其事者主要有${actors}。${evidence}，最初的问题并未得到完整说明。`,
      `二、过程与分歧\n\n${paragraphs.join("\n\n")}`,
      `三、后续情况\n\n${position}${closing}`,
    ];
    if (form.length === "extended") {
      sections.push(`四、整理说明\n\n本文按时间、主体和事项三条线索编排。未获材料支持的细节均暂付阙如，以便日后补订。`);
    }
    return [title, dateLine, "", ...sections].join("\n\n");
  }

  const extra = form.length === "extended"
    ? "\n\n材料所反映的情况还有两个特点：一是意见的变化与现场条件相互牵连；二是最后形成的安排带有明显的阶段性。若只截取结果，便不易看清此前的反复。"
    : "";

  return [
    title,
    dateLine,
    "",
    `${time}，${place}围绕${topic}一事，先后出现了若干不同意见。参加其事者主要有${actors}。${evidence}，事情的发生有其前因，后来形成的安排也经过了反复。`,
    ...paragraphs.map((item) => `\n${item}`),
    extra,
    "",
    `${position}${closing}`,
  ].join("\n");
}

function titleFromOutput(text: string) {
  return text.split("\n")[0] || "生成文本";
}

export default function Home() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [result, setResult] = useState(() => generateText(initialForm));
  const [copied, setCopied] = useState(false);
  const selectedMode = useMemo(() => modes.find((mode) => mode.id === form.mode), [form.mode]);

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
    const empty: FormState = { topic: "", time: "", place: "", actors: "", facts: "", position: "", mode: "chronicle", length: "standard" };
    setForm(empty);
    setResult("");
  }

  return (
    <main>
      <header className="masthead">
        <div className="brand-mark" aria-hidden="true">纪</div>
        <div className="brand-copy">
          <span className="eyebrow">ARCHIVAL PROSE LAB · 纪事文本试验室</span>
          <h1>把零散材料，整理成一篇有来路的纪事</h1>
          <p className="lede">提取文献的句式、节奏与版式，不复制其中的人名、事件或连续原句。所有生成都在当前页面完成。</p>
        </div>
        <aside className="fingerprint" aria-label="风格指纹">
          <div className="fingerprint-title"><span>风格指纹</span><small>两份文献的共同特征</small></div>
          <dl>
            <div><dt>句长</dt><dd>36–43 字</dd></div>
            <div><dt>正文</dt><dd>宋体 · 12 pt</dd></div>
            <div><dt>标题</dt><dd>居中 · 日期另行</dd></div>
            <div><dt>语气</dt><dd>材料先行 · 判断克制</dd></div>
          </dl>
        </aside>
      </header>

      <section className="workspace" aria-label="文风生成工作台">
        <form className="source-panel" onSubmit={(event) => { event.preventDefault(); generate(); }}>
          <div className="panel-heading">
            <div><span className="section-index">01</span><h2>材料卡</h2></div>
            <button type="button" className="text-button" onClick={clearForm}>清空</button>
          </div>

          <label className="field wide">
            <span>事项 / 题目</span>
            <input value={form.topic} onChange={(event) => update("topic", event.target.value)} placeholder="例如：旧站房修缮经过" />
          </label>

          <div className="field-grid">
            <label className="field">
              <span>时间</span>
              <input value={form.time} onChange={(event) => update("time", event.target.value)} placeholder="某年秋" />
            </label>
            <label className="field">
              <span>地点</span>
              <input value={form.place} onChange={(event) => update("place", event.target.value)} placeholder="某地 / 某单位" />
            </label>
          </div>

          <label className="field wide">
            <span>相关主体</span>
            <input value={form.actors} onChange={(event) => update("actors", event.target.value)} placeholder="参与者、组织或有关方面" />
          </label>

          <label className="field wide">
            <span>事实要点 <em>每行一条，按先后排列</em></span>
            <textarea rows={7} value={form.facts} onChange={(event) => update("facts", event.target.value)} placeholder={"先发生了什么\n各方有哪些不同意见\n出现了什么变化\n最后形成何种安排"} />
          </label>

          <label className="field wide">
            <span>写作侧重</span>
            <textarea rows={3} value={form.position} onChange={(event) => update("position", event.target.value)} placeholder="希望强调什么？哪些判断需要保持克制？" />
          </label>

          <fieldset className="mode-picker">
            <legend>文种</legend>
            <div className="mode-grid">
              {modes.map((mode) => (
                <label key={mode.id} className={form.mode === mode.id ? "mode-card selected" : "mode-card"}>
                  <input type="radio" name="mode" value={mode.id} checked={form.mode === mode.id} onChange={() => update("mode", mode.id)} />
                  <span className="mode-dot" aria-hidden="true" />
                  <strong>{mode.label}</strong>
                  <small>{mode.note}</small>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="form-footer">
            <label className="length-picker">
              <span>篇幅</span>
              <select value={form.length} onChange={(event) => update("length", event.target.value as Length)}>
                <option value="brief">短篇</option>
                <option value="standard">标准</option>
                <option value="extended">长篇</option>
              </select>
            </label>
            <button type="submit" className="generate-button"><span>生成文本</span><b aria-hidden="true">→</b></button>
          </div>
        </form>

        <section className="output-panel" aria-live="polite">
          <div className="panel-heading output-heading">
            <div><span className="section-index">02</span><h2>成稿纸</h2><small>{selectedMode?.label}</small></div>
            <button type="button" className="copy-button" onClick={copyResult} disabled={!result}>{copied ? "已复制" : "复制全文"}</button>
          </div>

          <article className={result ? "paper has-content" : "paper empty"}>
            <div className="paper-rule" aria-hidden="true"><span>拟稿</span></div>
            {result ? (
              <>
                <span className="paper-kicker">整理稿 · 本地生成</span>
                <div className="document-text" data-title={titleFromOutput(result)}>{result}</div>
                <div className="paper-footer"><span>—— 完 ——</span><small>请结合真实材料复核事实与称谓</small></div>
              </>
            ) : (
              <div className="empty-state"><span>纸上尚无文字</span><p>填好左侧材料卡，点击“生成文本”。</p></div>
            )}
          </article>
        </section>
      </section>

      <section className="method-note">
        <div className="method-title"><span className="section-index">03</span><h2>怎样保留风格，而不带走原文</h2></div>
        <div className="method-grid">
          <div><b>一</b><h3>只记结构</h3><p>保留标题、日期行、按语与分节方式，不保存原文段落。</p></div>
          <div><b>二</b><h3>只学节奏</h3><p>长短句交替，时间词推进，先叙材料再作有限判断。</p></div>
          <div><b>三</b><h3>只用你的事实</h3><p>人名、地点、经过和结论全部来自当前材料卡。</p></div>
        </div>
      </section>

      <footer className="site-footer">
        <span>纪事文风生成器</span>
        <p>参考文档未打包进网站，输入内容不离开当前页面。</p>
      </footer>
    </main>
  );
}
