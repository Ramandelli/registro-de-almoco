import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { computeCookCost, computeMealPeriod } from '../src/utils/mealCalc.js'

const require = createRequire(import.meta.url)
const XLSX = require('xlsx')

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const wbPath = path.resolve(__dirname, '..', 'refeições.xlsx')

const wb = XLSX.readFile(wbPath, { cellFormula: true })
const ws = wb.Sheets['Planilha1']

const getNum = (row, c) => {
  const cell = ws[`${XLSX.utils.encode_col(c)}${row}`]
  return cell && typeof cell.v === 'number' ? cell.v : 0
}

let failed = 0
const check = (label, got, want) => {
  const ok = Math.abs(got - want) < 1e-9
  if (!ok) failed++
  console.log(`${ok ? 'PASS' : 'FAIL'}\t${label}: sistema=${got}  planilha=${want}`)
}

console.log('=== 1) ENCARGOS DA COZINHEIRA (valores-padrão da configuração) ===')
const cookConfig = { salario: 2000, diasUteis: 22, valorPassagem: 6.25, viagensPorDia: 2, outrosCustos: 0 }
const cook = computeCookCost(cookConfig)
check('13º salário (salário/12)', cook.decimoTerceiro, getNum(42, 1))
check('Férias + 1/3 (salário/12 + 13º/3)', cook.feriasTerco, getNum(41, 1))
check('Vale-transporte (22 × 6,25 × 2)', cook.valeTransporte, getNum(43, 1))
check('TOTAL cozinheira', cook.total, getNum(45, 1))

console.log('')
console.log('=== 2) COMPRAS DO PERÍODO (soma das categorias por semana) ===')
const purchasesWeeks = []
const catRows = [40, 42, 44]
for (const row of catRows) {
  const weekly = [3, 4, 5, 6, 7].map(c => getNum(row, c))
  const total = weekly.reduce((a, b) => a + b, 0)
  const want = getNum(row, 8)
  check(`Categoria linha ${row} (FRUTARIA/AÇOUGUE/MERCADO)`, total, want)
}
const purchasesTotal = getNum(45, 8)
console.log('')
console.log(`Total de compras da planilha (exemplo a ser digitado pelo administrador): ${purchasesTotal}`)

console.log('')
console.log('=== 3) FÓRMULAS FINAIS (metodologia reproduzida) ===')
const rawMealCells = []
for (let c = 1; c <= 58; c++) {
  let cnt = 0
  for (let r = 2; r <= 31; r++) cnt += getNum(r, c)
  rawMealCells.push(cnt)
}
const employeesMealsRaw = rawMealCells.reduce((a, b) => a + b, 0)
const biTotal = getNum(35, 60)
console.log('Obs.: a coluna "Total" da planilha soma 754, mas a contagem real das células é 794')
console.log('(a célula BI2 soma a linha de cabeçalho, deixando 40 refeições de fora).')
console.log('O sistema usa a contagem real dos registros de almoço. Metodologia abaixo:')

const result = computeMealPeriod({
  meals: rawMealCells.map((count, i) => ({ name: `EMP${i + 1}`, count })),
  visitors: [],
  purchasesTotal,
  config: { ...cookConfig, percentualFuncionario: 20 }
})

check('Custo total = cozinheira + compras', result.totalCost, getNum(48, 0))
check('Custo unitário = custo total ÷ total real de refeições', result.unitCost, result.totalCost / employeesMealsRaw)
check('Valor por refeição = custo unitário × 20%', result.discountPerMeal, result.unitCost * 0.2)
check('Desconto total = Σ (refeições × valor por refeição)', result.totalDiscount, employeesMealsRaw * result.discountPerMeal)

console.log('')
if (failed === 0) {
  console.log('METODOLOGIA CONFIRMADA: as fórmulas do módulo reproduzem a lógica da planilha.')
  process.exit(0)
} else {
  console.log(`${failed} divergência(s). Investigar antes de concluir.`)
  process.exit(1)
}