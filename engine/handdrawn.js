/* ============================================================
 * handdrawn.js — 手書き風SVGジェネレーティブエンジン
 * handdrawing-skill 付属。オフライン・依存ゼロ。
 * 使い方:
 *   1. <script src="handdrawn.js"> を読み込む
 *   2. HanddrawnSVG.svg('check') でSVG文字列を取得、または
 *      <div data-doodle="check"></div> に自動挿入(HanddrawnSVG.hydrate())
 *   3. HanddrawnSVG.enableBoil() でホバー沸騰を有効化
 * ============================================================ */
/* ================= ジオメトリ・乱数 ================= */
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const V=(x,y)=>({x,y});
function pts_line(x1,y1,x2,y2,n=10){const p=[];for(let i=0;i<=n;i++){const t=i/n;p.push({x:x1+(x2-x1)*t,y:y1+(y2-y1)*t})}return p}
function pts_arc(cx,cy,r,a0,a1,n=28){const p=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;p.push({x:cx+r*Math.cos(a),y:cy+r*Math.sin(a)})}return p}
function pts_qbez(p0,pc,p1,n=18){const p=[];for(let i=0;i<=n;i++){const t=i/n,u=1-t;p.push({x:u*u*p0.x+2*u*t*pc.x+t*t*p1.x,y:u*u*p0.y+2*u*t*pc.y+t*t*p1.y})}return p}
function pts_cbez(p0,p1,p2,p3,n=22){const p=[];for(let i=0;i<=n;i++){const t=i/n,u=1-t;p.push({x:u*u*u*p0.x+3*u*u*t*p1.x+3*u*t*t*p2.x+t*t*t*p3.x,y:u*u*u*p0.y+3*u*u*t*p1.y+3*u*t*t*p2.y+t*t*t*p3.y})}return p}
function pts_poly(pts){return pts.map(p=>V(p[0],p[1]))}
function pts_wave(x0,x1,y,amp,freq,n=44){const p=[];for(let i=0;i<=n;i++){const t=i/n;p.push({x:x0+(x1-x0)*t,y:y+amp*Math.sin(t*Math.PI*2*freq)})}return p}
function pts_rr(x,y,w,h,r,n=6){const pts=[];const corner=(cx,cy,a0,a1)=>{for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;pts.push({x:cx+r*Math.cos(a),y:cy+r*Math.sin(a)})}};
  corner(x+w-r,y+r,-Math.PI/2,0);corner(x+w-r,y+h-r,0,Math.PI/2);corner(x+r,y+h-r,Math.PI/2,Math.PI);corner(x+r,y+r,Math.PI,Math.PI*1.5);return pts}
function pts_star(cx,cy,r1,r2,n=5,rot=-Math.PI/2){const p=[];for(let i=0;i<n*2;i++){const r=i%2?r2:r1;const a=rot+i*Math.PI/n;p.push({x:cx+r*Math.cos(a),y:cy+r*Math.sin(a)})}return p}
function pts_heart(cx,cy,s,n=44){const p=[];for(let i=0;i<=n;i++){const t=i/n*Math.PI*2;const hx=16*Math.pow(Math.sin(t),3);const hy=13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t);p.push({x:cx+hx*s/17,y:cy-hy*s/17+4})}return p}
function pts_spiral(cx,cy,r0,r1,turns,n=64){const p=[];for(let i=0;i<=n;i++){const t=i/n*Math.PI*2*turns;const r=r0+(r1-r0)*(t/(Math.PI*2*turns));p.push({x:cx+r*Math.cos(t+0.7),y:cy+r*Math.sin(t+0.7)})}return p}
function pts_cloud(cx,cy,s,n=44){const p=[];for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;const bump=1+0.14*Math.sin(a*7+1.2)+0.09*Math.sin(a*3+0.5);p.push({x:cx+s*1.55*bump*Math.cos(a)*1.12,y:cy+s*bump*Math.sin(a)*0.78-(a>Math.PI&&a<Math.PI*2?4:0)})}return p}

