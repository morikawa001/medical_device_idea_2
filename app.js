// ============================================================
//  医療機器開発アイデア AI分析システム v2 — app.js
//  MITメールレポートをペーストして Gemini AIで総合分析
// ============================================================

// GAS プロキシ URL（medical_device_ideaと同じエンドポイントを使用）
const GAS_URL = "https://script.google.com/macros/s/AKfycbwFGWXonRPSDqhToxurlrxmvb0oMydOdM18_2Jy5aQWDXP60o6bKjkjYYfu741dgkqB/exec";

// ===== TRIZ 40の発明原理 =====
const TRIZ_PRINCIPLES = `1|分割|Segmentation
2|分離|Taking Away
3|局所的性質|Local Quality
4|非対称|Asymmetry
5|組み合わせ|Combining
6|汎用性|Universality
7|入れ子構造|Nesting
8|つり合い|Counterweight
9|先取り反作用|Preliminary Anti-Action
10|先取り作用|Preliminary Action
11|事前保護|Beforehand Cushioning
12|等ポテンシャル|Equipotentiality
13|逆発想|The Other Way Round
14|曲面化|Spheroidality / Curvature
15|ダイナミック性|Dynamicity
16|過不足作用|Partial or Excessive Action
17|次元移行|Another Dimension
18|機械的振動|Mechanical Vibration
19|周期的作用|Periodic Action
20|有用作用の継続|Continuity of Useful Action
21|高速実行|Skip / Rushing Through
22|災い転じて福|Blessing in Disguise
23|フィードバック|Feedback
24|仲介|Intermediary
25|セルフサービス|Self-Service
26|コピー|Copying
27|高価な長寿命より安価な短寿命|Cheap Short-Life Instead of Costly Long-Life
28|機械的システムの置換|Mechanics Substitution
29|空気圧・水圧の利用|Pneumatics and Hydraulics
30|柔軟な殻と薄膜|Flexible Shells and Thin Films
31|多孔質材料|Porous Materials
32|色の変化|Color Changes
33|均質性|Homogeneity
34|排除と再生|Discarding and Recovering
35|パラメータ変化|Parameter Changes
36|相変化|Phase Transitions
37|熱膨張|Thermal Expansion
38|高濃度酸素の利用|Enriched Atmosphere
39|不活性雰囲気|Inert Atmosphere
40|複合材料|Composite Materials`;

// ===== 文字カウント =====
document.addEventListener('DOMContentLoaded', () => {
  const ta = document.getElementById('reportInput');
  const cc = document.getElementById('charCount');
  if (ta && cc) {
    ta.addEventListener('input', () => {
      cc.textContent = ta.value.length.toLocaleString('ja-JP') + ' 文字';
    });
  }
});

// ===== チェック済み項目取得 =====
function getCheckedItems() {
  return Array.from(document.querySelectorAll('.checkbox-grid input[type=checkbox]:checked'))
    .map(cb => cb.value);
}

// ===== メールレポートをパース =====
function parseReport(text) {
  const parsed = {
    department: '',
    name: '',
    email: '',
    role: '',
    age: '',
    experience: '',
    problem_target: '',
    frequency: '',
    impact: '',
    situation: '',
    current_response: '',
    issues: '',
    idea: '',
    idea_type: '',
    idea_detail: '',
    idea_ref: '',
    idea_concern: '',
    category: '',
    expected_improvement: '',
    improvement_scale: '',
    raw: text
  };

  function extract(pattern, text) {
    const m = text.match(pattern);
    return m ? m[1].trim() : '';
  }

  parsed.department        = extract(/所属部署[　\s]*[：:]\s*(.+)/,       text);
  parsed.name              = extract(/氏\s*名[　\s]*[：:]\s*(.+)/,         text);
  parsed.email             = extract(/メールアドレス[　\s]*[：:]\s*(.+)/,   text);
  parsed.role              = extract(/職\s*種[　\s]*[：:]\s*(.+)/,         text);
  parsed.age               = extract(/年\s*齢[　\s]*[：:]\s*(.+)/,         text);
  parsed.experience        = extract(/経験年数[　\s]*[：:]\s*(.+)/,        text);
  parsed.problem_target    = extract(/困っている対象[　\s]*[：:]\s*(.+)/,   text);
  parsed.frequency         = extract(/発生頻度[　\s]*[：:]\s*(.+)/,        text);
  parsed.impact            = extract(/困りごと・影響[　\s]*[：:]\s*(.+)/,   text);
  parsed.situation         = extract(/具体的な場面[　\s]*[：:]\s*(.+)/,    text);
  parsed.current_response  = extract(/現在の対応[　\s]*[：:]\s*(.+)/,      text);
  parsed.issues            = extract(/うまくいっていない点[　\s]*[：:]\s*(.+)/, text);
  parsed.idea              = extract(/アイデア内容[　\s]*[：:]\s*(.+)/,    text);
  parsed.idea_type         = extract(/アイデアの形[　\s]*[：:]\s*(.+)/,    text);
  parsed.idea_detail       = extract(/具体イメージ[　\s]*[：:]\s*(.+)/,    text);
  parsed.idea_ref          = extract(/参考にしたもの[　\s]*[：:]\s*(.+)/,   text);
  parsed.idea_concern      = extract(/懸念・課題[　\s]*[：:]\s*(.+)/,      text);
  parsed.category          = extract(/カテゴリー[　\s]*[：:]\s*(.+)/,      text);
  parsed.expected_improvement = extract(/期待される改善[　\s]*[：:]\s*(.+)/, text);
  parsed.improvement_scale = extract(/改善の規模感[　\s]*[：:]\s*(.+)/,    text);

  return parsed;
}

