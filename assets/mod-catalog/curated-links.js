// Maintained-build links and release-specific descriptions. General bilingual
// descriptions, verified project identities and icon sources are maintained in
// project-info.json and incorporated by tools/build_mod_catalog.py.
(() => {
  const catalog = window.MOTIQUIES_MOD_CATALOG;
  if (!Array.isArray(catalog)) return;

  const base = 'https://github.com/YU322142/migration-collab-repo/tree/main/';
  const links = {
    mineastr: 'https://github.com/YU322142/MineAstr/tree/minecraft-neoforge-1.21.1',
    zstdnet: 'https://github.com/YU322142/zstdnet-frame-compat',
    barched: `${base}projects/ports/barched`,
    backport: `${base}projects/ports/content-backport-cat-serializer-fix`,
    cctweaked_startup_guard: 'https://github.com/YU322142/Motiquies-OpenSource/tree/main/modules/server-guards/cctweaked-startup-shutdown-guard',
    colorizer: 'https://github.com/YU322142/Chest-Colorizer-NeoForge',
    create_nerfad: `${base}projects/ports/create-nerfad-1.21.1-neoforge`,
    create_carriage_orientation_guard: 'https://github.com/YU322142/Motiquies-OpenSource/tree/main/modules/server-guards/create-carriage-orientation-guard',
    create_chute_unload_guard: 'https://github.com/YU322142/Motiquies-OpenSource/tree/main/modules/server-guards/create-chute-unload-guard',
    create_dynamic_blocking: 'https://github.com/YU322142/Create-Dynamic-Blocking',
    create_saveddata_probe: 'https://github.com/YU322142/Create-SavedData-Probe',
    deferred_content_protection: 'https://github.com/YU322142/Motiquies-OpenSource/tree/main/modules/server-guards/deferred-content-protection',
    happyghast_equivalence: `${base}projects/ports/happy-ghast-1.21.1-equivalence`,
    hardcore_revival_death_fix: 'https://github.com/YU322142/Hardcore-Revival-Death-Message-Fix',
    heightmap_384_to_544_compat: 'https://github.com/YU322142/Motiquies-OpenSource/tree/main/modules/server-guards/heightmap-384-to-544-compat',
    hotbath: `${base}projects/ports/hotbath-trigger-registry-fix`,
    kaleidoscope_cookery: `${base}projects/ports/kaleidoscope-cookery-1.21.1-neoforge`,
    kaleidoscope_cookery_scarecrow_compat: 'https://github.com/YU322142/Motiquies-OpenSource/tree/main/modules/server-guards/kaleidoscope-cookery-scarecrow-compat',
    kaleidoscope_end: `${base}projects/ports/kaleidoscope-end-1.21.1-equivalence`,
    kaleidoscope_nether_equivalence: 'https://github.com/YU322142/Kaleidoscope-Nether-Backport',
    kaleidoscope_tavern: `${base}projects/ports/kaleidoscope-tavern-1.21.1`,
    migration_resource_overlay: 'https://github.com/YU322142/Migration-Resource-Error-Overlay',
    mishanguc_pale_oak_equivalence: 'https://github.com/YU322142/MishangUC-Pale-Oak-Equivalence',
    nautilus_equivalence: `${base}projects/ports/nautilus-equivalence`,
    poi_migration_diagnostic: 'https://github.com/YU322142/POI-Migration-Diagnostic',
    recipe_set_diagnostic: 'https://github.com/YU322142/Recipe-Set-Diagnostic',
    mr_potted_farms: 'https://github.com/YU322142/Potted-Farms-1.21.1-Equivalence',
    respawn_pitch_compat: `${base}projects/ports/respawn-pitch-compat`,
    waypoint_fire_equivalence: 'https://github.com/YU322142/Motiquies-OpenSource/tree/main/modules/server-guards/waypoint-fire-equivalence',
    worldedit: 'https://github.com/YU322142/WorldEdit-Direction-Property-Fix',
    xiyuslogin: 'https://github.com/YU322142/XiyusLogin-Auto-Session-OTA',
    yuushya: 'https://github.com/YU322142/Yuushya-2.3.0-Patchouli-Safety'
  };

  // Links follow RC3 file hashes, with upstream credits retained separately.
  Object.assign(links, {
    motiquies_android_client_compat: 'https://github.com/YU322142/Motiquies-OpenSource/tree/main/modules/rc3/android-compat',
    moti_fluid_cardboard_compat: 'https://github.com/YU322142/Motiquies-OpenSource/tree/main/modules/rc3/fluid-cardboard',
    motiquies_tab_count: 'https://github.com/YU322142/Motiquies-OpenSource/tree/main/modules/rc3/gd656-online-roster',
    motiquies_punchy_tacz_lookup: 'https://github.com/YU322142/Motiquies-OpenSource/tree/main/modules/rc3/lookup-cache',
    motiquies_map_facing: 'https://github.com/YU322142/Motiquies-OpenSource/tree/main/modules/rc3/map-facing',
    motiquies_menus: 'https://github.com/YU322142/Motiquies-OpenSource/tree/main/modules/rc3/menus',
    motiquies_mobile_lite: 'https://github.com/YU322142/Motiquies-OpenSource/tree/main/modules/rc3/mobile-lite',
    motiquies_wilderness: 'https://github.com/YU322142/Motiquies-OpenSource/tree/main/modules/rc3/motiquies-wilderness',
    immersive_paintings: 'https://github.com/YU322142/Motiquies-OpenSource/tree/main/modules/rc3/painting-key',
    motiquies_phantom_fluid_compat: 'https://github.com/YU322142/Motiquies-OpenSource/tree/main/modules/rc3/phantom-fluid',
    motiquies_pottery_compat: 'https://github.com/YU322142/Motiquies-OpenSource/tree/main/modules/rc3/pottery',
    motiquies_railways_atlas: 'https://github.com/YU322142/Motiquies-OpenSource/tree/main/modules/rc3/railways-atlas-compat',
    motiquies_updater: 'https://github.com/YU322142/Motiquies-OpenSource/tree/main/modules/rc3/updater',
    motiquies_wilderness_jei: 'https://github.com/YU322142/Motiquies-OpenSource/tree/main/modules/rc3/wilderness-dynamic-jei',
    motiquies_sable_portal_compat: 'https://github.com/YU322142/Motiquies-OpenSource/tree/main/modules/rc3/wilderness-sable-portal-compat'
  });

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
    worldedit: 'https://enginehub.org/worldedit/',
    yuushya: 'https://modrinth.com/mod/yuushya-townscape',
    zstdnet: 'https://www.curseforge.com/minecraft/mc-mods/zstdnet'
  };

  const maintenanceLabels = {
    immersive_paintings: ['F7 翻译改动', 'F7 translation changes'],
    yuushya: ['Patchouli 补丁', 'Patchouli patch']
  };

  const descriptions = {
    immersive_paintings: {
      zh: '上传图片时可保留原色。对准画框按 F7 请求 MineAstr 翻译，再按一次取消。',
      en: 'Upload full-colour pictures. Look at a painting and press F7 for a MineAstr translation. Press again to cancel.'
    },
    motiquies_mobile_lite: {
      zh: '普通轻量最多 5 区块。流畅优先最多 4 区块，关闭光影和 DH，保留地图同步。可在选项里恢复设置。',
      en: 'Lite mode caps view distance at 5 chunks. Smooth mode caps it at 4, disables shaders and DH, and keeps map sync. Restore settings in Options.'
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