/* ================= 素材データ ================= */
const DOODLES = [
/* ===== 注釈・マーク ===== */
{id:'arrow-r',cat:'mark',n:'右カーブ矢印',e:'Curved Arrow →',use:'<b>流れ・方向・次への誘導</b>を手書きで示す。資料の「こっち!」に。'},
{id:'arrow-bent',cat:'mark',n:'曲がり矢印',e:'Bent Arrow ↩',use:'<b>戻る・やり直し・別方向への誘導</b>。直線矢印より柔らかい印象。'},
{id:'arrow-dbl',cat:'mark',n:'双方向矢印',e:'Double Arrow ⇄',use:'<b>行き来・比較・入れ替え</b>の関係を示す。シナリオA⇄Bに。'},
{id:'uline-wave',cat:'mark',n:'波線下線',e:'Wavy Underline',use:'<b>強調・見出しの下線</b>。直線より手書き感が出る。'},
{id:'uline-dbl',cat:'mark',n:'二重下線',e:'Double Underline',use:'<b>重要箇所の二重強調</b>。波線よりフォーマル。'},
{id:'circle-loop',cat:'mark',n:'丸囲み',e:'Circle Mark ○',use:'<b>注目・ここ!の囲み</b>。テキストや図をぐるりと囲む定番。'},
{id:'box-loop',cat:'mark',n:'四角囲み',e:'Box Mark ▭',use:'<b>範囲・ブロックの囲み</b>。丸より矩形的な対象に。'},
{id:'check',cat:'mark',n:'チェック',e:'Check ✓',use:'<b>完了・OK・選択済み</b>の手書きチェック。'},
{id:'cross',cat:'mark',n:'バツ',e:'Cross ✗',use:'<b>否定・エラー・除外</b>の手書きバツ。'},
{id:'star',cat:'mark',n:'星印',e:'Star ★',use:'<b>お気に入り・重要・新着</b>の手書き星。'},
{id:'highlight',cat:'mark',n:'マーカー帯',e:'Highlight Bar',use:'<b>蛍光ペン風の強調帯</b>。テキストの下に敷く。'},
{id:'sticky',cat:'mark',n:'付箋',e:'Sticky Note',use:'<b>メモ・補足の貼り付け</b>。ちょっとした注記に。'},
{id:'double-circle',cat:'mark',n:'二重丸囲み',e:'Double Circle ◎',use:'<b>最重要・ここだけは見て</b>の強調。二重丸は和製資料の定番。'},
{id:'divider',cat:'mark',n:'波区切り',e:'Wavy Divider',use:'<b>セクションの区切り・飾り罫</b>。スライドの境目に。'},
{id:'elbow',cat:'mark',n:'L字矢印',e:'Elbow Arrow ⤷',use:'<b>図中の参照・別ブロックへの誘導</b>。曲線矢印より図っぽい。'},
{id:'arrow-straight',cat:'mark',n:'直線矢印',e:'Arrow →',use:'<b>まっすぐな流れ・遷移・順序</b>。カーブ矢印より図的で硬い。'},
{id:'checkbox',cat:'mark',n:'チェックボックス',e:'Checkbox ☑',use:'<b>選択肢・タスクリスト・ON/OFFの記号</b>。UIっぽい印に。'},
{id:'strike',cat:'mark',n:'打ち消し線',e:'Strikethrough',use:'<b>削除・訂正・没案</b>を示す斜め線。テキストの上に重ねる。'},
{id:'dots',cat:'mark',n:'三点リーダ',e:'Ellipsis …',use:'<b>省略・続く・迷い</b>の点々。書きかけの雰囲気に。'},
{id:'arrow-up',cat:'mark',n:'上矢印',e:'Arrow ↑',use:'<b>上昇・成長・上への誘導</b>。グラフの伸びや順位UPに。'},
{id:'uline-straight',cat:'mark',n:'直線下線',e:'Straight Underline',use:'<b>きっちりした強調の下線</b>。波線よりフォーマルな手書き。'},
/* ===== イラスト・落書き ===== */
{id:'bubble',cat:'illust',n:'吹き出し',e:'Speech Bubble',use:'<b>セリフ・コメント・補足</b>の吹き出し。'},
{id:'thought',cat:'illust',n:'思考吹き出し',e:'Thought Bubble',use:'<b>内心・疑問・アイデア</b>のもやっとした吹き出し。'},
{id:'ribbon',cat:'illust',n:'リボン',e:'Ribbon',use:'<b>賞・見出し・特別感</b>の帯。'},
{id:'lightning',cat:'illust',n:'稲妻',e:'Lightning',use:'<b>急・警告・エネルギー</b>の記号。'},
{id:'spiral',cat:'illust',n:'渦巻き',e:'Spiral',use:'<b>思考・ぐるぐる・めまい</b>の表現。'},
{id:'cloud',cat:'illust',n:'雲',e:'Cloud',use:'<b>空・ふわふわ・曖昧</b>の雲。'},
{id:'sun',cat:'illust',n:'太陽',e:'Sun',use:'<b>明るい・良い・夏</b>の太陽。'},
{id:'flower',cat:'illust',n:'花',e:'Flower',use:'<b>成長・お祝い・やわらかい印象</b>。'},
{id:'heart',cat:'illust',n:'ハート',e:'Heart',use:'<b>好き・お気に入り・感謝</b>。'},
{id:'sparkle',cat:'illust',n:'きらめき星',e:'Sparkle ✦',use:'<b>きらきら・新着・魔法っぽい強調</b>。'},
{id:'cursor',cat:'illust',n:'マウスカーソル',e:'Cursor Arrow',use:'<b>クリック・ここを押す</b>の手書きカーソル。'},
{id:'moon',cat:'illust',n:'三日月',e:'Moon',use:'<b>夜・静か・幻想的</b>の三日月。'},
{id:'lightbulb',cat:'illust',n:'電球',e:'Lightbulb',use:'<b>アイデア・ひらめき・解決</b>の定番記号。'},
{id:'coffee',cat:'illust',n:'コーヒーカップ',e:'Coffee Cup',use:'<b>休憩・リラックス・打ち合わせ</b>の雰囲気に。'},
{id:'pencil',cat:'illust',n:'鉛筆',e:'Pencil',use:'<b>書く・編集・メモする</b>の道具。制作中のニュアンス。'},
{id:'megaphone',cat:'illust',n:'メガホン',e:'Megaphone',use:'<b>告知・お知らせ・拡散</b>の手書きメガホン。'},
{id:'umbrella',cat:'illust',n:'傘',e:'Umbrella',use:'<b>守る・保険・カバー</b>の表現。リスク対策の図に。'},
/* ===== 文字表現 ===== */
{id:'t-whatif',cat:'text',n:'What if? レタリング',e:'"What if?"',text:{t:'What if?',x:100,y:62,size:36,rot:-3},use:'<b>what-if分析の題名・問いかけ</b>にそのまま使える手書き欧文。'},
{id:'t-note',cat:'text',n:'Note + 矢印',e:'"Note" + arrow',text:{t:'Note',x:62,y:56,size:32,rot:-4},use:'<b>注釈の導入</b>。「Note」と書いて矢印で対象を指す定番。'},
{id:'t-memo',cat:'text',n:'Memo 囲み',e:'"Memo" boxed',text:{t:'Memo',x:100,y:64,size:34,rot:2},use:'<b>覚え書き・メモ欄</b>の見出し。手描き枠で囲んだ形。'},
{id:'t-idea',cat:'text',n:'Idea! + 星',e:'"Idea!" + star',text:{t:'Idea!',x:100,y:62,size:34,rot:-2},use:'<b>アイディア・閃き</b>の強調。星と一緒に。'},
{id:'t-ok',cat:'text',n:'OK! + チェック',e:'"OK!" + check',text:{t:'OK!',x:100,y:60,size:38,rot:2},use:'<b>承認・完了・問題なし</b>の手書きOK。'},
{id:'t-memo-jp',cat:'text',n:'メモ(和文)',e:'メモ',text:{t:'メモ',x:100,y:64,size:38,rot:-2},use:'<b>和文の手書き風見出し</b>。付箋+下線付き。'},
{id:'t-idea-jp',cat:'text',n:'アイデア(和文)',e:'アイデア',text:{t:'アイデア',x:100,y:64,size:32,rot:2},use:'<b>和文アイディアの見出し</b>。星と矢印付き。'},
{id:'t-chui',cat:'text',n:'注意(和文)',e:'注意',text:{t:'注意',x:100,y:64,size:36,rot:-2},use:'<b>注意喚起の和文ラベル</b>。三角+!付き。'},
{id:'t-nani',cat:'text',n:'何?(和文)',e:'何?',text:{t:'何?',x:100,y:64,size:38,rot:3},use:'<b>疑問・問いかけの和文</b>。吹き出し内。'},
{id:'t-exclaim',cat:'text',n:'! エクスクラメーション',e:'!',text:{t:'!',x:100,y:68,size:58,rot:-3},use:'<b>注意・強調・気づき</b>の手書きビックリ。'},
{id:'t-thanks',cat:'text',n:'ありがとう(和文)',e:'ありがとう',text:{t:'ありがとう',x:100,y:62,size:28,rot:-2},use:'<b>感謝の和文レタリング</b>。ハート付き。'},
{id:'t-sugoi',cat:'text',n:'すごい!(和文)',e:'すごい!',text:{t:'すごい!',x:100,y:62,size:32,rot:2},use:'<b>驚き・称賛の和文</b>。星付き。'},
{id:'t-naruhodo',cat:'text',n:'なるほど(和文)',e:'なるほど',text:{t:'なるほど',x:100,y:62,size:30,rot:-2},use:'<b>納得・理解の和文</b>。気づきのメモに。'},
{id:'t-hai',cat:'text',n:'はい(和文)',e:'はい',text:{t:'はい',x:100,y:62,size:40,rot:-3},use:'<b>肯定・返事の和文</b>。チェック付き。'}
];

