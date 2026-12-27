"""実時間の描画ループ・実際のマウス／キー操作・実況天気（模擬応答）・画面の向きの試験"""
import os,sys,json,datetime
from playwright.sync_api import sync_playwright
A=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'];ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));err=[]
def api(route):
    d=(datetime.datetime.now(datetime.timezone.utc)+datetime.timedelta(hours=9)).date()-datetime.timedelta(days=1);t=[f'{d+datetime.timedelta(days=i//24)}T{i%24:02d}:00' for i in range(192)];m='marine' in route.request.url
    h={'time':t,'wave_height':[0.6]*192,'sea_surface_temperature':[15.5]*192} if m else {'time':t,'temperature_2m':[9.0]*192,'precipitation':[0.0]*192,'cloud_cover':[20]*192,'pressure_msl':[1018.0]*192,'wind_speed_10m':[2.5]*192,'wind_direction_10m':[10]*192}
    route.fulfill(status=200,content_type='application/json',headers={'Access-Control-Allow-Origin':'*'},body=json.dumps({'hourly':h}))
with sync_playwright() as p:
    b=p.chromium.launch(args=A);pg=b.new_page(viewport={'width':1000,'height':640});pg.on('pageerror',lambda e:err.append(str(e)));pg.route('**/*open-meteo.com/**',api)
    pg.goto('file://'+ROOT+'/index.html');pg.wait_for_timeout(1500);pg.click('text=釣行に出る');pg.click('.op:has-text("横浜")');pg.click('.foot .go');pg.click('text=今日の実際の天気で行く');pg.wait_for_function("document.querySelector('.toast')?.textContent.includes('反映しました')",timeout=9000)
    w=pg.evaluate("(()=>{const T=__game.T;__game.act('go','prep');return null})()");pg.click('[data-a=rigk][data-v=nage]');pg.click('[data-a=start]');pg.wait_for_timeout(800)
    if pg.query_selector('.dlg'):pg.click('.dlg [data-a=closed]')
    e=pg.evaluate("[__game.S.env.w.wind,__game.S.env.w.sst,__game.S.env.w.live]");print('実況の反映',e);assert abs(e[0]-2.5)<.01 and e[2]
    bx=pg.query_selector('[data-h=cast]').bounding_box();pg.mouse.move(bx['x']+30,bx['y']+30);pg.mouse.down();pg.wait_for_timeout(700);pg.mouse.up();pg.wait_for_timeout(300);print('投げた直後',pg.evaluate("__game.S.phase"));pg.wait_for_function("__game.S.phase==='water'",timeout=20000)
    d0=pg.evaluate("__game.S.rig.d");pg.keyboard.down(' ');pg.wait_for_timeout(2500);pg.keyboard.up(' ');d1=pg.evaluate("__game.S.rig?.d??0");print('スペースで巻く',round(d0,1),'→',round(d1,1));assert d1<d0
    f=pg.evaluate("new Promise(r=>{let n=0,t=performance.now();const g=()=>{n++;performance.now()-t>2000?r(n/2):requestAnimationFrame(g)};g()})");print('ソフトウェア描画でのfps',f)
    for n,vw in [('land',{'width':844,'height':390}),('desk',{'width':1280,'height':760}),('small',{'width':360,'height':640})]:
        pg.set_viewport_size(vw);pg.evaluate("""()=>{const G=__game,S=G.S;S.idle();const c=S.catches;S.cast(.5,0);for(let i=0;i<60;i++)S.step(.05);S.bite=null;S.startBite({...window.F||S.constructor&&__game.fish('suzuki')});S.hookUp(1);S.fight.L=9;S.fight.z=.5;S.fight.jump=.7}""");pg.wait_for_timeout(700);pg.screenshot(path=f'/tmp/v_{n}.jpg',type='jpeg')
    b.close()
print('エラー',err);sys.exit(1 if err else 0)