// ===== サマリー表示 =====
function showSummary(parsed) {
  const el = document.getElementById('reportSummary');
  if (!el) return;

  const items = [
    { label: '提案者', value: parsed.name || '不明' },
    { label: '所属部署', value: parsed.department || '不明' },
    { label: '職種', value: parsed.role || '不明' },
    { label: 'カテゴリー', value: parsed.category || '不明' },
    { label: '対象', value: parsed.problem_target || '不明' },
    { label: '発生頻度', value: parsed.frequency || '不明' },
  ].filter(i => i.value && i.value !== '不明');

  if (items.length === 0) {
    el.classList.remove('visible');
    return;
  }

  el.innerHTML = `
    <div class="summary-title">📄 元レポート情報</div>
    <div class="summary-grid">
      ${items.map(i => `<div class="summary-item"><strong>${i.label}：</strong>${i.value}</div>`).join('')}
    </div>
  `;
  el.classList.add('visible');
}

// ===== プロンプト構築 =====
function buildPrompt(parsed, items) {
  const idea = parsed.idea || parsed.raw.substring(0, 2000);
  const situation = parsed.situation || '';
  const problem_target = parsed.problem_target || '';
  const current_response = parsed.current_response || '';
  const issues = parsed.issues || '';
  const idea_detail = parsed.idea_detail || '';
  const idea_concern = parsed.idea_concern || '';
  const expected_improvement = parsed.expected_improvement || '';
  const category = parsed.category || '';

  let p = `あなたは医療機器開発の専門家（医療工学・薬機法・知財・事業化・発明工学・実装科学）です。
以下の医療現場からのアイデア提案レポートを詳細に分析し、医療機器開発の観点から包括的な評価と提案を行ってください。

❗️ **重要な制約ルール**：
- 特許番号・著者名・論文名・DOI・PMIDなどの具体的識別情報は「実在すると確信できるもののみ」を記載してください。
- 存在を確信できない場合は、具体的な識別情報は一切作成・ハルシネーションしないでください。
- 不確かな具体的情報は「記載なし」とし、代わりに「検索推奨キーワード」や「調査方法の指示」を記載してください。

## 📋 提案レポート情報

`;

  if (parsed.name)        p += `- **提案者**：${parsed.name}\n`;
  if (parsed.department)  p += `- **所属部署**：${parsed.department}\n`;
  if (parsed.role)        p += `- **職種**：${parsed.role}\n`;
  if (category)           p += `- **アイデアカテゴリー**：${category}\n`;
  if (problem_target)     p += `- **困っている対象**：${problem_target}\n`;
  if (parsed.frequency)   p += `- **発生頻度**：${parsed.frequency}\n`;
  if (parsed.impact)      p += `- **困りごと・影響**：${parsed.impact}\n`;
  if (situation)          p += `- **具体的な場面**：${situation}\n`;
  if (current_response)   p += `- **現在の対応**：${current_response}\n`;
  if (issues)             p += `- **うまくいっていない点**：${issues}\n`;

  p += `\n### 💡 アイデア内容\n${idea}\n`;

  if (idea_detail)            p += `\n### 📐 具体的なイメージ\n${idea_detail}\n`;
  if (parsed.idea_type)       p += `\n- **アイデアの形（カテゴリー）**：${parsed.idea_type}\n`;
  if (parsed.idea_ref)        p += `- **参考にしたもの**：${parsed.idea_ref}\n`;
  if (idea_concern)           p += `- **懸念・課題**：${idea_concern}\n`;
  if (expected_improvement)   p += `- **期待される改善**：${expected_improvement}\n`;
  if (parsed.improvement_scale) p += `- **改善の規模感**：${parsed.improvement_scale}\n`;

  p += `\n## 📊 分析項目\n以下の項目をすべて出力してください：\n\n`;

  // 先行研究
  if (items.includes('先行研究')) {
    p += `### 📚 1. 先行研究・エビデンス調査

⚠️ **出力ルール（必ず守ってください）**：
- 著者名・DOI・PMID・雑誌名の具体的な数字・名前は「確認できるもののみ」記載してください。
- 「実在する可能性が高い」ではなく、「実在すると言える」もののみ記載し、不確かな場合は「要確認」としてください。
- 絶対に存在しない論文情報を作成（ハルシネーション）しないでください。

以下の内容を出力してください：

**A. 実在する論文情報（確認できたもののみ）**
| 著者 | 発行年 | 雑誌名 | 主な知見 | DOI/PMID |
|------|------|------|------|------|

**B. 研究動向の概要（実在する知識に基づくサマリー）**
- この技術領域における研究エビデンスレベルの評価
- 未解決の研究課題（発表済み知識に基づく）
- このアイデアと関連する研究アプローチの概要

**C. 推奨検索情報**
- PubMed検索キーワード（英語5個）
- 医中誌・検索キーワード（日本語3個）
- Cochrane Library / CINAHLでの推奨フィルター\n\n`;
  }

  // 特許調査
  if (items.includes('特許調査')) {
    p += `### 🔖 2. 関連特許調査

⚠️ **出力ルール（必ず守ってください）**：
- 特許番号（例：JP2023-XXXXXX、US10XXXXXXX）は「実在すると断言できるもののみ」記載し、
  不確かな場合は「番号不明」と明記してください。絶対に番号を作成・ハルシネーションしないでください。
- 出願人・発明者名も同様です。確認できない場合は「不明」と記載してください。
- 代わりに「実際に検索すべきJ-PlatPat / Google Patentsのキーワード」を必ず提示してください。

以下の内容を出力してください：

**A. 実在する特許情報（確認できたもののみ）**
| 特許番号 | 出願人 | 概要 | 公開年 |
|------|------|------|------|

**B. 特許の技術的動向**
- この技術領域で許諾されている主な技術アプローチの概要
- 本アイデアの新規性・進歩性の評価（概略）
- 差別化のために重要なクレーム要素

**C. 推奨検索データベースとキーワード**
- J-PlatPat（日本語・英語）
- Google Patents / Espacenet
- 推奨IPC分類コード：（記載）
- 推奨検索キーワード：（日本語・英語それぞれ3件以上）\n\n`;
  }

  // 採算性
  if (items.includes('採算性')) {
    p += `### 💴 3. 採算性・事業性分析
- 想定市場規模（国内・海外）の概算
- 開発費用の目安（フェーズ別：概念実証→試作→承認取得→製造）
- 想定販売価格帯と収益モデルの提案
- 損益分岐点の概算（台数・期間）
- 主な収益化リスクと対策
- 保険適用・診療報酬の観点からの分析\n\n`;
  }

  // 開発ロードマップ
  if (items.includes('開発ロードマップ')) {
    p += `### 🗺️ 4. 開発ロードマップ案

| フェーズ | 期間目安 | 主なタスク | 必要リソース | マイルストーン |
|------|------|------|------|------|
（以下の各フェーズを表形式で記載してください）
- フェーズ1: 概念実証（POC）・ニーズ検証
- フェーズ2: 試作・動物実験・前臨床評価
- フェーズ3: 臨床試験（医師主導治験または企業治験）
- フェーズ4: 薬機法承認申請・PMDA対応
- フェーズ5: 製造・市場投入・市販後調査

各フェーズで想定される主なリスクと対応策、また現場の実装科学的観点（CFIR/ERIC）からの普及戦略も記載してください。\n\n`;
  }

  // TRIZ分析
  if (items.includes('TRIZ分析')) {
    p += `### 🧩 5. TRIZ（発明的問題解決）分析

**ステップ1: 機能分析**
- このデバイス・システムが果たすべき主要機能を列挙
- 有害機能・不要機能も特定

**ステップ2: 技術的矛盾の特定**
- 改善しようとすると悪化するパラメータのペアを特定（例：精度↑→コスト↑）
- 物理的矛盾があれば特定（例：「硬くあるべきだが柔らかくもあるべき」）

**ステップ3: 発明原理の適用**
以下はTRIZの40の発明原理の正式リストです。必ずこのリストの番号と原理名をそのまま使用してください：

${TRIZ_PRINCIPLES}

上記のリストからこの課題に最も適した原理を3〜5個選び、以下の表形式で出力してください：

❗️ **表の出力ルール（必須）**：
- 必ず4列構成：「原理番号」「原理名（日本語）」「内容（30字以内）」「本アイデアへの適用例（50字以内）」
- 原理番号と原理名は必ず上記正式リストの値をそのまま使用すること
- セル内に「|」は一切使わないこと

| 原理番号 | 原理名 | 内容 | 適用例 |
|------|------|------|------|

**ステップ4: 理想最終結果（IFR）の設定**
- 「デバイスが存在しなくても、システムが自律的に問題を解決するとしたら？」という観点でIFRを記述
- IFRに近づけるための具体的な設計アイデアを2〜3点提案

**ステップ5: TRIZによる新たな発明コンセプト提案**
- 上記の分析を踏まえ、元のアイデアを発展・変革させた新しい設計コンセプトを2〜3案提示\n\n`;
  }

  // 競合製品分析
  if (items.includes('競合製品分析')) {
    p += `### 🏭 6. 競合製品分析

**A. 国内外の競合製品・代替品（3〜5件）**
| 製品名 | 企業 | 特徴 | 価格帯 | 薬機法クラス |
|------|------|------|------|------|

**B. 差別化分析**
- 本アイデアの差別化ポイント
- 競合と比較した優位性・劣位性
- 市場参入の障壁と克服戦略\n\n`;
  }

  // 規制・薬機法
  if (items.includes('規制・薬機法')) {
    p += `### ⚖️ 7. 規制・薬機法対応
- 想定される医療機器クラス分類（クラスⅠ〜Ⅳ）と根拠
- 必要な認証・承認の種類（届出・認証・承認）
- QMS省令対応のポイント
- 国際規格（ISO 13485、IEC 62304、ISO 14971等）の適用可能性
- PMDA相談制度（RS戦略相談等）の活用方針
- 保険収載に向けた戦略（先進医療・保険外併用療養費等）\n\n`;
  }

  // 次のアクション
  if (items.includes('次のアクション提案')) {
    p += `### 🚀 8. 次のアクション提案（Next Steps）

以下の観点からの具体的なアクションを提案してください：

**A. 今すぐできること（〜1ヶ月以内）**
1. ...（具体的なアクション）
2. ...
3. ...

**B. 短期目標（1〜6ヶ月）**
1. ...
2. ...

**C. 中長期目標（6ヶ月〜3年）**
1. ...
2. ...

**D. キーパーソン・連携先**
- 社内で相談すべき部門・専門家
- 外部連携先（PMDA、大学、企業等）\n\n`;
  }

  // 総合評価（常に含める）
  p += `### 📊 9. 総合評価

以下の観点から5段階評価（★1〜★5）を行い、コメントを付してください：

| 評価項目 | 評価 | コメント |
|------|------|------|
| 技術的実現可能性 | ★★★★☆ | （コメント） |
| 臨床的有用性 | ★★★★☆ | （コメント） |
| 新規性・独創性 | ★★★☆☆ | （コメント） |
| 市場性・採算性 | ★★★☆☆ | （コメント） |
| 薬機法対応の容易さ | ★★★★☆ | （コメント） |
| 実装・普及の可能性 | ★★★☆☆ | （コメント） |

**総合コメント**：
このアイデアの最大の強みと課題をそれぞれ1点ずつまとめ、開発を進めるうえで最も重要な判断ポイントを明示してください。`;

  return p;
}