/* ストローク定義を各idに割当 */
const S = {};
S['arrow-r'] = (()=>{
  const ax=Math.atan2(60-90,138-92);
  const barb=(sgn)=>({pts:pts_line(138,60,138+Math.cos(ax+Math.PI+sgn*0.62)*27,60+Math.sin(ax+Math.PI+sgn*0.62)*27,7)});
  return [{pts:pts_qbez(V(32,84),V(92,90),V(138,60))},barb(1),barb(-1)];
})();
S['arrow-bent'] = (()=>{
  const ax=Math.atan2(40-38,96-58);
  const barb=(sgn)=>({pts:pts_line(96,40,96+Math.cos(ax+Math.PI+sgn*0.62)*24,40+Math.sin(ax+Math.PI+sgn*0.62)*24,7)});
  return [{pts:[...pts_line(36,96,36,58,8).slice(0,-1),...pts_qbez(V(36,58),V(58,38),V(96,40),16)]},barb(1),barb(-1)];
})();
S['arrow-dbl'] = [
  {pts:pts_qbez(V(30,42),V(100,36),V(170,42))},
  {pts:pts_line(170,42,148,33)},{pts:pts_line(170,42,150,51)},
  {pts:pts_qbez(V(170,78),V(100,84),V(30,78))},
  {pts:pts_line(30,78,52,69)},{pts:pts_line(30,78,50,87)}
];
S['uline-wave'] = [{pts:pts_wave(28,172,96,7,2.5)}];
S['uline-dbl'] = [{pts:pts_wave(28,172,90,6,2.2)},{pts:pts_wave(28,172,104,6,2.2)}];
S['circle-loop'] = [{pts:pts_arc(100,62,42,-0.7,4.6,30),closed:true}];
S['box-loop'] = [{pts:[
  ...pts_line(32,36,168,39,12).slice(0,-1),
  ...pts_line(168,39,166,84,10).slice(0,-1),
  ...pts_line(166,84,34,81,12).slice(0,-1),
  ...pts_line(34,81,32,36,10)
],closed:true}];
S['check'] = [{pts:[...pts_line(34,66,72,96,12).slice(0,-1),...pts_line(72,96,166,30,20)],raw:true}];
S['cross'] = [{pts:pts_line(42,42,158,82)},{pts:pts_line(158,42,42,82)}];
S['star'] = [{pts:pts_star(100,62,40,17,5),closed:true,raw:true,fill:'rgba(240,190,70,0.30)'}];
S['highlight'] = [{pts:pts_rr(42,44,116,36,8),closed:true,w:2.6,rot:-2.5,fill:'rgba(245,190,60,0.38)'}];
S['double-circle'] = [
  {pts:pts_arc(100,62,40,-0.7,4.6,30),closed:true},
  {pts:pts_arc(100,62,32,-0.7,4.6,30),closed:true}
];
S['divider'] = [
  {pts:pts_wave(30,170,60,9,3,50)},
  {pts:pts_line(30,60,20,50)},{pts:pts_line(170,60,180,50)}
];
S['elbow'] = [
  {pts:[...pts_line(36,48,104,48,12).slice(0,-1),...pts_line(104,48,104,92,12)]},
  {pts:pts_line(104,92,90,84)},{pts:pts_line(104,92,118,84)}
];
S['arrow-straight'] = [
  {pts:pts_line(34,62,162,62,16)},
  {pts:pts_line(162,62,138,50,8)},{pts:pts_line(162,62,138,74,8)}
];
S['checkbox'] = [
  {pts:pts_rr(56,44,54,54,9,6),closed:true},
  {pts:[...pts_line(68,72,80,86,8).slice(0,-1),...pts_line(80,86,100,60,12)],raw:true}
];
S['sticky'] = [
  {pts:[
    ...pts_line(58,42,58,98,10).slice(0,-1),
    ...pts_line(58,98,142,98,12).slice(0,-1),
    ...pts_line(142,98,142,42,10).slice(0,-1),
    ...pts_line(142,42,58,42,12)
  ],closed:true},
  {pts:pts_line(142,42,124,42)},{pts:pts_line(124,42,142,60)},
  {pts:pts_wave(74,126,74,4,2.5,30)}
];
S['bubble'] = [
  {pts:pts_rr(52,36,96,54,14,8),closed:true},
  {pts:[...pts_line(76,88,70,108,6).slice(0,-1),...pts_line(70,108,94,88,8)],raw:true}
];
S['thought'] = [
  {pts:pts_cloud(104,58,30),closed:true},
  {pts:pts_arc(66,92,7,0,Math.PI*2,12),closed:true},
  {pts:pts_arc(50,104,4.5,0,Math.PI*2,10),closed:true}
];
S['ribbon'] = [
  {pts:pts_poly([[34,56],[166,56],[166,80],[100,102],[34,80]]),closed:true,raw:true},
  {pts:pts_line(34,80,100,102)},{pts:pts_line(166,80,100,102)}
];
S['lightning'] = [{pts:pts_poly([[106,24],[72,66],[94,66],[82,98],[122,54],[98,54]]),closed:true,raw:true,fill:'rgba(240,170,60,0.26)'}];
S['spiral'] = [{pts:pts_spiral(100,62,5,42,2.3)}];
S['cloud'] = [{pts:pts_cloud(100,64,32),closed:true}];
S['sun'] = [
  {pts:pts_arc(100,62,30,-0.6,5.8,24)},
  ...[0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4;return{pts:pts_line(100+Math.cos(a)*40,62+Math.sin(a)*40,100+Math.cos(a)*52,62+Math.sin(a)*52,6)}})
];
S['flower'] = [
  ...[0,1,2,3,4].map(i=>{const a=i*Math.PI*2/5-Math.PI/2;return{pts:pts_arc(100+Math.cos(a)*20,62+Math.sin(a)*20,13,a+0.6,a+Math.PI*2+0.6,16),closed:true}}),
  {pts:pts_arc(100,62,9,0,Math.PI*2,16),closed:true}
];
S['heart'] = [{pts:pts_heart(100,64,30),closed:true,fill:'rgba(214,96,110,0.26)'}];
S['sparkle'] = [{pts:pts_poly([[100,30],[124,66],[158,84],[124,102],[100,118],[76,102],[42,84],[76,66]]),closed:true,raw:true,fill:'rgba(240,200,90,0.24)'}];
S['cursor'] = [{pts:pts_poly([[58,28],[58,92],[76,74],[90,102],[102,96],[88,70],[112,70]]),closed:true,raw:true}];
S['moon'] = [
  {pts:pts_arc(102,60,38,0.7,5.6,30)},
  {pts:pts_arc(116,60,30,5.4,1.1,26)}
];
/* 文字デコレーション */
S['t-whatif'] = [{pts:pts_wave(48,152,86,6,2.4,36)}];
S['t-note'] = [
  {pts:pts_qbez(V(120,96),V(96,78),V(78,62))},
  {pts:pts_line(78,62,96,56)},{pts:pts_line(78,62,84,80)}
];
S['t-memo'] = [{pts:pts_rr(46,36,108,56,10,8),closed:true}];
S['t-idea'] = [
  {pts:pts_star(156,34,14,6,5),closed:true},
  {pts:pts_wave(52,148,88,5,2.4,34)}
];
S['t-ok'] = [{pts:[...pts_line(44,74,72,96,10).slice(0,-1),...pts_line(72,96,154,54,18)],raw:true}];
S['t-memo-jp'] = [
  {pts:pts_rr(58,40,84,44,6,6),closed:true},
  {pts:pts_wave(56,144,94,5,2.4,32)}
];
S['t-idea-jp'] = [
  {pts:pts_star(158,36,13,5.5,5),closed:true},
  {pts:pts_qbez(V(150,92),V(120,84),V(96,72))},
  {pts:pts_line(96,72,84,68)},{pts:pts_line(96,72,92,84)}
];
S['t-chui'] = [
  {pts:pts_poly([[100,32],[142,96],[58,96]]),closed:true,raw:true},
  {pts:pts_line(100,56,100,76)},{pts:pts_arc(100,84,3,0,Math.PI*2,8),closed:true}
];
S['t-nani'] = [
  {pts:pts_rr(46,36,108,56,16,8),closed:true},
  {pts:pts_line(140,92,128,106)},{pts:pts_line(140,92,152,102)}
];
S['strike'] = [{pts:pts_line(34,70,166,52,22)}];
S['dots'] = [0,1,2].map(i=>({pts:pts_arc(70+i*30,62,4,0,Math.PI*2,8),closed:true,fill:'currentColor'}));
S['arrow-up'] = [{pts:pts_line(100,96,100,32,10)},{pts:pts_line(100,32,80,52,5)},{pts:pts_line(100,32,120,52,5)}];
S['uline-straight'] = [{pts:pts_line(28,96,172,96,20)}];
S['lightbulb'] = [
  {pts:pts_arc(100,54,26,0,Math.PI*2,30),closed:true,fill:'rgba(245,200,70,0.28)'},
  {pts:pts_line(86,76,86,84,4)},
  {pts:pts_line(114,76,114,84,4)},
  {pts:pts_rr(84,84,32,13,3,4),closed:true},
  {pts:pts_line(92,102,108,102,4)},
  ...[-2.6,-2.1,-1.57,-1.05,-0.5].map(a=>({pts:pts_line(100+Math.cos(a)*34,54+Math.sin(a)*34,100+Math.cos(a)*42,54+Math.sin(a)*42,5)}))
];
S['coffee'] = [
  {pts:pts_rr(64,56,60,44,6,6),closed:true},
  {pts:pts_arc(128,78,13,-1.1,1.1,12)},
  {pts:pts_qbez(V(84,44),V(90,34),V(84,26),12)},
  {pts:pts_qbez(V(104,44),V(98,34),V(106,26),12)},
  {pts:pts_line(56,108,140,108,12)}
];
S['pencil'] = [
  {pts:pts_poly([[56,108],[112,52],[124,64],[68,120]]),closed:true,raw:true,fill:'rgba(240,200,90,0.18)'},
  {pts:pts_poly([[56,108],[46,126],[68,120]]),closed:true,raw:true,fill:'rgba(51,41,29,0.25)'},
  {pts:pts_poly([[112,52],[118,44],[130,56],[124,64]]),closed:true,raw:true},
  {pts:pts_line(116,48,126,60,4)}
];
S['megaphone'] = [
  {pts:pts_poly([[58,72],[100,50],[100,98],[58,80]]),closed:true,raw:true,fill:'rgba(200,80,70,0.16)'},
  {pts:pts_line(100,50,100,98,10)},
  {pts:pts_poly([[70,86],[84,92],[84,106],[70,100]]),closed:true,raw:true},
  {pts:pts_arc(114,72,12,-0.7,0.7,10)},
  {pts:pts_arc(116,72,20,-0.6,0.6,12)}
];
S['umbrella'] = [
  {pts:pts_arc(100,88,46,Math.PI,Math.PI*2,26)},
  {pts:pts_wave(54,146,88,5,3,26)},
  {pts:pts_line(100,88,100,110,6)},
  {pts:pts_arc(104,110,8,-0.1,Math.PI,10)}
];
S['t-thanks'] = [{pts:pts_wave(46,154,88,5,2.4,32)},{pts:pts_heart(170,26,8,12),closed:true}];
S['t-sugoi'] = [{pts:pts_wave(46,154,88,5,2.4,32)},{pts:pts_star(170,26,10,4,5)}];
S['t-naruhodo'] = [{pts:pts_wave(46,154,88,5,2.4,32)},{pts:pts_arc(170,26,9,0,Math.PI*2,12),closed:true}];
S['t-hai'] = [{pts:pts_wave(46,154,92,5,2.2,32)},{pts:pts_line(150,30,158,38,4)},{pts:pts_line(158,38,176,18,6)}];
S['t-exclaim'] = [{pts:pts_wave(58,140,98,5,2.2,30)}];
DOODLES.forEach((d,i)=>{d.strokes=S[d.id]||[];d.seed=1000+i*37});

