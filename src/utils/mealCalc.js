export function pad2(n) {
  return String(n).padStart(2, '0')
}

export function fmtYmd(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
}

export function fmtBr(date) {
  return `${pad2(date.getDate())}/${pad2(date.getMonth() + 1)}/${date.getFullYear()}`
}

export function getPeriodForDate(date) {
  const y = date.getFullYear()
  const m = date.getMonth()
  let startY = y
  let startM = m
  if (date.getDate() < 26) {
    startM = m - 1
    if (startM < 0) {
      startM = 11
      startY = y - 1
    }
  }
  const start = new Date(startY, startM, 26)
  const end = new Date(startY, startM + 1, 25)
  return {
    key: `${startY}${pad2(startM + 1)}`,
    start,
    end,
    startKey: fmtYmd(start),
    endKey: fmtYmd(end)
  }
}

export function periodForKey(key) {
  const year = Number(key.slice(0, 4))
  const month = Number(key.slice(4, 6)) - 1
  const start = new Date(year, month, 26)
  const end = new Date(year, month + 1, 25)
  return {
    key,
    start,
    end,
    startKey: fmtYmd(start),
    endKey: fmtYmd(end)
  }
}

export function computeCookCost(params) {
  const salario = Number(params.salario) || 0
  const diasUteis = Number(params.diasUteis) || 0
  const valorPassagem = Number(params.valorPassagem) || 0
  const viagensPorDia = Number(params.viagensPorDia) || 0
  const outros = Number(params.outrosCustos) || 0
  const decimoTerceiro = salario / 12
  const ferias = salario / 12
  const umTerco = decimoTerceiro / 3
  const feriasTerco = ferias + umTerco
  const valeTransporte = diasUteis * valorPassagem * viagensPorDia
  const total = salario + feriasTerco + decimoTerceiro + valeTransporte + outros
  return {
    salario,
    ferias,
    umTerco,
    feriasTerco,
    decimoTerceiro,
    valeTransporte,
    outros,
    total
  }
}

export function computeMealPeriod({ meals = [], visitors = [], purchasesTotal = 0, config }) {
  const rows = meals.map(m => ({
    employeeId: m.employeeId ?? m.id,
    name: m.name || m.employeeName || '',
    count: Number(m.count) || 0
  }))
  const employeesMeals = rows.reduce((s, r) => s + r.count, 0)
  const visitorsMeals = visitors.reduce((s, v) => s + (Number(v.count) || 0), 0)
  const cook = computeCookCost(config)
  const totalCost = cook.total + purchasesTotal
  const totalMeals = employeesMeals + visitorsMeals
  const unitCost = totalMeals > 0 ? totalCost / totalMeals : 0
  const percent = (Number(config.percentualFuncionario) || 0) / 100
  const discountPerMeal = unitCost * percent
  const rowsOut = rows.map(r => ({
    employeeId: r.employeeId,
    name: r.name,
    meals: r.count,
    mealCost: r.count * unitCost,
    percent,
    discount: r.count * discountPerMeal
  }))
  const totalDiscount = rowsOut.reduce((s, r) => s + r.discount, 0)
  return {
    cook,
    purchasesTotal,
    totalCost,
    employeesMeals,
    visitorsMeals,
    totalMeals,
    unitCost,
    percent,
    discountPerMeal,
    rows: rowsOut,
    totalDiscount
  }
}

export function fmtBRL(value) {
  return (Number(value) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}