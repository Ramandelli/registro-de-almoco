/**
 * Emula as refeições da planilha (refeições.xlsx) no Firebase para apresentação à diretoria.
 *
 * O que ele faz:
 *  1. Lê a Planilha1 (DATA x funcionários, 27/07/2026 a 25/08/2026)
 *  2. Cria os funcionários na coleção `employees` (nome + numeroRegistro 001..058)
 *  3. Cria um `lunchRecords` por célula "1" (id = employeeId_dateKey, como o app usa)
 *  4. Cria as categorias FRUTARIA/AÇOUGUE/MERCADO + compras semanais em `mealPurchases`
 *  5. Configura `mealConfig/settings` com os valores da planilha e garante o período aberto
 *
 * Como usar (no terminal, dentro da pasta do projeto):
 *   node scripts/seed_planilha_demo.mjs --email SEU_EMAIL_ADMIN --senha SUA_SENHA
 *
 *   Opcional:
 *     --dry-run        → só lê a planilha e mostra o resumo, sem gravar nada
 *     --limpar         → apaga lunchRecords/mealPurchases do período antes de gravar
 *     --hora 11:30:00  → horário gravado nos registros (padrão 11:30:00)
 *
 * Requer: npm install (firebase e xlsx já estão no package.json)
 */
import { createRequire } from 'node:module'
import { initializeApp } from 'firebase/app'
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth'
import {
  getFirestore,
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  serverTimestamp,
  query,
  where
} from 'firebase/firestore'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const XLSX = require('xlsx')

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const WB_PATH = path.resolve(__dirname, '..', 'refeições.xlsx')

const firebaseConfig = {
  apiKey: 'SUA_FIREBASE_API_KEY',
  authDomain: 'controlealmoco.firebaseapp.com',
  projectId: 'controlealmoco',
  storageBucket: 'controlealmoco.firebasestorage.app',
  messagingSenderId: '585401041260',
  appId: '1:585401041260:web:055c6fe02a240b6da5f349'
}

// ---------- args ----------
const args = process.argv.slice(2)
const getArg = (name) => {
  const i = args.findIndex((a) => a === name || a.startsWith(name + '='))
  if (i === -1) return null
  const a = args[i]
  if (a.includes('=')) return a.split('=').slice(1).join('=')
  return args[i + 1] || null
}
const EMAIL = getArg('--email')
const SENHA = getArg('--senha')
const DRY_RUN = args.includes('--dry-run')
const LIMPAR = args.includes('--limpar')
const HORA = getArg('--hora') || '11:30:00'

// ---------- helpers ----------
const pad2 = (n) => String(n).padStart(2, '0')
function excelSerialToDate(serial) {
  // Excel: dias desde 30/12/1899. Converte de forma imune a fuso.
  const utc = Math.round((serial - 25569) * 86400 * 1000)
  const d = new Date(utc)
  return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, day: d.getUTCDate() }
}
const DIAS_PT = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado']
function diaSemanaPT(y, m, day) {
  return DIAS_PT[new Date(y, m - 1, day).getDay()]
}

// ---------- lê planilha ----------
const wb = XLSX.readFile(WB_PATH, { cellDates: false })
const ws = wb.Sheets['Planilha1']
if (!ws) {
  console.error('Aba Planilha1 não encontrada em refeições.xlsx')
  process.exit(1)
}
const getCell = (excelRow, col0) => {
  const addr = XLSX.utils.encode_col(col0) + excelRow
  return ws[addr] ? ws[addr].v : null
}

const header = []
for (let c = 1; c <= 58; c++) {
  const raw = getCell(1, c)
  const nome = String(raw || '').trim().replace(/\s+/g, ' ')
  header.push(nome || `Funcionário ${c}`)
}

// datas: linhas excel 2..31 (27/07/2026 a 25/08/2026)
const dias = []
for (let r = 2; r <= 31; r++) {
  const serial = getCell(r, 0)
  if (typeof serial !== 'number') continue
  const { y, m, day } = excelSerialToDate(serial)
  const dateKey = `${y}-${pad2(m)}-${pad2(day)}`
  dias.push({ excelRow: r, y, m, day, dateKey, dateBr: `${pad2(day)}/${pad2(m)}/${y}`, dayPt: diaSemanaPT(y, m, day) })
}

// refeições: célula == 1
const refeicoes = [] // { nomeIdx, nome, dateKey, ... }
dias.forEach((d) => {
  header.forEach((nome, idx) => {
    const v = getCell(d.excelRow, idx + 1)
    if (Number(v) === 1) refeicoes.push({ nomeIdx: idx, nome, ...d })
  })
})

// compras semanais: linhas excel 40 (FRUTARIA), 42 (AÇOUGUE), 44 (MERCADO); colunas D..H = semanas, I = total
const comprasPlan = []
const catMap = [
  { excelRow: 40, categoria: 'FRUTARIA' },
  { excelRow: 42, categoria: 'AÇOUGUE' },
  { excelRow: 44, categoria: 'MERCADO' }
]
const semanaSerials = [3, 4, 5, 6, 7].map((c) => getCell(38, c))
catMap.forEach(({ excelRow, categoria }) => {
  semanaSerials.forEach((serial, w) => {
    const valor = Number(getCell(excelRow, w + 3)) || 0
    if (valor <= 0 || typeof serial !== 'number') return
    const { y, m, day } = excelSerialToDate(serial)
    comprasPlan.push({
      categoria,
      valor,
      date: `${y}-${pad2(m)}-${pad2(day)}`,
      description: `Semana ${pad2(day)}/${pad2(m)}/${y} (planilha)`
    })
  })
})