/* ================= レンダラー ================= */
const FONT = "'Hiragino Maru Gothic ProN','Hiragino Maru Gothic','Hiragino Sans','Yu Gothic',sans-serif";
const OPTS = {rough:1.5, width:3.4, color:'auto', double:false, warp:7.5, pressure:100, anim:true};
const PALETTE = [
  {k:'auto',label:'自動(テーマ連動)',v:'currentColor'},
  {k:'ink',label:'ブラック',v:'#3a3630'},
  {k:'blue',label:'ブルー',v:'#2f5fb3'},
  {k:'red',label:'レッド',v:'#c0392b'},
  {k:'green',label:'グリーン',v:'#1e7a4f'},
  {k:'purple',label:'パープル',v:'#7b4bb0'},
  {k:'orange',label:'オレンジ',v:'#d97b29'}
];

function jitterPts(pts,j,rng){return pts.map(p=>({x:p.x+(rng()*2-1)*j,y:p.y+(rng()*2-1)*j}))}
function smoothD(pts){
  if(pts.length<3) return 'M'+pts.map(p=>p.x.toFixed(1)+' '+p.y.toFixed(1)).join(' L');
  let d=`M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for(let i=1;i<pts.length-1;i++){
    const mx=(pts[i].x+pts[i+1].x)/2,my=(pts[i].y+pts[i+1].y)/2;
    d+=` Q ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
  }
  const l=pts[pts.length-1];d+=` L ${l.x.toFixed(1)} ${l.y.toFixed(1)}`;return d;
}
function denseRawPts(pts,sub){
  const out=[];
  for(let i=0;i<pts.length-1;i++){
    const a=pts[i],b=pts[i+1];
    for(let k=0;k<sub;k++){const t=k/sub;out.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t})}
  }
  out.push(pts[pts.length-1]);
  return out;
}
function rawD(pts){
  if(pts.length<2) return 'M'+pts.map(p=>p.x.toFixed(1)+' '+p.y.toFixed(1)).join(' L');
  return 'M'+pts.map(p=>p.x.toFixed(1)+' '+p.y.toFixed(1)).join(' L');
}
/* 平滑化曲線上の密な点列をサンプル(smoothDと同じ幾何) */
function smoothPts(pts, per=5){
  if(pts.length<3) return pts.slice();
  const out=[pts[0]];
  const quad=(p0,c,p1)=>{for(let i=1;i<=per;i++){const t=i/per,u=1-t;out.push({x:u*u*p0.x+2*u*t*c.x+t*t*p1.x,y:u*u*p0.y+2*u*t*c.y+t*t*p1.y})}};
  let cur=pts[0];
  for(let i=1;i<pts.length-1;i++){
    const mid={x:(pts[i].x+pts[i+1].x)/2,y:(pts[i].y+pts[i+1].y)/2};
    quad(cur,pts[i],mid);cur=mid;
  }
  const last=pts[pts.length-1];
  for(let i=1;i<=per;i++){const t=i/per;out.push({x:cur.x+(last.x-cur.x)*t,y:cur.y+(last.y-cur.y)*t})}
  return out;
}
function pathLen(pts){let L=0;for(let i=1;i<pts.length;i++)L+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);return L}
/* 筆圧テーパー: 密点列→幅が変わるリボンの塗りポリゴン。両端が細く中央が太い */
function ribbonD(pts, wBase, taper, rng, phase){
  const n=pts.length; if(n<2)return'';
  const cum=[0];
  for(let i=1;i<n;i++)cum.push(cum[i-1]+Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y));
  const total=cum[n-1]||1, L=[],R=[];
  for(let i=0;i<n;i++){
    const t=cum[i]/total;
    const prof=(1-taper)+taper*Math.pow(Math.sin(Math.PI*t),0.75);
    /* 長さ方向の圧力揺らぎ — ペンを押す強さが途中で変わる感じ */
    const wob=1+0.16*Math.sin(t*Math.PI*2.5+phase);
    const w=wBase*prof*wob*(0.82+rng()*0.36);
    const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)];
    let tx=b.x-a.x,ty=b.y-a.y;const tl=Math.hypot(tx,ty)||1;tx/=tl;ty/=tl;
    const nx=-ty,ny=tx,hw=w/2;
    L.push({x:pts[i].x+nx*hw,y:pts[i].y+ny*hw});
    R.push({x:pts[i].x-nx*hw,y:pts[i].y-ny*hw});
  }
  let d=`M ${L[0].x.toFixed(1)} ${L[0].y.toFixed(1)}`;
  for(let i=1;i<n;i++)d+=` L ${L[i].x.toFixed(1)} ${L[i].y.toFixed(1)}`;
  for(let i=n-1;i>=0;i--)d+=` L ${R[i].x.toFixed(1)} ${R[i].y.toFixed(1)}`;
  return d+' Z';
}
/* 手書き文字: 1文字ずつ微小回転+位置ズレ */
function jitterText(t, seed){
  const rng=mulberry32((seed^0x9e3779b9)>>>0);
  return [...t.t].map(ch=>{
    const rot=(rng()*2-1)*3.6,dx=(rng()*2-1)*2.4,dy=(rng()*2-1)*2.6,fwt=rng()<0.28?600:700;
    return `<tspan transform="rotate(${rot.toFixed(1)})" dx="${dx.toFixed(1)}" dy="${dy.toFixed(1)}" font-weight="${fwt}">${ch}</tspan>`;
  }).join('');
}
function colorVal(){const p=PALETTE.find(p=>p.k===OPTS.color);return p?p.v:'currentColor'}
/* ダークテーマ時は半透明塗りの視認性を上げる(rgbaのαを増幅) */
function isDarkTheme(){
  const t=document.documentElement.dataset.theme;
  if(t==='dark')return true; if(t==='light')return false;
  return matchMedia('(prefers-color-scheme: dark)').matches;
}
function fillFor(c){
  if(!isDarkTheme())return c;
  const m=c.match(/^rgba?\(([^)]+)\)$/);if(!m)return c;
  const p=m[1].split(',').map(s=>parseFloat(s));
  const a=p.length>3?p[3]:1;
  return `rgba(${p[0]},${p[1]},${p[2]},${Math.min(0.55,a*1.6).toFixed(2)})`;
}

