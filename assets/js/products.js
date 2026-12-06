/**
 * APH Labs — Single Source of Truth for Products, Routes, and Flow Generator Layouts
 * Names marked [TEMP] can be renamed here in one place.
 */
window.APH_CONFIG = {
  contactEmail: "info@aph-labs.com",
  formEndpoint: "https://formsubmit.co/ajax/info@aph-labs.com",
  logoPath: "/assets/logo.svg",

  products: {
    gauge: {
      key: "gauge",
      slugTr: "blackbox",
      slugEn: "blackbox",
      family: "filament",
      status: "ready",
      badgeTr: null,
      badgeEn: null,
      nameTr: "BlackBox",
      nameEn: "BlackBox",
      subtitleTr: "Optik Filament Çap Ölçüm Cihazı",
      subtitleEn: "Optical Filament Diameter Gauge",
      urlTr: "/filament-uretimi/blackbox/",
      urlEn: "/en/filament-production/blackbox/",
      quoteParamTr: "blackbox",
      quoteParamEn: "blackbox",
      image: "/assets/img/studio/filament-gauge.png"
    },
    shredder: {
      key: "shredder",
      slugTr: "parcalayici",
      slugEn: "shredder",
      family: "filament",
      status: "ready",
      badgeTr: null,
      badgeEn: null,
      // [TEMP] Product name to be finalized later
      nameTr: "Endüstriyel Parçalayıcı",
      nameEn: "Industrial Shredder",
      subtitleTr: "Tek Şaftlı Endüstriyel Parçalayıcı",
      subtitleEn: "Single-Shaft Industrial Shredder",
      urlTr: "/filament-uretimi/parcalayici/",
      urlEn: "/en/filament-production/shredder/",
      quoteParamTr: "parcalayici",
      quoteParamEn: "shredder",
      image: "/assets/img/studio/industrial-shredder.png"
    },
    extruder: {
      key: "extruder",
      slugTr: "ekstruder",
      slugEn: "extruder",
      family: "filament",
      status: "development",
      badgeTr: "Geliştirme aşamasında",
      badgeEn: "In development",
      // [TEMP] Product name to be finalized later
      nameTr: "Filament Ekstrüder",
      nameEn: "Filament Extruder",
      subtitleTr: "Filament Ekstrüzyon Hattı",
      subtitleEn: "Filament Extrusion Line",
      urlTr: "/filament-uretimi/ekstruder/",
      urlEn: "/en/filament-production/extruder/",
      quoteParamTr: null,
      quoteParamEn: null,
      image: null
    },
    flow: {
      key: "flow",
      slugTr: "akis-jeneratoru",
      slugEn: "flow-generator",
      family: "aero",
      status: "ready",
      badgeTr: null,
      badgeEn: null,
      // [TEMP] Product name to be finalized later
      nameTr: "Aerodinamik Akış Jeneratörü",
      nameEn: "Aerodynamic Flow Generator",
      subtitleTr: "Modüler Kanallı Aerodinamik Akış Jeneratörü",
      subtitleEn: "Modular Ducted Aerodynamic Flow Generator",
      urlTr: "/aerodinamik-test/akis-jeneratoru/",
      urlEn: "/en/aerodynamic-testing/flow-generator/",
      quoteParamTr: "akis-jeneratoru",
      quoteParamEn: "flow-generator",
      image: "/assets/img/studio/wind-generator.png"
    }
  },

  // Flow Generator modular layouts (ROWS x COLUMNS). Each module = 15 x 15 cm, 500 W.
  flowConfigs: [
    { id: "2x1", rows: 2, cols: 1, model: "/assets/3d/flow-2x1.glb", poster: "/assets/3d/flow-2x1.jpg?v=7", outletSize: "30 × 15 cm", totalPower: "1.0 kW (1000 W)", powerSupplyTr: "220V Tek Faz", powerSupplyEn: "220V Single-Phase" },
    { id: "2x2", rows: 2, cols: 2, model: "/assets/3d/flow-2x2.glb", poster: "/assets/img/studio/wind-generator.png", outletSize: "30 × 30 cm", totalPower: "2.0 kW (2000 W)", powerSupplyTr: "220V Tek Faz", powerSupplyEn: "220V Single-Phase" },
    { id: "2x3", rows: 2, cols: 3, model: "/assets/3d/flow-2x3.glb", poster: "/assets/3d/flow-2x3.jpg?v=7", outletSize: "30 × 45 cm", totalPower: "3.0 kW (3000 W)", powerSupplyTr: "220V Tek Faz", powerSupplyEn: "220V Single-Phase" },
    { id: "2x4", rows: 2, cols: 4, model: "/assets/3d/flow-2x4.glb", poster: "/assets/3d/flow-2x4.jpg?v=7", outletSize: "30 × 60 cm", totalPower: "4.0 kW (4000 W)", powerSupplyTr: "220V Tek Faz / 380V Trifaze", powerSupplyEn: "220V 1-Phase / 380V 3-Phase" },
    { id: "2x6", rows: 2, cols: 6, model: "/assets/3d/flow-2x6.glb", poster: "/assets/3d/flow-2x6.jpg?v=7", outletSize: "30 × 90 cm", totalPower: "6.0 kW (6000 W)", powerSupplyTr: "380V Trifaze", powerSupplyEn: "380V Three-Phase" },
    { id: "2x8", rows: 2, cols: 8, model: "/assets/3d/flow-2x8.glb", poster: "/assets/3d/flow-2x8.jpg?v=7", outletSize: "30 × 120 cm", totalPower: "8.0 kW (8000 W)", powerSupplyTr: "380V Trifaze", powerSupplyEn: "380V Three-Phase" },
    { id: "3x4", rows: 3, cols: 4, model: "/assets/3d/flow-3x4.glb", poster: "/assets/3d/flow-3x4.jpg?v=7", outletSize: "45 × 60 cm", totalPower: "6.0 kW (6000 W)", powerSupplyTr: "380V Trifaze", powerSupplyEn: "380V Three-Phase" },
    { id: "3x5", rows: 3, cols: 5, model: "/assets/3d/flow-3x5.glb", poster: "/assets/3d/flow-3x5.jpg?v=7", outletSize: "45 × 75 cm", totalPower: "7.5 kW (7500 W)", powerSupplyTr: "380V Trifaze", powerSupplyEn: "380V Three-Phase" },
    { id: "4x4", rows: 4, cols: 4, model: "/assets/3d/flow-4x4.glb", poster: "/assets/3d/flow-4x4.jpg?v=7", outletSize: "60 × 60 cm", totalPower: "8.0 kW (8000 W)", powerSupplyTr: "380V Trifaze", powerSupplyEn: "380V Three-Phase" }
  ],

  // TR <-> EN route map for language switcher
  routePairs: [
    ["/", "/en/"],
    ["/filament-uretimi/", "/en/filament-production/"],
    ["/filament-uretimi/blackbox/", "/en/filament-production/blackbox/"],
    ["/filament-uretimi/parcalayici/", "/en/filament-production/shredder/"],
    ["/filament-uretimi/ekstruder/", "/en/filament-production/extruder/"],
    ["/aerodinamik-test/", "/en/aerodynamic-testing/"],
    ["/aerodinamik-test/akis-jeneratoru/", "/en/aerodynamic-testing/flow-generator/"],
    ["/hizmetler/", "/en/services/"],
    ["/teklif/", "/en/quote/"],
    ["/iletisim/", "/en/contact/"],
    ["/gizlilik/", "/en/privacy/"]
  ]
};
