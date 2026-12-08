/* Spider: everything the app's screens need to know about this game:
   setup options, rules text, tutorial, table layout, status line and how solver steps become hints. */
GAMES_UI.spider={
  name:'Spider',d:'Make King-to-Ace runs in one suit to clear them.',opts:{suits:[1,2,4],win:[0,1]},def:{suits:1,win:0},
  rules:['Goal: build eight runs from King down to Ace in a single suit. A finished run clears itself.','You can put any card on a card one higher, whatever the suit.','Only runs in a single suit move together.','Any card or run can go into an empty column.','Tap the stock to deal one card onto every column. Every column needs at least one card first.','1 suit is relaxed, 2 suits is a challenge, 4 suits is hard.'],
  icon:[{s:0,r:9},{s:0,r:8}],
  cols:10,
  yPad:6,
  wvar:o=>o.suits,           // which setting picks the winnable-deal list
  sub:G=>`${G.suits} suit${G.suits>1?'s':''} · ${G.done}/8 runs`,     // status line under the title
  variant:g=>`${g.suits} suit${g.suits>1?'s':''}`,    // label in your results
  tut:(C,art)=>[
    ['The goal','Build eight runs from King down to Ace, each in a single suit. A finished run clears off the table by itself.',art([[C(0,13),120,6],[C(0,12),120,22],[C(0,11),120,38],[C(0,10),120,54],[C(0,9),120,70]],40,'A same-suit run, King downwards')],
    ['Build down, any suit','You can put any card on a card one higher, whatever the suit. Only runs in the same suit can be moved together, so try to keep suits together.',art([[C(0,9),80,15],[C(1,8),80,45],[C(0,9),170,15],[C(0,8),170,45]],42,'Both are allowed; the right one moves as a group')],
    ['Empty columns','Any card or same-suit run can go into an empty column. Empty columns are very useful for sorting runs.',art([[C(0,7),110,20],[C(0,6),110,50]],44,'Anything can start an empty column')],
    ['Dealing','Tap the stock at the top right to deal one new card onto every column. Every column must have at least one card before you deal.',art([[C(0,1,false),190,20],[C(0,1,false),182,20],[C(0,1,false),174,20]],40,'5 deals of 10 cards')],
    ['Choose your challenge','1 suit is relaxed, 2 suits is a real challenge, 4 suits is hard. Hint explains a good move whenever you are stuck.',art([[C(0,5),60,30],[C(1,5),110,30],[C(2,5),160,30],[C(3,5),210,30]],38,'')]
  ],
  layout({G,K,W,H,gap,cw,ch,X,top,y0,put,slot,fan,slots,drops}){
    G.f.forEach((run,k)=>run.forEach((c,m)=>put(c,X(0)+k*cw*.28,top,{p:'x'},m)));
    if(!G.f.length)slot({p:'x'},X(0),top,'','<svg><use href="#s0"/></svg>');
    const deals=G.stock.length/10;slot({p:'s'},X(9),top,'stock','');
    G.stock.forEach((c,k)=>{const d=Math.floor(k/10);put(c,X(9)-d*cw*.22,top,{p:'s'},k)});
    slots.push({ref:{p:'lab'},x:X(9)-cw*1.4,y:top+ch+2,cls:'lab',inner:deals?`${deals} deal${deals>1?'s':''} left`:''});
    for(let i=0;i<10;i++){slot({p:'t',i},X(i),y0);fan(G.t[i],i,X(i),y0,{p:'t',i});drops.push({ref:{p:'t',i},x:X(i),y:y0,w:cw,h:H-y0})}
  },
  hint(H,x,{K,mv,fs,ccode}){
    if(x.k==='d')return{m:{k:'deal'}};return{m:mv({p:'t',i:x.i},x.n,{p:'t',i:x.j})}
    return null;
  }
};