function renderInner(d, seed){
  const rng = mulberry32(seed);
  const j = OPTS.rough*0.6;
  const col = colorVal();
  let inner='', defs='';
  if(d.text){
    const t=d.text;
    const warpScale=(OPTS.warp*1.4).toFixed(1);
    defs+=`<filter id="warp-${d.id}" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="0.016" numOctaves="2" seed="${(seed%97)+3}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${warpScale}"/></filter>`;
    inner+=`<text x="${t.x}" y="${t.y}" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="${t.size}" fill="${col==='currentColor'?'currentColor':col}" filter="url(#warp-${d.id})" transform="rotate(${t.rot||0} ${t.x} ${t.y})">${jitterText(t,seed)}</text>`;
  }
  for(const s of d.strokes){
    let base = typeof s.pts==='function'?s.pts():s.pts;
    if(s.rot){
      const rad=s.rot*Math.PI/180,co=Math.cos(rad),si=Math.sin(rad);
      base=base.map(p=>{const dx=p.x-100,dy=p.y-60;return{x:100+dx*co-dy*si,y:60+dx*si+dy*co}});
    }
    if(s.closed) base = s.raw ? base.concat([base[0]]) : base.concat(base.slice(0,3));
    const passes = OPTS.double?2:1;
    const op = (OPTS.double?0.55:0.95)*(s.o||1);
    for(let k=0;k<passes;k++){
      let jp = jitterPts(base,j,rng);
      /* ペン先のはね: 開いたストロークの両端を接線方向に伸ばす */
      if(!s.closed && !s.raw && jp.length>2){
        const ext=1.5+rng()*3.5;
        const dir=(a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1;return{x:dx/l*ext,y:dy/l*ext}};
        const f=dir(jp[0],jp[1]),l=dir(jp[jp.length-1],jp[jp.length-2]);
        jp=[{x:jp[0].x-f.x,y:jp[0].y-f.y},...jp,{x:jp[jp.length-1].x+l.x,y:jp[jp.length-1].y+l.y}];
      }
      const wNum = OPTS.width*(s.w||1);
      if(s.raw || s.closed){
        /* 塗りは別ジッターで描く — 縁が線と微妙にズレて「手で塗った」感じになる */
        if(s.fill){
          const fj=jitterPts(base,j*0.5,rng);
          inner+=`<path d="${s.raw?rawD(fj):smoothD(fj)}" fill="${fillFor(s.fill)}" opacity="${(op*0.9).toFixed(2)}"/>`;
        }
        let dd=null;
        if(!s.closed){
          const dense=denseRawPts(jp,4);
          const taper=OPTS.pressure/100*0.9*Math.min(1,pathLen(dense)/70);
          if(taper>0.02&&pathLen(dense)>28){
            inner+=`<path d="${ribbonD(dense,wNum,taper,rng,rng()*6.28)}" fill="${col}" opacity="${op.toFixed(2)}"/>`;
          } else dd=s.raw?rawD(jp):smoothD(jp);
        } else dd=s.raw?rawD(jp):smoothD(jp);
        if(dd)inner+=`<path d="${dd}" fill="none" stroke="${col}" stroke-width="${wNum.toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" opacity="${op.toFixed(2)}"/>`;
      } else {
        const dense = smoothPts(jp,5);
        const taper = OPTS.pressure/100*0.9*Math.min(1,pathLen(dense)/70);
        if(taper>0.02 && pathLen(dense)>28){
          inner+=`<path d="${ribbonD(dense,wNum,taper,rng,rng()*6.28)}" fill="${col}" opacity="${op.toFixed(2)}"/>`;
        } else {
          inner+=`<path d="${smoothD(jp)}" fill="none" stroke="${col}" stroke-width="${wNum.toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" opacity="${op.toFixed(2)}"/>`;
        }
      }
    }
  }
  return defs+inner;
}
function renderSVG(d, seed){
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 120" fill="none"><title>${d.n} — 手書きSVG素材</title>${renderInner(d,seed)}</svg>`;
}

