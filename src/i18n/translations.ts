import { ChargeType } from '../types/ev';
import { AppLanguage } from '../utils/settings';

export interface Translations {
  nav: {
    dashboard: string;
    dashboardShort: string;
    charges: string;
    trips: string;
    insights: string;
    vehicle: string;
    vehicleShort: string;
    backup: string;
    backupShort: string;
  };
  titles: {
    dashboard: string;
    charges: string;
    trips: string;
    insights: string;
    vehicle: string;
    backup: string;
  };
  header: {
    selectVehicle: string;
    offline: string;
    newCharge: string;
    registerVehicle: string;
    openSettings: string;
    activeVehicleLabel: string;
    batteryLabel: string;
    offlineModeActive: string;
    activeChargeBtn: string;
  };
  chargeTypes: Record<ChargeType, string>;
  common: {
    cancel: string;
    confirm: string;
    processing: string;
    close: string;
    save: string;
    edit: string;
    delete: string;
    optional: string;
    base: string;
    noData: string;
  };
  pwa: {
    installApp: string;
    installIOS: string;
    iosTitle: string;
    iosStep1: string;
    iosStep2: string;
    iosStep3: string;
    understood: string;
  };
  settings: {
    title: string;
    subtitle: string;
    languageLabel: string;
    currencyLabel: string;
    themeLabel: string;
    themeLight: string;
    themeDark: string;
    themeSystem: string;
    accentLabel: string;
    accentEmerald: string;
    accentCobalt: string;
    accentAmber: string;
    accentGraphite: string;
    fontLabel: string;
    fontGeometric: string;
    fontGeometricDesc: string;
    fontTechnical: string;
    fontTechnicalDesc: string;
    fontCompact: string;
    fontCompactDesc: string;
    densityLabel: string;
    densityComfortable: string;
    densityCompact: string;
    resetDefaults: string;
    privacyPolicy: string;
    proSectionTitle: string;
    proActiveBadge: string;
    proManageBtn: string;
  };
  pro: {
    modalTitle: string;
    modalSubtitle: string;
    activeStatusTitle: string;
    activeStatusDesc: string;
    benefit1: string;
    benefit2: string;
    benefit3: string;
    purchaseBtn: string;
    restoreBtn: string;
    oneTimeNote: string;
    insightsAdLabel: string;
    insightsAdDesc: string;
    removeAdsBtn: string;
    msgPurchased: string;
    msgRestored: string;
    msgCancelled: string;
    msgNotFound: string;
    msgWebStoreOnly: string;
    msgError: string;
  };
  dashboard: {
    offlineBadge: string;
    welcomeTitle: string;
    welcomeDesc: string;
    ctaRegisterVehicle: string;
    ctaLoadDemo: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
    activeTripLabel: string;
    startAt: string;
    linkedChargesCount: string;
    logChargeInTrip: string;
    finishTrip: string;
    activeChargeLabel: string;
    activeChargeInitial: string;
    finishChargeBtn: string;
    openChargeBtn: string;
    avgKwhPerKm: string;
    avgKmPerKwh: string;
    equivKmPerKwh: string;
    kmPerPercent: string;
    estRange100: string;
    awaitingData: string;
    kwhPer100Km: string;
    avgCostPer100Km: string;
    kmAnalyzed: string;
    avgMonthlyConsumption: string;
    totalConsumed: string;
    energyCharged: string;
    chargesAndTrips: string;
    recentCharges: string;
    batteryOf: string;
    seeAll: string;
    noChargesForVehicle: string;
    logFirstCharge: string;
    colDate: string;
    colBattery: string;
    colAdded: string;
    colConsumed: string;
    colDistance: string;
    colAvg100Km: string;
    sourcesAndTrips: string;
    sourcesEmpty: string;
    recentCompletedTrips: string;
    openTrips: string;
    noCompletedTrips: string;
  };
  chart: {
    title: string;
    period6Months: string;
    period12Months: string;
    hoverHint: string;
    consumedUnit: string;
    chargedUnit: string;
    tabConsumed: string;
    tabComparison: string;
    tabDistance: string;
    emptyTitle: string;
    emptyDesc: string;
    legendConsumed: string;
    legendCharged: string;
    legendDistance: string;
    unitLabel: string;
  };
  vehicle: {
    registerTitle: string;
    editTitle: string;
    subtitle: string;
    cancelEdit: string;
    brandLabel: string;
    brandPlaceholder: string;
    modelLabel: string;
    modelPlaceholder: string;
    modelsCount: string;
    capacityLabel: string;
    capacityHint: string;
    nicknameLabel: string;
    nicknamePlaceholder: string;
    rateLabel: string;
    rateHint: string;
    odometerLabel: string;
    saveChanges: string;
    saveVehicle: string;
    registeredList: string;
    registeredSubtitle: string;
    emptyTitle: string;
    emptyDesc: string;
    activeBadge: string;
    selectVehicle: string;
    deleteTitle: string;
    deleteDesc: string;
    deleteConfirm: string;
    errBrand: string;
    errModel: string;
    errCapacity: string;
    errRate: string;
    errOdometer: string;
    savedNew: string;
    savedEdit: string;
    refreshCatalog: string;
    refreshingCatalog: string;
    catalogUpdated: string;
    catalogOffline: string;
  };
  charges: {
    needVehicleTitle: string;
    needVehicleDesc: string;
    goToVehicle: string;
    newTitle: string;
    editTitle: string;
    capacityLabel: string;
    lastRecord: string;
    startPctLabel: string;
    endPctLabel: string;
    odometerLabel: string;
    datetimeLabel: string;
    linkActiveTripTitle: string;
    linkActiveTripDesc: string;
    linkTripLabel: string;
    noTripLink: string;
    tripActiveTag: string;
    tripCompletedTag: string;
    chargerTypeLabel: string;
    costLabel: string;
    estimateByRate: string;
    locationLabel: string;
    locationPlaceholder: string;
    notesLabel: string;
    notesPlaceholder: string;
    previewAdded: string;
    previewConsumed: string;
    previewDistance: string;
    previewAvg100Km: string;
    firstRecordBase: string;
    updateBtn: string;
    saveBtn: string;
    historyTitle: string;
    historySubtitle: string;
    searchPlaceholder: string;
    allChargers: string;
    emptyHistory: string;
    emptyHistoryDesc: string;
    emptyFilter: string;
    emptyFilterDesc: string;
    colDateLocal: string;
    colOdometer: string;
    colBattery: string;
    colAdded: string;
    colConsumed: string;
    colDistance: string;
    colAvg100Km: string;
    colCost: string;
    colActions: string;
    tripPrefix: string;
    deleteTitle: string;
    deleteDesc: string;
    deleteConfirm: string;
    errStartPct: string;
    errEndPct: string;
    errEndLessStart: string;
    errOdometer: string;
    errOdometerLower: string;
    errCost: string;
    savedSummaryAdded: string;
    savedSummaryConsumed: string;
    savedSummaryDist: string;
    skipIntervalLabel: string;
    skipIntervalHint: string;
    previewSkippedBase: string;
    tableBaseReset: string;
    anomalyTitle: string;
    anomalyReasonBattery: string;
    anomalyReasonLow: string;
    anomalyQuestion: string;
    anomalyIgnoreBtn: string;
    anomalyKeepBtn: string;
    startChargeTitle: string;
    startChargeBtn: string;
    modeCompletedToggle: string;
    modeStartToggle: string;
    optionalSectionShow: string;
    optionalSectionHide: string;
    activeBannerBadge: string;
    activeStartedAt: string;
    activeStartBattery: string;
    activeOdometer: string;
    activeBlockHint: string;
    finishChargeBtn: string;
    cancelSessionBtn: string;
    cancelSessionTitle: string;
    cancelSessionDesc: string;
    cancelSessionConfirm: string;
    sessionStartedBanner: string;
    finishModalTitle: string;
    finishModalSubtitle: string;
    finishModalSaveBtn: string;
  };
  trips: {
    needVehicleTitle: string;
    needVehicleDesc: string;
    goToVehicle: string;
    activeLabel: string;
    startedAt: string;
    departure: string;
    initialBattery: string;
    plannedDistanceTag: string;
    logChargeInTrip: string;
    linkedChargesTitle: string;
    noLinkedCharges: string;
    totalAddedOnTrip: string;
    finishTitle: string;
    endOdometerLabel: string;
    minPlaceholder: string;
    endPctLabel: string;
    endDatetimeLabel: string;
    previewDist: string;
    previewExactConsumed: string;
    previewAvgKm: string;
    previewAvg100Km: string;
    cancelTrip: string;
    finishBtn: string;
    startTitle: string;
    startSubtitle: string;
    tripNameLabel: string;
    tripNamePlaceholder: string;
    currentKmLabel: string;
    startPctLabel: string;
    startDatetimeLabel: string;
    plannedDistLabel: string;
    plannedDistHint: string;
    reserveLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    predictionTitle: string;
    referenceUsed: string;
    estConsumed: string;
    estArrivalPct: string;
    insufficientNoCharge: string;
    suggestedStops: string;
    noStopsNeeded: string;
    stopsFormat: string;
    stopsDetailPrefix: string;
    stopsDetailMid: string;
    stopsDetailSuffix: string;
    predictionDisclaimer: string;
    startBtn: string;
    completedTitle: string;
    completedSubtitle: string;
    emptyCompleted: string;
    emptyCompletedDesc: string;
    colDist: string;
    colExact: string;
    colAvgKm: string;
    colAvg100Km: string;
    colCharges: string;
    deleteTitle: string;
    deleteDesc: string;
    deleteConfirm: string;
    errTitle: string;
    errStartOdo: string;
    errStartPct: string;
    errPlannedDist: string;
    errEndOdo: string;
    errEndPct: string;
  };
  insights: {
    needVehicleTitle: string;
    needVehicleDesc: string;
    goToVehicle: string;
    title: string;
    analyzedBasis: string;
    planTrip: string;
    emptyTitle: string;
    emptyDesc: string;
    logCharge: string;
    startTrip: string;
    generalRangeTitle: string;
    safeMargin: string;
    lastLevel: string;
    dailyVsTrips: string;
    dailyUsage: string;
    inTrips: string;
    tripHighlights: string;
    mostEfficient: string;
    highestConsumption: string;
    needMoreTrips: string;
    bucketsTitle: string;
    tripsCountLabel: string;
    safe85: string;
    noTripsInBucket: string;
    disclaimerStrong: string;
    disclaimerBody: string;
    habitsSectionTitle: string;
    avgChargesPerMonthLabel: string;
    chargesPerMonthUnit: string;
    chargesAcrossMonths: string;
    monthsUnit: string;
    avgPctPerChargeLabel: string;
    avgRangeLabel: string;
    bmsTitle: string;
    bmsSubtitle: string;
    bmsLastFullCycleLabel: string;
    bmsNoneYet: string;
    bmsLast100Label: string;
    bmsNo100Yet: string;
    bmsAcRecommended: string;
    bmsNoteStrong: string;
    bmsNoteBody: string;
    bmsStatusOk: string;
    bmsStatusDue: string;
    bmsStatusPending: string;
    elapsedToday: string;
    elapsedYesterday: string;
    elapsedDaysAgo: string;
    elapsedMonthsAgo: string;
    elapsedYearsAgo: string;
  };
  backup: {
    localTitle: string;
    localDesc: string;
    localDescNative: string;
    vehiclesCount: string;
    chargesCount: string;
    tripsCount: string;
    exportJson: string;
    offlineTag: string;
    exportCsv: string;
    sheetTag: string;
    importJson: string;
    restoreTag: string;
    clearLocal: string;
    clearLocalNative: string;
    driveTitle: string;
    driveDesc: string;
    driveOffline: string;
    driveConnectDesc: string;
    connecting: string;
    signInGoogle: string;
    connectedFallback: string;
    disconnect: string;
    saveNewDrive: string;
    refreshList: string;
    foundTitle: string;
    noneFound: string;
    updatedAt: string;
    updateBtn: string;
    restoreBtn: string;
    jsonGenerated: string;
    csvGenerated: string;
    googleConnected: string;
    googleDisconnected: string;
    driveSaved: string;
    driveUpdated: string;
    driveRestored: string;
    driveDeleted: string;
    localImported: string;
    localCleared: string;
    importTitle: string;
    importConfirm: string;
    clearTitle: string;
    clearDesc: string;
    clearConfirm: string;
    overwriteTitle: string;
    overwriteConfirm: string;
    restoreTitle: string;
    restoreConfirm: string;
    deleteDriveTitle: string;
    deleteDriveConfirm: string;
  };
  widget: {
    noVehicle: string;
    overallLabel: string;
    lastChargeLabel: string;
    noCharges: string;
    partialPrefix: string;
    baseLabel: string;
    chargingBadge: string;
    idleBadge: string;
    chargingDetailPrefix: string;
    idleDetail: string;
  };
}

