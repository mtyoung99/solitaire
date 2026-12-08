/* FreeCell: everything the app's screens need to know about this game:
   setup options, rules text, tutorial, table layout, status line and how solver steps become hints. */
GAMES_UI.freecell={
  name:'FreeCell',d:'Every card face up. Almost every deal can be won.',opts:{win:[0,1]},def:{win:0},
  rules:['Goal: move all cards to the four foundations, Ace up to King by suit.','Build down in alternating colors on the table.','The four free cells at the top left each hold one card.','You can move a run as long as there are enough free cells and empty columns to shuffle it across. The game does the shuffling for you.','Any card can go into an empty column.','Cards that are no longer needed on the table move home automatically.'],
  icon:[{s:3,r:1},{s:2,r:2}],
  cols:8,
  wvar:o=>'',           // which setting picks the winnable-deal list
  sub:G=>'',     // status line under the title
  variant:g=>'',    // label in your results
  tut:(C,art)=>[
    ['The goal','Move every card to the four foundations at the top right, Ace up to King by suit. All cards start face up, so you can plan ahead. Almost every deal can be won.',art([[C(3,1),60,25],[C(3,2),66,31],[C(2,1),150,25]],44,'')],
    ['Build down, alternate colors','On the table, put a card on one that is one higher and the opposite color.',art([[C(3,10),110,10],[C(2,9),110,40],[C(0,8),110,70]],46,'Black 10, red 9, black 8')],
    ['Free cells','The four spaces at the top left each hold one card. Park a card there to get at the card under it.',art([[C(1,13),40,25],[C(0,6),100,25]],44,'Two cells in use')],
    ['Moving runs','You can move a run in one go as long as there are enough free cells and empty columns to shuffle it across. The game does the shuffling for you.',art([[C(0,7),110,10],[C(1,6),110,40],[C(3,5),110,70]],46,'With 2 free cells you can move 3 cards')],
    ['Cards go home on their own','When a card is no longer needed on the table, it moves to its foundation automatically. Hint explains a good move, and Finish appears when the rest is in order.',art([[C(2,1),70,25],[C(2,2),76,31],[C(2,3),82,37]],44,'')]
  ],
  layout({G,K,W,H,gap,cw,ch,X,top,y0,put,slot,fan,slots,drops}){
    for(let j=0;j<4;j++){slot({p:'c',i:j},X(j),top,'','');if(G.cells[j])put(G.cells[j],X(j),top,{p:'c',i:j},0);drops.push({ref:{p:'c',i:j},x:X(j),y:top,w:cw,h:ch})}
    for(let j=0;j<4;j++){slot({p:'f',i:j},X(4+j),top,'','A');G.f[j].forEach((c,k)=>put(c,X(4+j),top,{p:'f',i:j},k));drops.push({ref:{p:'f',i:j},x:X(4+j),y:top,w:cw,h:ch})}
    for(let i=0;i<8;i++){slot({p:'t',i},X(i),y0);fan(G.t[i],i,X(i),y0,{p:'t',i});drops.push({ref:{p:'t',i},x:X(i),y:y0,w:cw,h:H-y0})}
  },
  hint(H,x,{K,mv,fs,ccode}){
    if(x.k==='tf')return{m:mv({p:'t',i:x.i},1,{p:'f',i:fs(K.top(H.t[x.i]))})};
    if(x.k==='tt')return{m:mv({p:'t',i:x.i},x.n,{p:'t',i:x.j})};
    if(x.k==='tc')return{m:mv({p:'t',i:x.i},1,{p:'c',i:x.j})};
    if(x.k==='cf')return{m:mv({p:'c',i:x.ci},1,{p:'f',i:fs(H.cells[x.ci])})};
    if(x.k==='ct')return{m:mv({p:'c',i:x.ci},1,{p:'t',i:x.j})};
    return null;
  }
};
