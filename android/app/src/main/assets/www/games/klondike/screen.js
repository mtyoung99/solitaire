/* Klondike: everything the app's screens need to know about this game:
   setup options, rules text, tutorial, table layout, status line and how solver steps become hints. */
GAMES_UI.klondike={
  name:'Klondike',d:'The classic. Build down in alternating colors.',opts:{draw:[1,3],win:[0,1],lvl:[0,1,2,3]},def:{draw:1,win:0,lvl:0},
  rules:['Goal: move all cards to the four foundations, Ace up to King, one pile per suit.','On the table, build down in alternating colors: a red 7 on a black 8.','You can move a whole run of face-up cards by grabbing its top card.','Only a King (or a run starting with a King) can go into an empty column.','Moving cards off a face-down card turns it over.','Tap the stock to turn over 1 or 3 cards. When it runs out, tap again to go through the waste pile again.'],
  icon:[{s:0,r:13},{s:1,r:12}],
  cols:7,
  wvar:o=>o.draw,           // which setting picks the winnable-deal list
  sub:G=>`Draw ${G.draw}`,     // status line under the title
  variant:g=>`Draw ${g.draw}`,    // label in your results
  tut:(C,art)=>[
    ['The goal','Move every card to the four foundations at the top right, Ace up to King, one pile per suit.',art([[C(0,1),60,20],[C(0,2),66,26],[C(0,3),72,32],[C(1,1),150,20],[C(1,2),156,26]],44,'Foundations build up by suit')],
    ['Build down, alternate colors','On the table, put a card on one that is one higher and the opposite color: a red 8 on a black 9.',art([[C(0,9),110,10],[C(1,8),110,40],[C(3,7),110,70]],46,'Black 9, red 8, black 7')],
    ['Tap or drag','Tap a card and it jumps to the best place it can go. Or drag it where you want. Grab a face-up card to move it along with everything on top of it.',art([[C(2,6),60,30,'hl'],[C(0,7),150,20],[C(2,6),150,50,'']],44,'Tap the 6♦: it goes onto the 7♠')],
    ['Empty columns and face-down cards','Only a King can start an empty column. Moving the cards off a face-down card turns it over.',art([[C(0,13),70,25],[C(0,5,false),160,20],[C(1,4),160,32]],44,'Kings fill empty columns')],
    ['The stock','Tap the stock (top left) to turn over 1 or 3 cards. When it runs out, tap it again to go through the cards a second time. Stuck? Hint explains a good move. When everything is face up, Finish plays out the rest.',art([[C(0,1,false),40,25],[C(0,1,false),42,23],[C(3,9),110,25],[C(1,4),130,25],[C(2,12),150,25]],44,'Stock, then the turned-over waste')]
  ],
  layout({G,K,W,H,gap,cw,ch,X,top,y0,put,slot,fan,slots,drops}){
    slot({p:'s'},X(0),top,'stock',G.stock.length?'':'<svg class="i" viewBox="0 0 24 24" style="fill:none;stroke:rgba(255,255,255,.45);stroke-width:2"><path d="M20 11a8 8 0 1 0-2.3 5.6"/><path d="M20 4v7h-7"/></svg>');
    G.stock.forEach((c,k)=>put(c,X(0)+Math.min(k,3)*.6,top-Math.min(k,3)*.6,{p:'s'},k));
    const vis=G.draw===3?3:1,wn=G.waste.length;
    G.waste.forEach((c,k)=>{const off=Math.max(0,k-(wn-vis));put(c,X(1)+(k>=wn-vis?off*cw*.32:0),top,{p:'w'},k)});
    for(let j=0;j<4;j++){slot({p:'f',i:j},X(3+j),top,'','A');G.f[j].forEach((c,k)=>put(c,X(3+j),top,{p:'f',i:j},k));drops.push({ref:{p:'f',i:j},x:X(3+j),y:top,w:cw,h:ch})}
    for(let i=0;i<7;i++){slot({p:'t',i},X(i),y0,'','K');fan(G.t[i],i,X(i),y0,{p:'t',i});drops.push({ref:{p:'t',i},x:X(i),y:y0,w:cw,h:H-y0})}
  },
  hint(H,x,{K,mv,fs,ccode}){
    if(x.k==='wf'||x.k==='wt'){
      const w=K.top(H.waste);
      if(!w||ccode(w)!==x.c){const c={s:(x.c/13)|0,r:x.c%13+1};return{m:{k:'draw'},text:`Keep turning the stock until the <b>${K.nm(c)}</b> is on top of the waste pile. It's needed next.`,again:true}}
      return{m:mv({p:'w'},1,x.k==='wf'?{p:'f',i:fs(w)}:{p:'t',i:x.j})};
    }
    if(x.k==='tf')return{m:mv({p:'t',i:x.i},1,{p:'f',i:fs(K.top(H.t[x.i]))})};
    if(x.k==='tt')return{m:mv({p:'t',i:x.i},x.n,{p:'t',i:x.j})};
    if(x.k==='ft'){const fi=H.f.findIndex(f=>f.length&&ccode(K.top(f))===x.c);return{m:mv({p:'f',i:fi},1,{p:'t',i:x.j}),extra:' Taking a card back off a foundation is the key move here.'}}
    return null;
  }
};