// ===== メイン生成関数 =====
async function generate() {
  const reportText = document.getElementById('reportInput').value.trim();
  if (!reportText) {
    alert('メールレポートを貼り付けてください。');
    return;
  }
  if (reportText.length < 30) {
    alert('レポートが短すぎます。メールレポートの全文を貼り付けてください。');
    return;
  }

  const items = getCheckedItems();
  if (items.length === 0) {
    alert('分析項目を1つ以上選択してください。');
    return;
  }

  const parsed = parseReport(reportText);
  const prompt = buildPrompt(parsed, items);

  const btn           = document.getElementById('generateBtn');
  const loading       = document.getElementById('loading');
  const result        = document.getElementById('result');
  const errorBox      = document.getElementById('errorBox');
  const resultContent = document.getElementById('resultContent');
  const statusBar     = document.getElementById('statusBar');

  btn.disabled            = true;
  loading.style.display   = 'flex';
  result.style.display    = 'none';
  errorBox.style.display  = 'none';
  errorBox.textContent    = '';
  resultContent.innerHTML = '';
  statusBar.textContent   = '';

  try {
    const response = await fetch(GAS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          topP: 0.85,
          maxOutputTokens: 8192
        }
      })
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error?.message || 'APIエラー: ' + response.status);
    }

    const data     = await response.json();
    const fullText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!fullText) throw new Error('レスポンスが空です。GASのデプロイ設定を確認してください。');

    loading.style.display   = 'none';
    result.style.display    = 'block';

    showSummary(parsed);
    resultContent.innerHTML = markdownToHtml(fullText);
    statusBar.innerHTML     = `<span class="status-done">✅ 分析完了（${fullText.length.toLocaleString('ja-JP')} 文字）— ${new Date().toLocaleString('ja-JP')}</span>`;

    result.scrollIntoView({ behavior: 'smooth', block: 'start' });

  } catch (e) {
    loading.style.display  = 'none';
    result.style.display   = 'none';
    errorBox.textContent   = '❌ エラーが発生しました: ' + e.message;
    errorBox.style.display = 'block';
  } finally {
    btn.disabled          = false;
    loading.style.display = 'none';
  }
}