export const TRANSLATIONS: Record<AppLanguage, Translations> = {
  'pt-BR': {
    nav: {
      dashboard: 'Visão Geral',
      dashboardShort: 'Início',
      charges: 'Recargas',
      trips: 'Viagens',
      insights: 'Insights',
      vehicle: 'Meu Veículo',
      vehicleShort: 'Veículo',
      backup: 'Backup & Dados',
      backupShort: 'Backup',
    },
    titles: {
      dashboard: 'Visão Geral',
      charges: 'Registro de Recargas',
      trips: 'Registro de Viagens',
      insights: 'Insights e Autonomia',
      vehicle: 'Cadastro do Veículo',
      backup: 'Exportação e Backup',
    },
    header: {
      selectVehicle: 'Selecionar veículo ativo',
      offline: 'Offline',
      newCharge: 'Nova Recarga',
      registerVehicle: 'Cadastrar Veículo',
      openSettings: 'Configurações',
      activeVehicleLabel: 'Veículo ativo',
      batteryLabel: 'Bateria',
      offlineModeActive: 'Modo offline ativo',
      activeChargeBtn: 'Recarga em andamento',
    },
    chargeTypes: {
      ac_home: 'Residencial (AC)',
      wallbox: 'Wallbox (AC)',
      dc_fast: 'Eletroposto (DC)',
      free: 'Gratuito',
      other: 'Outro',
    },
    common: {
      cancel: 'Cancelar',
      confirm: 'Confirmar',
      processing: 'Processando...',
      close: 'Fechar',
      save: 'Salvar',
      edit: 'Editar',
      delete: 'Excluir',
      optional: 'opcional',
      base: 'Base',
      noData: 'Sem dados',
    },
    pwa: {
      installApp: 'Instalar aplicativo offline',
      installIOS: 'Instalar no iPhone / iPad',
      iosTitle: 'Instalar no iPhone ou iPad',
      iosStep1: '1. Toque no botão Compartilhar na barra do Safari.',
      iosStep2: '2. Role para baixo e toque em Adicionar à Tela de Início.',
      iosStep3: '3. Confirme em Adicionar para usar offline.',
      understood: 'Entendi',
    },
    settings: {
      title: 'Configurações do aplicativo',
      subtitle: 'Preferências salvas localmente no navegador.',
      languageLabel: 'Idioma',
      currencyLabel: 'Moeda',
      themeLabel: 'Tema de fundo',
      themeLight: 'Claro',
      themeDark: 'Escuro',
      themeSystem: 'Sistema',
      accentLabel: 'Cor de destaque',
      accentEmerald: 'Esmeralda',
      accentCobalt: 'Azul Cobalto',
      accentAmber: 'Âmbar',
      accentGraphite: 'Grafite',
      fontLabel: 'Estilo de fonte',
      fontGeometric: 'Geométrica moderna',
      fontGeometricDesc: 'Plus Jakarta Sans + DM Sans',
      fontTechnical: 'Técnica / Automotiva',
      fontTechnicalDesc: 'Outfit + Public Sans',
      fontCompact: 'Alta legibilidade',
      fontCompactDesc: 'Manrope + IBM Plex Mono',
      densityLabel: 'Densidade do layout',
      densityComfortable: 'Confortável',
      densityCompact: 'Compacta',
      resetDefaults: 'Restaurar padrão',
      privacyPolicy: 'Política de Privacidade',
      proSectionTitle: 'Versão sem anúncios (Google Play)',
      proActiveBadge: 'Ativo — Sem anúncios',
      proManageBtn: 'Remover anúncios',
    },
    pro: {
      modalTitle: 'VoltLog Sem Anúncios',
      modalSubtitle: 'Compra única pela Google Play, sem assinatura mensal.',
      activeStatusTitle: 'Desbloqueio ativo neste dispositivo',
      activeStatusDesc: 'Os anúncios na aba Insights foram removidos.',
      benefit1: 'Remove o anúncio discreto exibido na aba Insights.',
      benefit2: 'Pagamento único vinculado à sua conta Google Play (funciona se trocar de celular).',
      benefit3: 'Ajuda a manter o aplicativo offline, leve e em evolução.',
      purchaseBtn: 'Desbloquear na Google Play',
      restoreBtn: 'Restaurar compra',
      oneTimeNote: 'Cobrança única processada com segurança pelo Google Play.',
      insightsAdLabel: 'Espaço reservado para anúncio (AdMob)',
      insightsAdDesc: 'Exibido apenas na aba Insights quando conectado à internet.',
      removeAdsBtn: 'Remover anúncios',
      msgPurchased: 'Compra confirmada! Os anúncios foram removidos.',
      msgRestored: 'Compra restaurada pela Google Play com sucesso.',
      msgCancelled: 'Compra cancelada.',
      msgNotFound: 'Nenhuma compra anterior encontrada nesta conta Google Play.',
      msgWebStoreOnly: 'Na versão publicada na Google Play Store, este botão abre o checkout oficial do Google Play no Android.',
      msgError: 'Não foi possível concluir a operação no Google Play.',
    },
    dashboard: {
      offlineBadge: 'Armazenamento 100% offline no navegador',
      welcomeTitle: 'Acompanhe o consumo real e as recargas do seu carro elétrico',
      welcomeDesc:
        'Cadastre a capacidade da bateria do seu veículo, registre suas recargas por porcentagem e odômetro, e acompanhe viagens completas com cálculo exato de energia consumida por quilômetro.',
      ctaRegisterVehicle: 'Cadastrar meu veículo',
      ctaLoadDemo: 'Carregar exemplo para explorar',
      step1Title: '1. Cadastro flexível',
      step1Desc:
        'Escolha marca e modelo da lista com bateria pré-preenchida ou edite qualquer campo manualmente.',
      step2Title: '2. Recargas inteligentes',
      step2Desc:
        'Informe % inicial, % final e KM atual. O app calcula kWh adicionados, kWh consumidos e distância percorrida.',
      step3Title: '3. Viagens e backup',
      step3Desc:
        'Vincule recargas feitas no trajeto a uma viagem ativa e faça backup em JSON, CSV ou Google Drive.',
      activeTripLabel: 'Viagem em andamento',
      startAt: 'Início em',
      linkedChargesCount: 'recarga(s) vinculada(s)',
      logChargeInTrip: 'Registrar recarga na viagem',
      finishTrip: 'Encerrar viagem',
      activeChargeLabel: 'Recarga em andamento',
      activeChargeInitial: 'Início:',
      finishChargeBtn: 'Encerrar recarga',
      openChargeBtn: 'Abrir recarga',
      avgKwhPerKm: 'Média de kW por KM',
      avgKmPerKwh: 'KM rodados / kWh',
      equivKmPerKwh: 'Equivale a',
      kmPerPercent: 'km a cada 1%',
      estRange100: 'Autonomia (100%):',
      awaitingData: 'Aguardando 2ª recarga ou viagem',
      kwhPer100Km: 'kW a cada 100 KM',
      avgCostPer100Km: 'Custo médio:',
      kmAnalyzed: 'km analisados',
      avgMonthlyConsumption: 'Média de consumo mensal',
      totalConsumed: 'Total consumido:',
      energyCharged: 'Energia recarregada',
      chargesAndTrips: 'recarga(s) · viagem(ns)',
      recentCharges: 'Recargas recentes',
      batteryOf: 'Bateria de',
      seeAll: 'Ver todas',
      noChargesForVehicle: 'Nenhuma recarga registrada para este veículo',
      logFirstCharge: 'Registrar primeira recarga',
      colDate: 'Data',
      colBattery: 'Bateria',
      colAdded: 'Adicionado',
      colConsumed: 'Consumido',
      colDistance: 'Distância',
      colAvg100Km: 'Média / 100 KM',
      sourcesAndTrips: 'Fontes de recarga & viagens',
      sourcesEmpty:
        'Quando você registrar recargas, verá aqui a proporção entre carregador residencial, wallbox e eletroposto rápido.',
      recentCompletedTrips: 'Últimas viagens encerradas',
      openTrips: 'Abrir viagens',
      noCompletedTrips: 'Nenhuma viagem concluída ainda.',
    },
    chart: {
      title: 'Consumo mensal',
      period6Months: '6 meses',
      period12Months: '12 meses',
      hoverHint: 'Passe o mouse ou toque em um mês para ver o detalhamento',
      consumedUnit: 'kWh consumidos',
      chargedUnit: 'kWh recarregados',
      tabConsumed: 'Consumo (kWh)',
      tabComparison: 'Consumo vs. Recarga',
      tabDistance: 'Distância (km)',
      emptyTitle: 'Ainda não há histórico neste período',
      emptyDesc:
        'A partir da segunda recarga registrada ou ao encerrar sua primeira viagem, o gráfico exibirá a evolução mensal automaticamente.',
      legendConsumed: 'Energia consumida (kWh)',
      legendCharged: 'Energia recarregada (kWh)',
      legendDistance: 'Distância rodada (km)',
      unitLabel: 'Unidade:',
    },
    vehicle: {
      registerTitle: 'Cadastrar veículo elétrico',
      editTitle: 'Editar veículo cadastrado',
      subtitle:
        'Escolha nas listas sugeridas para pré-preencher a bateria ou digite livremente qualquer marca, modelo e capacidade.',
      cancelEdit: 'Cancelar edição',
      brandLabel: 'Marca do veículo',
      brandPlaceholder: 'Ex.: BYD, Geely, GWM, Volvo ou digite outra...',
      modelLabel: 'Modelo do veículo',
      modelPlaceholder: 'Ex.: Dolphin GS, EX5, EX30 ou digite manualmente...',
      modelsCount: 'modelo(s)',
      capacityLabel: 'Capacidade da bateria (kWh / kW)',
      capacityHint: 'Editável manualmente a qualquer momento.',
      nicknameLabel: 'Apelido / Identificação (opcional)',
      nicknamePlaceholder: 'Ex.: Dolphin Garagem',
      rateLabel: 'Tarifa residencial média (opcional)',
      rateHint: 'Ajuda a estimar o custo ao registrar recargas.',
      odometerLabel: 'Odômetro de referência (km, opcional)',
      saveChanges: 'Salvar alterações',
      saveVehicle: 'Salvar veículo',
      registeredList: 'Veículos cadastrados',
      registeredSubtitle:
        'Selecione qual veículo está ativo no painel e nos novos registros.',
      emptyTitle: 'Nenhum veículo cadastrado',
      emptyDesc: 'Preencha os dados ao lado para começar a registrar suas recargas.',
      activeBadge: 'Veículo ativo',
      selectVehicle: 'Selecionar veículo',
      deleteTitle: 'Excluir veículo?',
      deleteDesc:
        'Todas as recargas e viagens vinculadas a este veículo também serão removidas do armazenamento local.',
      deleteConfirm: 'Excluir veículo',
      errBrand: 'Informe a marca do veículo.',
      errModel: 'Informe o modelo do veículo.',
      errCapacity: 'Informe uma capacidade de bateria válida em kW/kWh (ex.: 44,9).',
      errRate: 'Tarifa de energia inválida.',
      errOdometer: 'Odômetro inicial inválido.',
      savedNew: 'Veículo cadastrado com sucesso.',
      savedEdit: 'Dados do veículo atualizados e recargas recalculadas.',
      refreshCatalog: 'Atualizar lista',
      refreshingCatalog: 'Atualizando...',
      catalogUpdated: 'Lista de marcas e modelos atualizada.',
      catalogOffline: 'Não foi possível buscar atualizações; usando lista local do aplicativo.',
    },
    charges: {
      needVehicleTitle: 'Cadastre um veículo primeiro',
      needVehicleDesc:
        'Para calcular os kWh adicionados e consumidos automaticamente, o aplicativo precisa saber a capacidade da bateria do seu carro.',
      goToVehicle: 'Ir para cadastro do veículo',
      newTitle: 'Registrar nova recarga',
      editTitle: 'Editar recarga',
      capacityLabel: 'Capacidade de',
      lastRecord: 'Último registro:',
      startPctLabel: 'Bateria no início (%)',
      endPctLabel: 'Bateria no final (%)',
      odometerLabel: 'KM atual do veículo',
      datetimeLabel: 'Data e hora',
      linkActiveTripTitle: 'Vincular recarga à viagem em andamento:',
      linkActiveTripDesc:
        'Os kWh adicionados nesta recarga serão somados automaticamente ao cálculo exato de consumo da viagem.',
      linkTripLabel: 'Vincular a uma viagem (opcional)',
      noTripLink: 'Sem vínculo com viagem',
      tripActiveTag: 'Em andamento',
      tripCompletedTag: 'Encerrada',
      chargerTypeLabel: 'Tipo de carregador',
      costLabel: 'Custo total (opcional)',
      estimateByRate: 'Estimar pela tarifa',
      locationLabel: 'Local (opcional)',
      locationPlaceholder: 'Ex.: Garagem, Shopping...',
      notesLabel: 'Observações (opcional)',
      notesPlaceholder: 'Ex.: Carga completa antes de viajar',
      previewAdded: 'Prévia: kWh adicionados',
      previewConsumed: 'Prévia: kWh consumidos desde a última',
      previewDistance: 'Prévia: distância percorrida',
      previewAvg100Km: 'Consumo médio do trecho',
      firstRecordBase: '1º registro (base)',
      updateBtn: 'Atualizar recarga',
      saveBtn: 'Salvar recarga',
      historyTitle: 'Histórico de recargas',
      historySubtitle:
        'Valores calculados automaticamente a partir da capacidade da bateria',
      searchPlaceholder: 'Buscar local, viagem, km...',
      allChargers: 'Todos os carregadores',
      emptyHistory: 'Nenhuma recarga registrada ainda',
      emptyHistoryDesc: 'Preencha os campos acima para salvar seu primeiro registro.',
      emptyFilter: 'Nenhuma recarga encontrada para este filtro',
      emptyFilterDesc: 'Tente limpar a busca ou selecionar outro tipo de carregador.',
      colDateLocal: 'Data / Local',
      colOdometer: 'Odômetro',
      colBattery: 'Bateria',
      colAdded: 'Adicionado',
      colConsumed: 'Consumido',
      colDistance: 'Distância',
      colAvg100Km: 'Média / 100 KM',
      colCost: 'Custo',
      colActions: 'Ações',
      tripPrefix: 'Viagem:',
      deleteTitle: 'Excluir registro de recarga?',
      deleteDesc:
        'Ao excluir esta recarga, o aplicativo recalculará automaticamente o consumo e a distância do registro seguinte.',
      deleteConfirm: 'Excluir recarga',
      errStartPct: 'Informe a % inicial da bateria entre 0 e 100.',
      errEndPct: 'Informe a % final da bateria entre 0 e 100.',
      errEndLessStart: 'A % final da bateria deve ser maior ou igual à % inicial.',
      errOdometer: 'Informe a quilometragem (KM) atual do veículo.',
      errOdometerLower: 'A quilometragem informada é menor que o último registro.',
      errCost: 'Informe um valor de custo válido.',
      savedSummaryAdded: 'kWh adicionados',
      savedSummaryConsumed: 'kWh consumidos',
      savedSummaryDist: 'km percorridos',
      skipIntervalLabel: 'Ignorar intervalo anterior (reiniciar base)',
      skipIntervalHint:
        'Marque se houve recargas sem registro desde o último lançamento. Esta recarga será salva, mas o trecho anterior não entra na média de consumo.',
      previewSkippedBase: 'Base reiniciada (intervalo ignorado)',
      tableBaseReset: 'Base (reiniciada)',
      anomalyTitle: 'Intervalo incomum detectado',
      anomalyReasonBattery:
        'A bateria inicial está igual ou maior que o fim da carga anterior após rodar',
      anomalyReasonLow:
        'O consumo calculado neste intervalo ficou muito abaixo do normal',
      anomalyQuestion:
        'Você fez recargas sem registrar nesse período? Se sim, ignore o intervalo anterior para não distorcer sua média de consumo.',
      anomalyIgnoreBtn: 'Ignorar intervalo anterior',
      anomalyKeepBtn: 'Incluir mesmo assim',
      startChargeTitle: 'Iniciar nova recarga',
      startChargeBtn: 'Iniciar recarga',
      modeCompletedToggle: 'Já terminou? Registrar completa',
      modeStartToggle: 'Voltar para iniciar recarga',
      optionalSectionShow: 'Mais opções (data, carregador, custo, local...)',
      optionalSectionHide: 'Ocultar opções adicionais',
      activeBannerBadge: 'Recarga em andamento',
      activeStartedAt: 'Iniciada em',
      activeStartBattery: 'Bateria inicial',
      activeOdometer: 'Odômetro',
      activeBlockHint:
        'Encerre ou cancele esta sessão antes de iniciar uma nova recarga para este veículo.',
      finishChargeBtn: 'Encerrar recarga',
      cancelSessionBtn: 'Cancelar recarga',
      cancelSessionTitle: 'Cancelar recarga em andamento?',
      cancelSessionDesc:
        'Os dados iniciais salvos temporariamente para esta sessão serão descartados.',
      cancelSessionConfirm: 'Descartar sessão',
      sessionStartedBanner:
        'Recarga iniciada e salva! Mesmo que o app seja fechado, você pode voltar aqui e encerrar quando terminar.',
      finishModalTitle: 'Encerrar recarga',
      finishModalSubtitle:
        'Informe a porcentagem final da bateria para concluir e salvar o registro definitivo.',
      finishModalSaveBtn: 'Salvar recarga',
    },
    trips: {
      needVehicleTitle: 'Cadastre um veículo primeiro',
      needVehicleDesc:
        'O cálculo exato de consumo em viagens depende da capacidade da bateria configurada no veículo.',
      goToVehicle: 'Ir para cadastro do veículo',
      activeLabel: 'Viagem em andamento',
      startedAt: 'Iniciada em',
      departure: 'Partida:',
      initialBattery: 'Bateria inicial:',
      plannedDistanceTag: 'Distância prevista:',
      logChargeInTrip: 'Registrar recarga nesta viagem',
      linkedChargesTitle: 'Recargas vinculadas durante o trajeto',
      noLinkedCharges:
        'Nenhuma recarga vinculada ainda. Caso precise carregar no caminho, vá em Recargas e mantenha a opção de vínculo marcada.',
      totalAddedOnTrip: 'Total adicionado no trajeto',
      finishTitle: 'Encerrar viagem e calcular consumo',
      endOdometerLabel: 'KM final do veículo',
      minPlaceholder: 'Mínimo',
      endPctLabel: 'Bateria final (%)',
      endDatetimeLabel: 'Data e hora de chegada',
      previewDist: 'Distância',
      previewExactConsumed: 'Consumo exato total',
      previewAvgKm: 'Média kW por KM',
      previewAvg100Km: 'Média por 100 KM',
      cancelTrip: 'Cancelar viagem',
      finishBtn: 'Encerrar viagem',
      startTitle: 'Iniciar nova viagem',
      startSubtitle:
        'Registre a % da bateria e o odômetro na saída. Durante a viagem, você poderá vincular recargas intermediárias para obter o consumo real completo.',
      tripNameLabel: 'Nome / Destino da viagem',
      tripNamePlaceholder: 'Ex.: São Paulo → Campinas',
      currentKmLabel: 'KM atual',
      startPctLabel: 'Bateria na saída (%)',
      startDatetimeLabel: 'Data e hora de saída',
      plannedDistLabel: 'Distância estimada (km, opcional)',
      plannedDistHint: 'Preencha para simular bateria na chegada e paradas.',
      reserveLabel: 'Reserva mínima na chegada (%)',
      notesLabel: 'Observações (opcional)',
      notesPlaceholder: 'Ex.: Velocidade de cruzeiro, clima...',
      predictionTitle: 'Previsão local para esta viagem',
      referenceUsed: 'Referência usada:',
      estConsumed: 'Consumo estimado no trajeto',
      estArrivalPct: 'Bateria prevista na chegada (sem recarga)',
      insufficientNoCharge: 'Insuficiente sem recarga',
      suggestedStops: 'Paradas sugeridas',
      noStopsNeeded: 'Nenhuma parada necessária',
      stopsFormat: 'parada(s)',
      stopsDetailPrefix: 'Para chegar com pelo menos',
      stopsDetailMid: 'de bateria, programe',
      stopsDetailSuffix: 'por parada (considerando janela prática até ~80%).',
      predictionDisclaimer:
        'Esta é apenas uma sugestão estimada — a acuracidade aumenta com mais registros e não podemos garantir a autonomia real durante o percurso.',
      startBtn: 'Iniciar viagem',
      completedTitle: 'Viagens concluídas',
      completedSubtitle:
        'Cálculo exato: variação líquida da bateria + energia das recargas vinculadas durante o percurso.',
      emptyCompleted: 'Nenhuma viagem encerrada ainda',
      emptyCompletedDesc:
        'Inicie uma viagem acima e encerre ao chegar ao destino para ver a eficiência completa.',
      colDist: 'Distância',
      colExact: 'Consumo exato',
      colAvgKm: 'Média kW / KM',
      colAvg100Km: 'Média / 100 KM',
      colCharges: 'Recargas na viagem',
      deleteTitle: 'Excluir viagem?',
      deleteDesc:
        'As recargas vinculadas continuarão salvas no seu histórico, apenas sem vínculo com esta viagem.',
      deleteConfirm: 'Excluir viagem',
      errTitle: 'Informe um título para identificar a viagem.',
      errStartOdo: 'Informe a quilometragem (KM) atual.',
      errStartPct: 'Informe a % da bateria inicial entre 0 e 100.',
      errPlannedDist: 'Informe uma distância estimada válida ou deixe em branco.',
      errEndOdo: 'A KM final deve ser maior ou igual à KM inicial.',
      errEndPct: 'Informe a % da bateria final entre 0 e 100.',
    },
    insights: {
      needVehicleTitle: 'Cadastre um veículo primeiro',
      needVehicleDesc:
        'Os insights de autonomia e planejamento dependem da capacidade da bateria e dos registros do veículo.',
      goToVehicle: 'Ir para cadastro do veículo',
      title: 'Autonomia estimada e insights locais',
      analyzedBasis: 'trecho(s) de recarga e viagem(ns) analisados',
      planTrip: 'Planejar viagem',
      emptyTitle: 'Ainda não há dados suficientes para gerar insights',
      emptyDesc:
        'Registre ao menos 2 recargas ou conclua 1 viagem para calcular automaticamente sua autonomia geral em KM, o comparativo dia a dia vs. viagens e as médias por faixa de distância.',
      logCharge: 'Registrar recarga',
      startTrip: 'Iniciar viagem',
      generalRangeTitle: 'Autonomia geral estimada',
      safeMargin: 'Margem segura (85%):',
      lastLevel: 'Último nível',
      dailyVsTrips: 'Dia a dia vs. viagens',
      dailyUsage: 'Uso cotidiano:',
      inTrips: 'Em viagens:',
      tripHighlights: 'Destaques em viagens',
      mostEfficient: 'Mais econômica:',
      highestConsumption: 'Maior consumo:',
      needMoreTrips:
        'Conclua viagens para comparar trajetos mais e menos econômicos.',
      bucketsTitle: 'Autonomia média em viagens por faixa de distância',
      tripsCountLabel: 'viagem(ns)',
      safe85: 'Seguro (85%):',
      noTripsInBucket: 'Nenhuma viagem concluída nesta faixa.',
      disclaimerStrong: 'Nota sobre precisão:',
      disclaimerBody:
        'estes cálculos rodam 100% localmente a partir do seu histórico e ficam mais precisos conforme novas recargas e viagens são registradas. São apenas estimativas de apoio e não garantem a autonomia real, pois velocidade, subidas, clima, ar-condicionado e peso transportado alteram o consumo.',
      habitsSectionTitle: 'Hábitos de recarga e calibração do BMS',
      avgChargesPerMonthLabel: 'Média de recargas / mês',
      chargesPerMonthUnit: 'recargas/mês',
      chargesAcrossMonths: 'recarga(s) em',
      monthsUnit: 'mês(es)',
      avgPctPerChargeLabel: 'Média por recarga',
      avgRangeLabel: 'Faixa média:',
      bmsTitle: 'Calibração do BMS',
      bmsSubtitle: 'Ciclo completo ininterrupto abaixo de 10% até 100%',
      bmsLastFullCycleLabel: 'Último ciclo (< 10% → 100%)',
      bmsNoneYet: 'Nenhum ciclo abaixo de 10% até 100% registrado ainda.',
      bmsLast100Label: 'Última recarga até 100%',
      bmsNo100Yet: 'Nenhuma recarga até 100% registrada.',
      bmsAcRecommended: 'Ideal: carga AC lenta',
      bmsNoteStrong: 'Por que < 10%?',
      bmsNoteBody:
        'Fabricantes de baterias LFP (como a BYD) costumam recomendar descer abaixo de 10% e carregar ininterruptamente até 100% em AC a cada 3 a 6 meses (além de cargas periódicas até 100% para balanceamento). Baterias NMC geralmente não exigem descargas profundas e se calibram naturalmente.',
      bmsStatusOk: 'Em dia',
      bmsStatusDue: 'Mais de 6 meses',
      bmsStatusPending: 'Pendente',
      elapsedToday: 'Hoje',
      elapsedYesterday: 'Ontem (há 1 dia)',
      elapsedDaysAgo: 'Há {n} dias',
      elapsedMonthsAgo: 'Há ~{m} meses ({n} dias)',
      elapsedYearsAgo: 'Há ~{y} ano(s) ({n} dias)',
    },
    backup: {
      localTitle: 'Exportar e importar localmente',
      localDesc:
        'Seus registros ficam armazenados apenas no navegador deste dispositivo. Exporte um arquivo JSON para guardar ou transferir seus dados offline para outro aparelho.',
      localDescNative:
        'Seus registros ficam salvos localmente neste aparelho. Exporte um arquivo JSON para guardar onde preferir (Arquivos, Drive, WhatsApp ou e-mail) ou transferir para outro celular.',
      vehiclesCount: 'Veículos',
      chargesCount: 'Recargas',
      tripsCount: 'Viagens',
      exportJson: 'Exportar backup completo (.json)',
      offlineTag: 'Offline',
      exportCsv: 'Exportar recargas para Excel (.csv)',
      sheetTag: 'Planilha',
      importJson: 'Importar backup (.json)',
      restoreTag: 'Restaurar',
      clearLocal: 'Limpar todos os dados locais deste navegador',
      clearLocalNative: 'Limpar todos os dados locais deste aparelho',
      driveTitle: 'Backup no Google Drive',
      driveDesc:
        'Salve e restaure uma cópia de segurança dos seus dados diretamente na sua conta do Google Drive quando estiver conectado à internet.',
      driveOffline:
        'Você está offline no momento. Os registros continuam salvos localmente, e a sincronização com o Google Drive ficará disponível assim que a conexão retornar.',
      driveConnectDesc:
        'Conecte sua conta Google para criar e gerenciar arquivos de backup exclusivos do VoltLog no seu Google Drive.',
      connecting: 'Conectando...',
      signInGoogle: 'Sign in with Google',
      connectedFallback: 'Conta Google conectada',
      disconnect: 'Desconectar',
      saveNewDrive: 'Salvar novo backup no Drive',
      refreshList: 'Atualizar lista',
      foundTitle: 'Backups encontrados no Google Drive',
      noneFound:
        'Nenhum arquivo de backup do VoltLog encontrado ainda. Clique em "Salvar novo backup no Drive" para criar o primeiro.',
      updatedAt: 'Atualizado em',
      updateBtn: 'Atualizar',
      restoreBtn: 'Restaurar',
      jsonGenerated: 'Arquivo JSON de backup gerado.',
      csvGenerated: 'Planilha CSV de recargas gerada.',
      googleConnected: 'Conectado ao Google Drive com sucesso.',
      googleDisconnected: 'Sessão do Google Drive encerrada.',
      driveSaved: 'Backup salvo no Google Drive com sucesso.',
      driveUpdated: 'Arquivo atualizado no Google Drive.',
      driveRestored: 'Dados restaurados do Google Drive com sucesso.',
      driveDeleted: 'Backup removido do Google Drive.',
      localImported: 'Backup local importado com sucesso.',
      localCleared: 'Todos os dados locais foram apagados.',
      importTitle: 'Importar backup local?',
      importConfirm: 'Importar e substituir',
      clearTitle: 'Apagar todos os dados locais?',
      clearDesc:
        'Todos os veículos, recargas e viagens salvos neste dispositivo serão removidos permanentemente. Faça um backup antes se desejar preservá-los.',
      clearConfirm: 'Apagar tudo',
      overwriteTitle: 'Sobrescrever backup no Google Drive?',
      overwriteConfirm: 'Sobrescrever arquivo',
      restoreTitle: 'Restaurar backup do Google Drive?',
      restoreConfirm: 'Restaurar dados',
      deleteDriveTitle: 'Excluir arquivo do Google Drive?',
      deleteDriveConfirm: 'Excluir do Drive',
    },
    widget: {
      noVehicle: 'Nenhum veículo ativo',
      overallLabel: 'Média geral',
      lastChargeLabel: 'Última recarga',
      noCharges: 'Nenhuma recarga',
      partialPrefix: 'Parcial:',
      baseLabel: 'Base (1º reg.)',
      chargingBadge: 'Em recarga',
      idleBadge: 'Sem recarga',
      chargingDetailPrefix: 'Recarga em andamento · Início:',
      idleDetail: 'Nenhuma recarga em andamento',
    },
  },
  en: {
    nav: {
      dashboard: 'Overview',
      dashboardShort: 'Home',
      charges: 'Charges',
      trips: 'Trips',
      insights: 'Insights',
      vehicle: 'My Vehicle',
      vehicleShort: 'Vehicle',
      backup: 'Backup & Data',
      backupShort: 'Backup',
    },
    titles: {
      dashboard: 'Overview',
      charges: 'Charging Log',
      trips: 'Trip Tracker',
      insights: 'Insights & Range',
      vehicle: 'Vehicle Setup',
      backup: 'Export & Backup',
    },
    header: {
      selectVehicle: 'Select active vehicle',
      offline: 'Offline',
      newCharge: 'New Charge',
      registerVehicle: 'Add Vehicle',
      openSettings: 'Settings',
      activeVehicleLabel: 'Active vehicle',
      batteryLabel: 'Battery',
      offlineModeActive: 'Offline mode active',
      activeChargeBtn: 'Charging in progress',
    },
    chargeTypes: {
      ac_home: 'Home Outlet (AC)',
      wallbox: 'Wallbox (AC)',
      dc_fast: 'DC Fast Charger',
      free: 'Free Charger',
      other: 'Other',
    },
    common: {
      cancel: 'Cancel',
      confirm: 'Confirm',
      processing: 'Processing...',
      close: 'Close',
      save: 'Save',
      edit: 'Edit',
      delete: 'Delete',
      optional: 'optional',
      base: 'Baseline',
      noData: 'No data',
    },
    pwa: {
      installApp: 'Install offline app',
      installIOS: 'Install on iPhone / iPad',
      iosTitle: 'Install on iPhone or iPad',
      iosStep1: '1. Tap the Share button in the Safari toolbar.',
      iosStep2: '2. Scroll down and tap Add to Home Screen.',
      iosStep3: '3. Tap Add to use the app offline.',
      understood: 'Got it',
    },
    settings: {
      title: 'Application Settings',
      subtitle: 'Preferences are stored locally in your browser.',
      languageLabel: 'Language',
      currencyLabel: 'Currency',
      themeLabel: 'Background theme',
      themeLight: 'Light',
      themeDark: 'Dark',
      themeSystem: 'System',
      accentLabel: 'Accent color',
      accentEmerald: 'Emerald',
      accentCobalt: 'Cobalt Blue',
      accentAmber: 'Amber',
      accentGraphite: 'Graphite',
      fontLabel: 'Font style',
      fontGeometric: 'Modern Geometric',
      fontGeometricDesc: 'Plus Jakarta Sans + DM Sans',
      fontTechnical: 'Technical / Automotive',
      fontTechnicalDesc: 'Outfit + Public Sans',
      fontCompact: 'High Legibility',
      fontCompactDesc: 'Manrope + IBM Plex Mono',
      densityLabel: 'Layout density',
      densityComfortable: 'Comfortable',
      densityCompact: 'Compact',
      resetDefaults: 'Reset to defaults',
      privacyPolicy: 'Privacy Policy',
      proSectionTitle: 'Ad-Free Version (Google Play)',
      proActiveBadge: 'Active — Ad-Free',
      proManageBtn: 'Remove ads',
    },
    pro: {
      modalTitle: 'VoltLog Ad-Free',
      modalSubtitle: 'One-time purchase on Google Play, no monthly subscription.',
      activeStatusTitle: 'Unlock active on this device',
      activeStatusDesc: 'Ads on the Insights tab have been removed.',
      benefit1: 'Removes the ad slot shown on the Insights tab.',
      benefit2: 'One-time purchase linked to your Google Play account (restorable on new devices).',
      benefit3: 'Supports ongoing updates for this offline-first EV logbook.',
      purchaseBtn: 'Unlock on Google Play',
      restoreBtn: 'Restore purchase',
      oneTimeNote: 'One-time payment securely processed by Google Play.',
      insightsAdLabel: 'Reserved AdMob banner slot',
      insightsAdDesc: 'Shown only in the Insights tab while connected to the internet.',
      removeAdsBtn: 'Remove ads',
      msgPurchased: 'Purchase confirmed! Ads have been removed.',
      msgRestored: 'Google Play purchase restored successfully.',
      msgCancelled: 'Purchase cancelled.',
      msgNotFound: 'No previous purchase found for this Google Play account.',
      msgWebStoreOnly: 'In the Google Play Store Android release, this button opens the official Google Play Billing checkout.',
      msgError: 'Unable to complete the Google Play request.',
    },
    dashboard: {
      offlineBadge: '100% offline browser storage',
      welcomeTitle: 'Track real-world consumption and charging for your EV',
      welcomeDesc:
        'Configure your vehicle battery capacity, log charging sessions by battery percentage and odometer, and track complete trips with exact kWh/km calculations.',
      ctaRegisterVehicle: 'Add my vehicle',
      ctaLoadDemo: 'Load sample data to explore',
      step1Title: '1. Flexible setup',
      step1Desc:
        'Pick brand and model from the catalog with pre-filled battery capacity or type any values manually.',
      step2Title: '2. Smart charging logs',
      step2Desc:
        'Enter start %, end %, and current odometer. The app computes kWh added, kWh consumed, and distance driven.',
      step3Title: '3. Trips & backup',
      step3Desc:
        'Link mid-trip charges to an active trip and back up your records to JSON, CSV, or Google Drive.',
      activeTripLabel: 'Active trip',
      startAt: 'Started at',
      linkedChargesCount: 'linked charge(s)',
      logChargeInTrip: 'Log trip charge',
      finishTrip: 'End trip',
      activeChargeLabel: 'Charging in progress',
      activeChargeInitial: 'Started:',
      finishChargeBtn: 'Finish charge',
      openChargeBtn: 'Open charge',
      avgKwhPerKm: 'Avg kWh per KM',
      avgKmPerKwh: 'KM driven / kWh',
      equivKmPerKwh: 'Equivalent to',
      kmPerPercent: 'km per 1%',
      estRange100: 'Range (100%):',
      awaitingData: 'Waiting for 2nd charge or trip',
      kwhPer100Km: 'kWh per 100 KM',
      avgCostPer100Km: 'Avg cost:',
      kmAnalyzed: 'km analyzed',
      avgMonthlyConsumption: 'Monthly avg consumption',
      totalConsumed: 'Total consumed:',
      energyCharged: 'Energy charged',
      chargesAndTrips: 'charge(s) · trip(s)',
      recentCharges: 'Recent charges',
      batteryOf: 'Battery',
      seeAll: 'View all',
      noChargesForVehicle: 'No charges logged for this vehicle yet',
      logFirstCharge: 'Log first charge',
      colDate: 'Date',
      colBattery: 'Battery',
      colAdded: 'Added',
      colConsumed: 'Consumed',
      colDistance: 'Distance',
      colAvg100Km: 'Avg / 100 KM',
      sourcesAndTrips: 'Charging sources & trips',
      sourcesEmpty:
        'Once you log charges, you will see the split across home AC, wallbox, and DC fast chargers.',
      recentCompletedTrips: 'Recent completed trips',
      openTrips: 'Open trips',
      noCompletedTrips: 'No completed trips yet.',
    },
    chart: {
      title: 'Monthly consumption',
      period6Months: '6 months',
      period12Months: '12 months',
      hoverHint: 'Hover or tap a month to view details',
      consumedUnit: 'kWh consumed',
      chargedUnit: 'kWh charged',
      tabConsumed: 'Consumed (kWh)',
      tabComparison: 'Consumed vs. Charged',
      tabDistance: 'Distance (km)',
      emptyTitle: 'No history in this period yet',
      emptyDesc:
        'After your second charge log or first completed trip, the chart will display monthly trends automatically.',
      legendConsumed: 'Energy consumed (kWh)',
      legendCharged: 'Energy charged (kWh)',
      legendDistance: 'Distance driven (km)',
      unitLabel: 'Unit:',
    },
    vehicle: {
      registerTitle: 'Add electric vehicle',
      editTitle: 'Edit vehicle',
      subtitle:
        'Select from suggested lists to pre-fill battery capacity, or freely type any brand, model, and capacity.',
      cancelEdit: 'Cancel edit',
      brandLabel: 'Vehicle brand',
      brandPlaceholder: 'e.g., BYD, Geely, Volvo, Tesla, or type any...',
      modelLabel: 'Vehicle model',
      modelPlaceholder: 'e.g., Dolphin GS, EX5, EX30, or type manually...',
      modelsCount: 'model(s)',
      capacityLabel: 'Battery capacity (kWh / kW)',
      capacityHint: 'Freely editable at any time.',
      nicknameLabel: 'Nickname / Label (optional)',
      nicknamePlaceholder: 'e.g., Daily Commuter',
      rateLabel: 'Avg home electricity rate (optional)',
      rateHint: 'Helps estimate cost when logging charges.',
      odometerLabel: 'Reference odometer (km, optional)',
      saveChanges: 'Save changes',
      saveVehicle: 'Save vehicle',
      registeredList: 'Registered vehicles',
      registeredSubtitle:
        'Choose which vehicle is active on the dashboard and new logs.',
      emptyTitle: 'No vehicles registered',
      emptyDesc: 'Fill out the form to start logging your charging sessions.',
      activeBadge: 'Active vehicle',
      selectVehicle: 'Select vehicle',
      deleteTitle: 'Delete vehicle?',
      deleteDesc:
        'All charging logs and trips linked to this vehicle will also be removed from local storage.',
      deleteConfirm: 'Delete vehicle',
      errBrand: 'Please enter the vehicle brand.',
      errModel: 'Please enter the vehicle model.',
      errCapacity: 'Please enter a valid battery capacity in kWh (e.g. 44.9).',
      errRate: 'Invalid energy rate.',
      errOdometer: 'Invalid reference odometer.',
      savedNew: 'Vehicle added successfully.',
      savedEdit: 'Vehicle updated and charge records recalculated.',
      refreshCatalog: 'Update catalog',
      refreshingCatalog: 'Updating...',
      catalogUpdated: 'Brands and models catalog updated.',
      catalogOffline: 'Could not reach updates; using built-in vehicle catalog.',
    },
    charges: {
      needVehicleTitle: 'Add a vehicle first',
      needVehicleDesc:
        'To compute kWh added and consumed automatically, the app needs your vehicle battery capacity.',
      goToVehicle: 'Go to vehicle setup',
      newTitle: 'Log new charge',
      editTitle: 'Edit charge',
      capacityLabel: 'Capacity:',
      lastRecord: 'Last record:',
      startPctLabel: 'Start battery (%)',
      endPctLabel: 'End battery (%)',
      odometerLabel: 'Current odometer (KM)',
      datetimeLabel: 'Date & time',
      linkActiveTripTitle: 'Link charge to active trip:',
      linkActiveTripDesc:
        'The kWh added in this session will be included in the exact total consumption of the trip.',
      linkTripLabel: 'Link to a trip (optional)',
      noTripLink: 'No trip link',
      tripActiveTag: 'Active',
      tripCompletedTag: 'Completed',
      chargerTypeLabel: 'Charger type',
      costLabel: 'Total cost (optional)',
      estimateByRate: 'Estimate from rate',
      locationLabel: 'Location (optional)',
      locationPlaceholder: 'e.g., Home garage, Highway...',
      notesLabel: 'Notes (optional)',
      notesPlaceholder: 'e.g., Full charge before road trip',
      previewAdded: 'Preview: kWh added',
      previewConsumed: 'Preview: kWh consumed since last',
      previewDistance: 'Preview: distance driven',
      previewAvg100Km: 'Interval avg consumption',
      firstRecordBase: '1st record (baseline)',
      updateBtn: 'Update charge',
      saveBtn: 'Save charge',
      historyTitle: 'Charging history',
      historySubtitle: 'Values computed automatically from battery capacity',
      searchPlaceholder: 'Search location, trip, km...',
      allChargers: 'All chargers',
      emptyHistory: 'No charges logged yet',
      emptyHistoryDesc: 'Fill out the form above to save your first charging session.',
      emptyFilter: 'No charges match this filter',
      emptyFilterDesc: 'Try clearing the search or picking another charger type.',
      colDateLocal: 'Date / Location',
      colOdometer: 'Odometer',
      colBattery: 'Battery',
      colAdded: 'Added',
      colConsumed: 'Consumed',
      colDistance: 'Distance',
      colAvg100Km: 'Avg / 100 KM',
      colCost: 'Cost',
      colActions: 'Actions',
      tripPrefix: 'Trip:',
      deleteTitle: 'Delete charge record?',
      deleteDesc:
        'Deleting this record will automatically recalculate consumption and distance for the following session.',
      deleteConfirm: 'Delete charge',
      errStartPct: 'Enter start battery % between 0 and 100.',
      errEndPct: 'Enter end battery % between 0 and 100.',
      errEndLessStart: 'End battery % must be greater than or equal to start %.',
      errOdometer: 'Enter current vehicle odometer (KM).',
      errOdometerLower: 'Entered odometer is lower than the previous record.',
      errCost: 'Enter a valid cost amount.',
      savedSummaryAdded: 'kWh added',
      savedSummaryConsumed: 'kWh consumed',
      savedSummaryDist: 'km driven',
      skipIntervalLabel: 'Ignore previous interval (reset baseline)',
      skipIntervalHint:
        'Check this if you had unlogged charges since the last record. This charge will be saved, but the previous gap will be excluded from consumption averages.',
      previewSkippedBase: 'Baseline reset (interval ignored)',
      tableBaseReset: 'Baseline (reset)',
      anomalyTitle: 'Unusual interval detected',
      anomalyReasonBattery:
        'Starting battery % is equal to or higher than the previous charge after driving',
      anomalyReasonLow:
        'Calculated consumption for this interval is unusually low',
      anomalyQuestion:
        'Did you charge without logging during this period? If so, ignore the previous interval to keep your consumption averages accurate.',
      anomalyIgnoreBtn: 'Ignore previous interval',
      anomalyKeepBtn: 'Include anyway',
      startChargeTitle: 'Start new charge',
      startChargeBtn: 'Start charging',
      modeCompletedToggle: 'Already finished? Log complete',
      modeStartToggle: 'Back to start charge',
      optionalSectionShow: 'More options (date, charger, cost, location...)',
      optionalSectionHide: 'Hide additional options',
      activeBannerBadge: 'Charging in progress',
      activeStartedAt: 'Started',
      activeStartBattery: 'Start battery',
      activeOdometer: 'Odometer',
      activeBlockHint:
        'Finish or cancel this session before starting another charge for this vehicle.',
      finishChargeBtn: 'Finish charge',
      cancelSessionBtn: 'Cancel charge',
      cancelSessionTitle: 'Cancel active charge?',
      cancelSessionDesc:
        'The temporarily saved starting data for this session will be discarded.',
      cancelSessionConfirm: 'Discard session',
      sessionStartedBanner:
        'Charging session started and saved! Even if you close the app, you can return anytime to finish it.',
      finishModalTitle: 'Finish charging',
      finishModalSubtitle:
        'Enter the final battery percentage to complete and save your charge record.',
      finishModalSaveBtn: 'Save charge',
    },
    trips: {
      needVehicleTitle: 'Add a vehicle first',
      needVehicleDesc:
        'Exact trip energy calculations depend on the battery capacity configured for your vehicle.',
      goToVehicle: 'Go to vehicle setup',
      activeLabel: 'Trip in progress',
      startedAt: 'Started',
      departure: 'Start:',
      initialBattery: 'Initial battery:',
      plannedDistanceTag: 'Estimated distance:',
      logChargeInTrip: 'Log charge on this trip',
      linkedChargesTitle: 'Charges linked during this trip',
      noLinkedCharges:
        'No linked charges yet. If you charge along the way, open Charges and keep the trip link checked.',
      totalAddedOnTrip: 'Total added during trip',
      finishTitle: 'End trip and calculate consumption',
      endOdometerLabel: 'End odometer (KM)',
      minPlaceholder: 'Minimum',
      endPctLabel: 'End battery (%)',
      endDatetimeLabel: 'Arrival date & time',
      previewDist: 'Distance',
      previewExactConsumed: 'Exact total consumed',
      previewAvgKm: 'Avg kWh per KM',
      previewAvg100Km: 'Avg per 100 KM',
      cancelTrip: 'Cancel trip',
      finishBtn: 'End trip',
      startTitle: 'Start new trip',
      startSubtitle:
        'Record starting battery % and odometer. During the trip, you can link mid-route charges for an exact total energy calculation.',
      tripNameLabel: 'Trip title / destination',
      tripNamePlaceholder: 'e.g., Downtown → Coast',
      currentKmLabel: 'Current KM',
      startPctLabel: 'Start battery (%)',
      startDatetimeLabel: 'Departure date & time',
      plannedDistLabel: 'Estimated distance (km, optional)',
      plannedDistHint: 'Fill to predict arrival battery % and stops.',
      reserveLabel: 'Minimum arrival reserve (%)',
      notesLabel: 'Notes (optional)',
      notesPlaceholder: 'e.g., Cruise speed, weather...',
      predictionTitle: 'Local prediction for this trip',
      referenceUsed: 'Reference used:',
      estConsumed: 'Estimated energy needed',
      estArrivalPct: 'Predicted arrival % (no stops)',
      insufficientNoCharge: 'Insufficient without charging',
      suggestedStops: 'Suggested stops',
      noStopsNeeded: 'No charging stops needed',
      stopsFormat: 'stop(s)',
      stopsDetailPrefix: 'To arrive with at least',
      stopsDetailMid: 'battery, plan',
      stopsDetailSuffix: 'per stop (assuming practical window up to ~80%).',
      predictionDisclaimer:
        'This is an approximate local estimate — accuracy improves as you log more data and actual range is not guaranteed.',
      startBtn: 'Start trip',
      completedTitle: 'Completed trips',
      completedSubtitle:
        'Exact calculation: net battery depletion + energy from mid-trip linked charges.',
      emptyCompleted: 'No completed trips yet',
      emptyCompletedDesc:
        'Start a trip above and end it upon arrival to view full efficiency metrics.',
      colDist: 'Distance',
      colExact: 'Exact consumed',
      colAvgKm: 'Avg kWh / KM',
      colAvg100Km: 'Avg / 100 KM',
      colCharges: 'Trip charges',
      deleteTitle: 'Delete trip?',
      deleteDesc:
        'Linked charges will remain in your charging history without a trip link.',
      deleteConfirm: 'Delete trip',
      errTitle: 'Please enter a trip title.',
      errStartOdo: 'Please enter current odometer (KM).',
      errStartPct: 'Enter start battery % between 0 and 100.',
      errPlannedDist: 'Enter a valid estimated distance or leave blank.',
      errEndOdo: 'End odometer must be greater than or equal to start odometer.',
      errEndPct: 'Enter end battery % between 0 and 100.',
    },
    insights: {
      needVehicleTitle: 'Add a vehicle first',
      needVehicleDesc:
        'Range insights and trip predictions depend on your vehicle battery capacity and logged history.',
      goToVehicle: 'Go to vehicle setup',
      title: 'Estimated range & local insights',
      analyzedBasis: 'charge interval(s) and trip(s) analyzed',
      planTrip: 'Plan a trip',
      emptyTitle: 'Not enough data for insights yet',
      emptyDesc:
        'Log at least 2 charging sessions or complete 1 trip to compute overall estimated range, daily vs. trip efficiency, and distance-bucket averages.',
      logCharge: 'Log charge',
      startTrip: 'Start trip',
      generalRangeTitle: 'Overall estimated range',
      safeMargin: 'Safe margin (85%):',
      lastLevel: 'Latest level',
      dailyVsTrips: 'Daily driving vs. trips',
      dailyUsage: 'Daily driving:',
      inTrips: 'On trips:',
      tripHighlights: 'Trip highlights',
      mostEfficient: 'Most efficient:',
      highestConsumption: 'Highest consumption:',
      needMoreTrips: 'Complete trips to compare your best and heaviest routes.',
      bucketsTitle: 'Average trip range by distance bracket',
      tripsCountLabel: 'trip(s)',
      safe85: 'Safe (85%):',
      noTripsInBucket: 'No completed trips in this bracket yet.',
      disclaimerStrong: 'Accuracy note:',
      disclaimerBody:
        'these calculations run 100% locally from your history and become more accurate as more charges and trips are logged. They are planning estimates only and do not guarantee actual range, as speed, elevation, weather, A/C, and payload affect consumption.',
      habitsSectionTitle: 'Charging habits & BMS calibration',
      avgChargesPerMonthLabel: 'Avg charges / month',
      chargesPerMonthUnit: 'charges/mo',
      chargesAcrossMonths: 'charge(s) over',
      monthsUnit: 'month(s)',
      avgPctPerChargeLabel: 'Avg added per charge',
      avgRangeLabel: 'Avg range:',
      bmsTitle: 'BMS calibration',
      bmsSubtitle: 'Uninterrupted full cycle from below 10% to 100%',
      bmsLastFullCycleLabel: 'Last full cycle (< 10% → 100%)',
      bmsNoneYet: 'No uninterrupted cycle from below 10% to 100% logged yet.',
      bmsLast100Label: 'Last charge to 100%',
      bmsNo100Yet: 'No charge to 100% logged yet.',
      bmsAcRecommended: 'Ideal: slow AC charge',
      bmsNoteStrong: 'Why < 10%?',
      bmsNoteBody:
        'LFP EV manufacturers (such as BYD) typically recommend dropping below 10% and charging uninterrupted to 100% on AC every 3–6 months (plus periodic 100% AC top-balancing). NMC batteries generally do not need deep discharges and self-calibrate naturally.',
      bmsStatusOk: 'Up to date',
      bmsStatusDue: 'Over 6 months',
      bmsStatusPending: 'Pending',
      elapsedToday: 'Today',
      elapsedYesterday: 'Yesterday (1 day ago)',
      elapsedDaysAgo: '{n} days ago',
      elapsedMonthsAgo: '~{m} mo ago ({n} days)',
      elapsedYearsAgo: '~{y} yr ago ({n} days)',
    },
    backup: {
      localTitle: 'Local export & import',
      localDesc:
        'Your logs are stored strictly in this browser. Export a JSON file to keep a copy or transfer your offline data to another device.',
      localDescNative:
        'Your logs are stored locally on this device. Export a JSON file to save to Files, Drive, or transfer to another phone.',
      vehiclesCount: 'Vehicles',
      chargesCount: 'Charges',
      tripsCount: 'Trips',
      exportJson: 'Export full backup (.json)',
      offlineTag: 'Offline',
      exportCsv: 'Export charges to spreadsheet (.csv)',
      sheetTag: 'CSV',
      importJson: 'Import backup (.json)',
      restoreTag: 'Restore',
      clearLocal: 'Clear all local browser data',
      clearLocalNative: 'Clear all local device data',
      driveTitle: 'Google Drive Backup',
      driveDesc:
        'Save and restore a backup copy of your data directly in your Google Drive account when connected to the internet.',
      driveOffline:
        'You are currently offline. Your records remain saved locally, and Google Drive sync will be available once you are back online.',
      driveConnectDesc:
        'Connect your Google account to create and manage VoltLog backup files in your Google Drive.',
      connecting: 'Connecting...',
      signInGoogle: 'Sign in with Google',
      connectedFallback: 'Google Account connected',
      disconnect: 'Disconnect',
      saveNewDrive: 'Save new backup to Drive',
      refreshList: 'Refresh list',
      foundTitle: 'Backups found in Google Drive',
      noneFound:
        'No VoltLog backup files found yet. Click "Save new backup to Drive" to create your first backup.',
      updatedAt: 'Updated on',
      updateBtn: 'Update',
      restoreBtn: 'Restore',
      jsonGenerated: 'JSON backup file downloaded.',
      csvGenerated: 'Charges CSV spreadsheet downloaded.',
      googleConnected: 'Connected to Google Drive.',
      googleDisconnected: 'Google Drive session ended.',
      driveSaved: 'Backup saved to Google Drive.',
      driveUpdated: 'Backup updated on Google Drive.',
      driveRestored: 'Data restored from Google Drive.',
      driveDeleted: 'Backup deleted from Google Drive.',
      localImported: 'Local backup imported successfully.',
      localCleared: 'All local data has been cleared.',
      importTitle: 'Import local backup?',
      importConfirm: 'Import & replace',
      clearTitle: 'Clear all local data?',
      clearDesc:
        'All vehicles, charges, and trips stored on this device will be permanently removed. Export a backup first if you wish to keep them.',
      clearConfirm: 'Clear all data',
      overwriteTitle: 'Overwrite Google Drive backup?',
      overwriteConfirm: 'Overwrite file',
      restoreTitle: 'Restore Google Drive backup?',
      restoreConfirm: 'Restore data',
      deleteDriveTitle: 'Delete Google Drive file?',
      deleteDriveConfirm: 'Delete from Drive',
    },
    widget: {
      noVehicle: 'No active vehicle',
      overallLabel: 'Overall avg',
      lastChargeLabel: 'Last charge',
      noCharges: 'No charges yet',
      partialPrefix: 'Partial:',
      baseLabel: 'Baseline',
      chargingBadge: 'Charging',
      idleBadge: 'Idle',
      chargingDetailPrefix: 'Charging in progress · Start:',
      idleDetail: 'No charging session active',
    },
  },
  es: {
    nav: {
      dashboard: 'Resumen',
      dashboardShort: 'Inicio',
      charges: 'Cargas',
      trips: 'Viajes',
      insights: 'Insights',
      vehicle: 'Mi Vehículo',
      vehicleShort: 'Vehículo',
      backup: 'Respaldo',
      backupShort: 'Respaldo',
    },
    titles: {
      dashboard: 'Resumen',
      charges: 'Registro de Cargas',
      trips: 'Registro de Viajes',
      insights: 'Insights y Autonomía',
      vehicle: 'Registro del Vehículo',
      backup: 'Exportación y Respaldo',
    },
    header: {
      selectVehicle: 'Seleccionar vehículo activo',
      offline: 'Sin conexión',
      newCharge: 'Nueva Carga',
      registerVehicle: 'Añadir Vehículo',
      openSettings: 'Configuración',
      activeVehicleLabel: 'Vehículo activo',
      batteryLabel: 'Batería',
      offlineModeActive: 'Modo sin conexión activo',
      activeChargeBtn: 'Carga en curso',
    },
    chargeTypes: {
      ac_home: 'Doméstico (AC)',
      wallbox: 'Wallbox (AC)',
      dc_fast: 'Carga Rápida (DC)',
      free: 'Gratuito',
      other: 'Otro',
    },
    common: {
      cancel: 'Cancelar',
      confirm: 'Confirmar',
      processing: 'Procesando...',
      close: 'Cerrar',
      save: 'Guardar',
      edit: 'Editar',
      delete: 'Eliminar',
      optional: 'opcional',
      base: 'Base',
      noData: 'Sin datos',
    },
    pwa: {
      installApp: 'Instalar app sin conexión',
      installIOS: 'Instalar en iPhone / iPad',
      iosTitle: 'Instalar en iPhone o iPad',
      iosStep1: '1. Toca el botón Compartir en la barra de Safari.',
      iosStep2: '2. Desplázate y toca Añadir a pantalla de inicio.',
      iosStep3: '3. Confirma en Añadir para usar sin conexión.',
      understood: 'Entendido',
    },
    settings: {
      title: 'Configuración de la aplicación',
      subtitle: 'Las preferencias se guardan localmente en el navegador.',
      languageLabel: 'Idioma',
      currencyLabel: 'Moneda',
      themeLabel: 'Tema de fondo',
      themeLight: 'Claro',
      themeDark: 'Oscuro',
      themeSystem: 'Sistema',
      accentLabel: 'Color de énfasis',
      accentEmerald: 'Esmeralda',
      accentCobalt: 'Azul Cobalto',
      accentAmber: 'Ámbar',
      accentGraphite: 'Grafito',
      fontLabel: 'Estilo de fuente',
      fontGeometric: 'Geométrica moderna',
      fontGeometricDesc: 'Plus Jakarta Sans + DM Sans',
      fontTechnical: 'Técnica / Automotriz',
      fontTechnicalDesc: 'Outfit + Public Sans',
      fontCompact: 'Alta legibilidad',
      fontCompactDesc: 'Manrope + IBM Plex Mono',
      densityLabel: 'Densidad del diseño',
      densityComfortable: 'Cómoda',
      densityCompact: 'Compacta',
      resetDefaults: 'Restaurar predeterminados',
      privacyPolicy: 'Política de Privacidad',
      proSectionTitle: 'Versión sin anuncios (Google Play)',
      proActiveBadge: 'Activo — Sin anuncios',
      proManageBtn: 'Quitar anuncios',
    },
    pro: {
      modalTitle: 'VoltLog Sin Anuncios',
      modalSubtitle: 'Compra única en Google Play, sin suscripción mensual.',
      activeStatusTitle: 'Desbloqueo activo en este dispositivo',
      activeStatusDesc: 'Los anuncios de la pestaña Insights se han eliminado.',
      benefit1: 'Elimina el anuncio mostrado en la pestaña Insights.',
      benefit2: 'Compra única vinculada a tu cuenta de Google Play (restaurable en otros móviles).',
      benefit3: 'Apoya la mejora continua de esta app offline.',
      purchaseBtn: 'Desbloquear en Google Play',
      restoreBtn: 'Restaurar compra',
      oneTimeNote: 'Pago único procesado de forma segura por Google Play.',
      insightsAdLabel: 'Espacio reservado para anuncio (AdMob)',
      insightsAdDesc: 'Se muestra solo en la pestaña Insights cuando hay conexión.',
      removeAdsBtn: 'Quitar anuncios',
      msgPurchased: '¡Compra confirmada! Los anuncios se han eliminado.',
      msgRestored: 'Compra restaurada desde Google Play con éxito.',
      msgCancelled: 'Compra cancelada.',
      msgNotFound: 'No se encontró ninguna compra previa en esta cuenta de Google Play.',
      msgWebStoreOnly: 'En la versión publicada en Google Play Store, este botón abre el pago oficial de Google Play en Android.',
      msgError: 'No se pudo completar la operación en Google Play.',
    },
    dashboard: {
      offlineBadge: 'Almacenamiento 100% sin conexión en el navegador',
      welcomeTitle: 'Controla el consumo real y las cargas de tu auto eléctrico',
      welcomeDesc:
        'Configura la capacidad de batería de tu vehículo, registra cargas por porcentaje y odómetro, y sigue viajes completos con cálculo exacto de energía por kilómetro.',
      ctaRegisterVehicle: 'Registrar mi vehículo',
      ctaLoadDemo: 'Cargar datos de ejemplo',
      step1Title: '1. Registro flexible',
      step1Desc:
        'Elige marca y modelo de la lista con batería prellenada o escribe cualquier dato manualmente.',
      step2Title: '2. Cargas inteligentes',
      step2Desc:
        'Ingresa % inicial, % final y KM actual. La app calcula kWh añadidos, kWh consumidos y distancia recorrida.',
      step3Title: '3. Viajes y respaldo',
      step3Desc:
        'Vincula cargas en ruta a un viaje activo y respalda tus datos en JSON, CSV o Google Drive.',
      activeTripLabel: 'Viaje en curso',
      startAt: 'Inicio en',
      linkedChargesCount: 'carga(s) vinculada(s)',
      logChargeInTrip: 'Registrar carga en viaje',
      finishTrip: 'Finalizar viaje',
      activeChargeLabel: 'Carga en curso',
      activeChargeInitial: 'Inicio:',
      finishChargeBtn: 'Finalizar carga',
      openChargeBtn: 'Ver carga',
      avgKwhPerKm: 'Promedio kWh por KM',
      avgKmPerKwh: 'KM recorridos / kWh',
      equivKmPerKwh: 'Equivale a',
      kmPerPercent: 'km por cada 1%',
      estRange100: 'Autonomía (100%):',
      awaitingData: 'Esperando 2ª carga o viaje',
      kwhPer100Km: 'kWh cada 100 KM',
      avgCostPer100Km: 'Costo medio:',
      kmAnalyzed: 'km analizados',
      avgMonthlyConsumption: 'Consumo mensual promedio',
      totalConsumed: 'Total consumido:',
      energyCharged: 'Energía cargada',
      chargesAndTrips: 'carga(s) · viaje(s)',
      recentCharges: 'Cargas recientes',
      batteryOf: 'Batería de',
      seeAll: 'Ver todas',
      noChargesForVehicle: 'Aún no hay cargas registradas para este vehículo',
      logFirstCharge: 'Registrar primera carga',
      colDate: 'Fecha',
      colBattery: 'Batería',
      colAdded: 'Añadido',
      colConsumed: 'Consumido',
      colDistance: 'Distancia',
      colAvg100Km: 'Media / 100 KM',
      sourcesAndTrips: 'Fuentes de carga y viajes',
      sourcesEmpty:
        'Cuando registres cargas, verás aquí la proporción entre cargador doméstico, wallbox y carga rápida.',
      recentCompletedTrips: 'Últimos viajes finalizados',
      openTrips: 'Abrir viajes',
      noCompletedTrips: 'Aún no hay viajes finalizados.',
    },
    chart: {
      title: 'Consumo mensual',
      period6Months: '6 meses',
      period12Months: '12 meses',
      hoverHint: 'Pasa el cursor o toca un mes para ver el detalle',
      consumedUnit: 'kWh consumidos',
      chargedUnit: 'kWh cargados',
      tabConsumed: 'Consumo (kWh)',
      tabComparison: 'Consumo vs. Carga',
      tabDistance: 'Distancia (km)',
      emptyTitle: 'Sin historial en este período',
      emptyDesc:
        'A partir de la segunda carga registrada o al finalizar tu primer viaje, el gráfico mostrará la evolución mensual.',
      legendConsumed: 'Energía consumida (kWh)',
      legendCharged: 'Energía cargada (kWh)',
      legendDistance: 'Distancia recorrida (km)',
      unitLabel: 'Unidad:',
    },
    vehicle: {
      registerTitle: 'Registrar vehículo eléctrico',
      editTitle: 'Editar vehículo registrado',
      subtitle:
        'Elige de las listas sugeridas para completar la batería o escribe libremente marca, modelo y capacidad.',
      cancelEdit: 'Cancelar edición',
      brandLabel: 'Marca del vehículo',
      brandPlaceholder: 'Ej.: BYD, Geely, Volvo, Tesla, o escribe otra...',
      modelLabel: 'Modelo del vehículo',
      modelPlaceholder: 'Ej.: Dolphin GS, EX5, EX30, o escribe...',
      modelsCount: 'modelo(s)',
      capacityLabel: 'Capacidad de batería (kWh / kW)',
      capacityHint: 'Editable manualmente en cualquier momento.',
      nicknameLabel: 'Apodo / Identificación (opcional)',
      nicknamePlaceholder: 'Ej.: Auto diario',
      rateLabel: 'Tarifa eléctrica media (opcional)',
      rateHint: 'Ayuda a estimar el costo al registrar cargas.',
      odometerLabel: 'Odómetro de referencia (km, opcional)',
      saveChanges: 'Guardar cambios',
      saveVehicle: 'Guardar vehículo',
      registeredList: 'Vehículos registrados',
      registeredSubtitle:
        'Selecciona qué vehículo está activo en el panel y nuevos registros.',
      emptyTitle: 'Ningún vehículo registrado',
      emptyDesc: 'Completa los datos para comenzar a registrar tus cargas.',
      activeBadge: 'Vehículo activo',
      selectVehicle: 'Seleccionar vehículo',
      deleteTitle: '¿Eliminar vehículo?',
      deleteDesc:
        'Todas las cargas y viajes vinculados a este vehículo también se eliminarán del almacenamiento local.',
      deleteConfirm: 'Eliminar vehículo',
      errBrand: 'Ingresa la marca del vehículo.',
      errModel: 'Ingresa el modelo del vehículo.',
      errCapacity: 'Ingresa una capacidad de batería válida en kWh (ej.: 44.9).',
      errRate: 'Tarifa eléctrica inválida.',
      errOdometer: 'Odómetro de referencia inválido.',
      savedNew: 'Vehículo registrado con éxito.',
      savedEdit: 'Vehículo actualizado y cargas recalculadas.',
      refreshCatalog: 'Actualizar lista',
      refreshingCatalog: 'Actualizando...',
      catalogUpdated: 'Lista de marcas y modelos actualizada.',
      catalogOffline: 'No se pudo buscar actualizaciones; usando lista local de la app.',
    },
    charges: {
      needVehicleTitle: 'Registra un vehículo primero',
      needVehicleDesc:
        'Para calcular automáticamente los kWh añadidos y consumidos, la app necesita la capacidad de la batería.',
      goToVehicle: 'Ir al registro del vehículo',
      newTitle: 'Registrar nueva carga',
      editTitle: 'Editar carga',
      capacityLabel: 'Capacidad de',
      lastRecord: 'Último registro:',
      startPctLabel: 'Batería al inicio (%)',
      endPctLabel: 'Batería al final (%)',
      odometerLabel: 'KM actual del vehículo',
      datetimeLabel: 'Fecha y hora',
      linkActiveTripTitle: 'Vincular carga al viaje en curso:',
      linkActiveTripDesc:
        'Los kWh añadidos en esta carga se sumarán automáticamente al consumo exacto del viaje.',
      linkTripLabel: 'Vincular a un viaje (opcional)',
      noTripLink: 'Sin vínculo con viaje',
      tripActiveTag: 'En curso',
      tripCompletedTag: 'Finalizado',
      chargerTypeLabel: 'Tipo de cargador',
      costLabel: 'Costo total (opcional)',
      estimateByRate: 'Estimar por tarifa',
      locationLabel: 'Ubicación (opcional)',
      locationPlaceholder: 'Ej.: Cochera, Centro comercial...',
      notesLabel: 'Notas (opcional)',
      notesPlaceholder: 'Ej.: Carga completa antes de viajar',
      previewAdded: 'Vista previa: kWh añadidos',
      previewConsumed: 'Vista previa: kWh consumidos desde la última',
      previewDistance: 'Vista previa: distancia recorrida',
      previewAvg100Km: 'Consumo medio del tramo',
      firstRecordBase: '1.er registro (base)',
      updateBtn: 'Actualizar carga',
      saveBtn: 'Guardar carga',
      historyTitle: 'Historial de cargas',
      historySubtitle:
        'Valores calculados automáticamente según la capacidad de batería',
      searchPlaceholder: 'Buscar ubicación, viaje, km...',
      allChargers: 'Todos los cargadores',
      emptyHistory: 'Aún no hay cargas registradas',
      emptyHistoryDesc: 'Completa los campos arriba para guardar tu primer registro.',
      emptyFilter: 'Ninguna carga coincide con este filtro',
      emptyFilterDesc: 'Prueba limpiar la búsqueda o elegir otro tipo de cargador.',
      colDateLocal: 'Fecha / Ubicación',
      colOdometer: 'Odómetro',
      colBattery: 'Batería',
      colAdded: 'Añadido',
      colConsumed: 'Consumido',
      colDistance: 'Distancia',
      colAvg100Km: 'Media / 100 KM',
      colCost: 'Costo',
      colActions: 'Acciones',
      tripPrefix: 'Viaje:',
      deleteTitle: '¿Eliminar registro de carga?',
      deleteDesc:
        'Al eliminar esta carga, la app recalculará automáticamente el consumo y la distancia del siguiente registro.',
      deleteConfirm: 'Eliminar carga',
      errStartPct: 'Ingresa el % inicial entre 0 y 100.',
      errEndPct: 'Ingresa el % final entre 0 y 100.',
      errEndLessStart: 'El % final debe ser mayor o igual al % inicial.',
      errOdometer: 'Ingresa el kilometraje (KM) actual del vehículo.',
      errOdometerLower: 'El kilometraje ingresado es menor al último registro.',
      errCost: 'Ingresa un monto de costo válido.',
      savedSummaryAdded: 'kWh añadidos',
      savedSummaryConsumed: 'kWh consumidos',
      savedSummaryDist: 'km recorridos',
      skipIntervalLabel: 'Ignorar intervalo anterior (reiniciar base)',
      skipIntervalHint:
        'Márcalo si hiciste cargas sin registrar desde el último registro. Esta carga se guardará, pero el tramo anterior no afectará el promedio de consumo.',
      previewSkippedBase: 'Base reiniciada (intervalo ignorado)',
      tableBaseReset: 'Base (reiniciada)',
      anomalyTitle: 'Intervalo inusual detectado',
      anomalyReasonBattery:
        'La batería inicial es igual o mayor que la carga anterior tras recorrer',
      anomalyReasonLow:
        'El consumo calculado para este intervalo es demasiado bajo',
      anomalyQuestion:
        '¿Cargaste sin registrar en ese período? Si es así, ignora el intervalo anterior para no distorsionar tu promedio.',
      anomalyIgnoreBtn: 'Ignorar intervalo anterior',
      anomalyKeepBtn: 'Incluir de todos modos',
      startChargeTitle: 'Iniciar nueva carga',
      startChargeBtn: 'Iniciar carga',
      modeCompletedToggle: '¿Ya terminó? Registrar completa',
      modeStartToggle: 'Volver a iniciar carga',
      optionalSectionShow: 'Más opciones (fecha, cargador, costo, ubicación...)',
      optionalSectionHide: 'Ocultar opciones adicionales',
      activeBannerBadge: 'Carga en curso',
      activeStartedAt: 'Iniciada el',
      activeStartBattery: 'Batería inicial',
      activeOdometer: 'Odómetro',
      activeBlockHint:
        'Finaliza o cancela esta sesión antes de iniciar otra carga para este vehículo.',
      finishChargeBtn: 'Finalizar carga',
      cancelSessionBtn: 'Cancelar carga',
      cancelSessionTitle: '¿Cancelar carga en curso?',
      cancelSessionDesc:
        'Se descartarán los datos iniciales guardados temporalmente para esta sesión.',
      cancelSessionConfirm: 'Descartar sesión',
      sessionStartedBanner:
        '¡Carga iniciada y guardada! Aunque cierres la app, puedes volver aquí y finalizarla cuando termines.',
      finishModalTitle: 'Finalizar carga',
      finishModalSubtitle:
        'Ingresa el porcentaje final de batería para completar y guardar el registro definitivo.',
      finishModalSaveBtn: 'Guardar carga',
    },
    trips: {
      needVehicleTitle: 'Registra un vehículo primero',
      needVehicleDesc:
        'El cálculo exacto de consumo en viajes depende de la capacidad de batería configurada en el vehículo.',
      goToVehicle: 'Ir al registro del vehículo',
      activeLabel: 'Viaje en curso',
      startedAt: 'Iniciado el',
      departure: 'Salida:',
      initialBattery: 'Batería inicial:',
      plannedDistanceTag: 'Distancia estimada:',
      logChargeInTrip: 'Registrar carga en este viaje',
      linkedChargesTitle: 'Cargas vinculadas durante el trayecto',
      noLinkedCharges:
        'Aún no hay cargas vinculadas. Si cargas en el camino, ve a Cargas y mantén marcada la opción de vínculo.',
      totalAddedOnTrip: 'Total añadido en el trayecto',
      finishTitle: 'Finalizar viaje y calcular consumo',
      endOdometerLabel: 'KM final del vehículo',
      minPlaceholder: 'Mínimo',
      endPctLabel: 'Batería final (%)',
      endDatetimeLabel: 'Fecha y hora de llegada',
      previewDist: 'Distancia',
      previewExactConsumed: 'Consumo exacto total',
      previewAvgKm: 'Promedio kWh por KM',
      previewAvg100Km: 'Promedio cada 100 KM',
      cancelTrip: 'Cancelar viaje',
      finishBtn: 'Finalizar viaje',
      startTitle: 'Iniciar nuevo viaje',
      startSubtitle:
        'Registra el % de batería y odómetro al salir. Durante el viaje podrás vincular cargas intermedias para obtener el consumo real completo.',
      tripNameLabel: 'Nombre / Destino del viaje',
      tripNamePlaceholder: 'Ej.: Madrid → Valencia',
      currentKmLabel: 'KM actual',
      startPctLabel: 'Batería al salir (%)',
      startDatetimeLabel: 'Fecha y hora de salida',
      plannedDistLabel: 'Distancia estimada (km, opcional)',
      plannedDistHint: 'Completa para simular batería al llegar y paradas.',
      reserveLabel: 'Reserva mínima al llegar (%)',
      notesLabel: 'Notas (opcional)',
      notesPlaceholder: 'Ej.: Velocidad crucero, clima...',
      predictionTitle: 'Previsión local para este viaje',
      referenceUsed: 'Referencia usada:',
      estConsumed: 'Consumo estimado en ruta',
      estArrivalPct: 'Batería prevista al llegar (sin carga)',
      insufficientNoCharge: 'Insuficiente sin recarga',
      suggestedStops: 'Paradas sugeridas',
      noStopsNeeded: 'Sin paradas necesarias',
      stopsFormat: 'parada(s)',
      stopsDetailPrefix: 'Para llegar con al menos',
      stopsDetailMid: 'de batería, programa',
      stopsDetailSuffix: 'por parada (ventana práctica hasta ~80%).',
      predictionDisclaimer:
        'Esta es solo una sugerencia estimada: la precisión mejora con más registros y no garantiza la autonomía real en ruta.',
      startBtn: 'Iniciar viaje',
      completedTitle: 'Viajes finalizados',
      completedSubtitle:
        'Cálculo exacto: variación neta de batería + energía de cargas vinculadas en el trayecto.',
      emptyCompleted: 'Aún no hay viajes finalizados',
      emptyCompletedDesc:
        'Inicia un viaje arriba y finalízalo al llegar para ver la eficiencia completa.',
      colDist: 'Distancia',
      colExact: 'Consumo exacto',
      colAvgKm: 'Promedio kWh / KM',
      colAvg100Km: 'Promedio / 100 KM',
      colCharges: 'Cargas en el viaje',
      deleteTitle: '¿Eliminar viaje?',
      deleteDesc:
        'Las cargas vinculadas seguirán guardadas en tu historial, solo sin vínculo con este viaje.',
      deleteConfirm: 'Eliminar viaje',
      errTitle: 'Ingresa un título para identificar el viaje.',
      errStartOdo: 'Ingresa el kilometraje (KM) actual.',
      errStartPct: 'Ingresa el % inicial entre 0 y 100.',
      errPlannedDist: 'Ingresa una distancia estimada válida o déjala vacía.',
      errEndOdo: 'El KM final debe ser mayor o igual al KM inicial.',
      errEndPct: 'Ingresa el % final entre 0 y 100.',
    },
    insights: {
      needVehicleTitle: 'Registra un vehículo primero',
      needVehicleDesc:
        'Los insights de autonomía y planificación dependen de la capacidad de batería y registros del vehículo.',
      goToVehicle: 'Ir al registro del vehículo',
      title: 'Autonomía estimada e insights locales',
      analyzedBasis: 'tramo(s) de carga y viaje(s) analizados',
      planTrip: 'Planificar viaje',
      emptyTitle: 'Aún no hay suficientes datos para generar insights',
      emptyDesc:
        'Registra al menos 2 cargas o finaliza 1 viaje para calcular automáticamente la autonomía general en KM, comparativa diario vs. viajes y promedios por distancia.',
      logCharge: 'Registrar carga',
      startTrip: 'Iniciar viaje',
      generalRangeTitle: 'Autonomía general estimada',
      safeMargin: 'Margen seguro (85%):',
      lastLevel: 'Último nivel',
      dailyVsTrips: 'Uso diario vs. viajes',
      dailyUsage: 'Uso cotidiano:',
      inTrips: 'En viajes:',
      tripHighlights: 'Destacados en viajes',
      mostEfficient: 'Más eficiente:',
      highestConsumption: 'Mayor consumo:',
      needMoreTrips:
        'Finaliza viajes para comparar rutas más y menos económicas.',
      bucketsTitle: 'Autonomía media en viajes por rango de distancia',
      tripsCountLabel: 'viaje(s)',
      safe85: 'Seguro (85%):',
      noTripsInBucket: 'Ningún viaje finalizado en este rango.',
      disclaimerStrong: 'Nota sobre precisión:',
      disclaimerBody:
        'estos cálculos se ejecutan 100% localmente según tu historial y mejoran con más cargas y viajes registrados. Son solo estimaciones de apoyo y no garantizan la autonomía real, ya que velocidad, desniveles, clima, aire acondicionado y carga influyen en el consumo.',
      habitsSectionTitle: 'Hábitos de carga y calibración del BMS',
      avgChargesPerMonthLabel: 'Promedio de cargas / mes',
      chargesPerMonthUnit: 'cargas/mes',
      chargesAcrossMonths: 'carga(s) en',
      monthsUnit: 'mes(es)',
      avgPctPerChargeLabel: 'Promedio por carga',
      avgRangeLabel: 'Rango medio:',
      bmsTitle: 'Calibración del BMS',
      bmsSubtitle: 'Ciclo completo ininterrumpido por debajo del 10% hasta el 100%',
      bmsLastFullCycleLabel: 'Último ciclo (< 10% → 100%)',
      bmsNoneYet: 'Aún no hay ningún ciclo por debajo del 10% hasta el 100%.',
      bmsLast100Label: 'Última carga al 100%',
      bmsNo100Yet: 'Aún no hay cargas al 100% registradas.',
      bmsAcRecommended: 'Ideal: carga AC lenta',
      bmsNoteStrong: '¿Por qué < 10%?',
      bmsNoteBody:
        'Los fabricantes de baterías LFP (como BYD) suelen recomendar bajar del 10% y cargar de forma continua al 100% en AC cada 3 a 6 meses (además de cargas periódicas al 100% para balanceo). Las baterías NMC generalmente no requieren descargas profundas.',
      bmsStatusOk: 'Al día',
      bmsStatusDue: 'Más de 6 meses',
      bmsStatusPending: 'Pendiente',
      elapsedToday: 'Hoy',
      elapsedYesterday: 'Ayer (hace 1 día)',
      elapsedDaysAgo: 'Hace {n} días',
      elapsedMonthsAgo: 'Hace ~{m} meses ({n} días)',
      elapsedYearsAgo: 'Hace ~{y} año(s) ({n} días)',
    },
    backup: {
      localTitle: 'Exportar e importar localmente',
      localDesc:
        'Tus registros se guardan solo en el navegador de este dispositivo. Exporta un archivo JSON para conservar o transferir tus datos sin conexión.',
      localDescNative:
        'Tus registros se guardan localmente en este dispositivo. Exporta un archivo JSON para guardarlo o transferirlo a otro teléfono.',
      vehiclesCount: 'Vehículos',
      chargesCount: 'Cargas',
      tripsCount: 'Viajes',
      exportJson: 'Exportar respaldo completo (.json)',
      offlineTag: 'Sin conexión',
      exportCsv: 'Exportar cargas para Excel (.csv)',
      sheetTag: 'Hoja',
      importJson: 'Importar respaldo (.json)',
      restoreTag: 'Restaurar',
      clearLocal: 'Borrar todos los datos locales del navegador',
      clearLocalNative: 'Borrar todos los datos locales de este dispositivo',
      driveTitle: 'Respaldo en Google Drive',
      driveDesc:
        'Guarda y restaura una copia de seguridad de tus datos directamente en tu cuenta de Google Drive cuando tengas conexión.',
      driveOffline:
        'Estás sin conexión en este momento. Tus datos siguen guardados localmente y la sincronización con Google Drive volverá al conectarte.',
      driveConnectDesc:
        'Conecta tu cuenta de Google para crear y administrar archivos de respaldo exclusivos de VoltLog en tu Google Drive.',
      connecting: 'Conectando...',
      signInGoogle: 'Sign in with Google',
      connectedFallback: 'Cuenta de Google conectada',
      disconnect: 'Desconectar',
      saveNewDrive: 'Guardar nuevo respaldo en Drive',
      refreshList: 'Actualizar lista',
      foundTitle: 'Respaldos encontrados en Google Drive',
      noneFound:
        'Aún no hay archivos de respaldo de VoltLog. Haz clic en "Guardar nuevo respaldo en Drive" para crear el primero.',
      updatedAt: 'Actualizado el',
      updateBtn: 'Actualizar',
      restoreBtn: 'Restaurar',
      jsonGenerated: 'Archivo JSON de respaldo descargado.',
      csvGenerated: 'Archivo CSV de cargas descargado.',
      googleConnected: 'Conectado a Google Drive.',
      googleDisconnected: 'Sesión de Google Drive cerrada.',
      driveSaved: 'Respaldo guardado en Google Drive.',
      driveUpdated: 'Archivo actualizado en Google Drive.',
      driveRestored: 'Datos restaurados desde Google Drive.',
      driveDeleted: 'Respaldo eliminado de Google Drive.',
      localImported: 'Respaldo local importado con éxito.',
      localCleared: 'Todos los datos locales fueron eliminados.',
      importTitle: '¿Importar respaldo local?',
      importConfirm: 'Importar y reemplazar',
      clearTitle: '¿Borrar todos los datos locales?',
      clearDesc:
        'Todos los vehículos, cargas y viajes guardados en este dispositivo se eliminarán de forma permanente. Haz un respaldo antes si deseas conservarlos.',
      clearConfirm: 'Borrar todo',
      overwriteTitle: '¿Sobrescribir respaldo en Google Drive?',
      overwriteConfirm: 'Sobrescribir archivo',
      restoreTitle: '¿Restaurar respaldo de Google Drive?',
      restoreConfirm: 'Restaurar datos',
      deleteDriveTitle: '¿Eliminar archivo de Google Drive?',
      deleteDriveConfirm: 'Eliminar de Drive',
    },
    widget: {
      noVehicle: 'Sin vehículo activo',
      overallLabel: 'Promedio general',
      lastChargeLabel: 'Última carga',
      noCharges: 'Sin cargas aún',
      partialPrefix: 'Parcial:',
      baseLabel: 'Base (1.er reg.)',
      chargingBadge: 'Cargando',
      idleBadge: 'Sin carga',
      chargingDetailPrefix: 'Carga en curso · Inicio:',
      idleDetail: 'No hay carga en curso',
    },
  },
};
