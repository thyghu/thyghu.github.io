// TH Maestro Apps — comportamento comum do site (estrelas, menu, galeria, vídeo)
(function(){
  // aparelho mais fraco (até 4 núcleos ou 4 GB): menos efeitos contínuos, para a rolagem não engasgar
  var leve=(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4)||(navigator.deviceMemory&&navigator.deviceMemory<=4);
  if(leve) document.documentElement.classList.add('leve');

  // barra de endereço embaixo (Samsung Internet e Safari do iPhone, por padrão): o fundo fica preso no topo;
  // nos outros (Chrome etc., barra em cima) ele fica preso embaixo. Não dá para saber se a pessoa mudou a barra de lugar.
  var uaB=navigator.userAgent||'';
  if(/SamsungBrowser/i.test(uaB)||(/iPhone|iPod/i.test(uaB)&&!/CriOS|FxiOS|EdgiOS/i.test(uaB))) document.documentElement.classList.add('barra-embaixo');

  // estrelas
  var box=document.getElementById('stars');
  if(box){
    var n=(window.innerWidth<600?24:44)/(leve?2:1); // poucas estrelas: cada uma é uma animação
    for(var i=0;i<n;i++){
      var s=document.createElement('span'); s.className='star';
      var z=Math.random()<.15?3:(Math.random()<.5?2:1);
      s.style.width=s.style.height=z+'px';
      s.style.left=(Math.random()*100)+'%'; s.style.top=(Math.random()*100)+'%';
      s.style.setProperty('--d',(2+Math.random()*3).toFixed(2)+'s'); s.style.animationDelay=(-Math.random()*5).toFixed(2)+'s';
      box.appendChild(s);
    }
    for(var j=0;j<4;j++){
      var k=document.createElement('span'); k.className='spark'; k.textContent='✦';
      k.style.left=(5+Math.random()*90)+'%'; k.style.top=(5+Math.random()*80)+'%';
      k.style.fontSize=(12+Math.random()*14)+'px'; k.style.setProperty('--d',(3+Math.random()*3).toFixed(2)+'s'); k.style.animationDelay=(-Math.random()*6).toFixed(2)+'s';
      box.appendChild(k);
    }
  }

  // estrela cadente de vez em quando (some sozinha no fim da animação)
  if(box && !leve && !(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)){
    var cadente=function(){
      if(!document.hidden){
        var c=document.createElement('span'); c.className='cadente';
        // todas na mesma direção: nascem perto da borda esquerda, no alto, e caem para a direita
        c.style.left=(Math.random()*16)+'%'; c.style.top=(Math.random()*40)+'%';
        c.style.setProperty('--a',(18+Math.random()*22)+'deg');
        c.addEventListener('animationend',function(){c.remove();});
        box.appendChild(c);
      }
      setTimeout(cadente,4000+Math.random()*7000);
    };
    setTimeout(cadente,2500);
  }

  // menu no celular
  var burger=document.getElementById('burger'), menu=document.getElementById('menu');
  if(burger&&menu){
    burger.addEventListener('click',function(){
      var aberto=menu.classList.toggle('open');
      burger.setAttribute('aria-expanded',aberto?'true':'false');
    });
    menu.addEventListener('click',function(e){
      if(e.target.tagName==='A'){ menu.classList.remove('open'); burger.setAttribute('aria-expanded','false'); }
    });
  }

  // telas que trocam sozinhas dentro do monitor, do tablet e do celular
  var calmo=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!calmo){
    [].forEach.call(document.querySelectorAll('.slides'),function(box,n){
      var sl=box.querySelectorAll('.slide'); if(sl.length<2) return;
      var i=0, seg=sl[1].querySelector('img'); if(seg) seg.loading='eager'; // a segunda já vem pronta
      function naTela(){ var r=box.getBoundingClientRect(); return r.bottom>0&&r.top<(window.innerHeight||0); }
      setTimeout(function(){
        setInterval(function(){
          if(document.hidden||!naTela()) return; // parado quando não aparece
          sl[i].classList.remove('on'); i=(i+1)%sl.length; sl[i].classList.add('on');
          var prox=sl[(i+1)%sl.length].querySelector('img'); if(prox) prox.loading='eager'; // já carrega a próxima
        },3600);
      },n*1200); // cada aparelho troca num momento diferente
    });
  }

  // vídeo: só carrega o YouTube (sem cookies) quando a pessoa clica
  var v=document.getElementById('videoBtn');
  if(v){
    v.addEventListener('click',function(){
      var id=v.getAttribute('data-id'), f=document.createElement('iframe');
      f.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0';
      f.title=v.getAttribute('aria-label');
      f.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      f.allowFullscreen=true;
      v.parentNode.replaceChild(f,v);
    });
  }

  // aparece ao entrar na tela e se desfaz ao subir a página: quando o bloco volta a ficar todo abaixo da tela,
  // ele some de novo e anima outra vez na próxima descida
  // (conferido a cada rolagem: funciona em qualquer navegador e até em blocos mais altos que a tela)
  var animados=[].slice.call(document.querySelectorAll('.reveal, .sec-title'));
  function revelar(){
    if(cenasOn) return; // no modo cenas quem monta as peças é o progresso da cena (atualizarCenas), sem medir cada uma
    var h=window.innerHeight||document.documentElement.clientHeight, fila=0;
    animados.forEach(function(el){
      var r=el.getBoundingClientRect(), visivel=el.classList.contains('in');
      if(!visivel&&r.top<h*0.92&&r.bottom>0){
        // cartões do jogo: os que entram juntos aparecem um a um (fade-in em sequência)
        if(el.classList.contains('feature')){
          var atraso=fila++*280;
          clearTimeout(el._solta);
          el.style.transitionDelay=atraso+'ms';
          el._solta=setTimeout(function(){ el.style.transitionDelay=''; },atraso+1200); // depois, o mouse responde sem atraso
        }
        el.classList.add('in');
      } else if(visivel&&r.top>h){
        clearTimeout(el._solta); el.style.transitionDelay='';
        el.classList.remove('in');
      }
    });
  }

  // cabeçalho encolhe e barra de progresso
  var top=document.querySelector('.top'), bar=document.querySelector('.progress');
  var versoes=document.getElementById('versoes');
  // ponto "perfeito" da seção de versões: ela inteira na tela ou, se não couber, o topo dela logo abaixo do cabeçalho
  function fimVersoes(){
    var y=window.scrollY||document.documentElement.scrollTop;
    if(!versoes) return document.documentElement.scrollHeight-window.innerHeight;
    var r=versoes.getBoundingClientRect();
    if(cenasOn) return r.top+y-cab; // modo cenas: a seção encaixada sob o cabeçalho
    return Math.min(r.bottom+y-window.innerHeight, r.top+y-76);
  }

  // chegada na seção de versões: os cartões brilham e os selos das lojas pulam (uma vez por chegada)
  var reduz=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var chegou=false, liberado=false;
  function chegada(y){
    if(!versoes) return;
    var fim=fimVersoes();
    if(!chegou&&y>=fim-4){
      chegou=true;
      if(!reduz){
        var cards=versoes.querySelectorAll('.version');
        for(var i=0;i<cards.length;i++){ cards[i].classList.remove('chegou'); void cards[i].offsetWidth; cards[i].classList.add('chegou'); }
        setTimeout(function(){ for(var j=0;j<cards.length;j++) cards[j].classList.remove('chegou'); },3200);
      }
    }
    if(y<fim-200){ chegou=false; liberado=false; }
  }
  function aoRolar(){
    revelar();
    var y=window.scrollY||document.documentElement.scrollTop;
    if(top) top.classList.toggle('scrolled',y>40);
    if(bar){
      // a barra enche até a seção "Escolha a sua versão" (fimVersoes); daí pra baixo (rodapé) fica cheia, e esvazia ao subir
      var fim=fimVersoes();
      bar.style.transform='scaleX('+(fim>0?Math.min(1,Math.max(0,y/fim)):1)+')';
    }
    chegada(y);
    atualizarCenas();
    marcarMenu();
  }
  // grifo no menu: marca o item da seção que está na tela agora
  var itensMenu=menu?[].slice.call(menu.querySelectorAll('a[href^="#"]')):[], marcado=null;
  function marcarMenu(){
    if(!itensMenu.length) return;
    var secs=document.querySelectorAll('main > section'), atual='topo', h=window.innerHeight;
    for(var i=0;i<secs.length;i++){
      var r=secs[i].getBoundingClientRect();
      // a seção vale quando o topo dela passa da metade da tela (no modo cenas, da área abaixo do cabeçalho)
      if(secs[i].id&&r.top<=(cenasOn?cab+(h-cab)*.5:h*.4)) atual=secs[i].id;
    }
    if(atual===marcado) return;
    marcado=atual;
    itensMenu.forEach(function(a){
      var sim=a.getAttribute('href')==='#'+atual;
      a.classList.toggle('ativo',sim);
      if(sim) a.setAttribute('aria-current','true'); else a.removeAttribute('aria-current');
    });
  }
  // ===== Modo "cenas" (computador): a rolagem encaixa uma seção por vez e ela se monta sozinha ao chegar =====
  // As peças entram uma após a outra (atraso em segundos); ao sair, a seção se desmonta para montar de novo depois.
  // Celular, telas baixas e quem reduz animações ficam com a rolagem normal.
  // [seletor, atraso (s), {dx, dy, ds}] — dx/dy/ds: de onde a peça vem (deslocamento e escala)
  var CENAS={
    '.hero':[['.title',0,{dy:'-30px',ds:'-.08'}],['.host',.2,{dy:'20px',ds:'.2'}],['h1',.4],['h1 + p',.55],['.ctas',.7],['.selo-free',.8,{ds:'.25'}],['.chips',.95]],
    '#jogo':[['.sec-title',0],['.sec-lead',.15]],
    '#video':[['.sec-title',0],['.sec-lead',.15],['.video',.3,{dy:'40px',ds:'.12'}],['.video-note',.8]],
    '#versoes':[['.sec-title',0],['.sec-lead',.15],['.version.android',.3,{dx:'-120px',dy:'0px'}],
                ['.version.windows',.45,{dx:'120px',dy:'0px'}],['.badge',1,{dy:'20px'}]]
  };
  var cenasOn=false, cenas=[], cab=64, temCenas=!!document.querySelector('main > section.hero');
  [].forEach.call(document.querySelectorAll('#jogo .feature'),function(el,i){ CENAS['#jogo'].push([el,.3+i*.12,{dy:'36px',ds:'.05'}]); });
  function montarCenas(ligar){
    Object.keys(CENAS).forEach(function(sel){
      var sec=document.querySelector(sel); if(!sec) return;
      sec.classList.remove('montada');
      CENAS[sel].forEach(function(c){
        var els=typeof c[0]==='string'?sec.querySelectorAll(c[0]):[c[0]];
        [].forEach.call(els,function(el){
          el.classList.toggle('monta',ligar);
          if(ligar){
            el.style.setProperty('--atraso',c[1]+'s');
            var o=c[2]||{}; ['dx','dy','ds'].forEach(function(k){ if(o[k]!==undefined) el.style.setProperty('--'+k,o[k]); });
          } else ['--atraso','--dx','--dy','--ds'].forEach(function(k){ el.style.removeProperty(k); });
        });
      });
    });
  }
  function decidirCenas(){
    var w=window.innerWidth, h=window.innerHeight;
    // só na página inicial (que tem as seções); nas outras (termos) a rolagem é sempre normal
    var quer=temCenas&&!reduz&&w>=1000&&h>=560;
    if(quer!==cenasOn){
      cenasOn=quer;
      document.documentElement.classList.toggle('cenas',quer);
      montarCenas(quer);
      cenas=quer?[].slice.call(document.querySelectorAll('main > section')):[];
      if(!quer) [].forEach.call(document.querySelectorAll('main > section > .wrap'),function(w2){ w2.style.removeProperty('--fit'); });
    }
    if(!cenasOn) return;
    cab=top?top.getBoundingClientRect().height:64;
    document.documentElement.style.setProperty('--cab',cab+'px');
    // cada seção cabe inteira na tela: se o conteúdo for mais alto que o espaço, diminui um pouco (--fit)
    cenas.forEach(function(sec){
      var wrap=sec.querySelector(':scope > .wrap'); if(!wrap) return;
      var kids=wrap.children; if(!kids.length) return;
      var alto=kids[kids.length-1].offsetTop+kids[kids.length-1].offsetHeight-kids[0].offsetTop+32;
      wrap.style.setProperty('--fit',Math.min(1,(h-cab)/alto).toFixed(3));
    });
  }
  // seção "chegou" quando ocupa a maior parte da tela; some de vez quando quase saiu
  function atualizarCenas(){
    if(!cenasOn) return;
    var h=window.innerHeight, livre=h-cab;
    cenas.forEach(function(sec){
      var r=sec.getBoundingClientRect();
      var vis=Math.max(0,Math.min(r.bottom,h)-Math.max(r.top,cab))/livre;
      if(vis>=.75) sec.classList.add('montada');
      else if(vis<=.15) sec.classList.remove('montada');
    });
  }
  // no modo cenas, cada volta da roda (ou seta do teclado) leva direto à seção seguinte/anterior; o rodapé é a última parada
  function paradas(){
    var y=window.scrollY, lista=cenas.map(function(sec){ return Math.round(sec.getBoundingClientRect().top+y-cab); });
    lista.push(document.documentElement.scrollHeight-window.innerHeight);
    return lista;
  }
  var acumulado=0, andando=false;
  function irPara(dir){
    var ps=paradas(), y=window.scrollY, i=0, melhor=1e9;
    ps.forEach(function(v,k){ var d=Math.abs(v-y); if(d<melhor){ melhor=d; i=k; } });
    var alvo=ps[Math.max(0,Math.min(ps.length-1,i+dir))];
    if(Math.abs(alvo-y)<2) return false;
    andando=true; window.scrollTo({top:alvo,behavior:'smooth'});
    setTimeout(function(){ andando=false; acumulado=0; },800);
    return true;
  }
  window.addEventListener('wheel',function(e){
    if(!cenasOn||e.ctrlKey) return;
    e.preventDefault();
    if(andando) return;
    acumulado+=e.deltaMode===1?e.deltaY*40:e.deltaY;
    if(Math.abs(acumulado)<40) return; // touchpad: espera um gesto de verdade
    irPara(acumulado>0?1:-1); acumulado=0;
  },{passive:false});
  window.addEventListener('keydown',function(e){
    if(!cenasOn||e.altKey||e.ctrlKey||e.metaKey) return;
    var t=e.target&&e.target.tagName; if(t==='INPUT'||t==='TEXTAREA'||t==='SELECT'||(e.target&&e.target.isContentEditable)) return;
    var dir={ArrowDown:1,PageDown:1,ArrowUp:-1,PageUp:-1}[e.key]; if(e.key===' ') dir=e.shiftKey?-1:1;
    if(!dir) return;
    e.preventDefault(); if(!andando) irPara(dir);
  });
  window.addEventListener('resize',function(){ decidirCenas(); atualizarCenas(); });
  decidirCenas();

  var pedido=false; // no máximo uma checagem por quadro
  window.addEventListener('scroll',function(){ if(!pedido){ pedido=true; requestAnimationFrame(function(){ pedido=false; aoRolar(); }); } },{passive:true});
  window.addEventListener('resize',aoRolar);
  window.addEventListener('load',aoRolar);
  aoRolar();

  // botões de download: quem já está no aparelho certo vai direto pra loja
  // (Windows -> app da Microsoft Store; Android -> Google Play). No resto, abre a página /android ou /windows.
  var ua=navigator.userAgent||'';
  var ehAndroid=/Android/i.test(ua);
  var ehMovel=ehAndroid||/iPhone|iPad|iPod|Mobile/i.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
  var ehWindows=/Windows NT/i.test(ua)&&!ehMovel;
  var cid=(new URLSearchParams(location.search).get('cid')||'site').replace(/[^\w-]/g,'').slice(0,40)||'site';
  [].forEach.call(document.querySelectorAll('a[href^="windows/"], a[href^="android/"]'),function(a){
    var win=a.getAttribute('href').indexOf('windows/')===0;
    if(win&&ehWindows){
      a.href='ms-windows-store://pdp/?productid=9P8R4P1W55QB&cid='+encodeURIComponent(cid);
      a.setAttribute('data-goatcounter-click','clique-direto-store-'+cid);
      a.setAttribute('data-goatcounter-title','Home: abriu a Microsoft Store direto');
    }else if(!win&&ehAndroid){
      a.href='https://play.google.com/store/apps/details?id=site.galardao&referrer='+encodeURIComponent('utm_source='+cid+'&utm_medium=home');
      a.setAttribute('data-goatcounter-click','clique-direto-play-'+cid);
      a.setAttribute('data-goatcounter-title','Home: abriu o Google Play direto');
    }else{
      a.href=(win?'windows/':'android/')+'?cid='+encodeURIComponent(cid); // repassa a origem (cid) da campanha
    }
  });

  // ano no rodapé
  var ano=document.getElementById('ano');
  if(ano) ano.textContent=new Date().getFullYear();
})();
