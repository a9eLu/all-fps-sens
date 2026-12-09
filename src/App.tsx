import { useState, useEffect } from 'react';
import './App.css';

type Game = {
  id: string;
  nameEn: string;
  nameJa: string;
  yaw: number;
  decimals: number;
  suffix?: string;
};

const GAMES: Game[] = [
  { id: 'valorant', nameEn: 'VALORANT', nameJa: 'ヴァロラント (VALORANT)', yaw: 0.07, decimals: 3 },
  { id: 'apex', nameEn: 'Apex Legends', nameJa: 'エーペックスレジェンズ (Apex)', yaw: 0.022, decimals: 2 },
  { id: 'ow2', nameEn: 'Overwatch 2', nameJa: 'オーバーウォッチ2 (OW2)', yaw: 0.0066, decimals: 2 },
  { id: 'cs2', nameEn: 'Counter-Strike 2 (CS2)', nameJa: 'カウンターストライク2 (CS2)', yaw: 0.022, decimals: 2 },
  { id: 'r6s', nameEn: 'Rainbow Six Siege', nameJa: 'レインボーシックス シージ (R6S)', yaw: 0.00572957795, decimals: 1 },
  { id: 'cod', nameEn: 'Call of Duty / Warzone', nameJa: 'コール オブ デューティ / Warzone', yaw: 0.0066, decimals: 2 },
  { id: 'fortnite', nameEn: 'Fortnite', nameJa: 'フォートナイト (Fortnite)', yaw: 0.005555, decimals: 1, suffix: '%' },
  { id: 'pubg', nameEn: 'PUBG: BATTLEGROUNDS', nameJa: 'PUBG (バトルグラウンズ)', yaw: 0.002222, decimals: 1 },
  { id: 'tarkov', nameEn: 'Escape from Tarkov', nameJa: 'エスケープ フロム タルコフ (EFT)', yaw: 0.0066, decimals: 2 },
  { id: 'finals', nameEn: 'THE FINALS', nameJa: 'ザ・ファイナルズ (THE FINALS)', yaw: 0.0066, decimals: 1 },
  { id: 'rivals', nameEn: 'Marvel Rivals', nameJa: 'マーベル・ライバルズ (Marvel Rivals)', yaw: 0.0066, decimals: 2 },
  { id: 'delta', nameEn: 'Delta Force', nameJa: 'デルタフォース (Delta Force)', yaw: 0.0066, decimals: 2 },
  { id: 'deadlock', nameEn: 'Deadlock', nameJa: 'デッドロック (Deadlock)', yaw: 0.022, decimals: 2 },
  { id: 'bf2042', nameEn: 'Battlefield 2042', nameJa: 'バトルフィールド 2042 (BF2042)', yaw: 0.0066, decimals: 1 },
  { id: 'halo', nameEn: 'Halo Infinite', nameJa: 'ヘイロー インフィニット (Halo)', yaw: 0.022, decimals: 2 },
];

