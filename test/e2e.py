"""ブラウザ上で画面操作どおりに釣行を最後まで通す試験。実行: python3 test/e2e.py"""
import sys, json, os
from playwright.sync_api import sync_playwright
A=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BOT='''()=>{const G=__game;window.shots=[];const rr=G.view.render.bind(G.view);G.view.render=()=>{};G.real=rr;
window.run=(max,stop)=>{const seen=window._seen||(window._seen={});let k=0;for(;k<max;k++){const S=G.S;if(G.page!=='field')return 'page:'+G.page;const d=document.querySelector('.dlg');
 if(d){const c=d.querySelector('canvas[data-fish]');if(c&&!seen.caught&&stop){seen.caught=1;return 'caught'}const q=n=>d.querySelector(n);
  const hd=q('[data-v=grip]:not(:disabled)')||q('[data-a=hd][data-v=cut]');if(hd){if(!seen.danger&&stop){seen.danger=1;return 'danger'}hd.click();continue}
  const n=q('[data-a=cnext]')||q('[data-a=closed]')||q('[data-a=retreat]');n.click();continue}
 const i=S.input,r=S.rig;const ph=S.phase;
 if(ph==='ready'){G.hold.reel=G.hold.let=false;const no=S.canCast();if(no){S.leave();G.tick(.05);continue}if(S.cfg.rig==='uki'&&k%3==0)G.act('chumf');G.down('cast');if(S.phase==='ready'){for(let j=0;j<14;j++)G.tick(.05);G.up('cast')}else G.up('cast');window.t0=0}
 else if(ph==='water'){window.t0+=.05;if(S.bite){if(!seen.bite&&stop&&S.bite.main){seen.bite=1;return 'bite'}G.hold.reel=false;if(S.bite.main&&S.bite.t>S.bite.pre+.5)G.act('jerk')}
  else if(S.isLure){const kd=S.lure.kind;const cy=t0%6;if(kd==='egi'||kd==='tex'){G.hold.reel=cy>1&&cy<1.8;if(cy<.05)G.act('jerk')}else{if(r.bottom||r.z>S.env.pt.depth[0][1]*.6||S.lure.sink<0||window._w)window._w=1;G.hold.reel=!!window._w;if(kd==='jig'&&t0%2<.05)G.act('jerk')}}
  else if(S.cfg.rig==='sabiki'){G.hold.reel=S.hung.length>=2;if(t0%5<.05&&!S.hung.length)G.act('jerk');if(r.cage<.2)G.act('quick')}
  else {if(t0>3&&!S.ff&&!S.bite)G.act('ff');if(t0>40){G.act('quick');}if(S.cfg.rig==='uki'&&t0%8<.05)G.act('chumu');if(S.cfg.rig==='ana'&&t0%9<.05)G.act('hole')}}
 else if(ph==='snag'){if(!seen.snag&&stop){seen.snag=1;return 'snag'}G.hold.reel=false;G.hold.let=true;if(k%12==0)G.act('jerk');if(S.snagN>5)G.act('cut')}
 else if(ph==='fight'){window._w=0;const g=S.fight;G.hold.let=false;if(!seen.fight&&stop&&g.t>1.5&&g.L<14){seen.fight=1;return 'fight'}G.hold.reel=!g.stuck&&!g.slip;const want=!(g.jump>0||g.stuck);if(!!G.hold.rodT!==want)G.act('rodt');G.hold.left=g.dir>0;G.hold.right=g.dir<0}
 else if(ph==='land'){if(!seen.land&&stop){seen.land=1;return 'land'}G.hold.reel=false;if(S.sway()<.3)G.act(S.pt.type==='beach'&&S.fight.k.w>.3?'slide':S.fight.k.w>S.liftCap()?'net':'lift')}
 else window._w=0;G.tick(.05)}return 'max'};}'''
