type Genre = "battle_report" | "dazibao" | "notice" | "memoir";

const genreDirections: Record<Genre, string> = {
  battle_report: "写成文革时期报刊战报或社论：开头鲜明定性，中段按事实推进，结尾形成政治判断和行动号召。",
  dazibao: "写成文革时期大字报或檄文：标题有冲击力，多用质问、排比和层层揭示，但必须以输入事实为依据。",
  notice: "写成群众组织的正式通告：有标题、事项条目、执行要求和署名式收束，语言庄重而带有运动年代色彩。",
  memoir: "写成当事人口述或亲历记：保留现场细节、群众语言和回忆语气，让时代氛围从叙事中自然显现。",
};

function json(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function extractOutputText(payload: {
  output?: Array<{ content?: Array<{ type?: string; text?: string }> }>;
}) {
  return payload.output
    ?.flatMap((item) => item.content || [])
    .filter((item) => item.type === "output_text" && item.text)
    .map((item) => item.text)
    .join("\n")
    .trim();
}

export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return json({ error: "生成服务尚未配置，请联系站点管理员。" }, 503);

  let body: { genre?: Genre; text?: string };
  try {
    body = await request.json();
  } catch {
    return json({ error: "提交内容格式不正确。" }, 400);
  }

  const genre = body.genre;
  const sourceText = body.text?.trim() || "";
  if (!genre || !(genre in genreDirections)) return json({ error: "请选择有效的文体模式。" }, 400);
  if (sourceText.length < 10) return json({ error: "原文太短，请提供更完整的材料。" }, 400);
  if (sourceText.length > 12000) return json({ error: "原文请控制在一万二千字以内。" }, 400);

  const instructions = `你是中文历史语体改写编辑。任务是把用户提供的完整材料改写成一篇一读便具有1966—1976年群众政治文书语言特征的成稿。

要求：
1. 先理解事实、人物关系、时间顺序和矛盾焦点，再组织文章；不要机械替换词语或反复套用固定句式。
2. 保留原文全部关键事实，不得捏造具体人名、组织、地点、日期、数字、引语、罪名或现实指控。
3. 使用当时常见的论述逻辑和语汇，如群众路线、立场、路线、大方向、揭露、批判、斗争、联合等，但密度要自然，避免每段都喊同一句口号。
4. 句式应有长短变化，段落要推动叙事；政治判断必须由输入事实引出。
5. 如果原文涉及当代真实个人或现实争议，将其处理为历史语体模拟，不增加攻击、威胁或煽动伤害的内容。
6. 只输出改写后的成稿，不解释过程，不使用 Markdown 代码块，不提及模型或提示词。

目标文体：${genreDirections[genre]}`;

  try {
    const openAIResponse = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-5.6-terra",
        instructions,
        input: `请改写以下完整材料：\n\n${sourceText}`,
        reasoning: { effort: "low" },
        text: { verbosity: "medium" },
        max_output_tokens: 4000,
        store: false,
      }),
    });

    const payload = (await openAIResponse.json()) as {
      error?: { message?: string };
      output?: Array<{ content?: Array<{ type?: string; text?: string }> }>;
    };
    if (!openAIResponse.ok) {
      console.error("OpenAI generation failed", openAIResponse.status, payload.error?.message);
      return json({ error: "大模型暂时无法完成生成，请稍后再试。" }, 502);
    }

    const generatedText = extractOutputText(payload);
    if (!generatedText) return json({ error: "模型没有返回可用文本，请重新生成。" }, 502);
    return json({ text: generatedText });
  } catch (error) {
    console.error("Generation request failed", error);
    return json({ error: "生成服务连接失败，请稍后再试。" }, 502);
  }
}