export default function App() {
  const [lang, setLang] = useState<'ja' | 'en'>(() => (localStorage.getItem('lang') as 'ja' | 'en') || 'ja');
  const [sourceGameId, setSourceGameId] = useState(() => localStorage.getItem('sourceGameId') || 'valorant');
  const [dpi, setDpi] = useState(() => Number(localStorage.getItem('dpi')) || 800);
  const [sens, setSens] = useState(() => Number(localStorage.getItem('sens')) || 0.145);
  const [search, setSearch] = useState('');
  const [targetFilter, setTargetFilter] = useState('all');
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [favIds, setFavIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('favIds') || '["valorant","apex","ow2"]');
    } catch {
      return ['valorant', 'apex', 'ow2'];
    }
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showPrivacy, setShowPrivacy] = useState(false);

  useEffect(() => {
    localStorage.setItem('lang', lang);
    localStorage.setItem('sourceGameId', sourceGameId);
    localStorage.setItem('dpi', String(dpi));
    localStorage.setItem('sens', String(sens));
    localStorage.setItem('favIds', JSON.stringify(favIds));
  }, [lang, sourceGameId, dpi, sens, favIds]);

  const isJa = lang === 'ja';
  const sourceGame = GAMES.find((g) => g.id === sourceGameId) || GAMES[0];
  const valid = dpi > 0 && sens > 0;
  const cm360 = valid ? (360 * 2.54) / (dpi * sens * sourceGame.yaw) : 0;
  const cm180 = cm360 / 2;

  const toggleFav = (id: string) => {
    setFavIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const filteredGames = GAMES.filter((g) => {
    if (targetFilter !== 'all' && g.id !== targetFilter) return false;
    if (onlyFavs && !favIds.includes(g.id)) return false;
    if (search.trim() !== '') {
      const q = search.toLowerCase();
      return g.nameEn.toLowerCase().includes(q) || g.nameJa.toLowerCase().includes(q);
    }
    return true;
  });

  const handleCopy = (id: string, value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="page">
      <div className="container">
        <header className="header">
          <div>
            <h1 className="title">
              AllFPS <span className="accent">Sens</span>
              <span style={{ display: 'block', fontSize: '0.78rem', fontWeight: 'normal', color: '#94a3b8', marginTop: '4px' }}>
                {isJa
                  ? 'FPS感度変換・振り向き距離（cm/180°）・eDPI一括計算ツール'
                  : 'FPS Mouse Sensitivity Converter, cm/360 & eDPI Calculator'}
              </span>
            </h1>
            <p className="subtitle">
              {isJa ? '1つのゲーム感度から、主要FPSの最適感度と振り向き距離を一括変換' : 'Convert your sensitivity across major FPS games instantly'}
            </p>
          </div>
          <button type="button" className="lang-btn" onClick={() => setLang(isJa ? 'en' : 'ja')}>
            {isJa ? 'EN / 英語' : 'JP / 日本語'}
          </button>
        </header>

        <div className="card">
          <div className="field">
            <label className="label">{isJa ? '元のゲームを選択' : 'Select Source Game'}</label>
            <select value={sourceGameId} onChange={(e) => setSourceGameId(e.target.value)} className="input">
              {GAMES.map((game) => (
                <option key={game.id} value={game.id}>{isJa ? game.nameJa : game.nameEn}</option>
              ))}
            </select>
          </div>

          <div className="row">
            <div className="col">
              <label className="label">{isJa ? 'マウス DPI' : 'Mouse DPI'}</label>
              <input type="number" value={dpi || ''} onChange={(e) => setDpi(Number(e.target.value))} className="input" />
              <div className="presets">
                {[400, 800, 1600, 3200].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setDpi(preset)}
                    className={`preset-btn ${dpi === preset ? 'active' : ''}`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="col">
              <label className="label">{isJa ? 'ゲーム内感度' : 'In-Game Sensitivity'}</label>
              <input type="number" step="any" value={sens || ''} onChange={(e) => setSens(Number(e.target.value))} className="input" />
            </div>
          </div>
        </div>

        <div className="turn-grid">
          <div className="turn-card">
            <div className="turn-label">{isJa ? '180° 振り向き距離' : '180° Turn Distance'}</div>
            <div className="turn-val accent">{valid ? `${cm180.toFixed(1)} cm` : '-'}</div>
          </div>
          <div className="turn-card">
            <div className="turn-label">{isJa ? '360° 振り向き距離' : '360° Turn Distance'}</div>
            <div className="turn-val">{valid ? `${cm360.toFixed(1)} cm` : '-'}</div>
          </div>
        </div>

        <div className="list-header">
          <h2 className="list-title">{isJa ? '変換先のゲーム' : 'Target Games'}</h2>
          <div className="filter-bar">
            <button
              type="button"
              onClick={() => {
                setOnlyFavs(!onlyFavs);
                setTargetFilter('all');
              }}
              className={`fav-filter-btn ${onlyFavs ? 'active' : ''}`}
            >
              {isJa ? '★ お気に入りのみ' : '★ Favorites Only'}
            </button>

            <select
              value={targetFilter}
              onChange={(e) => {
                setTargetFilter(e.target.value);
                setOnlyFavs(false);
              }}
              className="target-select"
            >
              <option value="all">{isJa ? 'すべてのゲームを表示' : 'Show All Games'}</option>
              {GAMES.map((game) => (
                <option key={game.id} value={game.id}>
                  {isJa ? game.nameJa : game.nameEn}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isJa ? '検索...' : 'Search...'}
              className="search-input"
            />
          </div>
        </div>

        <div className="game-list">
          {filteredGames.length === 0 ? (
            <div className="info-card" style={{ textAlign: 'center', color: '#94a3b8' }}>
              {isJa ? '該当するゲームがありません（条件をリセットしてください）' : 'No matching games found.'}
            </div>
          ) : (
            filteredGames.map((target) => {
              const isSource = target.id === sourceGameId;
              const isFav = favIds.includes(target.id);
              const converted = valid ? (sens * sourceGame.yaw) / target.yaw : 0;
              const formatted = valid ? converted.toFixed(target.decimals) : '-';
              const isCopied = copiedId === target.id;

              return (
                <div key={target.id} className="game-row">
                  <button
                    type="button"
                    onClick={() => toggleFav(target.id)}
                    className={`star-btn ${isFav ? 'active' : ''}`}
                    title={isJa ? 'お気に入り登録' : 'Toggle Favorite'}
                  >
                    {isFav ? '★' : '☆'}
                  </button>
                  <div className={`game-item ${isSource ? 'source' : ''}`}>
                    <div>
                      <div className="game-name">{isJa ? target.nameJa : target.nameEn}</div>
                      <div className="game-edpi">eDPI: {valid ? Math.round(dpi * converted) : '-'}</div>
                    </div>
                    <div className="game-right">
                      <span className="game-sens">{formatted}{valid && target.suffix ? target.suffix : ''}</span>
                      <button
                        type="button"
                        disabled={!valid}
                        onClick={() => handleCopy(target.id, formatted)}
                        className={`copy-btn ${isCopied ? 'copied' : ''}`}
                      >
                        {isCopied ? (isJa ? 'コピー済' : 'Copied') : (isJa ? 'コピー' : 'Copy')}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <section className="info-section">
          <div className="info-card">
            <h2 className="info-title">{isJa ? 'AllFPS Sens の使い方' : 'How to Use AllFPS Sens'}</h2>
            <p className="info-text">
              {isJa
                ? '普段プレイしている「元のゲーム」を選択し、お使いのマウスDPIとゲーム内感度を入力するだけで、他のFPSタイトルで同じ振り向き感覚になる感度を自動計算します。各ゲーム左側の★マークを押してお気に入り登録すると、自分のよく遊ぶゲームだけを絞り込んで表示できます。'
                : 'Select your source game and enter your Mouse DPI and in-game sensitivity. AllFPS Sens calculates the exact equivalent sensitivity and cm/360 turn distance across major FPS titles. Click the star icon on the left to save your favorite games.'}
            </p>
          </div>

          <div className="info-card">
            <h2 className="info-title">{isJa ? '振り向き距離 (cm/180°・360°) と eDPI とは？' : 'What are Turn Distance (cm/360) and eDPI?'}</h2>
            <p className="info-text">
              {isJa
                ? '振り向き距離は、ゲーム内でキャラクターを180度または360度回転させるのに必要なマウス移動距離（cm）です。異なるゲーム間でもこの距離を揃えることで、エイム感覚を維持しやすくなります。eDPI（DPI × ゲーム内感度）は、同じゲーム内でプレイヤー同士の感度を比較する際の基準値です。'
                : 'Turn distance measures how many centimeters you must move your mouse to turn 180 or 360 degrees in-game. Matching this distance preserves muscle memory across games. eDPI (DPI × Sensitivity) lets you compare effective sensitivity with other players in the same title.'}
            </p>
          </div>

          <div className="info-card">
            <h2 className="info-title">{isJa ? '主要FPSタイトル間の感度変換ガイド' : 'FPS Mouse Sensitivity Conversion Guide'}</h2>
            <h3 style={{ fontSize: '0.92rem', fontWeight: 'bold', margin: '10px 0 4px', color: '#e2e8f0' }}>
              {isJa ? 'VALORANT ⇔ Apex Legends / CS2 の感度変換' : 'VALORANT to Apex Legends & CS2 Conversion'}
            </h3>
            <p className="info-text" style={{ marginBottom: '12px' }}>
              {isJa
                ? 'VALORANTからApex Legendsへ移行する場合は感度を約3.18倍、Counter-Strike 2（CS2）へ移行する場合も約3.18倍に調整することで、同じマウス移動距離（振り向き）を維持できます。'
                : 'To keep the exact same physical mouse movement (cm/360°), multiply your VALORANT sensitivity by approximately 3.1818 for both Apex Legends and Counter-Strike 2 (CS2).'}
            </p>
            <h3 style={{ fontSize: '0.92rem', fontWeight: 'bold', margin: '10px 0 4px', color: '#e2e8f0' }}>
              {isJa ? 'Overwatch 2（OW2）の振り向き計算' : 'Overwatch 2 (OW2) Sensitivity & cm/360'}
            </h3>
            <p className="info-text">
              {isJa
                ? 'Overwatch 2はVALORANTの約10.6倍の数値設定となります。トラッキングエイムや視点移動が求められるヒーローを使う場合は、ミドルセンシ（振り向き20〜28cm前後）を基準に微調整するのがおすすめです。'
                : 'Overwatch 2 sensitivity values are roughly 10.6 times higher than VALORANT. For tracking-heavy heroes, a medium sensitivity (around 40–56 cm/360° or 20–28 cm/180°) offers a solid balance between precision and fast turns.'}
            </p>
          </div>

          <div className="info-card">
            <h2 className="info-title">{isJa ? 'FPS 振り向き距離（180度回転）の感度タイプ目安' : 'Sensitivity Categories by Turn Distance (cm/180° & cm/360°)'}</h2>
            <div style={{ overflowX: 'auto', marginTop: '10px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', color: '#cbd5e1' }}>
                <thead>
                  <tr style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
                    <th style={{ border: '1px solid rgba(255,255,255,0.12)', padding: '8px', textAlign: 'left' }}>
                      {isJa ? '感度タイプ' : 'Category'}
                    </th>
                    <th style={{ border: '1px solid rgba(255,255,255,0.12)', padding: '8px', textAlign: 'left' }}>
                      {isJa ? '振り向き（180°）目安' : 'cm/180° (cm/360°)'}
                    </th>
                    <th style={{ border: '1px solid rgba(255,255,255,0.12)', padding: '8px', textAlign: 'left' }}>
                      {isJa ? '特徴・向いているプレイスタイル' : 'Playstyle & Best Fit'}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ border: '1px solid rgba(255,255,255,0.12)', padding: '8px', fontWeight: 'bold' }}>
                      {isJa ? 'ローセンシ' : 'Low Sens'}
                    </td>
                    <td style={{ border: '1px solid rgba(255,255,255,0.12)', padding: '8px' }}>
                      {isJa ? '30cm 以上' : '30cm+ (60cm+)'}
                    </td>
                    <td style={{ border: '1px solid rgba(255,255,255,0.12)', padding: '8px' }}>
                      {isJa ? '遠距離の微調整やヘッドライン維持が安定しやすい（VALORANT・CS2向け）' : 'High precision for long-range micro-adjustments (VALORANT, CS2)'}
                    </td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid rgba(255,255,255,0.12)', padding: '8px', fontWeight: 'bold' }}>
                      {isJa ? 'ミドルセンシ' : 'Medium Sens'}
                    </td>
                    <td style={{ border: '1px solid rgba(255,255,255,0.12)', padding: '8px' }}>
                      {isJa ? '20cm 〜 30cm' : '20–30cm (40–60cm)'}
                    </td>
                    <td style={{ border: '1px solid rgba(255,255,255,0.12)', padding: '8px' }}>
                      {isJa ? '精密エイムと視点移動のバランスが良く、全タイトルで汎用性が高い' : 'Balanced control and speed, versatile across all FPS titles'}
                    </td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid rgba(255,255,255,0.12)', padding: '8px', fontWeight: 'bold' }}>
                      {isJa ? 'ハイセンシ' : 'High Sens'}
                    </td>
                    <td style={{ border: '1px solid rgba(255,255,255,0.12)', padding: '8px' }}>
                      {isJa ? '20cm 未満' : 'Under 20cm (Under 40cm)'}
                    </td>
                    <td style={{ border: '1px solid rgba(255,255,255,0.12)', padding: '8px' }}>
                      {isJa ? '手首操作だけで素早いキャラコンや近距離の切り返しが可能（Apex・OW2向け）' : 'Fast wrist flicks and movement mechanics (Apex Legends, OW2)'}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <footer className="footer">
          <div className="footer-links">
            <button type="button" className="link-btn" onClick={() => setShowPrivacy(true)}>
              {isJa ? 'プライバシーポリシー・免責事項' : 'Privacy Policy & Disclaimer'}
            </button>
          </div>
          <p style={{ margin: 0 }}>
            {isJa
              ? '※本サイトは非公式のファンメイド計算ツールであり、掲載されている各ゲーム開発元・パブリッシャーとは一切関係ありません。'
              : 'Disclaimer: This is an unofficial fan-made utility and is not affiliated with any game developer or publisher.'}
          </p>
          <p style={{ marginTop: '6px' }}>© 2026 AllFPS Sens</p>
        </footer>
      </div>

      {showPrivacy && (
        <div className="modal-overlay" onClick={() => setShowPrivacy(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3 className="info-title">
              {isJa ? 'プライバシーポリシー・免責事項' : 'Privacy Policy & Disclaimer'}
            </h3>
            
<p className="info-text" style={{ marginBottom: '12px' }}>
  {isJa
    ? '1. データの保存について：当サイトでは入力されたDPIや感度設定を利便性向上のため、お使いのブラウザ（localStorage）に保存します。'
    : '1. Local Storage: Your DPI and sensitivity preferences are stored locally in your browser (localStorage) for convenience.'}
</p>

<p className="info-text" style={{ marginBottom: '12px' }}>
  {isJa
    ? '2. アクセス解析について：当サイトでは、利用状況の把握およびサービス改善のためにGoogle Analytics 4（GA4）を利用しています。Google AnalyticsはCookieなどを使用してアクセス情報を収集します。'
    : '2. Analytics: This site uses Google Analytics 4 (GA4) to analyze website usage and improve our services. Google Analytics uses cookies and similar technologies to collect usage data.'}
</p>

<p className="info-text" style={{ marginBottom: '12px' }}>
  <a
    href="https://policies.google.com/privacy"
    target="_blank"
    rel="noopener noreferrer"
  >
    {isJa ? 'Google プライバシーポリシー' : 'Google Privacy Policy'}
  </a>
  {' / '}
  <a
    href="https://tools.google.com/dlpage/gaoptout"
    target="_blank"
    rel="noopener noreferrer"
  >
    {isJa ? 'アクセス解析の無効化' : 'Google Analytics Opt-out'}
  </a>
</p>

<p className="info-text" style={{ marginBottom: '12px' }}>
  {isJa
    ? '3. 広告配信について：当サイトでは将来的にGoogle AdSenseなどの第三者配信広告サービスを導入する場合があります。これらのサービスは広告配信のためにCookieを使用する場合があります。'
    : '3. Advertising: This site may introduce third-party advertising services such as Google AdSense in the future. These services may use cookies to deliver advertisements.'}
</p>

<p className="info-text" style={{ marginBottom: '18px' }}>
  {isJa
    ? '4. 免責事項：計算結果の正確性には万全を期しておりますが、ゲームのアップデート等により実際の挙動と異なる場合があります。掲載されているゲーム名および商標は各権利所有者に帰属します。'
    : '4. Disclaimer: While we strive for calculation accuracy, game updates may alter sensitivity scaling. All game titles and trademarks belong to their respective owners.'}
</p>

            <button type="button" className="lang-btn" onClick={() => setShowPrivacy(false)}>
              {isJa ? '閉じる' : 'Close'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}