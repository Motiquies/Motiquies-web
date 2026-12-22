// Maintained-build links and release-specific descriptions. General bilingual
// descriptions, verified project identities and icon sources are maintained in
// project-info.json and incorporated by tools/build_mod_catalog.py.
(() => {
  const catalog = window.MOTIQUIES_MOD_CATALOG;
  if (!Array.isArray(catalog)) return;

  const base = 'https://github.com/Motiquies/migration-collab-repo/tree/354bf6af8d186d7b154c8423cbafa3e9a28a7349/';
  const links = {
    backport: 'https://github.com/Motiquies/migration-collab-repo/tree/354bf6af8d186d7b154c8423cbafa3e9a28a7349/projects/ports/content-backport-cat-serializer-fix',
    barched: 'https://github.com/Motiquies/migration-collab-repo/tree/354bf6af8d186d7b154c8423cbafa3e9a28a7349/projects/ports/barched',
    c6c: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/rebuild/from-upstream/core_profiles.py',
    cctweaked_startup_guard: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/server-guards/cctweaked-startup-shutdown-guard',
    colorizer: 'https://github.com/Motiquies/Chest-Colorizer-NeoForge',
    constructionwand: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/wand-toms-null-guard',
    create_carriage_orientation_guard: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/server-guards/create-carriage-orientation-guard',
    create_chute_unload_guard: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/server-guards/create-chute-unload-guard',
    create_dynamic_blocking: 'https://github.com/Motiquies/Create-Dynamic-Blocking',
    create_nerfad: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/archive/migration-baseline/projects/ports/create-nerfad-1.21.1-neoforge',
    create_saveddata_probe: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/legacy/create-saveddata-probe',
    deferred_content_protection: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/server-guards/deferred-content-protection',
    happyghast_equivalence: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/archive/migration-baseline/projects/ports/happy-ghast-1.21.1-equivalence',
    hardcore_revival_death_fix: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/legacy/hardcore-revival-death-message-fix',
    heightmap_384_to_544_compat: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/server-guards/heightmap-384-to-544-compat',
    hotbath: 'https://github.com/Motiquies/migration-collab-repo/tree/354bf6af8d186d7b154c8423cbafa3e9a28a7349/projects/ports/hotbath-trigger-registry-fix',
    immersive_paintings: 'https://github.com/Motiquies/ImmersivePaintings',
    jei_list_renderer_fix: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/rc3/jei-list-renderer-texture-fix',
    kaleidoscope_cookery: 'https://github.com/Motiquies/migration-collab-repo/tree/354bf6af8d186d7b154c8423cbafa3e9a28a7349/projects/ports/kaleidoscope-cookery-1.21.1-neoforge',
    kaleidoscope_cookery_scarecrow_compat: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/server-guards/kaleidoscope-cookery-scarecrow-compat',
    kaleidoscope_end: 'https://github.com/Motiquies/migration-collab-repo/tree/354bf6af8d186d7b154c8423cbafa3e9a28a7349/projects/ports/kaleidoscope-end-1.21.1-equivalence',
    kaleidoscope_nether_equivalence: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/neoforge-1.21.1/kaleidoscope-nether-backport--main',
    kaleidoscope_tavern: 'https://github.com/Motiquies/migration-collab-repo/tree/354bf6af8d186d7b154c8423cbafa3e9a28a7349/projects/ports/kaleidoscope-tavern-1.21.1',
    mapsyncer: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/mapsync-hybrid-server',
    migration_resource_overlay: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/neoforge-1.21.1/migration-resource-error-overlay--main',
    mineastr: 'https://github.com/Motiquies/MineAstr/tree/minecraft-neoforge-1.21.1',
    mishanguc_pale_oak_equivalence: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/neoforge-1.21.1/mishanguc-pale-oak-equivalence--main',
    moti_fluid_cardboard_compat: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/rc3/fluid-cardboard',
    motiquies_android_client_compat: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/rc3/android-compat',
    motiquies_android_lowmemory: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/rc4/android-lowmemory',
    motiquies_client_migration: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/client-data-migration',
    motiquies_compat_e31: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/common-compat',
    motiquies_dh_android: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/rc4/dh-android-native',
    motiquies_dnd: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/rc4/dnd-legacy-core',
    motiquies_dnd_zh: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/dnd-zh',
    motiquies_frame_pacing: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/neoforge-1.21.1/frame-pacing',
    motiquies_map_facing: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/rc3/map-facing',
    motiquies_menus: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/rc3/menus',
    motiquies_meter: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/neoforge-1.21.1/frame-meter',
    motiquies_mobile_lite: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/rc4/performance',
    motiquies_patchouli_flagged_icons: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/patchouli-flagged-icons',
    motiquies_patchouli_jei_keys: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/patchouli-jei-keys',
    motiquies_pattern_disconnect: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/neoforge-1.21.1/rc3-historical-compat',
    motiquies_phantom_fluid_compat: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/rc3/phantom-fluid',
    motiquies_pottery_compat: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/rc3/pottery',
    motiquies_punchy_tacz_lookup: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/rc3/lookup-cache',
    motiquies_railways_atlas: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/rc3/railways-atlas-compat',
    motiquies_restaurant_workpoint: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/restaurant-workpoint',
    motiquies_sable_android_qa: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/rc4/sable-android-qa',
    motiquies_sable_portal_compat: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/rc3/wilderness-sable-portal-compat',
    motiquies_shader_compat: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/dh-iris-pass-compat',
    motiquies_tab_count: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/rc3/gd656-online-roster',
    motiquies_tom_jei_isolation: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/tom-jei-isolation',
    motiquies_updater: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/rc3/updater',
    motiquies_wilderness: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/rc3/motiquies-wilderness',
    motiquies_wilderness_jei: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/rc3/wilderness-dynamic-jei',
    mr_potted_farms: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/neoforge-1.21.1/potted-farms-1.21.1-equivalence--main',
    nautilus_equivalence: 'https://github.com/Motiquies/migration-collab-repo/tree/354bf6af8d186d7b154c8423cbafa3e9a28a7349/projects/ports/nautilus-equivalence',
    nostalgia_dh_bridge: 'https://github.com/Motiquies/Motiquies-OpenSource/blob/main/docs/REPRODUCTION-GAPS.md',
    poi_migration_diagnostic: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/legacy/poi-migration-diagnostic',
    recipe_set_diagnostic: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/legacy/recipe-set-diagnostic',
    respawn_pitch_compat: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/archive/migration-baseline/projects/ports/respawn-pitch-compat',
    toms_storage: 'https://github.com/Motiquies/Toms-Storage',
    touhou_little_maid: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/neoforge-1.21.1/tlm-patchouli-spawn-box-balance--main',
    waypoint_fire_equivalence: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/server-guards/waypoint-fire-equivalence',
    worldedit: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/neoforge-1.21.1/worldedit-direction-property-fix--main',
    xiyuslogin: 'https://github.com/Motiquies/XiyusLogin-Auto-Session-OTA',
    yuushya: 'https://github.com/Motiquies/Motiquies-OpenSource/tree/main/modules/server-overlays/yuushya-patchouli-safe',
    zstdnet: 'https://github.com/Motiquies/zstdnet-frame-compat'
  };

  // Canonical source links are maintained in the links table above.

  const upstreamLinks = {
    backport: 'https://modrinth.com/mod/content-backport',
    barched: 'https://modrinth.com/mod/barched',
    colorizer: 'https://modrinth.com/mod/chest-colorizer',
    constructionwand: 'https://github.com/GLDYM/ConstructionWand-KOTS',
    create_nerfad: 'https://modrinth.com/mod/create-nerfad',
    hotbath: 'https://www.curseforge.com/minecraft/mc-mods/hotbath',
    immersive_paintings: 'https://github.com/Luke100000/ImmersivePaintings',
    kaleidoscope_cookery: 'https://modrinth.com/mod/kaleidoscope-cookery',
    kaleidoscope_end: 'https://modrinth.com/mod/kaleidoscope-end',
    kaleidoscope_nether_equivalence: 'https://modrinth.com/mod/kaleidoscope-nether',
    kaleidoscope_tavern: 'https://modrinth.com/mod/kaleidoscopetavern',
    mapsyncer: 'https://github.com/RuoChennn/MapSyncer-for-XaeroWorldmap',
    mineastr: 'https://github.com/Hgit-1/MineAstr',
    mishanguc_pale_oak_equivalence: 'https://github.com/SolidBlock-cn/mishanguc',
    mr_potted_farms: 'https://modrinth.com/datapack/potted-farms',
    toms_storage: 'https://github.com/tom5454/Toms-Storage',
    touhou_little_maid: 'https://github.com/TartaricAcid/TouhouLittleMaid',
    worldedit: 'https://enginehub.org/worldedit/',
    yuushya: 'https://modrinth.com/mod/yuushya-townscape',
    zstdnet: 'https://www.curseforge.com/minecraft/mc-mods/zstdnet'
  };

  const maintenanceLabels = {
    immersive_paintings: ['F7 翻译改动', 'F7 translation changes'],
    yuushya: ['Patchouli 补丁', 'Patchouli patch'],
    touhou_little_maid: ['Patchouli 修复', 'Patchouli fix']
  };

  const descriptions = {
    immersive_paintings: {
      zh: '上传图片时可保留原色。对准画框按 F7 请求 MineAstr 翻译，再按一次取消。',
      en: 'Upload full-colour pictures. Look at a painting and press F7 for a MineAstr translation. Press again to cancel.'
    },

    barched: {
      zh: '添加 Parched、骆驼尸壳与长矛等内容。',
      en: 'Adds Parched, camel husks and spears.'
    },
    waypoint_fire_equivalence: {
      zh: '提供航点定位与火焰传播半径规则。',
      en: 'Provides waypoint locator and fire spread radius rules.'
    },
    chatimage: {
      zh: '在聊天栏显示图片，可与 MineAstr 的社区和 Bot 图片消息配合使用。',
      en: 'Displays images in chat and works with MineAstr community and Bot image messages.'
    },
    mineastr: {
      zh: 'Hgit-1 原作，由 Guliac_Chenut 与 YU322142 共同维护，连接 AstrBot 与游戏聊天，提供按玩家语言翻译、内联图片、告示牌与画框译文；F8 可设置图片接收、聊天外观和截图隐私。',
      en: 'A fork by Hgit-1, co-maintained by Guliac_Chenut and YU322142, bridging AstrBot and game chat, with per-player translation, inline images and sign/painting translations. F8 controls image reception, chat appearance and screenshot privacy.'
    },
    touhou_little_maid: {
      zh: '东方女仆模组；本服客户端补丁修正 1.5.3 手册中指向已移除生成箱祭坛配方的两页内容，避免渲染报错。',
      en: 'Touhou Little Maid; the client patch fixes two 1.5.3 guidebook pages that referenced the removed spawn-box altar recipe.'
    },
    zstdnet: {
      zh: '使用 ZSTD 压缩 Minecraft 连接流量并提供流量统计；当前为本地 framefix 兼容构建，链接指向独立帧兼容补丁工具。',
      en: 'Compresses Minecraft traffic with ZSTD and reports traffic statistics. This local framefix build links to independent frame-compatibility patch tooling.'
    }
  };

  for (const item of catalog) {
    const link = links[item.id];
    if (link) {
      item.website = link;
      if (link.includes('/Motiquies-OpenSource/tree/main/modules/rc3/')) {
        item.websiteKind = item.id === 'motiquies_android_client_compat' ? 'partial-source' : 'maintained-source';
      }
    }
    const upstream = upstreamLinks[item.id];
    if (upstream && upstream !== item.website) item.upstreamWebsite = upstream;
    const label = maintenanceLabels[item.id];
    if (label) item.maintenanceLabel = label;
    const description = descriptions[item.id];
    if (description) {
      item.descriptionZh = description.zh;
      item.descriptionEn = description.en;
    }
  }
})();
