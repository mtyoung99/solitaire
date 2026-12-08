/* Pyramid: everything the app's screens need to know about this game:
   setup options, rules text, tutorial, table layout, status line and how solver steps become hints. */
GAMES_UI.pyramid={
  name:'Pyramid',d:'Remove pairs of cards that add up to 13.',opts:{recycles:[2,0],win:[0,1],lvl:[0,1,2,3]},def:{recycles:2,win:0,lvl:0},
  rules:['Goal: clear the pyramid by removing pairs of cards that add up to 13.','Number cards count their value. Ace is 1, Jack 11, Queen 12. A King is 13 and goes on its own.','A pyramid card can be used once both cards covering it are gone.','Tap the stock to turn over a card. The top card of the waste pile can be paired too.','You can go back through the stock as many times as the setting allows.'],
  icon:[{s:1,r:6},{s:0,r:7}],
  cols:7,
  fit:(cw,gap,H)=>{const need=c=>c*1.42*(1+6*.5)+c*1.42+gap*3+22;while(cw>24&&need(cw)>H)cw-=1;return cw},
  wvar:o=>o.recycles,           // which setting picks the winnable-deal list
  sub:G=>`${G.py.filter(Boolean).length} left`,     // status line under the title
  variant:g=>'',    // label in your results
  tut:(C,art)=>[
    ['The goal','Clear the pyramid by removing pairs of cards that add up to 13.',art([[C(1,6),90,20],[C(0,7),140,20]],46,'6 + 7 = 13')],
    ['Card values','Number cards count their value. Ace is 1, Jack 11, Queen 12. A King is 13 all by itself, so tap it to remove it.',art([[C(2,1),50,20],[C(3,12),100,20],[C(0,11),160,20],[C(1,2),210,20]],40,'A + Q = 13, J + 2 = 13')],
    ['Uncovered cards only','A card can be used once both cards overlapping it from below are gone. Tap two cards to pair them, or drag one onto the other.',art([[C(0,9),117,10],[C(1,5),95,38],[C(3,8),139,38]],44,'Clear the 5 and 8 to free the 9')],
    ['The stock','Tap the stock to turn over a card. The top card of the waste pile can pair with a pyramid card. You can go through the stock again as many times as the setting allows.',art([[C(0,1,false),70,25],[C(1,9),130,25]],44,'')],
    ['Hints','Stuck? Hint shows a pair and says why it works.',art([[C(2,10),90,25,'hl'],[C(3,3),140,25,'hl']],44,'10 + 3 = 13')]
  ],
  layout({G,K,W,H,gap,cw,ch,X,top,y0,put,slot,fan,slots,drops}){
    const cx=W/2,rowH=ch*.5;
    for(let i=0;i<28;i++){const c=G.py[i];if(!c)continue;const r=K.PY_ROW(i),cc=i-r*(r+1)/2;put(c,cx-cw/2+(cc-r/2)*(cw+gap),top+r*rowH,{p:'py',i},0)}
    const by=top+6*rowH+ch+gap*2+4;
    slot({p:'s'},cx-cw*1.5-gap,by,'stock',G.stock.length?'':(G.passes<G.maxPasses&&G.waste.length?'<svg class="i" viewBox="0 0 24 24" style="fill:none;stroke:rgba(255,255,255,.45);stroke-width:2"><path d="M20 11a8 8 0 1 0-2.3 5.6"/><path d="M20 4v7h-7"/></svg>':''));
    G.stock.forEach((c,k)=>put(c,cx-cw*1.5-gap+Math.min(k,3)*.6,by-Math.min(k,3)*.6,{p:'s'},k));
    slot({p:'w'},cx-cw/2,by);G.waste.forEach((c,k)=>put(c,cx-cw/2,by,{p:'w'},k));
    slot({p:'o'},cx+cw*.5+gap,by,'','');G.out.forEach((c,k)=>put(c,cx+cw*.5+gap+Math.min(k,8)*1.2,by,{p:'o'},k));
    slots.push({ref:{p:'lab'},x:cx-cw*1.5-gap,y:by+ch+3,cls:'lab',inner:`${G.stock.length} left${G.maxPasses?` · ${G.maxPasses-G.passes} redeal${G.maxPasses-G.passes===1?'':'s'}`:''}`});
  },
  hint(H,x,{K,mv,fs,ccode}){
    if(x.k==='draw')return{m:{k:'draw'}};const ref=v=>v==='w'?{p:'w'}:{p:'py',i:v};return{m:{k:'pair',a:ref(x.a),b:x.b==null?null:ref(x.b)}}
    return null;
  }
};
