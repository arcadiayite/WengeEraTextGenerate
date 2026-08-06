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

export default function Home() {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [genre, setGenre] = useState<Genre>("battle_report");
  const [fullText, setFullText] = useState(sampleText);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const selectedGenre = useMemo(() => genres.find((item) => item.id === genre), [genre]);

  if (showAdvanced) {
    return (
      <>
        <div className={styles.advancedBar}>
          <button type="button" onClick={() => setShowAdvanced(false)}>← 返回一键模式</button>
          <span>当前为高级模式</span>
        </div>
        <AdvancedGenerator />
      </>
    );
  }

  async function runGenerate() {
    if (!fullText.trim() || isGenerating) return;
    setIsGenerating(true);
    setError("");
    setCopied(false);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ genre, text: fullText }),
      });
      const payload = (await response.json()) as { text?: string; error?: string };
      if (!response.ok || !payload.text) throw new Error(payload.error || "生成失败，请稍后再试。");
      setResult(payload.text);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "生成失败，请稍后再试。");
    } finally {
      setIsGenerating(false);
    }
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
        <div className="brand-copy">
          <span className="eyebrow">PERIOD RHETORIC LAB · 大模型年代改写</span>
          <h1>选一种文体，粘贴全文，一键改写</h1>
          <p className="lede">不用拆分人物、时间、地点和事实。DeepSeek 会先理解完整材料，再按照所选文体重新组织叙事与年代语言。</p>
        </div>
        <aside className="fingerprint" aria-label="使用方法">
          <div className="fingerprint-title"><span>只需两步</span><small>默认大模型模式</small></div>
          <dl>
            <div><dt>第一步</dt><dd>选择文体</dd></div>
            <div><dt>第二步</dt><dd>粘贴全文</dd></div>
            <div><dt>自动处理</dt><dd>事实 · 结构 · 语气</dd></div>
            <div><dt>需要更多</dt><dd>再开高级模式</dd></div>
          </dl>
        </aside>
      </header>

      <section className="workspace" aria-label="一键年代文风生成器">
        <form className="source-panel" onSubmit={(event) => { event.preventDefault(); void runGenerate(); }}>
          <div className="panel-heading">
            <div><span className="section-index">01</span><h2>一键改写</h2></div>
            <button type="button" className="text-button" onClick={() => setShowAdvanced(true)}>进入高级模式</button>
          </div>
          <fieldset className="mode-picker">
            <legend>选择文体</legend>
            <div className="mode-grid">
              {genres.map((item) => (
                <label key={item.id} className={genre === item.id ? "mode-card selected" : "mode-card"}>
                  <input type="radio" name="genre" value={item.id} checked={genre === item.id} onChange={() => setGenre(item.id)} />
                  <span className="mode-dot" aria-hidden="true" />
                  <strong>{item.label}</strong><small>{item.note}</small>
                </label>
              ))}
            </div>
          </fieldset>
          <label className={`field wide ${styles.pasteField}`}>
            <span>完整文本 <em>直接粘贴，不必拆分</em></span>
            <textarea rows={16} value={fullText} onChange={(event) => setFullText(event.target.value)} placeholder="把需要改写的完整文本粘贴到这里……" />
          </label>
          <p className={styles.hint}>DeepSeek 会保留原稿事实，重新安排文章结构，并使用符合所选文体的年代词汇与论述方式。</p>
          <p className={styles.privacyNotice}>隐私提示：生成时，完整文本将发送至 DeepSeek API 处理。请勿提交不希望交由第三方处理的个人、保密或敏感信息；API 密钥仅保存在网站后端，不会进入网页源码。</p>
          {error ? <p role="alert" className={styles.hint}>{error}</p> : null}
          <div className={`form-footer ${styles.simpleFooter}`}>
            <button type="button" className="text-button" disabled={isGenerating} onClick={() => { setFullText(""); setResult(""); setError(""); }}>清空</button>
            <button type="submit" className="generate-button" disabled={!fullText.trim() || isGenerating}>
              <span>{isGenerating ? "DeepSeek 正在改写……" : "一键生成年代文本"}</span><b aria-hidden="true">→</b>
            </button>
          </div>
        </form>

        <section className="output-panel" aria-live="polite" aria-busy={isGenerating}>
          <div className="panel-heading output-heading">
            <div><span className="section-index">02</span><h2>油印稿</h2><small>{selectedGenre?.label} · DeepSeek 模式</small></div>
            <button type="button" className="copy-button" onClick={copyResult} disabled={!result}>{copied ? "已复制" : "复制全文"}</button>
          </div>
          <article className={result ? "paper has-content" : "paper empty"}>
            <div className="paper-rule" aria-hidden="true"><span>内部材料</span></div>
            {result ? (
              <>
                <span className="paper-kicker">历史语体模拟 · DeepSeek 生成</span>
                <div className="document-text">{result}</div>
                <div className="paper-footer"><span>—— 完 ——</span><small>历史语体模拟，不构成现实事实判断</small></div>
              </>
            ) : (
              <div className="empty-state"><span>{isGenerating ? "正在组织文字" : "纸上尚无文字"}</span><p>{isGenerating ? "模型正在理解材料并重写全文。" : "粘贴完整文本，点击“一键生成”。"}</p></div>
            )}
          </article>
        </section>
      </section>

      <section className="method-note">
        <div className="method-title"><span className="section-index">03</span><h2>不是套句，而是先理解再改写</h2></div>
        <div className="method-grid">
          <div><b>一</b><h3>理解完整材料</h3><p>识别事件、人物关系、时间顺序和叙事重点。</p></div>
          <div><b>二</b><h3>重组年代论述</h3><p>根据文体重新安排起势、定性、铺陈和收束。</p></div>
          <div><b>三</b><h3>保留事实边界</h3><p>不凭空增加具体人物、地点、数字和现实指控。</p></div>
        </div>
      </section>
      <footer className="site-footer"><span>年代文风生成器</span><p>默认由 DeepSeek 改写；高级材料卡作为可选功能保留。</p></footer>
    </main>
  );
}