def main():
    out={};err=[]
    with sync_playwright() as p:
        b=p.chromium.launch(args=A)
        pg=b.new_page(viewport={'width':390,'height':844});pg.add_init_script('window.__noloop=1')
        pg.on('pageerror',lambda e:err.append(str(e)+(e.stack or '')[:300]));pg.on('console',lambda m:err.append(m.text) if m.type=='error' else None)
        pg.goto('file://'+ROOT+'/index.html');pg.evaluate(BOT)
        def shot(n):
            pg.evaluate("()=>{const G=__game;G.view.render=G.real;G.tick(.016);G.view.render=()=>{}}");pg.screenshot(path=f'/tmp/e_{n}.jpg',type='jpeg',quality=82)
        pg.click('[data-a=tutorial]');pg.click('.dlg [data-a=closed]')
        for _ in range(12):
            r=pg.evaluate('run(40000,true)');print('tutorial',r)
            if r.startswith('page') or r=='max':break
            shot(r)
        pg.screenshot(path='/tmp/e_result.jpg',full_page=False);pg.evaluate("document.querySelector('.page').scrollTop=620");pg.screenshot(path='/tmp/e_result2.jpg')
        pg.check('#cl');pg.click('[data-a=home]')
        pg.evaluate("()=>{const G=__game;G.M().set.free=true}")
        cases=[('otaru','tip',4,'hokke',5),('onagawa','tetra',11,'ainame',6),('yokohama','corner',10,'suzuki',17),('chigasaki','rip',7,'magochi',5),('chigasaki','flat',6,'shirogisu',6),('jogashima','iso',1,'mejina',8),('numazu','surf',9,'souda',5),('maizuru','weed',10,'aoriika',6),('osaka','sea',10,'tachiuo',17),('akashi','inside',5,'kurodai',5),('kushimoto','iso',6,'ishidai',7),('hirado','iso',5,'hiramasa',5),('hirado','port',12,'hirame',6),('okinawa','port',6,'gonzui',19),('okinawa','edge',6,'gara',5),('yokohama','canal',7,'akaei',18)]
        for i,(s,pt,m,f,h) in enumerate(cases):
            pg.evaluate("""([s,pt,m,f,h])=>{const G=__game,T=G.T;G.act('spot',s);T.pt=pt;T.base=T.day=Date.UTC(2026,m-1,12)/36e5;T.h=h;T.hours=3;T.target=f;T.when='asa';T.cfg=null;G.go('plan');G.act('go','prep');}""",[s,pt,m,f,h])
            pg.click('[data-a=start]');lab=f'{s}/{pt}/{f}';rs=[]
            for _ in range(8):
                r=pg.evaluate('run(60000,true)');rs.append(r)
                if r=='max':print('停止状態',pg.evaluate("()=>{const S=__game.S;return JSON.stringify([S.phase,S.H,S.Hend,S.rig,S.fight&&{...S.fight,k:0},!!S.bite,S.input,!!document.querySelector('.dlg')])"));break
                if r.startswith('page'):break
                shot(f'{i}_{r}')
            n=pg.evaluate("__game.M().trips.slice(-1)[0]");print(lab,rs,n['n'],n['by'],'投',n['casts'],pg.evaluate("document.querySelector('.wrap p')?.textContent"));
            if pg.evaluate("__game.page")!='result':err.append(lab+' 終了しない')
            else:pg.click('[data-a=home]')
        for v in ['log','book','ach','set']:pg.evaluate(f"__game.go('{v}')");pg.screenshot(path=f'/tmp/e_{v}.jpg')
        pg.evaluate("()=>{__game.go('log');__game.act('lt','ana')}");pg.screenshot(path='/tmp/e_ana.jpg')
        k=pg.evaluate("Object.keys(__game.M().fish)");pg.evaluate(f"()=>{{__game.go('book');__game.act('fish','{k[0]}')}}");pg.screenshot(path='/tmp/e_fish.jpg')
        t=pg.evaluate("__game.M().total");pg.reload();t2=pg.evaluate("__game.M().total");print('保存と再読込',t,t2);assert t==t2
        b.close()
    print('エラー',len(err));[print(' ',e[:400]) for e in err[:8]];sys.exit(1 if err else 0)
main()
