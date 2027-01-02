(() => {
  "use strict";
  const $ = s => document.getElementById("g-"+s);
  const data=window.MQ_LESSONS, media=window.MQ_LESSON_MEDIA||{};
  const map=new Map(data.episodes.map(v=>[v.k,v]));
  const home="00";
  const en=()=>document.documentElement.dataset.siteLang==="en";
  const tr=(a,b)=>en()?b:a;
  const name=e=>tr(e.name,e.en);
  const chapterName=(e,i)=>(en()&&e.chaptersEn?.[i])||e.chapters[i][1];
  const guideLabel=e=>tr(e.label,e.labelEn||"Illustrated guide");
  const clock=s=>Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0");
  const routes=[
    ["电脑新手","First time on Windows","找文件、解压，启动便携版","Downloads, extraction and setup",["01","02","07","08","09"]],
    ["安卓新手","New to Android","导入标准包，设置渲染器","Import a ZIP and set the renderer",["06","07","08","09"]],
    ["熟悉 MC，第一次进服","Already play Minecraft","直接看账号绑定和登录","Link an account and join",["07","08","09"]],
    ["老玩家","Returning player","原实例更新，按需找回资料","Update or recover your data",["10","10A","10B","10C"]]
  ];
  const topicsEn=["Getting started","Desktop setup","Android setup","Joining and playing","Returning players","Windows and unwanted apps","Installation issues","Connecting and getting help"];
  const problems=[
    ["12","网页下载没完成","ZIP download stopped"],["12A","启动器安装卡住","Launcher stuck"],["11","安全软件拦截","Security alert"],["12B","安卓闪退","Android crash"],["12C","进不了服务器","Cannot connect"],["10A","自动更新失败","Update failed"],["10B","换实例后资料不见了","Data missing"],["13","找不到日志","Find logs"]
  ];
  const actions = new Set(["g-link","g-reset","g-up","g-scale"]);
  const surfaces = new Set(["g-mainlink","g-tool","g-zoom-open","g-dismiss"]);
  const rows = new Set(["g-route","g-step","g-issue","g-entry","g-moment"]);
  const el=(type,cls,text)=>{
    const n=document.createElement(type);
    if(cls)n.className=cls;
    if (type==="button" || type==="a") {
      const role=n.classList.item(0);
      if(actions.has(role))n.classList.add("action-link","site-button-fx");
      if(surfaces.has(role)||rows.has(role))n.classList.add("site-surface-fx");
      if(rows.has(role))n.classList.add("site-row-fx");
    }
    if(text!==undefined)n.textContent=text;
    return n;
  };
  function link(href,title,cls="g-link"){
    const a=el("a",cls,title);
    // Only pre-verified local documents. Links to hosts are handled in mountMedia.
    const u=new URL(href,document.baseURI);
    if(en())u.searchParams.set("lang","en");
    a.href=u.href;
    if(cls==="g-mainlink"){
      const arrow=el("span","g-link-arrow","→");
      arrow.setAttribute("aria-hidden","true");
      a.append(arrow);
    }
    return a;
  }
  function button(cls,doit,t){
    const b=el("button",cls,t);b.type="button";b.addEventListener("click",doit);return b;
  }
  function scrollToBox(e){
    const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
    const h=document.querySelector("header[data-site-header]")?.getBoundingClientRect().height||80;
    const next=Math.max(0,window.scrollY+e.getBoundingClientRect().top-h-18);
    window.scrollTo({top:next,behavior:reduced?"instant":"smooth"});
  }
  let current=home, route=-1, focusSec=0, liveVideo=null;
  function locationState(){
    const [k,w,t]=location.hash.slice(1).split("/");
    current=map.has(k)?k:home;
    route=/^[0-3]$/.test(w)&&routes[Number(w)][4].includes(current)?Number(w):-1;
    focusSec=/^\d+$/.test(t||"")&&Number(t)<map.get(current).duration?Number(t):0;
  }
  function setTopic(k,r=-1,s=0){
    if(!map.has(k))return;
    $("q").value="";search();
    if(!routes[r]?.[4]?.includes(k))r=-1;
    const hash="#"+k+(r!==-1||s?"/"+(r===-1?"-":r):"")+(s?"/"+s:"");
    if(location.hash!==hash)location.hash=hash;
    else scrollToBox(document.querySelector(".g-trail"));
  }
  function jump(k,cls="g-entry",caption,sec=0,r=-1){
    const e=map.get(k);
    const b=button(cls,()=>setTopic(k,r,sec));
    if (b.classList.contains("g-link")) b.classList.add("g-jump-text");
    b.append(el("span","g-id",k),el("span","g-name",caption||name(e)));
    return b;
  }
  function shelf(){
    const zone=$("routes");
    zone.replaceChildren();
    const top=el("div","g-sectionline");
    top.append(el("h2","",tr("从哪里开始","Where to start")));
    zone.append(top);
    routes.forEach(([zh,eng,zhc,enc,steps],i)=>{
      const b=button("g-route",()=>setTopic(steps[0],i));
      const mid=el("span","g-desc");
      mid.append(el("strong","",tr(zh,eng)),el("span","",tr(zhc,enc)));
      b.append(el("span","g-route-num",steps[0]),mid,el("span","g-arrow","→"));
      zone.append(b);
    });
  }
  // Keep actual route buttons alive while switching episodes, including focus.
  // Measure the chosen row, since English text can wrap and change its height.
  function moveRouteMarker(){
    const panel=$("routes");
    const chosen=panel.querySelector('[aria-pressed="true"]');
    if(!chosen || !chosen.offsetHeight)return;
    panel.style.setProperty("--row-y",chosen.offsetTop+"px");
    panel.style.setProperty("--row-h",chosen.offsetHeight+"px");
  }
  function markRoute(){
    $("home").hidden=current===home;
    $("routes").querySelectorAll(".g-route").forEach((b,i)=>{
      b.setAttribute("aria-pressed",String(route===i));
    });
    $("routes").classList.toggle("has-route",route!==-1);
    moveRouteMarker();
  }
  function zoomControl(img,title,mark=null) {
    const b=button("g-zoom-open",()=>{
      const popup=el("dialog","g-lightbox");
      popup.setAttribute("aria-label",title);
      const panel=el("div","g-lightbox-row");
      const close=button("g-dismiss",()=>popup.close(),tr("关闭","Close"));
      const toggle=button("g-scale",()=>{
        const enlarged=pic.classList.toggle("g-natural");
        toggle.textContent=tr(enlarged?"适应屏幕":"查看原图",enlarged?"Fit to screen":"Actual size");
        toggle.setAttribute("aria-pressed",String(enlarged));
        fit.classList.toggle("g-fit-full",enlarged);
        requestAnimationFrame(()=>align(enlarged));
      },tr("查看原图","Actual size"));
      panel.append(el("strong","",title),toggle,close);
      const board=el("div","g-panboard");
      const pic=img.cloneNode(true);pic.removeAttribute("id");pic.loading="eager";
      const fit=el("div","g-fit");
      const target=mark?.cloneNode(true);
      fit.append(pic);if(target)fit.append(target);
      board.append(fit);popup.append(panel,board);
      function align(move=false){
        if(!popup.open||!pic.naturalWidth)return;
        let ratio=Math.min(board.clientWidth/pic.naturalWidth,board.clientHeight/pic.naturalHeight);
        if(fit.classList.contains("g-fit-full"))ratio=1;
        fit.style.width=Math.max(1,Math.floor(pic.naturalWidth*ratio))+"px";
        fit.style.height=Math.max(1,Math.floor(pic.naturalHeight*ratio))+"px";
        if(move){
          const x=target?(target.offsetLeft+target.offsetWidth/2):fit.clientWidth/2;
          const y=target?(target.offsetTop+target.offsetHeight/2):fit.clientHeight/2;
          board.scrollLeft=Math.max(0,x-board.clientWidth/2);
          board.scrollTop=Math.max(0,y-board.clientHeight/2);
        }
      }
      const fitCheck=new ResizeObserver(()=>align());
      pic.addEventListener("load",()=>align(),{once:true});fitCheck.observe(board);
      popup.addEventListener("click",ev=>{if(ev.target===popup)popup.close()});
      popup.addEventListener("close",()=>{fitCheck.disconnect();popup.remove();if(b.isConnected)b.focus({preventScroll:true})},{once:true});
      document.body.append(popup);popup.showModal();align();close.focus({preventScroll:true});
    },tr("放大查看","Enlarge"));
    b.setAttribute("aria-label",tr("放大查看 · ","Enlarge · ")+title);
    return b;
  }
  // On-screen actions are cut at 60 fps. A link opens the exact step in the active lesson.
  const logStart=[7083,7442,7713,8460,9564,9907,10217,11643,12445,12970,13618,13923,14222,14537,14806,15470,15814,16203,16556,17164,18732];
  const keyStart=[8462,8832,9180,9494,9871,10216,11048,15189,15775,16083,16989,17442,17744,18001,18262,18590,18984,19588,19894,20594,20929];
  function seekTo(video,t){
    if(video!==liveVideo||!video?.isConnected)return;
    video.dispatchEvent(new CustomEvent("playstep",{detail:t}));
    scrollToBox($("focus"));
  }
  function androidSteps(controls=false) {
    const frames=controls?keyStart:logStart;
    function corresponding(t){
      if(controls){
        if(t<141||t>=358)return 0;
        if(t>=195&&t<218)return t<206?17:18;
        if(t>=218&&t<253)return t<223?0:t<227?1:t<235?2:t<239?3:t<245?4:5;
      }else{
        if(t<118||t>=322)return 0;
        if(t>=179&&t<194)return t<183?5:6;
      }
      let j=0;while(j+1<frames.length&&Math.floor(frames[j+1]/60)<=t)j++;
      return j;
    }
    const start=corresponding(focusSec);
    const controlCuts=[
      ["gear","打开设置","Settings","退出游戏，回到 Zalith 2 首页，点右上方的齿轮。这次要改手机上的按钮，用的是全局设置。","Return to the Zalith 2 home screen. Use the top-right gear to configure on-screen buttons.",1512,6,76,56],
      ["control","控制管理","Controls","在设置左侧找到「控制管理」。没看到时，手指按住左侧列表往上滑。","Choose Controls on the left. Scroll that side of the settings if you don't see it.",17,674,118,111],
      ["duplicate","复制布局","Duplicate","一整套屏幕按钮叫一个布局。找到有蓝点的那一行，点右侧两张纸的图标。旁边的垃圾桶会删除布局。","A layout is a set of on-screen buttons. Use the two sheets beside the active row with the blue dot. Avoid the bin.",679,288,76,84],
      ["radio","选中副本","Select the copy","复制后出现两行同名布局。点没有蓝点的那一行，让蓝点移到新副本。你手机上的布局可能叫别的名字。","The copy may have the same name. Tap the empty circle beside it so the blue dot moves to the copy.",161,280,261,99],
      ["editor","打开编辑器","Open editor","点右下角的「编辑控制布局」。出现游戏按键后，点正上方三条横线展开菜单。","Tap Edit control layout at the bottom right. When the buttons appear, open the three-line menu at the top centre.",1360,788,210,80],
      ["layer","选择分层","Choose a layer","右边把按键分成几层。选要改的键所在的那层，周围会出现蓝框。这里用 tab 层演示，其他布局可能分法不同。","Select the layer that contains your button. This example uses tab. The selected layer has a blue border.",1073,202,508,106],
      ["move","移动按键","Move a button","收起菜单，按住 E 键拖到手指够得到的位置。只想改位置的话，直接看「保存试用」里的保存步骤。想加语音按钮则再展开顶部菜单。","Close the menu and drag E where your thumb can reach it. To finish here, go to Save and test. To add a voice key, reopen the top menu.",902,651,126,126],
      ["add","添加按钮","Add a button","在刚才选择的层里，点左边「添加按钮」。再点上方三条横线收起菜单，屏幕正中会出现小方块。","With your layer selected, tap Add button. Collapse the menu to find a new square in the middle.",21,95,508,95],
      ["change","按钮设置","Button settings","轻点刚添加的方块，再点下方最左边带齿轮的「设置」。","Tap the new square, then the gear labelled Settings below it.",579,491,138,85],
      ["type","编辑文本","Edit text","先点左边「编辑文本」，再点右边第一行同名的「编辑文本」。","Choose Edit text on the left, then the row with the same name at the top right.",352,26,1005,115],
      ["rename","输入名字","Label the button","清空「默认文本」框里的原字，输入 V，点小窗口右下角「关闭」。这一步只改变显示的文字。","Replace the default text with V and close the small dialog. This changes only the label.",386,387,828,99],
      ["tap","点击事件","Tap actions","点左边「点击事件」，这里决定轻点一下按钮时，游戏会收到什么。","Choose the tap action on the left. It tells the game what the button does.",235,243,102,95],
      ["kbd","选按键","Key","点右上角的「按键」。这样轻点屏幕就相当于按一下键盘。","Open Key at the top right to send a keyboard input from a screen tap.",1017,17,340,82],
      ["trigger","添加键值","Assign a key","点「添加新的触发键值」，选择你想代替的那个键盘按键。","Select Add a trigger key to choose which keyboard key the button will send.",348,102,1008,116],
      ["letter","选 V","Choose V","在 C 和 B 之间点 V。如果你已经改过语音菜单对应的按键，就选自己设置的键。","Select V between C and B. If you remapped voice chat, choose your own menu key.",627,562,86,86],
      ["verify","核对动作","Verify","看到「触发键值」这一行写着 V，才能确认按下去会发出 V。点右下角「关闭」。","Check for V in the trigger row. Close the dialog at the bottom right.",348,223,427,116],
      ["placed","选位置","Position it","拖动 V，留出转视角的空位，避开其他按键。然后点顶部三条横线，在左边的列表往上滑。","Drag V into reach without covering another button. Open the top menu and swipe up in its left column.",933,615,113,114],
      ["exit","保存退出","Save and exit","点「保存并退出」。最下方的「直接退出」可能不会保存刚才的改动。","Use Save and exit. The bottom option can leave the editor without saving.",24,694,491,92],
      ["used","确认布局","Active layout","保留蓝点在刚编辑的副本旁，然后进入游戏。想恢复原布局，回到这里选回去即可。","Keep the blue dot on your edited copy and launch the game. Select the original here to switch back.",168,281,269,98],
      ["ingame","轻点 V","Tap V","进入世界后，点刚才放好的 V。你把按键放在哪里，就在哪里找。","Once in the world, tap V in the position you chose.",937,615,107,110],
      ["voice","看结果","Check the result","出现语音菜单就完成了。默认按住 F1 才会说话。需要这个键时，可以再复制刚才的做法，为新按钮设置 F1。","The voice menu should appear. Hold F1 to talk by default. Add another button assigned to F1 if you need it.",583,359,435,180]
    ];
    const cuts=controls?controlCuts:[
      ["instance","选中游戏","Select the game","找到出错的那一份游戏。点游戏名称旁的齿轮，顶部的齿轮是全局设置。","Find the affected instance and tap the gear beside its name. The top gear is for global settings.",1492,706,85,87],
      ["folder","版本文件夹","Version folder","点「快捷操作」里的「版本文件夹」。即使「运行日志」是灰色的，也可以从这里找文件。","Tap Version folder under Shortcuts. This works even when the log button is greyed out.",164,425,187,61],
      ["hidden","显示隐藏项","Show hidden files","点右上角的三个点，勾选「显示隐藏文件」。如果已经勾选，直接返回文件列表。","Open the three-dot menu at the top right. Select Show hidden files if it is unchecked, then return to the list.",1275,519,309,80],
      ["fatal","找闪退报告","Crash report","如果报错给出了保存位置，先按它找。示例中的 hs_err_pid35201.log 位于版本文件夹。请核对时间，数字会变。没有这份报告时先保留启动器日志。","Follow any path shown in the error. The example uses hs_err_pid35201.log in the version folder. Match the time, not the digits. Keep the launcher log if no report exists.",136,564,480,92],
      ["updates","找更新记录","Update folder","自动更新失败时，打开 .motiquies-update 文件夹。它的名字以一个点开头。","For an update failure, open .motiquies-update. Notice the dot at the start of the name.",136,107,480,92],
      ["pair","选对文件","Which files?","保留 events.log 和 support.log。旧版可能只有其中一份。旁边的 current 记录更新状态，请留在原处。","Keep events.log and support.log. Older versions may have only one. Leave current and the rest of the folder in place.",617,107,967,92],
      ["share","保留副本","Save a copy","依次点文件名，再点「分享」。可用的保存方式取决于手机。先在副本里遮住账号、验证码、令牌和私人路径，再随出错时间和提示截图一起反馈。","Tap each file, then Share. Saving options vary by device. Redact names, codes, tokens and private paths from a copy before sending it with the time and error screenshot.",881,478,168,75],
      ["sidebar","找到启动器","Find Zalith","如果「分享」里没有能保存文件的应用，打开手机系统的「文件」，点左上角的三条横线，向上滑动侧栏，找 Zalith Launcher。这里看不到时，请用上一种方法，别给陌生应用额外权限。","If you can't save from Share, open Android Files. Use the top-left menu and scroll the sidebar to Zalith Launcher. If it is missing, use the first route. No extra file access is needed.",13,802,399,87],
      ["appfiles","进 files","Open files","在 Zalith Launcher 中打开 android_data，然后点 files。路径顶端会显示已经打开的文件夹。","In Zalith Launcher, open android_data, then files. Check the path at the top.",288,270,253,86],
      ["unhide","显示隐藏项","Hidden items","如果还没看到 .minecraft，点右上角三个点，选「显示隐藏的文件」。已经显示时无需再切换。","If .minecraft is missing, open the top-right menu and choose Show hidden files. Skip this if it is already visible.",1284,468,297,69],
      ["mc","游戏目录","Open .minecraft","点新出现的 .minecraft。开头有一个小点，文件夹的其他名字可能和示例不同。","Open .minecraft. Its name starts with a dot. The other folders may differ on your device.",30,269,255,88],
      ["versions","版本列表","Find versions","打开 versions。这里可能有好几份游戏，每一份都叫一个实例。","Open versions. Each folder inside it holds a separate game instance.",1316,269,255,88],
      ["name","核对实例","Match the name","找你刚才在启动器里选的那一份。实例名太长，可以点右边的列表图标查看全名。自动更新通常不会改实例名，按自己的名字找。","Pick the instance you launched. Switch to list view if the names are cut off. An automatic update may leave the instance name unchanged.",1058,357,254,85],
      ["dir","选择日志","Select a log","如果崩溃提示指出报告在此处，找 hs_err_pid 开头的文件。更新失败则打开框里的 .motiquies-update，界面太窄时名称会缩写。","For a crash, check here for hs_err_pid files if the error points here. For an update failure, open the highlighted .motiquies-update folder. Long names may be shortened.",29,269,257,87],
      ["longpress","长按选中","Press and hold","用 events.log 举例。长按文件直到出现勾选标记，再点右上角三个点。闪退报告和 support.log 也可这样复制。留意旁边的垃圾桶，别点错。","Press and hold events.log until a check mark appears. Open the top-right menu, avoiding the bin. The same steps work for support.log and a crash report.",289,269,252,339],
      ["copy","选复制到","Copy to","点「复制到…」。原件还留在游戏里。如果误点「移至」，先返回再选一次。","Choose Copy to… to keep the original in place. If you chose Move to, go back and select Copy to instead.",1286,325,297,70],
      ["download","进下载目录","Downloads","选手机存储里的 Download，也就是「下载」。上一级可能叫「内部存储」，不必和图中的名称一样。","Choose Download or Downloads. Its parent may be called Internal storage on your device.",289,269,252,87],
      ["newfolder","建个文件夹","New folder","点带加号的文件夹。把这次日志单独放好，避免覆盖之前的同名文件。","Tap the folder with a plus sign. This keeps files from separate incidents apart.",1442,37,75,71],
      ["foldername","取好名字","Name it","输入容易认出的文件夹名，例如游戏名和当天日期。点「确定」进入新文件夹。","Enter a name you will recognise, such as the game and today’s date. Tap OK to enter the new folder.",424,402,752,109],
      ["save","点复制","Copy","点下方的「复制」。画面回到原处，原文件依然在，这是正常的。","Tap Copy at the bottom. You will return to the original folder. The file should still be there.",159,829,145,65],
      ["check","检查副本","Verify the copy","再点左上角三条横线，选「下载」，打开刚才的文件夹。核对文件名和时间，先从副本中遮住账号、令牌、验证码和私人路径，只交给负责排查的人。问题解决后可以删除多余副本。","Open the sidebar, Downloads and your new folder. Check the name and time. Redact accounts, tokens, codes and private paths in the copy before sharing it with support. Remove spare copies once the issue is resolved.",20,337,436,113]
    ];
    const area=el("section","g-walk");
    area.append(el("h3","",controls?tr("手机上如何挪动按键、添加 V 键？","Move controls and add V on Android"):tr("安卓上怎么找到日志？","Find logs on Android")));
    const choices=el("nav","g-choice");
    choices.setAttribute("aria-label",tr("选择操作","Choose a task"));
    const labels=controls?[tr("移动按键","Move keys"),tr("添加按钮","Add a button"),tr("保存试用","Save and test")]:[tr("启动器查找","In Zalith 2"),tr("无法保存","Can't save"),tr("复制到下载","Copy to Downloads")];
    labels.forEach((label,i)=>choices.append(button("g-branch",()=>select(i*7),label)));
    const tip=el("p","g-path-tip");
    const hints=controls?[tr("以物品栏的 E 键为例，先留好原来的布局。","Start with a copy of the layout. We’ll move the inventory key E."),tr("先让按钮显示 V，再给它绑定游戏里的按键。","Give it a V label, then assign a key so the game responds."),tr("改完布局要保存。进游戏后点一次 V 核对效果。","Save the layout, enter a world and tap V to verify it.")]:[
      tr("先看出错时间。闪退找崩溃报告，自动更新失败找更新记录。","Match the time first. Choose a crash report or an update log for the problem you saw."),
      tr("换用安卓系统的「文件」。如果已经找到日志，可以直接看「复制到下载目录」。","Use Android Files. If you already found the log, skip ahead to copying it."),
      tr("以 events.log 为例，其他日志也可以这样保存。","This example uses events.log. You can copy other logs the same way.")];
    const tabs=el("div","g-walk-tabs"), view=el("div","g-walk-view"), row=el("div","g-walk-row");
    view.setAttribute("aria-live","polite");
    const count=el("small","g-sub");
    let k=start;
    const prev=button("g-link",()=>select(k-1),tr("← 上一张","← Previous"));
    const next=button("g-link",()=>select(k+1),tr("下一张 →","Next →"));
    row.append(prev,count,next);
    function select(i){
      if(i<0||i>=cuts.length||(i===k&&view.childElementCount))return;
      const group=Math.floor(i/7);
      k=i;
      [...choices.children].forEach((b,j)=>b.setAttribute("aria-pressed",String(j===group)));
      tip.textContent=hints[group];
      const [key,zh,eng,pz,pe,x,y,w,h]=cuts[k],title=tr(zh,eng);
      const wrap=el("div","g-screen g-frame"), img=el("img");
      img.src="assets/guide/zalith-"+key+".webp";
      img.alt=title;img.width=1600;img.height=900;
      const mark=el("span","g-mark");
      mark.setAttribute("aria-hidden","true");
      Object.assign(mark.style,{left:x/16+"%",top:y/9+"%",width:w/16+"%",height:h/9+"%"});
      const zoom=zoomControl(img,title,mark);
      wrap.addEventListener("click",()=>zoom.click());
      wrap.append(img,mark);
      const stack=el("div","g-explain");
      stack.append(el("h3","",title),el("p","",tr(pz,pe)),zoom);
      if(liveVideo){
        const pos=frames[i]/60;
        const show=button("g-link g-replay",()=>seekTo(liveVideo,pos),tr("看这一步","See this step")+" · "+clock(pos));
        stack.append(show);
      }
      view.replaceChildren(wrap,stack);
      for(const [j,b] of [...tabs.children].entries()){
        b.hidden=Math.floor(j/7)!==group;
        b.setAttribute("aria-pressed",String(j===i));
      }
      count.textContent=(k%7+1)+" / 7";
      prev.disabled=i===0;next.disabled=i===cuts.length-1;
      prev.textContent=i%7===0&&i>0?tr("← 上一组","← Previous group"):tr("← 上一张","← Previous");
      next.textContent=controls&&(i===6||i===13)?tr("下一组 →","Next group →"):i===6?tr("无法保存？","Can't save?"):i===13?tr("再复制一份 →","Copy a file →"):tr("下一张 →","Next →");
    }
    cuts.forEach((item,j)=>tabs.append(button("g-tool",()=>select(j),tr(item[1],item[2]))));
    select(k);
    area.append(choices,tip,tabs,view,row);
    area.id="g-android-steps";
    area.addEventListener("lessonstep",e=>select(corresponding(Math.floor(e.detail))));
    return area;
  }
  function mountMedia(zone,e){
    const entry=media[e.k];
    let direct=false,host=null;
    liveVideo=null;
    try {
      if(entry&&entry.url){
        const u=new URL(entry.url);
        if(u.protocol==="https:"&&!u.username&&!u.password){
          direct=entry.kind==="file"; if(direct||entry.kind==="page")host=u.href;
        }
      }
    }catch(_){}
    const wrap=el("div","g-screen"+(e.k===home?" g-cover":""));
    if(direct){
      const video=el("video");video.controls=false;video.playsInline=true;video.preload="none";video.poster=e.art;video.src=host;
      video.setAttribute("aria-label",name(e)+tr(" · 中文视频"," · Video in Chinese"));
      let pending=focusSec>0?(e.chapters.find(([t])=>Math.floor(t)===focusSec)?.[0]??focusSec):null;
      if(pending!==null)video.preload="metadata";
      const retry=el("div","g-media-error");
      retry.setAttribute("role","status");
      const startButton=button("g-start",()=>go(pending??video.currentTime));
      const startText=tr("播放第 "+e.k+" 集","Play episode "+e.k+" in Chinese");
      startButton.setAttribute("aria-label",startText+" · "+name(e));
      const symbol=el("span","g-start-symbol site-play");
      symbol.setAttribute("aria-hidden","true");
      startButton.append(symbol,el("span","g-number",tr("第 "+e.k+" 集", "Episode "+e.k)+"  /  "+clock(Math.round(e.duration))));
      const reveal=()=>{
        const keyboard=document.activeElement===startButton||retry.contains(document.activeElement);
        startButton.remove();
        video.controls=true;
        if(keyboard)video.focus({preventScroll:true});
      };
      video.addEventListener("play",reveal,{once:true});
      const go=t=>{
        if(video!==liveVideo||!video.isConnected)return;
        reveal();
        pending=t;
        if(video.error||video.hidden){
          retry.remove();
          video.hidden=false;
          video.load();
        }
        if(video.readyState!==0){video.currentTime=pending;pending=null;}
        // Only a tap on a chapter or retry button starts playback.
        video.play().catch(()=>{ /* Native controls remain available when play is restricted. */ });
      };
      const external=el("a","g-link",tr("单独打开视频","Open separately"));
      external.href=host;external.rel="noopener noreferrer";external.target="_blank";
      retry.append(el("p","",tr("视频暂时打不开。下方的图文步骤仍可查看。","Video unavailable. You can still use the guide below.")),
        button("g-link",()=>go(pending??0),tr("重试","Retry")),external);
      video.addEventListener("loadedmetadata",()=>{
        if(video===liveVideo&&pending!==null){video.currentTime=pending;pending=null;}
      });
      video.addEventListener("playstep",event=>go(event.detail));
      video.addEventListener("error",()=>{
        if(video!==liveVideo||!video.isConnected)return;
        pending??=video.currentTime||0;
        startButton.remove();
        video.hidden=true;
        wrap.append(retry);
      });
      liveVideo=video;wrap.append(video,startButton);
    }else{
      const img=el("img");img.src=e.art;img.alt=e.k===home?"Motiquies":tr("图文示例 · ","Guide preview · ")+name(e);
      wrap.append(img);
      if(e.k!==home)wrap.append(zoomControl(img,name(e)));
      if(host){
        const a=el("a","g-watch",tr("打开视频","Watch video"));
        a.href=host;a.rel="noopener noreferrer";a.target="_blank";wrap.append(a);
      }else{
        const tag=el("span","g-caption",e.k===home?tr("第 00 集  ·  总路线图","00  ·  Overview"):tr("图文示例","Illustration"));
        wrap.append(tag);
      }
    }
    zone.append(wrap);
  }
  function nextLinks(e){
    const row=el("div","g-related site-actions");
    const src=en()&&["01","02"].includes(e.k)?"help/launcher-import.html#prism-title":e.link;
    row.append(link(src,src.includes("prism")?"Prism setup":guideLabel(e),"g-mainlink"));
    if(["13","12B","10A"].includes(e.k)){
      if(e.k!=="12B")row.append(link("help/asking-for-help.html#android-crash-report",tr("安卓崩溃报告","Android crash report")));
      if(e.k!=="10A")row.append(link("help/asking-for-help.html#updater-logs",tr("更新失败日志","Update logs")));
    }else if(["02","04","03","06","10"].includes(e.k)){
      row.append(link("server-download.html#release",tr("下载整合包","Download pack")));
    }else if(e.k!=="01A")row.append(jump("13","g-link",tr("遇到问题","Get help")));
    return row;
  }
  function focus(){
    const e=map.get(current),panel=$("focus");
    // Only the still poster sits under the wipe. Never attach a second player.
    const prior=panel.querySelector(".g-start") && liveVideo?.poster;
    if(liveVideo){liveVideo.pause();liveVideo.removeAttribute("src");liveVideo.load();}
    panel.replaceChildren();mountMedia(panel,e);
    if(prior && panel.querySelector(".g-start") && !matchMedia("(prefers-reduced-motion: reduce)").matches){
      const backdrop=el("img","g-prior-poster");
      backdrop.alt="";backdrop.src=prior;
      panel.prepend(backdrop);
      const clear=()=>backdrop.remove();
      backdrop.addEventListener("animationend",clear,{once:true});
      backdrop.addEventListener("animationcancel",clear,{once:true});
    }
    const row=$("progress");
    row.hidden=route===-1;
    const key=route+"-"+document.documentElement.dataset.siteLang;
    if(row.dataset.route!==key){
      row.replaceChildren();
      row.dataset.route=key;
    }
    if(route!==-1 && !row.firstElementChild){
      const [, , , ,steps]=routes[route];
      const flow=el("nav","g-chain");
      flow.setAttribute("aria-label",tr("观看路线","Route"));
      for(const k of steps){
        const b=jump(k,"g-step",null,0,route);
        b.setAttribute("aria-label",k+" · "+name(map.get(k)));
        b.dataset.lesson=k;
        flow.append(b);
      }
      row.append(flow);
    }
    for(const step of row.querySelectorAll(".g-step")){
      if(step.dataset.lesson===current)step.setAttribute("aria-current","step");
      else step.removeAttribute("aria-current");
    }
    const stage=$("steps");
    stage.replaceChildren();
    if(current===home){
      const tips=el("div","g-short");
      const h=el("div");h.append(el("strong","",tr("已经有启动器？","Already have a launcher?")),el("p","",tr("选你正在用的那个，直接看导入方法。","Go straight to the relevant import steps.")));
      const n=el("nav","g-related site-actions");
      if(en())n.append(link("help/launcher-import.html#prism-title","Prism","g-mainlink"));
      n.append(jump("03","g-link","PCL2"),jump("04","g-link","HMCL"),
        link("help/launcher-import.html#bakaxl-title",tr("BakaXL 导入","BakaXL import"),"g-mainlink"),
        jump("06","g-link","Zalith 2"));
      tips.append(h,n);stage.append(tips);if(!liveVideo&&!media[home])return;
    }
    const box=el("div","g-note");
    const blurb=el("div","g-blurb");
    blurb.append(el("div","g-eyebrow",tr("第 "+e.k+" 集","Lesson "+e.k+" · Video in Chinese")+"　/　"+clock(e.duration)),el("h2","",name(e)),el("p","",tr(e.desc,e.descEn)),nextLinks(e));
    if(route===3)blurb.append(el("p","g-tip",tr("已经能进服、资料也齐全，就可以开始玩了。后面的内容按需查看。","If the game works and your data is there, you can stop here.")));
    if(["13","12B","10A"].includes(e.k)){
      blurb.append(logTips());
      if(e.k!=="13")blurb.append(jump("13","g-link",e.k==="10A"?tr("在安卓上找更新日志","Find update logs on Android"):tr("在安卓上找闪退报告","Find Android crash reports"),e.k==="10A"?159:118));
    }
    const chap=el("div","g-chapters");
    const heading=el("div","g-sectionline");
    const count=e.chapters.length;
    heading.append(el("h3","",tr("本集章节","Chapters")),
      el("span","g-sub",tr("共 "+count+" 章",count+(count===1?" chapter":" chapters"))));
    chap.append(heading);
    const list=el("ol","g-times");
    let selected;
    const pick=line=>{
      if(line===selected)return;
      if(selected){selected.classList.remove("is-cue");selected.removeAttribute("aria-current");}
      line.classList.add("is-cue");line.setAttribute("aria-current","time");
      selected=line;
    };
    e.chapters.forEach(([t],i)=>{
      const hot=focusSec>=Math.floor(t)&&(i===e.chapters.length-1||focusSec<Math.floor(e.chapters[i+1][0]));
      const li=el("li");
      const originalVideo=liveVideo;
      const line=originalVideo?button("g-moment",()=>{
        if(!originalVideo.isConnected){scrollToBox(panel);return;}
        seekTo(originalVideo,t);
        pick(line);
        $("android-steps")?.dispatchEvent(new CustomEvent("lessonstep",{detail:t}));
      }):el("div","g-moment");
      line.append(el("time","",clock(t)),el("span","",chapterName(e,i)));
      if(hot&&(focusSec||i===0))pick(line);
      li.append(line);list.append(li);
    });
    if(liveVideo){
      const own=liveVideo;
      const lines=[...list.querySelectorAll(".g-moment")];
      const tick=()=>{
        if(own!==liveVideo||!own.isConnected||own.readyState===0)return;
        const j=e.chapters.findIndex(([v])=>v>own.currentTime+.001);
        const next=lines[j<0?lines.length-1:Math.max(0,j-1)];
        if(!next||next===selected)return;
        pick(next);
        if(!list.matches(":hover,:focus-within")&&(next.offsetTop<list.scrollTop||next.offsetTop+next.offsetHeight>list.scrollTop+list.clientHeight))list.scrollTop=Math.max(0,next.offsetTop-28);
      };
      own.addEventListener("timeupdate",tick);
      own.addEventListener("seeked",tick);
    }
    chap.append(list);
    if(!liveVideo)chap.append(el("small","g-sub",tr("时码供对照，操作步骤可先看图文。","Use timestamps for reference, or read the illustrated steps.")));
    box.append(blurb,chap);stage.append(box);
    if(selected)list.scrollTop=Math.max(0,selected.offsetTop-28);
    if(e.k==="08"){
      const android=androidSteps(true);
      const open=button("g-link",()=>{scrollToBox(android);android.querySelector(".g-branch[aria-pressed=true]")?.focus({preventScroll:true})},tr("安卓按键操作图解 ↓","Android button guide ↓"));
      blurb.append(open);stage.append(android);
    }
    if(e.k==="13"){
      const android=androidSteps();
      const open=button("g-link",()=>{scrollToBox(android);android.querySelector(".g-branch[aria-pressed=true]")?.focus({preventScroll:true})},tr("按图找安卓日志 ↓","Follow Android screenshots ↓"));
      blurb.append(open);stage.append(android);
    }
    if(e.related.length){
      const more=el("div","g-related site-actions");
      more.append(el("strong","",tr("相关问题","Related")));
      for(const k of e.related.slice(0,4))more.append(jump(k,"g-link"));
      stage.append(more);
    }
  }
  function logTips(){
    const l=el("aside","g-help");
    l.append(el("strong","",tr("先保留出错时的文件","Save the files from that session")),
      el("p","",tr("安卓闪退　先保存启动器日志。若提示生成 hs_err_pid数字.log，按报告给出的路径和时间找。","Android crash · Keep the launcher log. If a JVM report is listed, follow its path and time.")),
      el("p","",tr("自动更新失败　打开出错实例的 .motiquies-update 文件夹，找 events.log 和 support.log。缺一份就先保留现有的。","Update failure · In the failed instance, look for events.log and support.log in .motiquies-update. Keep whichever files exist.")),
      el("p","",tr("发送前先在副本里遮住账号、令牌、验证码和私人路径。","Remove account details, tokens, codes and private paths from a copy before sharing.")));
    return l;
  }
  function lower(){
    const issues=$("problems"),all=$("directory");issues.replaceChildren();all.replaceChildren();
    issues.append(el("h2","",tr("卡在哪一步？","What went wrong?")));
    const issueRow=el("div","g-issues");
    issueRow.dataset.siteReveal="";
    issueRow.dataset.siteLift="";
    for(const [k,z,e] of problems)issueRow.append(jump(k,"g-issue",tr(z,e)));
    issues.append(issueRow);
    const lab=el("div","g-practice");
    const copy=el("div"),cleanup=map.get("01A");
    copy.append(el("h3","",tr("01A · 哪个软件在弹窗？","01A · Which app opened that pop-up?")),
      el("p","",tr("看实拍图解，辨认软件、查找弹窗来源，也可以做 6 道下载来源自测题。准星只在网页示例中模拟定位，不能检测本机。","Follow the screenshots to identify apps and try a six-question download quiz. The crosshair works only on the sample images and can’t inspect your PC.")));
    lab.append(copy,link(cleanup.link,guideLabel(cleanup),"g-mainlink"));
    issues.append(lab);
    const head=el("div","g-sectionline");
    head.append(el("h2","",tr("全部分集","All lessons")),el("span","g-sub",tr("共 "+map.size+" 集",map.size+" lessons in Chinese")));all.append(head);
    const grid=el("div","g-grid");
    grid.dataset.siteReveal="";
    data.groups.forEach(([z,ks],i)=>{
      const item=el("section","g-topic");
      item.append(el("h3","",tr(z,topicsEn[i])));
      for(const k of ks){
        const entry=jump(k);
        entry.append(el("time","",clock(map.get(k).duration)));
        item.append(entry);
      }
      grid.append(item);
    });
    all.append(grid,button("g-up",()=>{setTopic(home);scrollToBox(document.getElementById("top"));},tr("回到总览 ↑","Overview ↑")));
  }
  const fold=s=>s.normalize("NFKC").toLowerCase().replace(/[’‘]/g,"'").replace(/[‐‑–—]/g,"-");
  const searchIndex=data.episodes.map(e=>({
    e,
    meta:fold([e.k,e.name,e.en,e.tags,e.desc,e.descEn].join(" ")),
    titles:e.chapters.map(([,zh],i)=>[fold(zh),fold(e.chaptersEn?.[i]||"")])
  }));
  function search(){
    const q=fold($("q").value.trim()),result=$("results");
    result.replaceChildren();result.hidden=!q;
    if(!q)return;
    const words=q.split(/\s+/).filter(Boolean);
    const matches=s=>words.every(w=>s.includes(w));
    const found=[];
    const logs=/hs[_ -]?err|hrr|support\.log|events\.log|motiquies-update/.test(q);
    for(const {e,meta,titles} of searchIndex){
      // Match both languages, but always render the chapter in the current language.
      const exact=titles.findIndex(pair=>pair.includes(q));
      let i=exact;
      if(i<0&&e.k==="13"&&logs){
        const term=/support/.test(q)?"support.log":/events/.test(q)?"events.log":/motiquies/.test(q)?".motiquies-update":"hs_err_pid";
        i=titles.findIndex(([zh])=>zh.includes(term));
      }
      if(i<0){
        // For a mixed query such as "01A 卸载 360 ZIP", prefer the chapter
        // matching the most words directly over any earlier mention of ZIP.
        let best=0;
        titles.forEach((pair,j)=>{
          const text=pair.join(" ");
          if(!matches(meta+" "+text))return;
          const hits=words.filter(w=>text.includes(w)).length;
          if(hits>best){i=j;best=hits;}
        });
        if(i<0&&!matches(meta))continue;
      }
      const time=i<0?0:e.chapters[i][0];
      const line=jump(e.k,"g-entry",name(e),Math.floor(time));
      if(i>=0)line.append(el("small","",clock(time)+" · "+chapterName(e,i)));
      found.push([e.k==="13"&&logs?-1:e.k.toLowerCase()===q?0:exact>=0?1:matches(fold(name(e)))?2:3,line]);
    }
    const bar=el("div","g-sectionline");
    const count=el("strong","",tr(found.length?"找到 "+found.length+" 集":"没有找到这一项，试试「更新」「绑定」或「安卓」。",found.length?found.length+(found.length===1?" result":" results"):"Try “install”, “logs” or “Android”."));
    count.setAttribute("role","status");
    bar.append(count,button("g-reset",()=>{$("q").value="";search();$("q").focus();},tr("清空搜索","Clear")));
    result.append(bar,...found.sort((a,b)=>a[0]-b[0]).map(i=>i[1]));
  }
  function sync(shouldScroll=true){
    const previousRoute=route;
    const hadStepFocus=document.activeElement?.matches(".g-step");
    const hadRouteFocus=document.activeElement?.matches(".g-route");
    locationState();
    markRoute();
    focus();
    if(shouldScroll && hadStepFocus && route===previousRoute){
      $("progress").querySelector('[aria-current="step"]')?.focus({preventScroll:true});
    }
    if(shouldScroll && !$("routes").offsetHeight && hadRouteFocus){
      $("home").focus({preventScroll:true});
    }
    if(shouldScroll){
      const trail=document.querySelector(".g-trail");
      const bar=document.querySelector("header[data-site-header]");
      const visible=trail.getBoundingClientRect().top >= (bar?.getBoundingClientRect().bottom || 0)
        && $("progress").getBoundingClientRect().bottom <= innerHeight-12;
      // Keep the selected target under the pointer when the whole deck already fits.
      if(!visible || !$("routes").offsetHeight || !(hadRouteFocus || hadStepFocus))scrollToBox(trail);
    }
  }
  function init(){
    $("home").textContent=tr("回到总览","Overview");
    $("home").onclick=()=>setTopic(home);
    $("all").textContent=tr("全部选集","All lessons");
    $("find").textContent=tr("问题排查","Troubleshooting");
    $("q").placeholder=tr("搜索章节、报错或集号","Search chapters or lessons");
    for(const [id,t] of [["all","directory"],["find","problems"]])$(id).onclick=()=>{$(t).focus({preventScroll:true});scrollToBox($(t));};
    shelf();lower();sync(false);search();
  }
  if("ResizeObserver" in window){
    const routeSizes=new ResizeObserver(moveRouteMarker);
    routeSizes.observe($("routes"));
    document.addEventListener("motiquies:languagechange",()=>requestAnimationFrame(moveRouteMarker));
  }else window.addEventListener("resize",moveRouteMarker);
  $("q").addEventListener("input",search);
  $("q").addEventListener("keydown",e=>{
    if(e.key==="Enter")$("results").querySelector(".g-entry")?.click();
    if(e.key==="Escape"){$("q").value="";search();}
  });
  window.addEventListener("hashchange",()=>sync());
  document.addEventListener("motiquies:languagechange",init);
  init();
})();
