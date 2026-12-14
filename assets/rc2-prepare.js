(() => {
  const file = 'DnDesires-1.21.1-2.3a-BETA.jar';
  const sha256 = 'd3f7f2384e8327c81671f2d48df15a0bba98ef04b727a430079cfc9145a7a379';
  const sources = [
    ['Modrinth', 'https://cdn.modrinth.com/data/JmybsfWs/versions/bqMxf6Ua/' + file],
    ['CurseForge', 'https://mediafilez.forgecdn.net/files/8037/481/' + file]
  ];

  const english=()=>document.documentElement.dataset.siteLang === 'en';
  const modSize=1249099;
  let verifiedMod;
  async function checkMod(data) {
    if (data.size!==modSize) throw Error('size');
    const digest=await crypto.subtle.digest('SHA-256',await data.arrayBuffer());
    if (Array.from(new Uint8Array(digest), b=>b.toString(16).padStart(2,'0')).join('')!==sha256) throw Error('checksum');
    return verifiedMod=data;
  }
  async function verified(url,name,status) {
    const controller = new AbortController();
    let timer;
    const reset=()=>{clearTimeout(timer);timer=setTimeout(()=>controller.abort(),16000);};
    const label=document.createElement('span');
    const bar=document.createElement('progress');
    bar.max=modSize;
    bar.style.cssText='display:block;width:100%;height:0.65rem;accent-color:#07868d;margin:0.45rem 0;';
    bar.setAttribute('aria-label',english()?'Mod download':'模组下载进度');
    status.replaceChildren(label,bar);
    function update(n){
      bar.value=n;
      label.textContent=(english()?'1/2 · Dreams & Desires':'1/2 · 梦想与欲望')+' · '+name+' · '+Math.floor(100*n/modSize)+'%';
    }
    update(0);
    reset();
    try {
      const res = await fetch(url, { signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
      if (!res.ok || !res.body || !res.url.startsWith('https:')) throw Error('Network');
      const reader=res.body.getReader(),parts=[];
      let n=0;
      while (true) {
        const {done,value}=await reader.read();
        if(done) break;
        n+=value.length;
        if(n>modSize) throw Error('size');
        if(value.length){parts.push(value);reset();update(n);}
      }
      return await checkMod(new Blob(parts));
    } finally {
      clearTimeout(timer);
      controller.abort();
    }
  }

  function offerLocal(status,link){
    const info=document.createElement('span'),actions=document.createElement('span');
    info.textContent=english()?'Automatic download failed. Download the original JAR below, then choose it here to continue. The file stays on your device.':'未能自动取得模组。请从下方任选一个来源下载原版 JAR，再选择文件继续。仅在本机校验，不会上传。';
    actions.className='download-primary-actions';
    for(const [name,url] of [...sources].reverse()){
      const a=document.createElement('a');
      a.href=url;a.className='action-link';a.rel='noreferrer';a.target='_blank';
      a.textContent=name+' · JAR';
      actions.append(a);
    }
    const pick=document.createElement('input'),button=document.createElement('button');
    pick.type='file';pick.hidden=true;
    button.className='action-link';button.type='button';
    button.textContent=english()?'Choose downloaded JAR':'选择已下载的 JAR';
    button.onclick=()=>pick.click();
    pick.onchange=async()=>{
      if(!pick.files.length || active) return;
      const selected=pick.files[0];
      pick.value='';
      try {
        await checkMod(new Blob([selected.size===modSize?await selected.arrayBuffer():'']));
      } catch {
        info.textContent=english()?'Wrong file. Choose the original '+file:'校验失败，请选择作者发布的 '+file;
        return;
      }
      if(!active)link.click();
    };
    actions.append(pick,button);
    status.replaceChildren(info,actions);
  }

const packs = {
 "standard": {
  "name": "Motiquies-3.4.0-RC3-CurseForge.zip",
  "length": 738575761,
  "chunks": [
   "2dfa181bd0331c01841f49798ed5f11b933b35e83ea8b930a01926f49ac04eaa",
   "02972fc1355e0f5d146f5894e727fd456d17324d936c22137878e5206e7de78c",
   "713aa558c95386b54d95127e12a822c8645788f8c1381399956735f3b3dedd17",
   "86ccae6298ec9175f32bf6830c855df8b64024c224b1d176a6b1d114daacacd4",
   "de35d6fca970190f5d9639029bee0f52d81496908604771cb8e01edfd472ba0a",
   "40c3c4e10dd6d2ed9396646e8355f2f6182315888792e85145e09afca48f976b",
   "89810013b6cbb581f9d8d9f514892099ee0085a70409903b745ad3a3f4ea88e8",
   "18ac313028e797c6ccd66bce4ac488bd652c8dbe968cfce19bd7405b24fae9f7",
   "7fc22fb98a59e3dd9db81b9a64615040d215236a4c77cfc722d4d2de8f24559d",
   "24d5cd8a2c4586f2e66483e2b2e3d1ad76f7e224c08ca1d567a83b523d9841d1",
   "20c75351c4417873c4df627c780ab92b028329ca016fceed45d0e31708199bd2",
   "943f1db2cf09396a3561dfea02383ba100e856664ddb49b360948e99bad854e3",
   "12de91102c6448125a4feec8eb65ad8dec5cffdcd534bb3abf2fb8b45022a8a6",
   "54c8b740529c37e2a8bd9dbe62e972873e63ae1e1728afe49e7647cbe76dd107",
   "631c3a5ce4d373168c4cdc189421d26bd33fddc4011e79b4ad36481caa65f19f",
   "080002171ee659ac509881e95f062a80ee4cf5945ee1ec6cea99f8bc87d69db1",
   "92c32a31197d739bb55a702a66a42b1bc81447c97755f513430b7d1a1a8e20a3",
   "9b13a0991633d2c857ab767a3b3dc181002ee420e2956439564a9156f538fd47",
   "35ca8469c3956933d646802b842755cb8e865ea78182e4841c0ddb92fbc61ec8",
   "7b89d392b14a1ef28f09847faab4fd7e23c07824e0d93114cc456e576f0018bf",
   "3a2a91e736a593e5ea87dbb5d7f9b3bcafc4d01854858dc51b34526155822595",
   "2d1f83fcb4699db958423018077d03d119b3fc6bbfdfd49fa8b25db1ad462563",
   "b68bbf3801238df313e62d37226e3c4edfd57e6b05e345c88e3af282f7d3dcdc",
   "a4f59f863e7def45c126a8952877de80f99fc10f22b34254f57493fb4cb303cd",
   "061ae3f8c01608cdd4b477b20007959fb04e0795cb7cd2af0f554f84df1d27b8",
   "89f59d43d55da583507bd311df9f6979aedfb67b8bdff59091be855f48fb2e9c",
   "34bc6b443c6f5214389ed5f283c9461c202c120bbf63555adee91b5763c0574d",
   "13b4a774610dabc4e601342e521247f72e67045f1cbbb659980011ae8ac50bbb",
   "4b5d52cd012fe41a5bb58d9da080f36c25420dd5e58108eb5c9328f8d9399ca0",
   "a89704c183097d2b5aa03aa29a599f8acd5249542c44cd3719313c3caddaf966",
   "3b305148657d6200e46a78bf3c345d0000e9f7ecb470ac583260449e84bdb4ed",
   "6f2212b6abab6e8a9d5298a5a627b75e182a346bcf15dbaccdebf80685fd44f8",
   "8390fb63568cc577292ccefc9a1258b773ec1de9698d0ad504e7e2ea9c67d701",
   "9939e4294a6423979e6a93af2f2ad5d80bdbc4fc12c08bc2fd440948a95ba522",
   "d7138f7dcfe316bb7821c3b4ac599aefefac403030db84692e5cf378031d281f",
   "484c405caecb6de976ef3348d00b5b6bc91146cd5c69c00cf87cc6a116c8c906",
   "9449dd3e96840d27a478f540ec5a09604086a047e851d2b7a2b1d663628455d2",
   "8b6bbd75a2a0a3f35975403376ab7b2d0ac8a8f98f39918fae7077d190dad073",
   "1c633af2155f4246dd21e442c7f88acc44483fc2beadee06b3ae95079b2c0469",
   "cf358b6255f96bea1bf79da2f78abc1d4bacab2e0bdefdf6287a11327ca78207",
   "e21449b371e023022fe95de2e54564787c15d8b371014985f3b9558748960c9f",
   "00007b754046c99279923b37049da194d6d942fd5c65ebfb0e4e6d400f61933a",
   "ae6b10d038e84e54804b25cc0e2fcfe6cb56bb05611d2e82ea105d2edcf51978",
   "829c7f257f29324eff12137badeeff75345591b096fbf1c493c39f49bc613417",
   "25a4f63f7faf7b5c0daa28a31909a3e5110692c275ed6cf8ace653f86f3998de",
   "2e26893e9733cb9d5633d768c11e0177e1e724f89ab59489273c150235022af8",
   "117b47d6bcca79c8b33e73eb7c010329c92f2c769e2b5faa124a94d342def1d3",
   "d55458ccdc93fe95dabd998592afb80f1a835c24dd86dbd7809f78b46701a586",
   "a9b87be565fedd6d5291673d5a91db847f7e32a869d080b6a6fb0ee2992bb7e5",
   "581e56c5cf4c16befa3501781f20a5a56242e5a37fcaab141dc00c8a3ed75acb",
   "420061aefe1546b232e71492a63961791747ba7ba9eff579c8d433c05c85f4e3",
   "24345a65c2ba59e6e50543af6b24485aa68f006b3cadb2da3ad8551f9d8095d5",
   "06b28c4bb84afcf8dd56654790c5471d77448e5a7a9d82f8b5bb085d608a2736",
   "ac203d8c16a7e7e4fec26b534b7d8b8189228b768f47360965464a1830eddab0",
   "8de477b610550ca0d11c49b82665e8f9bf78bc50c2e4b4264323e96e3d46259c",
   "cc9f2578a88056911237df883cefa57f56212f79cc2a4084ec72d00fb401f16b",
   "a337bc4a37c7b944de89456b4224c295cf619a24fa8d40b8909bc428f252c120",
   "3aca92daca74e2ce0a93ca6364add5aab0bbe29c313a60b6dc7d4b38578f6cde",
   "1d389ea1500cdd62e60cd7f3fbf1d7b14cb7535851bdd9b6f4fb04790cb54d73",
   "bfd58636126f9cb95c2304518689c8e20ee89bedc78e37890405a3702ad5badc",
   "edafd7939dcc8dc88971689c917c2df62cbc205f0354c91cdf4e0da4136462a8",
   "9837c1e503af44412228fb77800082ffa4a9b3dda146be48a4ab58635c002299",
   "6abbc3ac7fad523738e7463c468454e358a293d4291918b4cbcb3d3a3e125660",
   "e78117559172f76ae31bc878843520a88357d5fad0434dfe2b414f22614a1e4e",
   "1e82ef219314a0bbac3765e59ba050c55229d0f1959255ceda099dcf5054e75d",
   "c24a37c4685ea6a81ae4f1512b20b054aa6673da509ca4aa518d7e573477cf2d",
   "5936af5661269984c72ac5d0853808ce7eb86ada5a40d89ddce7df57c0a3654c",
   "925b07a62490e63b5b62f0798173bee2e51d662cf8363aca73fc3a34d64690fa",
   "e6a2261eb236f217ece4ab09db8f199fc6c1decdb46c48a41bc203e5cdce2c9c",
   "0645c27d47bdcb71336bc125f9aa376078be974fa9006c04712a0d7efb9a2fe1",
   "d622a6101b991df29a494944246840e42a76d0e98a5a15a8546fe29324a34667",
   "880fd42e143bfa0e9319d566e0a082dc16cadffce615d1adb6950da44f168e14",
   "6462e44e8cc0ad832387c684c5adcf90dc32c44f984e1d6609f98ee96a2de39a",
   "52b406a6d40e393dbe6f6ceeead14a6dd93f2548bc1bd9f63f9ae947eddca93a",
   "9713b3d500a4e3bd18519c9de41e5bfb90b6a863cef1e9ad591d4db27aa746f4",
   "b22285a45c449302045162e775ba22bd699080dfa2e9c451d66c705555231c21",
   "f0129827cc9b3c6969eb23a85f01a35b437908ef07163bdd335ed630659ee77f",
   "55f4fae5b27ba3dfcd7981a7f428ea85204d61888d953e78246f1d817baa6597",
   "e52f8d8d5dfc45803a855b8efdaadca0aaea8405fcb9908edda88bfaa293aa8f",
   "167022853247ebe4f399976089bcb96bb3aa13fe71f2ea8fc83ecfb8f3fdd35e",
   "3566ac003756e364f5a2c25a55e71fc7faecc8c2dcc6867c7244d1eb4e5fbf02",
   "efb7cd90cde21754df437569dbc16aab780f50e1062327cfe0f8d3aa62233183",
   "fc60f95b177cf4808e95cfba6c3a0fdbaaa35a4e2eab6f760192330fb67a1dad",
   "f805a531e4eea1020c8b462796fdf0ad55a9d65d7aa8a0c70167facd0b6e055a",
   "50b92b1ef41d469ff5b45ffc503eb5f5c881dbefd81ac1390a72b213ee8415da",
   "bce5d68c9ad76079c6360123bfa0415fb13ccd59c44d66e484e11545a71c880c",
   "0f6428561069e427da8c98e7d3caec1de947a6be5ece5a2ab4e3585d351ccdd5",
   "0ce4f7be238541ca54dc5408c488983c35d05e33a3ff951a856a0ef91e414197",
   "6095f8f6c557fbeaef6fa33042e24bc893ae87fb9b7e4d609dd2f55e95d84e8a"
  ],
  "start": 735765037,
  "raw": 735765080,
  "end": 735765321,
  "cd": 737959353,
  "entry": "manifest.json",
  "manifest": "{\n  \"author\": \"Motiquies\",\n  \"files\": [],\n  \"manifestType\": \"minecraftModpack\",\n  \"manifestVersion\": 1,\n  \"minecraft\": {\n    \"modLoaders\": [\n      {\n        \"id\": \"neoforge-21.1.248\",\n        \"primary\": true\n      }\n    ],\n    \"version\": \"1.21.1\"\n  },\n  \"name\": \"Motiquies 3.4.0-RC3\",\n  \"overrides\": \"overrides\",\n  \"version\": \"3.4.0-RC3\"\n}",
  "add": [
   [
    "manifest.json",
    339,
    1821510917
   ],
   [
    "overrides/mods/DnDesires-1.21.1-2.3a-BETA.jar",
    1249099,
    623692064
   ]
  ],
  "hash": "f3aac5dec40b9f314b6ac512ecdd3447668cc3c5a27ee43d1808bc9a26562422",
  "outSize": 739825124
 },
 "portable": {
  "name": "Motiquies-3.4.0-RC3-PCL2-portable.zip",
  "length": 753844852,
  "chunks": [
   "31cb9de76444cf6909dfe90a07b7debd7cfb37ed60264ee66ae7ab66e1ef5af9",
   "8baddafba3408a62c4414beeba4ae4e45154c8e08ce82d247e695ffc6a907850",
   "b730bece2938927c0c073dacdf1ed004fcf15c798637cf9bda422bdc613a4252",
   "57c2be8a5224dfca59944c97a0fa270755aa1e2d28d772e711221f24007f70eb",
   "12c62bf25cde3cb9fc43b2b97524740cefe1ab835ce754770a2dd082985d88db",
   "ba23d98eccc2a92517a6b4feffe27eb8593376046448d0b8937bafa92d6e4220",
   "37c29a1afd52d28f7b3bccfd81acb55eee2fce939b134bfc713eec6ed39f1274",
   "70852616f7f456d0b9ac8e8f13d5df23cc82d2929ac7a816a929d865da77fb89",
   "cad663dd2a78f547e7df97e111145156be3a76eae2e4c7537ea2716b50fa7b55",
   "81eb20b8ae3bb3248adf45a4a57183663c5e48fb92977fae131d1e79fef0ec8f",
   "f49eda2e61fd3e78d8fe55bd9bc5f56d1ff8d5f074a80a65f24183d8b15f6299",
   "5f2e0da2f286ee4c9316f58f81e18c30637fd7f9ee494e96825b6139e1d561db",
   "6d7f4d84282206366fabd104c5d81e5f59f4402bbf0353ed36b6be713fd7904e",
   "f68f06f67f842f89bb3ad9e33ec51c3587011541fa9499fbdbc15f9dfaac6431",
   "33c20c731e9f3e23f5f17394ea949f49d94288173d4a51d70759630d43d83706",
   "7ccbffa97b682f8ac9ec03980aae4442f8f0db667bba87f3b8e1de3004abd846",
   "19d797445b39b8499e07619c99f3685b1808aed15e49870d50450c68d5a3f50e",
   "7ee1fe1a32d152d5d8dde4dea41099e326c59926c2995963f64c401bc1933920",
   "7916aa51d42f4a0648ff1f760a71dcc08933532aa5e2e692694a834b9c856b99",
   "e426fea2e0b0485a5c2c1185450038146ea47e374df982008884eb98cdabf717",
   "a421bf7045047a9ed2b0cecfc47e86b20d34f9709a52cb1c9f72c1b3aff9b02f",
   "513359d8f51b8114ef3204091d13f837967bf143910a3f410c319564a92f5a2d",
   "c9ee7a386032c5335209b020079e5940965155e9fac077311f33281b1014276b",
   "99009c71d41b8a0f54ce0b5eb257d450765d79db781ad71deac8b29469066d9e",
   "03b5c493e1f7e776081bab211c2f53221d602c16bfe1cbae02a3432aba1d9491",
   "4e21b22434ccc871064d2af570d7e276c54c2e5325573f84526c5f7bdc68c834",
   "2cf2acac23128cd09aa29caac7ddae245ac36a01e6efa61ba3ca902d472288d9",
   "630736e59c4f66c244eb64ab38b7608920a04cbc080e7c5db9e4dbfea5381507",
   "c16f8d1a90de4dd636efb13afd34955c977400d1645b873868be4830c78ffdd8",
   "34131400354b5cbd6b795d27469dfcbc8bcf473e87118da4da2f2d3193ce5e65",
   "113d6404225a3b30d6c1240e22671207e3d966dc68b6e08a88928295df4ba3ca",
   "e0901396cca38e08de04a7b0486f55b8e6c8c769c40129d2b161468f4e8b8c9e",
   "535b2aa430362544fd923c5896c0927d815f1b3e83c7bf62e961a63ecb7513ca",
   "7c3897674a546307dacc03a55bf6549753aa49adcfb65d21c8be4d4baa2ef55b",
   "6d66d375508011b9d2d0b38d4cc164fe7dfe475b9795eba1ba88b0f6420f11ce",
   "e47c8157ad646a47613cb452b3381320a0696c1fd97cac2dc8a4a9678b9b2431",
   "940ddd3188bf0639d60277fd289991bc1a7bb720035e28dec23d5d5e1ba0f144",
   "143e49671496d3e4b936e7bc07798e2213f8acb3380080a13f4531bc7f93680b",
   "3d429c449eca7adbfc84964419d822270b1bdf71923d09e420bb87b6237b32a2",
   "26a2333b8b08ee1924862d79c7e198f55566bf291d6e6b0057b8888962aef7c5",
   "9bd92183a4f11df5237e1e6e31e8f4732b1ffba68f1510ded1752cc1973cfc3f",
   "802529e6c98b5ed9e1252b08ca7e705a2c52800d137cbb36df04df0da96f9579",
   "40ad98a284051496efc4131bb499cb87c7381685b9e0bcebe0b86d0f1db8afa0",
   "21d335c31ec3838db1973b70d0667c3d356928ecd9d863ac7733b168dd3774e9",
   "7a48693a91cbde3890d76f1ecc1c8866ce6b07af4b1c387e5c0145f4d03f2707",
   "3746ee68b38a85838972f770b827796537c17a24a1ac811e099aada3ea937981",
   "db7135efa3f0fa6a3aa7f6bb2646063eb7cb33900d021f1c23a1f6a09c347c9e",
   "1b78edec1a650a06900f13863f480116b4045b3afc8e88dd8226fd6cf277ac84",
   "953e398fb5d5d274d27cb9ed1a41312657b4633c115e8475f0793f5bdf74a44d",
   "6a9ceb2f3542bf57ed4f36cef6efa17c18fc38a74f7f4b5318023cce0124f716",
   "2df44a97663a54bddd9c591b4a1d71faeb3a5816064f38d6cda8973b8d8a9a8a",
   "c243bc913088468a959ea5e5db4a06d69b361154385f307e7644466b205e27ef",
   "b1755a014c43bb4896b6609a5f643ea8309af08df88e0ea86bdbf764a36f99ce",
   "9e0e8e165bb94e5ffb6620a80f5da4c49ff8353fdb82bb322cb89d671212e0cb",
   "97e77eccc06ea45c179b483f87e85e8dd3b9d1477f8d15c8ec3c4be055a7d3cd",
   "4a4baa880c5c5540e777f5b9d0f2bad6c1ccdbd9c12b04120d0799ade890d28f",
   "c9ba51e7a331664392e6faaaa553bb5b68946659376e1337e24c293ec0e92e3f",
   "b52cebffe980eef02d68aec0b6f3f869964c6695fd136107ec7be61bb845de5e",
   "d6eee1d10705e53adbb83653816b7bcfeea62a9a33374c443c83acefcc259aef",
   "386542108f5076106ad399c9a7705d79cf4e3b674225c1e3628b728e3437676f",
   "4fff7adb3b59355eef00cfc1397b4debef5b8a0e95321bf5ffee6cd04d8c4292",
   "ffd398b5cfee7bab4fa48cc648728192b6eb2000eb50ec1cb5c085d8ca170f31",
   "459e84c7964e93c2246dcb9164c44eb4166cc27745da6b39b1864e2b7dd43f22",
   "5ea93cabffe89dfacceefa2546702202773aff689eb44689191435316f7f11cb",
   "8fd93b96eecdc4b069196207bafa9610a846a33266aa0ae49bac502e9c7d119f",
   "d7cd1d202cb0832f010d8c39c81e65c8cf72625aed9464bc925cc9904b0f90e5",
   "2a7b136519fd2e1fa2b5e2eb2a9ce71d257420d2159cf5f42fe97e094ad42394",
   "d1b8db98af735bd3ef2c3eea46c66582b68ace8dabfda2ffc1a9d0419cb3ae4f",
   "e38b431492afcaddc2889e1651c1d6e2040c58130ddc7cd39dfda5c8879021a5",
   "862f4b3af47a3d199461ad5fe8444c392ad8a0a940e129bc4fbab92d88703e7c",
   "4c24935a86cf7d5a9444cda29fa9df17891d88124c3a406c687da0fde0607b5a",
   "d5c0893aa7192b62bcd92693faeea1bfeb3c4119f989eaacd59580db91fb0c9f",
   "76b28c923fc6db459e60d726e55cdcbe84fe1810c653e3bfbdb3079c9406464e",
   "0b3b4c544ed901e817e46a3a1a73591ff147297a51d1f7e404ba2a4b540b6da2",
   "5597a55b2c6b14360a43a2c650a5993d59bfc44467367792679713728beb18f7",
   "fc43e273b32b01b3db75c14c01b06f2424a68d866dfb9c729e269bd5bf63f251",
   "b36ce6ba46a7d41bc51b3a40b45cae2431456e435bb43745a0152ac6bb768d6f",
   "d9a64e6d1610b1592fa64d2fb3c1c5512161729859dd4620f36e0859e19a20cc",
   "ec74b500ba063b575d44c1e487a19969fe333381fbccd3409b7ea4f6d4ec7219",
   "42a2fdaa91757935f8de10613194f9e97b0ef1403bbd21e93461d56468eb2d23",
   "75e4a99f45270ede2100ff9cd4fb13709b8ac47b067f8475a0efdaac9b7a2eab",
   "d7f64bf5c6c56da448c0e9e74f4ff703c99b60909e6d360c4d88b0972a5b2aa4",
   "522064a8cd804da440e0352816da7284830b54fc9585d77e4102812dd0277732",
   "944d07c57eab9dbfe1fecc8282e8cf2e971c34165f8e4309d8a333bae18e2ed1",
   "f0ab4bb4079c07b0aea4be32f0874362ccb14ca6c441fb388d9d4511b8884b8f",
   "db51fec71c99d57d93ead6e21bb96be68cc353f9d33ec568e7b9eb157c600b8d",
   "73a5b6a6645cc32d0e33d5b5d89259c327ddb3101f123551a2d3bbd8aac8c610",
   "77aca99e19e1a7a2c9c4a0288f5be2447eb02d7249132b6d1a28346f169571ee",
   "84647db7915ebe9c79124a0bb8b31894a9f6db8ac5dc6bd41563a62636cec1c1",
   "896019d195daa351ffd9dbb853261500c629d1ed50f4bad469122f2db81398c1"
  ],
  "start": 15264638,
  "raw": 15264679,
  "end": 753840440,
  "cd": 753840440,
  "entry": "modpack.zip",
  "add": [
   [
    "modpack.zip",
    739825124,
    1167581649
   ]
  ],
  "hash": "68b65cc937e94641f3777cafea35789370853606627d8dd7f8c0265aab6940f0",
  "outSize": 755094215
 }
};
// The server stores only the original ZIP. Fetch the mod on the user's device.
// The signed-off release's local headers and directory are preserved except for
// the replaced manifest (or nested modpack.zip). Only classic ZIPs are supported.
const bytes = s => new TextEncoder().encode(s);
function le(width, ...values) {
  const view = new DataView(new ArrayBuffer(width * values.length));
  values.forEach((v, i) => width === 2 ? view.setUint16(2*i,v,true) : view.setUint32(4*i,v,true));
  return view.buffer;
}

async function assemble(b, m, replacements) {
  if (b.size !== m.length) throw Error('wrong input');
  let base = m.cd - m.end + m.start;
  const parts = [b.slice(0,m.start), b.slice(m.end,m.cd)];
  const added = [];
  for (const [i, [file, size, crc]] of m.add.entries()) {
    const name = bytes(file);
    const data = replacements[i];
    if (data.size !== size) throw Error('unexpected size');
    const header = [le(2,20,0,0,0,0x5d8d),le(4,crc,size,size),le(2,name.length,0)];
    added.push(le(4,0x02014b50), le(2,20), ...header, le(2,0,0,0), le(4,0,base), name);
    parts.push(le(4,0x04034b50), ...header, name, data);
    base += 30 + name.length + size;
  }
  const raw = new Uint8Array(await b.slice(m.cd,-22).arrayBuffer());
  const view = new DataView(raw.buffer);
  const u16 = i => view.getUint16(i,true);
  let offset = 0, count = m.add.length, hit = -1, skip = -1;
  while (offset < raw.length) {
    if (view.getUint32(offset,true) !== 0x02014b50) throw Error('bad directory');
    const next = offset + 46 + u16(offset+28) + u16(offset+30) + u16(offset+32);
    const pos = view.getUint32(offset+42,true);
    if (pos === m.start) {
      hit = offset;
      skip = next;
    } else {
      if (pos > m.start) view.setUint32(offset+42,pos-(m.end-m.start),true);
      count++;
    }
    offset = next;
  }
  if (hit < 0 || offset !== raw.length) throw Error('entry not found');
  const directory = new Blob([raw.subarray(0,hit),raw.subarray(skip),...added]);
  const zip = new Blob([...parts,directory,le(4,0x06054b50),le(2,0,0,count,count),le(4,directory.size,base),le(2,0)],{type:'application/zip'});
  if (zip.size !== m.outSize) throw Error('bad output');
  return zip;
}

async function buildLocal(source, m, mod, tempfile) {
  if (source.size !== m.length) throw Error('unexpected package');
  const nested = m === packs.portable;
  let standard=source;
  if (nested) {
    // The portable archive stores the exact standard ZIP without a deflate layer.
    standard=source.slice(m.raw,m.end);
    if (standard.size!==packs.standard.length) throw Error('invalid inner ZIP');
  }
  const ready = await assemble(standard,packs.standard,[new Blob([bytes(packs.standard.manifest)]),mod]);
  return nested ? assemble(source,m,[ready]) : ready;
}

let active = false;
let previousSave;
const blockSize = 8 * 1024 * 1024;
class UntrustedPackage extends Error {}
class LocalWriteError extends Error {}
async function validateChunk(blob, expected) {
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256',blob));
  if (Array.from(hash,x=>x.toString(16).padStart(2,'0')).join('') !== expected) throw new UntrustedPackage('package checksum');
}

function transferProgress(status,total) {
  const note = document.createElement('span');
  const bar = document.createElement('progress');
  const numbers = document.createElement('span');
  // Announce changes in transfer state. Leave continuous measurements to
  // the accessible progress control instead of reading them on every tick.
  numbers.setAttribute('aria-live','off');
  numbers.style.fontVariantNumeric = 'tabular-nums';
  bar.style.cssText = 'display:block;width:100%;height:0.65rem;accent-color:#07868d;margin:0.45rem 0;';
  bar.max = total;
  status.replaceChildren(note,bar,numbers);
  let updateAt = 0;
  const mib = n => (n/1048576).toFixed(2);
  return (received,retrying = false,lanes = 1) => {
    const now = performance.now();
    if (!retrying && received && received < total && now < updateAt) return;
    updateAt = now+250;
    const en = document.documentElement.dataset.siteLang === 'en';
    const message = retrying && !received
      ? (en ? 'Retrying the ZIP download…' : '正在重试下载安装包…') : retrying
      ? (en ? 'Retrying from the last verified block…' : '正在从上次校验通过的位置重试…')
      : (en ? '2/2 · Downloading the ZIP. Keep this page open.' : '2/2 · 正在下载安装包，请保持本页打开。');
    if (note.textContent !== message) note.textContent = message;
    bar.setAttribute('aria-label',en ? 'ZIP download' : '安装包下载进度');
    bar.value = received;
    const pct = Math.floor(100*received/total);
    numbers.textContent = pct+'% · '+mib(received)+' / '+mib(total)+' MiB'+
      (lanes>1 ? (en ? ' · '+lanes+' streams' : ' · '+lanes+' 路并行') : '');
  };
}

function streamLimit() {
  const nav = globalThis.navigator;
  const net = nav?.connection;
  if (!nav || net?.saveData || ['slow-2g','2g','3g'].includes(net?.effectiveType) ||
      net?.downlink < 2 || nav.deviceMemory <= 2) return 1;
  return nav.userAgentData?.mobile || /Android|iPhone|iPad|Mobile/i.test(nav.userAgent) ||
    (nav.maxTouchPoints > 1 && /Macintosh/.test(nav.userAgent)) || globalThis.innerWidth <= 768 ? 2 : 3;
}

// Confirm support with the first real block. Keep a sliding window of at
// most one 8 MiB buffer per stream, even if the earliest request stalls.
async function parallelBlocks(m, lanes, controller, request, first, commit, progress) {
  const queue = [];
  let received = 0;
  let next = 0;
  let slow = false;
  async function read(start, response) {
    const end = Math.min(start+blockSize,m.length)-1;
    const length = end-start+1;
    const started = performance.now();
    let timer;
    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(()=>controller.abort(),30000);
    };
    try {
      reset();
      const res = response || await request(start,end);
      if (res.status !== 206 || !res.body) throw Error('range unavailable');
      const size = res.headers.get('Content-Length');
      if (res.headers.get('Content-Range') !== 'bytes '+start+'-'+end+'/'+m.length ||
          (size!==null && Number(size)!==length)) throw new UntrustedPackage('wrong range');
      const data = new Uint8Array(length);
      const reader = res.body.getReader();
      let pos = 0;
      while (pos < length) {
        const {value,done} = await reader.read();
        if (done || controller.signal.aborted) throw Error('interrupted');
        if (!value.length) continue;
        if (pos+value.length > length) throw new UntrustedPackage('overflow');
        reset();
        data.set(value,pos);
        pos += value.length;
        received += value.length;
        progress(received,false,queue.length);
      }
      await validateChunk(data,m.chunks[start/blockSize]);
      if (performance.now()-started > 12000) slow = true;
      return {data};
    } catch (error) {
      return {error}; // Consume errors in order, retaining the longest verified prefix.
    } finally {
      clearTimeout(timer);
    }
  }
  while (queue.length || (!slow && next < m.length)) {
    const limit = next ? lanes : 1;
    while (!slow && next < m.length && queue.length < limit) {
      queue.push(read(next,next===0 ? first : null));
      next += blockSize;
    }
    const {data,error} = await queue[0];
    if (error) throw error;
    await commit(data);
    queue.shift();
  }
}

// Resume within this preparation, keeping only complete, signed-off chunks in
// the open OPFS writer. A new source must pass exactly the same hashes.
async function downloadPack(m, writer, original, mirror, progress, peer) {
  const routes = [original];
  if (peer) routes[peer.first?'unshift':'push'](peer.url);
  if (mirror && mirror !== original && /^https:\/\//i.test(mirror)) routes.unshift(mirror);
  let saved = 0;
  let failures = 0;
  let badOriginal = false;
  for (let attempt = 0; routes.length && failures < 4 && attempt < 12; attempt++) {
    const url = routes.shift();
    const offset = saved;
    const controller = new AbortController();
    let deadline;
    const reset = () => {
      clearTimeout(deadline);
      deadline = setTimeout(() => controller.abort(), 60000);
    };
    try {
      progress(saved, attempt > 0);
      if (attempt) await new Promise(resolve => setTimeout(resolve, 500 * (1 + failures)));
      const request = (start,end) => peer && url===peer.url ? peer.request(start,controller.signal,end) : fetch(url, {
        signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer',
        headers: start || end!=null ? {Range:'bytes='+start+'-'+(end??'')} : {}
      });
      const lanes = attempt || m.length <= blockSize ? 1 : streamLimit();
      reset();
      const res = await request(offset,lanes>1 ? blockSize-1 : undefined);
      if (!res.ok || !res.body) throw Error('network');
      if (lanes > 1 && res.status === 206) {
        clearTimeout(deadline);
        await parallelBlocks(m,lanes,controller,request,res,async part=>{
          try { await writer.write(part); } catch { throw new LocalWriteError(); }
          saved += part.length;
        },progress);
        if (saved === m.length) return;
        // Slow stream: stop scheduling new blocks and continue in one request.
        routes.unshift(url);
        continue;
      }
      if (res.status !== 200 && res.status !== 206) throw new UntrustedPackage('response');
      // A server may ignore Range. Recheck its prefix without appending it.
      let pos = res.status === 206 ? offset : 0;
      const range = res.headers.get('Content-Range');
      if (res.status === 206 && range !== 'bytes '+pos+'-'+(m.length-1)+'/'+m.length) {
        throw new UntrustedPackage('wrong range');
      }
      const length = res.headers.get('Content-Length');
      if (length !== null && Number(length) !== m.length-pos) throw new UntrustedPackage('wrong length');
      const reader = res.body.getReader();
      const block = new Uint8Array(blockSize);
      let used = 0;
      while (pos < m.length) {
        const {value,done} = await reader.read();
        if (done) throw Error('interrupted');
        if (!value.length) continue;
        reset(); // A slow link can take much longer than a minute per 8 MiB.
        if (pos+value.length > m.length) throw new UntrustedPackage('overflow');
        for (let start = 0; start < value.length;) {
          const count = Math.min(block.length-used, value.length-start);
          block.set(value.subarray(start,start+count),used);
          used += count;
          start += count;
          pos += count;
          if (used === block.length || pos === m.length) {
            const part = block.subarray(0,used);
            await validateChunk(part,m.chunks[(pos-used)/blockSize]);
            if (pos > saved) {
              try { await writer.write(part); } catch { throw new LocalWriteError(); }
              saved = pos;
            }
            used = 0;
          }
        }
        progress(Math.max(saved,pos));
      }
      return;
    } catch (err) {
      if (err instanceof LocalWriteError) throw err;
      if (err instanceof UntrustedPackage) {
        if (url === original) badOriginal = true;
      } else {
        routes.push(url);
      }
      failures = saved > offset ? 0 : failures+1;
    } finally {
      clearTimeout(deadline);
      controller.abort();
    }
  }
  if (badOriginal) throw new UntrustedPackage('original rejected');
  throw Error('download retries exhausted');
}

document.addEventListener('click', async event => {
  const link = event.target.closest('a[data-prepare]');
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
  const m = packs[link.dataset.prepare];
  if (!m || !window.crypto?.subtle || !window.ReadableStream || !Blob.prototype.stream) return;
  const panel = link.closest('article');
  const status = panel.querySelector('[data-prep-status]');
  const raw = panel.querySelector('a[data-original]');
  if (!raw || !status) return;
  event.preventDefault();
  if (active) return;
  active = true;
  if (previousSave) previousSave();
  link.setAttribute('aria-busy','true');
  const say = (zh,en) => {status.textContent = document.documentElement.dataset.siteLang === 'en' ? en : zh;};
  const cleanup=[];
  let writer;
  let directory;
  const dispose=()=>{ for (const name of cleanup.splice(0)) directory.removeEntry(name).catch(()=>{}); };
  const tempfile=async kind=>{
    const name=kind+'-'+Date.now()+'-'+crypto.randomUUID()+'.tmp';
    const handle=await directory.getFileHandle(name,{create:true});
    cleanup.push(name);
    return handle;
  };
  let base;
  let saved;
  let route;
  try {
    directory=await (await navigator.storage.getDirectory()).getDirectoryHandle('motiquies-rc2',{create:true});
    for await (const name of directory.keys()) {
      const match=/^(base|inner)-(\d{13})-[0-9a-f-]{36}\.tmp$/.exec(name);
      if (match && Date.now()-Number(match[2])>86400000) await directory.removeEntry(name).catch(()=>{});
    }
    const free=await navigator.storage.estimate();
    if (free.quota-free.usage < m.length+(m===packs.portable?packs.standard.length:0)+50000000) throw Error('local space');
    let mod=verifiedMod;
    if (!mod) for (const [name,url] of sources) {
      try { mod=await verified(url,name,status); break; } catch { continue; }
    }
    if (!mod) {offerLocal(status,link);return;}
    if(window.openRc2Route){
      say('模组校验通过，正在比较两条官网下载线路…','Mod verified. Comparing website routes…');
      route=await window.openRc2Route(m.name).catch(()=>null);
    }
    const temp=await tempfile('base');
    writer=await temp.createWritable();
    await downloadPack(m,writer,raw.href,link.dataset.packMirror,transferProgress(status,m.length),route);
    await writer.close();
    writer=null;
    base=await temp.getFile();
    say('正在本机校验和整理文件…','Verifying files on your device…');
    const local=await buildLocal(base,m,mod,tempfile);
    saved=URL.createObjectURL(local);
    const save=document.createElement('a');
    save.download=m.name.replace('.zip','-Local.zip');
    save.href=saved;
    save.className='action-link';
    say('已就绪，按教程安装 Local.zip 即可。仅限自用。若下载未开始，','Ready. Install Local.zip as usual. For personal use. If the download did not start, ');
    save.textContent=document.documentElement.dataset.siteLang==='en'?'save again':'点此保存';
    status.append(save);
    save.click();
    const release=()=>{URL.revokeObjectURL(saved);dispose();if(save.isConnected)status.textContent='';};
    previousSave=release;
    setTimeout(release,180000);
  } catch (err) {

    if (writer) await writer.abort().catch(()=>{});
    dispose();
    if (err instanceof UntrustedPackage) {
      say('原包校验失败，已停止下载。请刷新页面后重试。','Original ZIP verification failed. Reload this page and retry.');
      return;
    }
    say('自动准备未完成，已改用官网原包。启动器会继续获取模组。','Falling back to the original ZIP. Your launcher will fetch the mod.');
    raw.click();
  } finally {
    if(route)route.close();
    link.removeAttribute('aria-busy');
    active=false;
  }
});

})();
