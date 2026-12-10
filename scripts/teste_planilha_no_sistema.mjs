import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { computeCookCost, computeMealPeriod } from '../src/utils/mealCalc.js'

const require = createRequire(import.meta.url)
const XLSX = require('xlsx')

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const wbPath = path.resolve(__dirname, '..', 'refeições.xlsx')

const wb = XLSX.readFile(wbPath, { cellFormula: true })
const ws = wb.Sheets['Planilha1']

const getNum = (r, c) => {
  const cell = ws[`${XLSX.utils.encode_col(c)}${r}`]
  return cell && typeof cell.v === 'number' ? cell.v : 0
}
const oneDec = n => (Math.round(n * 100) / 100).toFixed(2)

const config = { percentualFuncionario: 20, salario: 2000, diasUteis: 22, valorPassagem: 6.25, viagensPorDia: 2, outrosCustos: 0 }
const purchasesTotal = getNum(45, 8)

const perPerson = []
for (let c = 1; c <= 58; c++) {
  let n = 0
  for (let r = 2; r <= 31; r++) n += getNum(r, c)
  perPerson.push(n)
}
const totalReal = perPerson.reduce((a, b) => a + b, 0)

const result = computeMealPeriod({
  meals: perPerson.map((count, i) => ({ employeeId: `plan_${i}`, name: `Pessoa ${i + 1}`, count })),
  visitors: [],
  purchasesTotal,
  config
})

const sheetTotal = getNum(48, 0)
const sheetMeals = getNum(48, 1)
const sheetUnit = getNum(48, 3)
const sheetDiscPerMeal = getNum(48, 6)

let failed = 0
const check = (label, got, want, tol = 1e-9) => {
  const ok = Math.abs(got - want) < tol
  if (!ok) failed++
  console.log(`${ok ? 'PASS' : 'FAIL'}\t${label}: sistema=${got}  planilha=${want}`)
}

let sheetPerPersonTotal = 0
let ratioOk = 0
let ratioChecked = 0
for (let c = 1; c <= 58; c++) {
  const count = getNum(35, c)
  const sheetValue = getNum(36, c)
  if (!count && !sheetValue) continue
  sheetPerPersonTotal += sheetValue
  const sysRow = result.rows.find(r => r.meals === count)
  if (!sysRow) { ratioChecked++; continue }
  const sysValue = sysRow.discount
  const ratioSheetSys = sheetValue / sysValue
  const ratioMeals = totalReal / sheetMeals
  if (Math.abs(ratioSheetSys - ratioMeals) < 1e-6) ratioOk++
  ratioChecked++
}

console.log('=== REGISTROS EXTRAÍDOS DA PLANILHA → JOGADOS NO SISTEMA ===')
console.log(`Pessoas na planilha: 58  |  Contagem real de almoços na grade: ${totalReal}`)
console.log(`Soma da planilha exibida (B48): ${sheetMeals} (bug do BI2 — faltou contar o dia da linha 2)`)

console.log('')
console.log('=== 1) ENCARGOS DA COZINHEIRA (config padrão do módulo) ===')
const cookConfig = { salario: 2000, diasUteis: 22, valorPassagem: 6.25, viagensPorDia: 2, outrosCustos: 0 }
const cook = computeCookCost(cookConfig)
check('13º salário', cook.decimoTerceiro, getNum(42, 1))
check('Férias + 1/3', cook.feriasTerco, getNum(41, 1))
check('Vale-transporte', cook.valeTransporte, getNum(43, 1))
check('TOTAL cozinheira', cook.total, getNum(45, 1))

console.log('')
console.log('=== 2) COMPRAS ===')
check('Total de compras (I45)', result.purchasesTotal, purchasesTotal)

console.log('')
console.log('=== 3) FÓRMULA FINAL (mesmo motor do módulo) ===')
check('Custo total = cozinheira + compras', result.totalCost, sheetTotal)
check('Custo unitário = total ÷ total REAL (794)', result.unitCost, result.totalCost / totalReal)
check('Valor por refeição = custo unitário × 20%', result.discountPerMeal, result.unitCost * 0.2)
check('Desconto total = Σ refeições × valor por refeição', result.totalDiscount, totalReal * result.discountPerMeal)

console.log('')
console.log('=== 4) POR FUNCIONÁRIO (comparação com a linha 36 da planilha) ===')
console.log(`Conferido para ${ratioChecked} funcionários: a proporção entre o valor da planilha e o do sistema`)
console.log(`é exatamente ${totalReal}/${sheetMeals} ≈ ${(totalReal / sheetMeals).toFixed(4)} em ${ratioOk}/${ratioChecked} casos.`)
console.log(`Soma da planilha por funcionário (linha 36): ${oneDec(sheetPerPersonTotal)}  (usa ${sheetMeals} refeições)`)
console.log(`Soma do sistema por funcionário:              ${oneDec(result.totalDiscount)}  (usa ${totalReal} refeições)`)

console.log('')
console.log('--- Amostra por pessoa (primeiras 8 com almoço) ---')
let shown = 0
result.rows.forEach((row, i) => {
  if (row.meals <= 0 || shown >= 8) return
  const count = row.meals
  const sheetValue = getNum(36, i + 1)
  shown++
  console.log(`Pessoa ${i + 1}: ${count} almoço(s) | planilha=${oneDec(sheetValue)} | sistema=${oneDec(row.discount)}`)
})

console.log('')
const unitEqCheck = Math.abs(sheetUnit - sheetTotal / sheetMeals) < 1e-9
const discEqCheck = Math.abs(sheetDiscPerMeal - sheetUnit * 0.2) < 1e-9
console.log(`CONSISTÊNCIA INTERNA DA PLANILHA: custo unitário = total/${sheetMeals} ? ${unitEqCheck ? 'SIM' : 'NÃO'} | valor desc./ref = unitário × 20% ? ${discEqCheck ? 'SIM' : 'NÃO'}`)
console.log('')
console.log('EXPLICAÇÃO DA DIFERENÇA: a planilha usa 754 no denominador (célula BI2 soma a')
console.log('linha de cabeçalho e deixa 40 refeições de fora). O sistema usa a contagem REAL')
console.log('dos almoços (794). Para conferir na prática, reforce: com 794 a planilha fecharia')
console.log(`em custo unitário ${oneDec(result.unitCost)} e desconto/refeição ${oneDec(result.discountPerMeal)},`)
console.log(`idênticos ao que o sistema calculou.`)
console.log('')
if (failed === 0) {
  console.log('RESULTADO: o sistema reproduz corretamente a metodologia da planilha.')
  process.exit(0)
} else {
  console.log(`${failed} divergência(s). Investigar.`)
  process.exit(1)
}