// ===== コピー機能 =====
function copyResult() {
  const content = document.getElementById('resultContent');
  const summary = document.getElementById('reportSummary');
  const status  = document.getElementById('statusBar');

  let text = '';
  if (summary && summary.innerText) text += summary.innerText + '\n\n';
  text += '=== AI 総合分析レポート ===\n\n';
  text += content ? content.innerText : '';
  if (status) text += '\n\n' + status.innerText;

  navigator.clipboard.writeText(text).then(() => {
    const copyBtn = document.getElementById('copyBtn');
    if (copyBtn) {
      const original = copyBtn.innerHTML;
      copyBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg> コピーしました！`;
      setTimeout(() => { copyBtn.innerHTML = original; }, 2500);
    }
  }).catch(() => {
    alert('コピーに失敗しました。手動でコピーしてください。');
  });
}

// ===== PDF出力 =====
function exportPdf() {
  const resultEl  = document.getElementById('result');
  const summaryEl = document.getElementById('reportSummary');
  const contentEl = document.getElementById('resultContent');
  const statusEl  = document.getElementById('statusBar');

  if (!resultEl || resultEl.style.display === 'none') {
    alert('先にAI分析を実行してください。');
    return;
  }

  // 印刷専用エリアを構築
  const printArea = document.getElementById('printArea');
  const now = new Date().toLocaleString('ja-JP');

  const summaryHtml = summaryEl ? summaryEl.outerHTML : '';
  const contentHtml = contentEl ? contentEl.innerHTML : '';
  const statusHtml  = statusEl  ? statusEl.innerHTML  : '';

  printArea.innerHTML = `
    <div class="print-header" style="display:block; margin-bottom:20px; padding-bottom:12px; border-bottom:2px solid #1a56db;">
      <h1 style="font-size:1.2rem; font-weight:700; color:#1a3a6e; margin-bottom:4px;">医療機器開発アイデア AI総合分析レポート</h1>
      <div style="font-size:0.78rem; color:#64748b;">出力日時：${now} ／ Powered by Gemini AI（Medical Innovation Triage システム）</div>
    </div>
    ${summaryHtml}
    <div style="margin-top:16px;">
      ${contentHtml}
    </div>
    <div style="margin-top:20px; padding-top:12px; border-top:1px solid #e2e8f0; font-size:0.75rem; color:#94a3b8;">
      ${statusHtml}<br>
      ※ 特許・先行研究情報は必ずJ-PlatPat / PubMed等で実在を確認してください。
    </div>
  `;

  // 印刷（PDF保存）
  window.print();
}

// ===== フォームリセット =====
function resetForm() {
  const reportInput = document.getElementById('reportInput');
  const result      = document.getElementById('result');
  const errorBox    = document.getElementById('errorBox');
  const charCount   = document.getElementById('charCount');

  if (reportInput) reportInput.value = '';
  if (result) result.style.display = 'none';
  if (errorBox) { errorBox.style.display = 'none'; errorBox.textContent = ''; }
  if (charCount) charCount.textContent = '0 文字';

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ===== Markdown → HTML 変換 =====
function markdownToHtml(md) {
  const lines = md.split('\n');
  let html = '', tableRows = [], listItems = [], inOl = false;

  function headingClass(text) {
    if (text.includes('TRIZ') || text.includes('発明')) return 'triz';
    if (text.includes('特許'))                          return 'patent';
    if (text.includes('先行研究') || text.includes('エビデンス')) return 'research';
    if (text.includes('採算') || text.includes('事業')) return 'finance';
    if (text.includes('ロードマップ') || text.includes('開発')) return 'roadmap';
    if (text.includes('アクション') || text.includes('Next')) return 'action';
    return '';
  }

  function escapeCell(text) {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>')
      .replace(/\*\*(.+?)\*\*/g,    '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g,        '<em>$1</em>')
      .replace(/`(.+?)`/g,          '<code>$1</code>');
  }

  function flushList() {
    if (!listItems.length) return;
    const tag = inOl ? 'ol' : 'ul';
    html += '<' + tag + '>' + listItems.map(i => '<li>' + i + '</li>').join('') + '</' + tag + '>';
    listItems = []; inOl = false;
  }

  function flushTable() {
    if (!tableRows.length) return;
    let t = '<table>';
    let headerDone = false;
    let bodyOpen   = false;

    tableRows.forEach(row => {
      const trimmed = row.trim();
      if (/^\|[\s\-:\|]+\|$/.test(trimmed)) {
        if (!bodyOpen) { t += '<tbody>'; bodyOpen = true; }
        return;
      }
      const cells = trimmed.split('|').slice(1, -1).map(c => c.trim());
      if (!headerDone) {
        t += '<thead><tr>' + cells.map(c => '<th>' + escapeCell(c) + '</th>').join('') + '</tr></thead>';
        headerDone = true;
      } else {
        if (!bodyOpen) { t += '<tbody>'; bodyOpen = true; }
        t += '<tr>' + cells.map(c => '<td>' + escapeCell(c) + '</td>').join('') + '</tr>';
      }
    });
    if (bodyOpen) t += '</tbody>';
    t += '</table>';
    html += t;
    tableRows = [];
  }

  lines.forEach(line => {
    if (line.trim().startsWith('|')) {
      flushList();
      tableRows.push(line);
      return;
    }
    if (tableRows.length) flushTable();

    if (/^#{1,4} /.test(line)) {
      flushList();
      const text = line.replace(/^#+\s+/, '');
      const cls  = headingClass(text);
      html += `<h3 class="${cls}">${escapeCell(text)}</h3>`;
    } else if (/^\*\*ステップ\d/.test(line) || /^\*\*Step/.test(line)) {
      flushList();
      html += `<p class="triz-step">${escapeCell(line)}</p>`;
    } else if (/^\*\*[A-D]\./.test(line)) {
      flushList();
      html += `<p class="subsection-head">${escapeCell(line)}</p>`;
    } else if (/^[-*] /.test(line)) {
      inOl = false;
      listItems.push(escapeCell(line.replace(/^[-*] /, '')));
    } else if (/^\d+\. /.test(line)) {
      inOl = true;
      listItems.push(escapeCell(line.replace(/^\d+\. /, '')));
    } else if (line.trim() === '') {
      flushList();
    } else {
      flushList();
      html += `<p>${escapeCell(line)}</p>`;
    }
  });

  flushList();
  flushTable();
  return html;
}

// ============================================================
//  idea_form_3 からの postMessage 受信（自動貼り付け）
// ============================================================
window.addEventListener('message', (event) => {
  if (!event.data || event.data.type !== 'mit_idea_paste') return;
  const text = event.data.text;
  if (!text) return;
  const ta = document.getElementById('reportInput');
  if (ta) {
    ta.value = text;
    // 文字数カウンタを更新
    const cc = document.getElementById('charCount');
    if (cc) cc.textContent = text.length + ' 文字';
    // 入力エリアまでスクロール
    ta.scrollIntoView({ behavior: 'smooth', block: 'center' });
    // 分析ボタンをハイライト
    const btn = document.getElementById('generateBtn');
    if (btn) {
      btn.style.animation = 'none';
      btn.style.boxShadow = '0 0 0 4px rgba(76,175,136,0.4)';
      setTimeout(() => { btn.style.boxShadow = ''; }, 2000);
    }
  }
});