console.log('=== PLANILHA LIDA ===')
console.log(`Funcionários: ${header.length} (${header.slice(0, 3).join(', ')} ... ${header.slice(-3).join(', ')})`)
console.log(`Dias com data: ${dias.length} (${dias[0]?.dateBr} a ${dias[dias.length - 1]?.dateBr})`)
console.log(`Refeições marcadas: ${refeicoes.length}`)
console.log(`Compras semanais: ${comprasPlan.length} (total R$ ${comprasPlan.reduce((s, c) => s + c.valor, 0).toFixed(2)})`)

if (DRY_RUN) {
  console.log('\n--dry-run: nada foi gravado. Rode sem --dry-run para emular no Firebase.')
  process.exit(0)
}

if (!EMAIL || !SENHA) {
  console.error('\nInforme login admin: node scripts/seed_planilha_demo.mjs --email SEU_EMAIL --senha SUA_SENHA')
  process.exit(1)
}

// ---------- grava no Firebase ----------
const app = initializeApp(firebaseConfig)
const auth = getAuth(app)
const db = getFirestore(app)

console.log('\nLogando como admin...')
await signInWithEmailAndPassword(auth, EMAIL, SENHA)
console.log('Login OK.')

// período da planilha: 26/07/2026 a 25/08/2026 → key 202607
const periodKey = '202607'

// 1) categorias
for (const name of ['FRUTARIA', 'AÇOUGUE', 'MERCADO']) {
  const q = query(collection(db, 'mealCategories'), where('name', '==', name))
  const snap = await getDocs(q)
  if (snap.empty) {
    await setDoc(doc(collection(db, 'mealCategories')), { name, createdAt: serverTimestamp() })
    console.log(`Categoria criada: ${name}`)
  }
}

// 2) config (valores da planilha)
await setDoc(
  doc(db, 'mealConfig', 'settings'),
  {
    percentualFuncionario: 20,
    salario: 2000,
    diasUteis: 22,
    valorPassagem: 6.25,
    viagensPorDia: 2,
    outrosCustos: 0,
    updatedAt: serverTimestamp()
  },
  { merge: true }
)
console.log('Config mealConfig/settings aplicada (20%, salário 2000, VT 22x6.25x2).')

// 3) funcionários (reaproveita por nome para não duplicar)
const empSnap = await getDocs(collection(db, 'employees'))
const byName = new Map()
empSnap.docs.forEach((d) => byName.set(String(d.data().nome || '').trim().toLowerCase(), { id: d.id, ...d.data() }))

const empIdByIdx = []
for (let i = 0; i < header.length; i++) {
  const nome = header[i]
  const key = nome.toLowerCase()
  if (byName.has(key)) {
    empIdByIdx[i] = byName.get(key).id
    continue
  }
  const numeroRegistro = String(i + 1).padStart(3, '0')
  const ref = doc(collection(db, 'employees'))
  await setDoc(ref, { nome, numeroRegistro, createdAt: serverTimestamp() })
  byName.set(key, { id: ref.id, nome, numeroRegistro })
  empIdByIdx[i] = ref.id
  console.log(`Funcionário criado: ${nome} (${numeroRegistro})`)
}
console.log(`Funcionários prontos: ${header.length}`)

// 4) opcional: limpar registros do período antes
if (LIMPAR) {
  const all = await getDocs(collection(db, 'lunchRecords'))
  let n = 0
  for (const d of all.docs) {
    const dk = d.data().dateKey || ''
    if (dk >= '2026-07-26' && dk <= '2026-08-25') {
      await deleteDoc(d.ref)
      n++
    }
  }
  const pur = await getDocs(collection(db, 'mealPurchases'))
  let p = 0
  for (const d of pur.docs) {
    if ((d.data().periodKey || '') === periodKey) {
      await deleteDoc(d.ref)
      p++
    }
  }
  console.log(`Limpeza: ${n} lunchRecords e ${p} compras do período removidos.`)
}

// 5) lunchRecords (id fixo employeeId_dateKey evita duplicar se rodar 2x)
let criados = 0
for (const r of refeicoes) {
  const employeeId = empIdByIdx[r.nomeIdx]
  const emp = byName.get(r.nome.toLowerCase())
  const recId = `${employeeId}_${r.dateKey}`
  await setDoc(
    doc(db, 'lunchRecords', recId),
    {
      id: recId,
      employeeId,
      employeeName: r.nome,
      numeroRegistro: emp?.numeroRegistro || String(r.nomeIdx + 1).padStart(3, '0'),
      date: r.dateBr,
      day: r.dayPt,
      time: HORA,
      dateKey: r.dateKey,
      dataHora: serverTimestamp()
    },
    { merge: true }
  )
  criados++
}
console.log(`Refeições gravadas: ${criados}`)

// 6) compras
let comp = 0
for (const c of comprasPlan) {
  await setDoc(doc(collection(db, 'mealPurchases')), {
    periodKey,
    date: c.date,
    category: c.categoria,
    description: c.description,
    value: c.valor,
    createdAt: serverTimestamp()
  })
  comp++
}
console.log(`Compras gravadas: ${comp}`)

console.log('\n✅ PRONTO! Abra o Admin → Cálculo de Refeições → período 26/07/2026 a 25/08/2026.')
console.log('Confira: ~794 refeições, compras R$ 22.497,07 + cozinheira R$ 2.663,89 = R$ 25.160,96.')
process.exit(0)
