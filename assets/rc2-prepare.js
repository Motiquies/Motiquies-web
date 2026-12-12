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
  "name": "Motiquies-3.4.0-RC2-CurseForge.zip",
  "length": 737820183,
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
   "dc2b9a7ada1b7e3fc7318718a2015ccb09ed898bf3124771fe436afbc1ffb9ee",
   "3b8ce98e8fa23a0d652fc9edc48d6fd4aaa21f9e029c40628cbf3a2643007902",
   "f060f2ee5e1c6cf80e155768fdeaca0e6a823d559265382006104f0f266b14ad",
   "1c5da1f2b2ce4aa1be15e9d698a881f6ab976bb8add0928a8e76c2d11e9a3753",
   "fb5f04105cfc7d74c125650e77724b57bf9a4446cdce93c54ed755e2d4c26548",
   "2b1db568ffe2ce38e581cf473717c262b6eabbb75eec8116769c4d6260f535ae",
   "75108112ff6f425f349b95f5d46ed65f9c141295457650d5d3a331e6f2f2921f",
   "03e41bda82ed98ad69d8e117ac3b4d0b93193662d5c3ede3ebd1cc8423fa0c16",
   "ad394e537f094082ef209f24d8572dca70995162864dfb277a29bc57467d71d7"
  ],
  "start": 664492539,
  "raw": 664492582,
  "end": 664492823,
  "cd": 737204028,
  "entry": "manifest.json",
  "manifest": "{\n  \"author\": \"Motiquies\",\n  \"files\": [],\n  \"manifestType\": \"minecraftModpack\",\n  \"manifestVersion\": 1,\n  \"minecraft\": {\n    \"modLoaders\": [\n      {\n        \"id\": \"neoforge-21.1.248\",\n        \"primary\": true\n      }\n    ],\n    \"version\": \"1.21.1\"\n  },\n  \"name\": \"Motiquies 3.4.0-RC2\",\n  \"overrides\": \"overrides\",\n  \"version\": \"3.4.0-RC2\"\n}",
  "add": [
   [
    "manifest.json",
    339,
    2666096115
   ],
   [
    "overrides/mods/DnDesires-1.21.1-2.3a-BETA.jar",
    1249099,
    623692064
   ]
  ],
  "hash": "de64d31217457b73c811afcd4a5a1bc7bf8a04cdb1fc5c805eb977372673dc80",
  "outSize": 739069546
 },
 "portable": {
  "name": "Motiquies-3.4.0-RC2-PCL2-portable.zip",
  "length": 695432554,
  "chunks": [
   "31cb9de76444cf6909dfe90a07b7debd7cfb37ed60264ee66ae7ab66e1ef5af9",
   "12db37d91f3ec5a3342b02ceebaeffdf7c024a8d8f20e22d28e187593b545544",
   "1dbf42bb049289989beb31c5748ecca28af4d7b823f7892c862ee771782e89e7",
   "8054dac3e8dbb64da200b7cd702193727f2ed714d84ae4a065289c280518a753",
   "e0cb3fdce23186e1ef6b09f10d2fb5412ad6aaab755e28236a47e4c04215f895",
   "f6a32d97ad309a4c51223591aec5feaed12492245444ac36a1d86cae581ab1f4",
   "b2728ae45ee732d42b0c6e056b630671f9f7b9e79ac3b074f53e50b61b8e126b",
   "c8787788598c7f8bc461fc6728dae24772aef88fdbdc08ac44ece05e3be78496",
   "71303093fbb83cedd52db801130daa5a8b1b3d0e7e90fc4a471ecedb61e46710",
   "c2f3f83e22999cd4924172a210df5347568015e513aec37e6e98b79e2a375250",
   "123d983646a2a7055bacad5a6e2444060a353f885598e827c81196fa5345bc23",
   "7c395f105055ff423f2a8934878c8a424a08e7b6729ea5f9c2d74ddd099b334e",
   "d6f98e387b7eb64bc2264f6eaa53cc9abdd0f9e369a40222bd7ea27122b941d5",
   "ba09411ee95de3a8ea22570ec6d0fb44c74a4b534431d768633d87f66a70e0b1",
   "48878a1c2922376ee945653640c00e69e579e750261c0b6f0fe7caaeac149357",
   "ba1c6cee6b3825b16064680b58881413426b472d51ee8ec7e2d1177f846d6228",
   "997e3b016c60dfce37c17bf6d86803189aa9dd5a2dc1b8dd1e66bfde645c48b4",
   "eadc9641a3d5cd0d2eb25974a7f689378f876c0aff454715179453d907e17ca6",
   "d4adf31b76b838646af81fecf85271ffb1db5fb361db6a33efde3f1db06fc7e3",
   "7f53ea7e0ae6aecb4057452c33d59fe1d276073f68a523ac7a8d1dc6ff2bd4cf",
   "594c7abb7b1994dbcc8fbe2ee3e22a87f0f0075efbabff2e1e635fd9bf71e429",
   "2090b5316c80dcaafa45a406441c9773c2b1efd2d1a4f86d81f08370f155985b",
   "524dafef51b85533c86a2b75c00328b067f08cb097dcd8b869c3d8b1c887f946",
   "556694fa633039e6b9412bb5f44dbc3c95bc12c782bdecc789f90ce5f72f5c3b",
   "92eb804176e2a454c3e916faa11e9682faf3e140bfa3d1c00011770dceacbcfe",
   "cd86285e74625d875c7d050576a228813ad0c1995a066993b19d05b2819af31e",
   "6a3a56ccb743a02a91c0ac177ab5fb0e17810248ab1f0fe8c592de7ad26aaa97",
   "68192db0941d0324f78ccb18be61f4416caad78bf2e9b6fe125114fd0bfc4e45",
   "c4de28cede728ffca0ebdc61a8f60c94e501de70de5095eb50bde2ce53c32f86",
   "03849e53cca213dd9bd441acef3553228961eb8221ac7e8ce7520461e3a4742a",
   "7aed82c969d4f98daae06f9c5b4380194677daf1c8c7886345893b30cb0c686d",
   "10083d9bd4d58eeed28090af5fab5b68d85b841c4e5376b5935f7c548f844529",
   "2fc8f7e3519d40aaaecc368e8df20ac54c3ef4b415a9738984c8e1c4563fbb94",
   "5b2b877621a53a96cdb9d1ddf1d53f353f97d4da1eb3fe4f6ff53dea85ab9441",
   "3893c7372743654dd5d07fadbd4f0033d6aead20df42a26d01d2d3b3e182b890",
   "03d92917d73cfae9bf12e3994f302d42f013a8eac54952cca0dfe0d1f0683f22",
   "309ee5867489e4188828acae591973bff1d1f9505138304e19bc7f978352c4cc",
   "f6ad2e43363029bbef902d8d214b29c57e2e0089c35a23c62e8c1d5a1d8df822",
   "a45783b109ffe57393743e3a74ed7dd1a270e7bb96e1914d8c88d8f09f4b96e9",
   "2527e06f9c9a92719d4f48e7eea47651d53e502898f7cdf7a2e203625caf098b",
   "a0560c9b385b9112171853316f4adb0141f1624980a114128a30c2d98dcaff44",
   "1f9fad911e82f12b99e0c5b0ae044b2c0f5e0dbbccdfaea4d206308e3f859313",
   "534f736b2f9f7ff22a5515bcf2198221ba5af4c80ccd1afff7e4619b9cc166ce",
   "2f3bbd123956facd9d24e6a6106360ac8cb054348ed9c019d2b8899f08bd69e7",
   "b0554e7cfb4eeaa3785df7a23c6bfad9907e27a80b46876fbc8461b8fac42142",
   "f2fd07f4ef410b71a0e0bd41288f1538385bb17b99881d9414ba9acdd3fae7b2",
   "712ef995cc21d4d713f4dbb1bbded88fb9c84186d27a354ce2b46654ee7f9522",
   "dcbe8f4b7a71c03fc4fcb3d9a4cb87dae02915fb06be4f86c3c75435ce57e838",
   "52a85e72e29f9c596c359fc25e79b5384fe753a4dc6244918d7c7005b93851b5",
   "31c5736f541ebcc67ce50bbad8004de06067be465b99a55b78239de45abccf46",
   "5adbfa2f99785fa01a28232aaa1a134bec8288a137b74863c5fffaec112669e1",
   "67d6b684a3376fedad7026e672080171a1426ddb3cc1756d52d6c59fc8766cf3",
   "623b018051914b5af20fd24274dc0a20f955553ab408442fe6690ee0cd332203",
   "352ad0bdc15c685483a95bb3c00932552519646d8fe9a58a0c98cc9a0f3f49f5",
   "50eb27f8dd71672a9b36ca9059867be52afd1d67dd5623274e9a350d39021091",
   "a0dfb4e46eaf0414ba3dbdf05455b3333c3fc7b252a6f784e657bd1b1efee989",
   "909e2f897f32bb383cde1a6272fef0235b7a7df95b766671bcdfd1534c081f2d",
   "fbc460d415c0f675b61db3fcada744d30cadd8efe1ef1cfc9ef5c3601fabe0a3",
   "d1eab2db46428c585e10d84507cded33ef36fe2d86f605d23bd95c26d92abb2b",
   "33f14a39708796b5759fed357a0b27b22e102ff08c4ca73897afacecdc0acda4",
   "33788ff05b864be714a4f1ad4334ab183af454c84f93df0dd1a7fdeb3d53945e",
   "9d726a93ee582ffaf77d17d1b6c499be1ed6b1ad253d22b417d6e7886b1da177",
   "b7841a8c831afea6ef369e590df6fd97be5711da15d40188980743bd253add12",
   "4a2d95c43d6a680b98337ca3c7346274763fa806fccb11594552a9d5a3883de3",
   "fb3c25f5308610802f1aa969fe7a913e45a78c005df04bc65d739c30aa13c720",
   "38302a855c33859bad65213748d35895e1d0da946f8ab0d2a572dbcaec628f25",
   "73c40b620bdc0480dcf4eb706b2affd6bcde67eaa5881ea5c03355f3f0384814",
   "c784a619633f6e3394cef4c4bde09265960042631a02faa3dafcf2f7f4f7bd64",
   "93f0895eac0d73c566fc5de6fe4ccb30465940b454ac9f3c1c92aba2023f56e6",
   "492e48974acbd42c20319be4414faba17b4d05d03547a8aab40495f927fffec0",
   "25084185681e9832284164e40e44aa5f8f741fdba7608a94328e31ea9bff0d85",
   "eab142735f5450c15ad82c2860b2e6b38da36e39f904b8315e4743ac9e90317f",
   "5796d92441d01e22e28b6c5816a85dfacce51201025b78f5a5a01eda782a90c0",
   "aab7be7cda21f7087144f36f53c5dfeac6faee0f7ea9a34a509050c5189f6e9c",
   "362bc5f00c0536fdfeabef4a4dc067d4abff02468a5aea776ed8943a078aa4d7",
   "ba12ff6677cf929d2ab3a8f02b4f8e4ad6374689db7b3c8e0018c25fbd1e118e",
   "59b3b605bb159f4bfaf50ad757beb97eea5bb6f8df7dfe9b2617c9e00d41cfa1",
   "9405f88269f8e2cd65595d4e4f1eb6e29aa17f5b0d1fe556a48ee86eb3c323c9",
   "8965b7d9e5cbb55ba7b5575a592de2eafd18934473b8d1f2f3f877e8921cd692",
   "9c1384146407762db07c0325875ba0caf7c028ada393e1b8f7f61de4380a06e5",
   "a0cbd699d65ca6013f87c8d130c1a30c812d366e705a77952b03895bdb1fa58d",
   "84e3c394292c5690fcacbfafe427a3d0944e9a581710d91da2464baa7e2481e4",
   "19e93228649ada853bc579520cbcd31a6cf2e5259e299264418393b6e562eed2"
  ],
  "start": 15247609,
  "raw": 15247650,
  "end": 695412358,
  "cd": 695428142,
  "entry": "modpack.zip",
  "add": [
   [
    "modpack.zip",
    739069546,
    3332940019
   ]
  ],
  "hash": "0861117627009aed9e16162f870d7f1418336a2c244768e2f738f8c7283b97ab",
  "outSize": 754337392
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
    const file=await tempfile('inner');
    await source.slice(m.raw,m.end).stream().pipeThrough(new DecompressionStream('deflate-raw')).pipeTo(await file.createWritable());
    standard=await file.getFile();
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
  return (received,retrying = false) => {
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
    numbers.textContent = pct+'% · '+mib(received)+' / '+mib(total)+' MiB';
  };
}

// Resume within this preparation, keeping only complete, signed-off chunks in
// the open OPFS writer. A new source must pass exactly the same hashes.
async function downloadPack(m, writer, original, mirror, progress, peer) {
  const routes = [original];
  if (peer) routes[peer.first?'unshift':'push'](peer.url);
  if (mirror && mirror !== original && /^https:\/\//i.test(mirror)) routes.unshift(mirror);
  const block = new Uint8Array(blockSize);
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
      reset();
      const res = peer && url===peer.url ? await peer.request(offset,controller.signal) : await fetch(url, {
        signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer',
        headers: offset ? {Range: 'bytes='+offset+'-'} : {}
      });
      if (!res.ok || !res.body) throw Error('network');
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
  if (m === packs.portable) {
    try { new DecompressionStream('deflate-raw'); } catch { return; }
  }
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