/* ================= カード描画 ================= */

/* ================= 公開API ================= */
function soloSVG(id, uid, vb, par){
  const d=(typeof DMAP!=='undefined'?DMAP[id]:null)||DOODLES.find(x=>x.id===id);
  if(!d)return '';
  if(!d.strokes)d.strokes=S[id]||[];
  if(d.seed===undefined)d.seed=1000+DOODLES.indexOf(d)*37;
  const seed=d.seed+(uid?uid.length*37+911:0);
  const pr=par?` preserveAspectRatio="${par}"`:'';
  return `<svg class="da" data-d="${id}" data-seed="${seed}" data-uid="${uid||''}" viewBox="${vb||'0 0 200 120'}"${pr} overflow="visible" xmlns="http://www.w3.org/2000/svg"><title>${d.n} — 手書きSVG素材</title>${renderInner(d,seed,uid||'hd')}</svg>`;
}
const boilTimers2=new WeakMap();
const RM=(typeof matchMedia!=='undefined')?matchMedia('(prefers-reduced-motion: reduce)').matches:false;
function rerender(svg,seed){
  const d=DOODLES.find(x=>x.id===svg.dataset.d);if(!d)return;
  if(!d.strokes)d.strokes=S[d.id]||[];
  if(d.seed===undefined)d.seed=1000+DOODLES.indexOf(d)*37;
  svg.innerHTML=`<title>${d.n} — 手書きSVG素材</title>`+renderInner(d,seed,svg.dataset.uid||'hd');
}
const HanddrawnSVG={
  svg:(id,opts)=>{const o=opts||{};return soloSVG(id,o.uid,o.vb,o.par)},
  list:()=>DOODLES.map(d=>({id:d.id,name:d.n,cat:d.cat||''})),
  opts:(o)=>{Object.assign(OPTS,o);return OPTS},
  hydrate:(root)=>{(root||document).querySelectorAll('[data-doodle]').forEach(el=>{if(!el.querySelector('svg'))el.innerHTML=soloSVG(el.dataset.doodle,'hd-'+el.dataset.doodle,el.dataset.vb,el.dataset.par)})},
  enableBoil:(root)=>{
    const doc=(root&&root.ownerDocument)||(typeof document!=='undefined'?document:null);
    if(!doc||doc.__hdBoilOn)return; if(doc)doc.__hdBoilOn=true;
    function start(host){
      if(RM||OPTS.anim===false||boilTimers2.has(host))return;
      const svg=host.querySelector('svg[data-d]');if(!svg)return;
      let seed=(Math.random()*99999)|0;
      boilTimers2.set(host,setInterval(()=>{rerender(svg,seed=(seed+137)%100000)},140));
    }
    function stop(host){
      const t=boilTimers2.get(host);if(t===undefined)return;
      setTimeout(()=>{
        if(!host.matches(':hover')&&!host.matches(':active')){clearInterval(t);boilTimers2.delete(host);
          const svg=host.querySelector('svg[data-d]');if(svg){const d=DOODLES.find(x=>x.id===svg.dataset.d);rerender(svg,d?d.seed:0)}}
      },60);
    }
    doc.addEventListener('mouseover',e=>{const h=e.target.closest('[data-doodle]');if(h)start(h)});
    doc.addEventListener('mouseout',e=>{const h=e.target.closest('[data-doodle]');if(h)stop(h)});
    doc.addEventListener('touchstart',e=>{const h=e.target.closest('[data-doodle]');if(!h)return;start(h);
      setTimeout(()=>{if(boilTimers2.has(h)){clearInterval(boilTimers2.get(h));boilTimers2.delete(h);
        const svg=h.querySelector('svg[data-d]');if(svg){const d=DOODLES.find(x=>x.id===svg.dataset.d);rerender(svg,d?d.seed:0)}}},1300)},{passive:true});
  },
  OPTS, PALETTE, DOODLES
};
if(typeof module!=='undefined'&&module.exports)module.exports=HanddrawnSVG;
