<template>
  <div class="space-y-6">
    <div class="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
      <div>
        <h3 class="font-semibold mb-1 text-blue-800">Cálculo de Refeições</h3>
        <p class="text-sm text-gray-500">Apuração mensal do período iniciado no dia 26 até o dia 25 do mês seguinte.</p>
      </div>
      <div class="flex flex-wrap items-end gap-3">
        <div>
          <label class="block text-sm mb-1 text-gray-700">Período</label>
          <select v-model="selectedKey" @change="onSelectPeriod" class="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option v-for="p in periodOptions" :key="p.key" :value="p.key">{{ p.label }}</option>
          </select>
        </div>
        <span
          class="inline-flex items-center px-2.5 py-1.5 rounded-full text-xs font-semibold"
          :class="isClosed ? 'bg-gray-100 text-gray-600' : 'bg-green-100 text-green-700'"
        >
          {{ isClosed ? 'Período fechado' : 'Período aberto' }}
        </span>
      </div>
    </div>

    <p v-if="msg" class="text-sm" :class="msgClass">{{ msg }}</p>

    <div v-if="isClosed" class="flex flex-wrap items-center justify-between gap-3 bg-gray-50 border border-gray-200 rounded-lg px-4 py-3">
      <p class="text-sm text-gray-600">
        Este período foi fechado em <strong>{{ closedAtLabel }}</strong> e o resultado está preservado no histórico.
        Compras, refeições e configurações posteriores não alteram este cálculo.
      </p>
      <button @click="reopenPeriod" class="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded transition-colors">
        Reabrir período
      </button>
    </div>

    <template v-if="!isClosed">
      <section class="bg-white border border-gray-200 rounded-xl p-4 sm:p-5">
        <div class="flex items-center justify-between mb-3">
          <h4 class="font-semibold text-blue-800">Configurações do cálculo</h4>
          <button @click="saveConfig" class="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded transition-colors">Salvar configurações</button>
        </div>
        <p class="text-xs text-gray-500 mb-3">Valores-padrão vindos da planilha atual. Férias + 1/3 e 13º são calculados automaticamente sobre o salário.</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label class="block text-sm mb-1 text-gray-700">Percentual pago pelo funcionário (%)</label>
            <input type="number" step="0.01" v-model.number="cfg.percentualFuncionario" class="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
          </div>
          <div>
            <label class="block text-sm mb-1 text-gray-700">Salário da cozinheira (R$)</label>
            <input type="number" step="0.01" v-model.number="cfg.salario" class="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
          </div>
          <div>
            <label class="block text-sm mb-1 text-gray-700">Dias úteis no período</label>
            <input type="number" step="1" v-model.number="cfg.diasUteis" class="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
          </div>
          <div>
            <label class="block text-sm mb-1 text-gray-700">Valor da passagem (R$)</label>
            <input type="number" step="0.01" v-model.number="cfg.valorPassagem" class="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
          </div>
          <div>
            <label class="block text-sm mb-1 text-gray-700">Viagens por dia</label>
            <input type="number" step="1" v-model.number="cfg.viagensPorDia" class="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
          </div>
          <div>
            <label class="block text-sm mb-1 text-gray-700">Outros custos (R$)</label>
            <input type="number" step="0.01" v-model.number="cfg.outrosCustos" class="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
          </div>
        </div>
        <div class="mt-3 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2 text-sm">
          <div class="bg-gray-50 rounded px-3 py-2">
            <span class="text-gray-500 block text-xs">Salário</span>
            <span class="font-semibold">{{ fmtBRL(cookPreview.salario) }}</span>
          </div>
          <div class="bg-gray-50 rounded px-3 py-2">
            <span class="text-gray-500 block text-xs">Férias + 1/3</span>
            <span class="font-semibold">{{ fmtBRL(cookPreview.feriasTerco) }}</span>
          </div>
          <div class="bg-gray-50 rounded px-3 py-2">
            <span class="text-gray-500 block text-xs">13º salário</span>
            <span class="font-semibold">{{ fmtBRL(cookPreview.decimoTerceiro) }}</span>
          </div>
          <div class="bg-gray-50 rounded px-3 py-2">
            <span class="text-gray-500 block text-xs">Vale-transporte</span>
            <span class="font-semibold">{{ fmtBRL(cookPreview.valeTransporte) }}</span>
          </div>
          <div class="bg-blue-50 rounded px-3 py-2">
            <span class="text-blue-600 block text-xs">Total cozinheira</span>
            <span class="font-semibold text-blue-800">{{ fmtBRL(cookPreview.total) }}</span>
          </div>
        </div>
      </section>

      <section class="bg-white border border-gray-200 rounded-xl p-4 sm:p-5">
        <h4 class="font-semibold mb-3 text-blue-800">Fornecedores / Categorias de compra</h4>
        <p class="text-xs text-gray-500 mb-3">Categorias flexíveis: adicione novas sem alterar o sistema.</p>
        <div class="flex flex-wrap items-center gap-2 mb-3">
          <span
            v-for="c in categories"
            :key="c.id"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-800 text-sm rounded-full border border-blue-200"
          >
            {{ c.name }}
            <button @click="removeCategory(c)" class="text-blue-400 hover:text-red-600 text-xs" title="Remover categoria">✕</button>
          </span>
        </div>
        <div class="flex gap-2">
          <input
            v-model="newCategory"
            placeholder="Nova categoria (ex: PADARIA)"
            class="border border-gray-300 rounded px-3 py-2 flex-1 max-w-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
            @keyup.enter="addCategory"
          >
          <button @click="addCategory" class="px-3 py-2 bg-green-600 hover:bg-green-700 text-white text-sm rounded transition-colors">Adicionar</button>
        </div>
      </section>

      <section class="bg-white border border-gray-200 rounded-xl p-4 sm:p-5">
        <h4 class="font-semibold mb-3 text-blue-800">Lançamento de compras do período</h4>
        <p class="text-xs text-gray-500 mb-3">Os lançamentos são somados automaticamente ao período da data informada.</p>

        <div class="grid grid-cols-1 md:grid-cols-5 gap-3 mb-3">
          <div>
            <label class="block text-sm mb-1 text-gray-700">Data</label>
            <input type="date" v-model="purchase.date" class="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
          </div>
          <div>
            <label class="block text-sm mb-1 text-gray-700">Categoria / Fornecedor</label>
            <select v-model="purchase.category" class="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option v-for="c in categories" :key="c.id" :value="c.name">{{ c.name }}</option>
            </select>
          </div>
          <div class="md:col-span-2">
            <label class="block text-sm mb-1 text-gray-700">Descrição (opcional)</label>
            <input type="text" v-model="purchase.description" placeholder="Ex: compra da semana" class="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
          </div>
          <div>
            <label class="block text-sm mb-1 text-gray-700">Valor (R$)</label>
            <input type="number" step="0.01" v-model="purchase.value" class="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
          </div>
        </div>
        <div class="flex gap-2">
          <button @click="savePurchase" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors">{{ editingPurchase ? 'Atualizar compra' : 'Lançar compra' }}</button>
          <button v-if="editingPurchase" @click="cancelPurchaseEdit" class="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded transition-colors">Cancelar</button>
        </div>

        <div class="mt-4">
          <h5 class="text-sm font-semibold mb-2 text-gray-700">Compras lançadas neste período ({{ displayedPurchases.length }})</h5>
          <div class="max-h-72 overflow-auto border rounded">
            <table class="w-full text-sm">
              <thead class="bg-gray-50 sticky top-0">
                <tr>
                  <th class="p-2 text-left">Data</th>
                  <th class="p-2 text-left">Categoria</th>
                  <th class="p-2 text-left">Descrição</th>
                  <th class="p-2 text-left">Período</th>
                  <th class="p-2 text-right">Valor</th>
                  <th class="p-2 text-center">Ações</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="p in displayedPurchases" :key="p.id" class="odd:bg-white even:bg-gray-50">
                  <td class="p-2">{{ fmtBrString(p.date) }}</td>
                  <td class="p-2">{{ p.category }}</td>
                  <td class="p-2">{{ p.description || '—' }}</td>
                  <td class="p-2 text-gray-500">{{ purchasePeriodLabel(p.periodKey || p.id.split('_')[0]) }}</td>
                  <td class="p-2 text-right font-medium">{{ fmtBRL(p.value) }}</td>
                  <td class="p-2 text-center whitespace-nowrap">
                    <template v-if="!isClosed">
                      <button @click="editPurchase(p)" class="text-green-600 hover:text-green-800 mx-1 text-sm">✏️</button>
                      <button @click="deletePurchase(p)" class="text-red-600 hover:text-red-800 mx-1 text-sm">🗑️</button>
                    </template>
                  </td>
                </tr>
                <tr v-if="displayedPurchases.length === 0">
                  <td colspan="6" class="p-4 text-center text-gray-500">Nenhuma compra lançada até o momento.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </template>

    <section class="bg-white border border-gray-200 rounded-xl p-4 sm:p-5">
      <div class="flex items-center justify-between mb-3 flex-wrap gap-2">
        <h4 class="font-semibold text-blue-800">Resumo do período</h4>
        <span class="text-sm text-gray-600">{{ fmtBr(period.start) }} a {{ fmtBr(period.end) }}</span>
        <button @click="exportExcel" class="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm rounded-lg font-medium">
          📥 Exportar Excel
        </button>
      </div>
      <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        <div class="bg-gray-50 rounded-lg p-3">
          <span class="text-gray-500 block text-xs">Refeições de funcionários</span>
          <span class="text-xl font-bold text-blue-800">{{ calcDisplay.employeesMeals }}</span>
        </div>
        <div class="bg-gray-50 rounded-lg p-3">
          <span class="text-gray-500 block text-xs">Refeições de visitantes</span>
          <span class="text-xl font-bold text-blue-800">{{ calcDisplay.visitorsMeals }}</span>
        </div>
        <div class="bg-gray-50 rounded-lg p-3">
          <span class="text-gray-500 block text-xs">Total de compras</span>
          <span class="text-xl font-bold text-blue-800">{{ fmtBRL(calcDisplay.purchasesTotal) }}</span>
        </div>
        <div class="bg-gray-50 rounded-lg p-3">
          <span class="text-gray-500 block text-xs">Custo da cozinheira</span>
          <span class="text-xl font-bold text-blue-800">{{ fmtBRL(calcDisplay.cook.total) }}</span>
        </div>
        <div class="bg-gray-50 rounded-lg p-3">
          <span class="text-gray-500 block text-xs">Custo total</span>
          <span class="text-xl font-bold text-blue-800">{{ fmtBRL(calcDisplay.totalCost) }}</span>
        </div>
        <div class="bg-gray-50 rounded-lg p-3">
          <span class="text-gray-500 block text-xs">Custo médio por refeição</span>
          <span class="text-xl font-bold text-blue-800">{{ fmtBRL(calcDisplay.unitCost) }}</span>
        </div>
        <div class="bg-gray-50 rounded-lg p-3">
          <span class="text-gray-500 block text-xs">Percentual pago pelo funcionário</span>
          <span class="text-xl font-bold text-blue-800">{{ pctLabel }}</span>
        </div>
        <div class="bg-green-50 rounded-lg p-3">
          <span class="text-green-600 block text-xs">Valor da refeição para desconto</span>
          <span class="text-xl font-bold text-green-700">{{ fmtBRL(calcDisplay.discountPerMeal) }}</span>
        </div>
      </div>
    </section>

    <section class="bg-white border border-gray-200 rounded-xl p-4 sm:p-5">
      <div class="flex items-center justify-between mb-3">
        <h4 class="font-semibold text-blue-800">Detalhamento por funcionário</h4>
        <span class="text-sm text-gray-600">Total a descontar: <strong class="text-green-700">{{ fmtBRL(calcDisplay.totalDiscount) }}</strong></span>
      </div>
      <div class="max-h-96 overflow-auto border rounded">
        <table class="w-full text-sm">
          <thead class="bg-gray-50 sticky top-0">
            <tr>
              <th class="p-2 text-left">Funcionário</th>
              <th class="p-2 text-center">Refeições</th>
              <th class="p-2 text-right">Custo das refeições</th>
              <th class="p-2 text-center">% Funcionário</th>
              <th class="p-2 text-right">Valor a descontar</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in calcDisplay.rows" :key="r.employeeId" class="odd:bg-white even:bg-gray-50">
              <td class="p-2">{{ r.name }}</td>
              <td class="p-2 text-center">{{ r.meals }}</td>
              <td class="p-2 text-right">{{ fmtBRL(r.mealCost) }}</td>
              <td class="p-2 text-center">{{ fmtPct(r.percent) }}</td>
              <td class="p-2 text-right font-medium">{{ fmtBRL(r.discount) }}</td>
            </tr>
            <tr v-if="calcDisplay.rows.length === 0">
              <td colspan="5" class="p-4 text-center text-gray-500">Nenhum almoço registrado neste período.</td>
            </tr>
          </tbody>
          <tfoot v-if="calcDisplay.rows.length">
            <tr class="bg-gray-100 font-semibold">
              <td class="p-2">Total</td>
              <td class="p-2 text-center">{{ calcDisplay.employeesMeals }}</td>
              <td class="p-2 text-right">{{ fmtBRL(calcDisplay.rows.reduce((s, r) => s + r.mealCost, 0)) }}</td>
              <td class="p-2 text-center">—</td>
              <td class="p-2 text-right">{{ fmtBRL(calcDisplay.totalDiscount) }}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>

    <section class="bg-white border border-gray-200 rounded-xl p-4 sm:p-5">
      <details>
        <summary class="font-semibold text-blue-800 cursor-pointer select-none">Detalhes do cálculo (transparência)</summary>
        <ol class="mt-3 space-y-1.5 text-sm text-gray-700 list-decimal list-inside">
          <li>Total gasto com compras: <strong>{{ fmtBRL(calcDisplay.purchasesTotal) }}</strong></li>
          <li>
            Custo da cozinheira: <strong>{{ fmtBRL(calcDisplay.cook.total) }}</strong>
            <ul class="ml-6 mt-1 space-y-0.5 list-disc">
              <li>Salário: {{ fmtBRL(calcDisplay.cook.salario) }}</li>
              <li>Férias + 1/3: {{ fmtBRL(calcDisplay.cook.feriasTerco) }}</li>
              <li>13º salário: {{ fmtBRL(calcDisplay.cook.decimoTerceiro) }}</li>
              <li>Vale-transporte: {{ fmtBRL(calcDisplay.cook.valeTransporte) }}</li>
              <li v-if="calcDisplay.cook.outros">Outros custos: {{ fmtBRL(calcDisplay.cook.outros) }}</li>
            </ul>
          </li>
          <li>Outros custos considerados: <strong>{{ fmtBRL(calcDisplay.cook.outros || 0) }}</strong></li>
          <li>Custo total do período: <strong>{{ fmtBRL(calcDisplay.totalCost) }}</strong></li>
          <li>Quantidade total de refeições consideradas (funcionários + visitantes): <strong>{{ calcDisplay.totalMeals }} ({{ calcDisplay.employeesMeals }} funcionários + {{ calcDisplay.visitorsMeals }} visitantes)</strong></li>
          <li>Custo unitário da refeição: <strong>{{ fmtBRL(calcDisplay.unitCost) }}</strong></li>
          <li>Percentual pago pelo funcionário: <strong>{{ pctLabel }}</strong></li>
          <li>Valor final por refeição: <strong>{{ fmtBRL(calcDisplay.discountPerMeal) }}</strong></li>
          <li>
            Refeições por funcionário:
            <span v-if="calcDisplay.rows.length" class="ml-2">{{ calcDisplay.rows.map(r => `${r.name}: ${r.meals}`).join(' · ') }}</span>
            <span v-else>nenhum registro</span>
          </li>
          <li>
            Valor final por funcionário:
            <span v-if="calcDisplay.rows.length" class="ml-2">{{ calcDisplay.rows.map(r => `${r.name}: ${fmtBRL(r.discount)}`).join(' · ') }}</span>
            <span v-else>nenhum registro</span>
          </li>
        </ol>
      </details>
    </section>

    <div v-if="!isClosed" class="flex justify-end">
      <button @click="openCloseModal" class="px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg shadow-sm font-medium">
        Fechar período
      </button>
    </div>

    <div v-if="showCloseModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" @click.self="showCloseModal=false">
      <div class="bg-white rounded-2xl p-6 w-[520px] max-w-[95vw] shadow-lg max-h-[90vh] overflow-auto">
        <h4 class="font-semibold mb-1 text-blue-800">Fechar período</h4>
        <p class="text-sm text-gray-600 mb-4">Confira o resumo antes de fechar. O cálculo será preservado no histórico.</p>

        <div class="space-y-1.5 text-sm mb-4">
          <div class="flex justify-between"><span class="text-gray-500">Período</span><span class="font-medium">{{ fmtBr(period.start) }} a {{ fmtBr(period.end) }}</span></div>
          <div class="flex justify-between"><span class="text-gray-500">Refeições de funcionários</span><span class="font-medium">{{ calcDisplay.employeesMeals }}</span></div>
          <div class="flex justify-between"><span class="text-gray-500">Refeições de visitantes</span><span class="font-medium">{{ calcDisplay.visitorsMeals }}</span></div>
          <div class="flex justify-between"><span class="text-gray-500">Total de compras</span><span class="font-medium">{{ fmtBRL(calcDisplay.purchasesTotal) }}</span></div>
          <div class="flex justify-between"><span class="text-gray-500">Custo da cozinheira</span><span class="font-medium">{{ fmtBRL(calcDisplay.cook.total) }}</span></div>
          <div class="flex justify-between"><span class="text-gray-500">Custo total</span><span class="font-medium">{{ fmtBRL(calcDisplay.totalCost) }}</span></div>
          <div class="flex justify-between"><span class="text-gray-500">Valor da refeição para desconto</span><span class="font-medium">{{ fmtBRL(calcDisplay.discountPerMeal) }}</span></div>
          <div class="flex justify-between border-t border-gray-200 pt-2"><span class="text-gray-700 font-semibold">Total a descontar</span><span class="font-bold text-green-700">{{ fmtBRL(calcDisplay.totalDiscount) }}</span></div>
        </div>

        <div class="flex justify-end gap-2">
          <button @click="showCloseModal=false" class="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded transition-colors">Cancelar</button>
          <button @click="confirmClosePeriod" class="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded transition-colors">Confirmar fechamento</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { db } from '../firebase'
import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp
} from 'firebase/firestore'
import {
  getPeriodForDate,
  periodForKey,
  computeMealPeriod,
  fmtBr,
  fmtBRL
} from '../utils/mealCalc'
import * as XLSX from 'xlsx'
import { format } from 'date-fns'

const DEFAULT_CONFIG = {
  percentualFuncionario: 20,
  salario: 2000,
  diasUteis: 22,
  valorPassagem: 6.25,
  viagensPorDia: 2,
  outrosCustos: 0
}

const currentPeriod = computed(() => getPeriodForDate(new Date()))
const selectedKey = ref(currentPeriod.value.key)
const period = computed(() => periodForKey(selectedKey.value))

const periodsByKey = ref({})
const periodOptions = computed(() => {
  const map = new Map()
  const cur = currentPeriod.value
  map.set(cur.key, {
    ...cur,
    label: `${fmtBr(cur.start)} a ${fmtBr(cur.end)} (atual)`,
    closed: false
  })
  for (const p of Object.values(periodsByKey.value)) {
    const pp = periodForKey(p.periodKey)
    map.set(pp.key, {
      ...pp,
      label: `${fmtBr(pp.start)} a ${fmtBr(pp.end)}${p.status === 'closed' ? ' (fechado)' : ''}`,
      closed: p.status === 'closed'
    })
  }
  return [...map.values()].sort((a, b) => b.start - a.start)
})

const isClosed = computed(() => periodsByKey.value[selectedKey.value]?.status === 'closed')
const periodDoc = computed(() => periodsByKey.value[selectedKey.value] || null)
const closedAtLabel = computed(() => {
  const t = periodDoc.value?.closedAt
  if (!t) return 'data desconhecida'
  if (t.toDate) {
    const d = t.toDate()
    return fmtBr(d)
  }
  return String(t)
})

const config = ref({ ...DEFAULT_CONFIG })
const cfg = ref({ ...DEFAULT_CONFIG })
const cookPreview = computed(() => computeCookPreview(cfg.value))

function computeCookPreview(params) {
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
  return {
    salario,
    feriasTerco,
    decimoTerceiro,
    valeTransporte,
    outros,
    total: salario + feriasTerco + decimoTerceiro + valeTransporte + outros
  }
}

const categories = ref([])
const newCategory = ref('')

const purchases = ref([])
const visitorRecords = ref([])
const employees = ref([])
const records = ref([])

const purchase = ref({ date: '', category: '', description: '', value: null })
const editingPurchase = ref(null)

const showCloseModal = ref(false)
const msg = ref('')
const msgClass = ref('text-green-700')

const mealsByEmployee = computed(() => {
  const map = new Map()
  for (const r of records.value) {
    if (!r.dateKey || r.dateKey < period.value.startKey || r.dateKey > period.value.endKey) continue
    if (!map.has(r.employeeId)) map.set(r.employeeId, { employeeId: r.employeeId, employeeName: r.employeeName || '', count: 0 })
    map.get(r.employeeId).count += 1
  }
  return [...map.values()]
})

const mealsForCalc = computed(() =>
  mealsByEmployee.value.map(m => {
    const emp = employees.value.find(e => e.id === m.employeeId)
    return { employeeId: m.employeeId, name: emp ? emp.nome : m.employeeName, count: m.count }
  })
)

const purchasesTotal = computed(() => purchases.value.reduce((s, p) => s + (Number(p.value) || 0), 0))

const visitorMealsForCalc = computed(() =>
  visitorRecords.value
    .filter(v => v.dateKey && v.dateKey >= period.value.startKey && v.dateKey <= period.value.endKey)
    .map(v => ({ count: 1 }))
)

const calc = computed(() =>
  computeMealPeriod({
    meals: mealsForCalc.value,
    visitors: visitorMealsForCalc.value,
    purchasesTotal: purchasesTotal.value,
    config: config.value
  })
)

const closedData = computed(() => {
  const d = periodDoc.value
  if (!d) return null
  return {
    cook: d.cook || {},
    purchasesTotal: d.purchasesTotal || 0,
    totalCost: d.totalCost || 0,
    employeesMeals: d.employeesMeals || 0,
    visitorsMeals: d.visitorsMeals || 0,
    unitCost: d.unitCost || 0,
    percent: (d.percentualFuncionario || 0) / 100,
    discountPerMeal: d.discountPerMeal || 0,
    rows: d.employees || [],
    totalDiscount: (d.employees || []).reduce((s, r) => s + (r.discount || 0), 0)
  }
})

const calcDisplay = computed(() => {
  if (isClosed.value && closedData.value) return closedData.value
  return calc.value
})

const displayedPurchases = computed(() => (isClosed.value && periodDoc.value?.purchases ? periodDoc.value.purchases : purchases.value))

const pctLabel = computed(() => `${Math.round((calcDisplay.value.percent || 0) * 10000) / 100}%`)

const fmtPct = (fraction) => `${Math.round((fraction || 0) * 10000) / 100}%`

function fmtBrString(ymd) {
  if (!ymd) return '—'
  const [y, m, d] = ymd.split('-')
  return `${d}/${m}/${y}`
}

function purchasePeriodLabel(periodKey) {
  try {
    const p = periodForKey(periodKey)
    return `${fmtBr(p.start)} a ${fmtBr(p.end)}`
  } catch {
    return periodKey || '—'
  }
}

function parseNumber(v) {
  if (typeof v === 'number') return v
  if (v === null || v === undefined || v === '') return 0
  return parseFloat(String(v).replace(',', '.')) || 0
}

function setMsg(text, cls) {
  msg.value = text
  msgClass.value = cls
  setTimeout(() => { msg.value = '' }, 4000)
}

function toPeriodKey(dateStr) {
  if (!dateStr) return null
  const [y, m, d] = dateStr.split('-').map(Number)
  return periodForKey(new Date(y, m - 1, d)).key
}

async function ensurePeriodDoc(periodKey) {
  const p = periodForKey(periodKey)
  const pRef = doc(db, 'mealPeriods', periodKey)
  const snap = await getDoc(pRef)
  if (!snap.exists()) {
    await setDoc(pRef, {
      periodKey,
      startDate: p.startKey,
      endDate: p.endKey,
      status: 'open',
      createdAt: serverTimestamp()
    })
  }
  const periodsRef = collection(db, 'mealPeriods')
  const periodsSnap = await getDocs(periodsRef)
  const map = {}
  periodsSnap.docs.forEach(d => { map[d.id] = { id: d.id, ...d.data() } })
  periodsByKey.value = map
}

async function loadConfig() {
  const snap = await getDoc(doc(db, 'mealConfig', 'settings'))
  const data = snap.exists() ? snap.data() : { ...DEFAULT_CONFIG }
  config.value = { ...DEFAULT_CONFIG, ...data }
  cfg.value = { ...config.value }
}

async function saveConfig() {
  await setDoc(
    doc(db, 'mealConfig', 'settings'),
    {
      percentualFuncionario: parseNumber(cfg.value.percentualFuncionario),
      salario: parseNumber(cfg.value.salario),
      diasUteis: parseInt(cfg.value.diasUteis, 10) || 0,
      valorPassagem: parseNumber(cfg.value.valorPassagem),
      viagensPorDia: parseInt(cfg.value.viagensPorDia, 10) || 0,
      outrosCustos: parseNumber(cfg.value.outrosCustos),
      updatedAt: serverTimestamp()
    },
    { merge: true }
  )
  config.value = { ...cfg.value, percentualFuncionario: parseNumber(cfg.value.percentualFuncionario) }
  setMsg('Configurações salvas. O cálculo do período aberto foi atualizado.')
}

async function loadCategories() {
  const snap = await getDocs(collection(db, 'mealCategories'))
  categories.value = snap.docs
    .map(d => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (a.name || '').localeCompare(b.name || '', 'pt-BR'))
}

async function addCategory() {
  const name = (newCategory.value || '').trim().toUpperCase()
  if (!name) return
  await addDoc(collection(db, 'mealCategories'), { name, createdAt: serverTimestamp() })
  newCategory.value = ''
  await loadCategories()
}

async function removeCategory(cat) {
  await deleteDoc(doc(db, 'mealCategories', cat.id))
  if (purchase.value.category === cat.name) purchase.value.category = ''
  await loadCategories()
}

async function loadPurchases() {
  const snaps = await getDocs(collection(db, 'mealPurchases'))
  purchases.value = snaps.docs
    .map(d => ({ id: d.id, ...d.data() }))
    .filter(p => p.periodKey === selectedKey.value)
    .sort((a, b) => (a.date || '').localeCompare(b.date || ''))
}

let unsubVisitors = null
function subscribeVisitors() {
  if (unsubVisitors) unsubVisitors()
  const q = collection(db, 'visitorRecords')
  unsubVisitors = onSnapshot(q, snap => {
    visitorRecords.value = snap.docs.map(d => ({ id: d.id, ...d.data() }))
  })
}

let unsubRecords = null
function subscribeRecords() {
  if (unsubRecords) unsubRecords()
  const q = collection(db, 'lunchRecords')
  unsubRecords = onSnapshot(q, snap => {
    records.value = snap.docs.map(d => ({ id: d.id, ...d.data() }))
  })
}

let unsubEmployees = null
function subscribeEmployees() {
  if (unsubEmployees) unsubEmployees()
  const q = collection(db, 'employees')
  unsubEmployees = onSnapshot(q, snap => {
    employees.value = snap.docs.map(d => ({ id: d.id, ...d.data() }))
  })
}

async function loadPeriods() {
  const snaps = await getDocs(collection(db, 'mealPeriods'))
  const map = {}
  snaps.docs.forEach(d => { map[d.id] = { id: d.id, ...d.data() } })
  periodsByKey.value = map
}

async function onSelectPeriod() {
  purchase.value = { date: '', category: '', description: '', value: null }
  editingPurchase.value = null
  await loadPurchases()
}

async function savePurchase() {
  if (!purchase.value.date || !purchase.value.category || !purchase.value.value) {
    setMsg('Preencha data, categoria e valor da compra.', 'text-red-600')
    return
  }
  const value = parseNumber(purchase.value.value)
  if (value <= 0) {
    setMsg('O valor da compra deve ser maior que zero.', 'text-red-600')
    return
  }
  const pkey = toPeriodKey(purchase.value.date)
  if (!pkey) {
    setMsg('Informe uma data válida.', 'text-red-600')
    return
  }
  await ensurePeriodDoc(pkey)
  const payload = {
    periodKey: pkey,
    date: purchase.value.date,
    category: purchase.value.category,
    description: (purchase.value.description || '').trim(),
    value,
    createdAt: serverTimestamp()
  }
  if (editingPurchase.value) {
    await updateDoc(doc(db, 'mealPurchases', editingPurchase.value.id), payload)
    setMsg('Compra atualizada.')
  } else {
    await addDoc(collection(db, 'mealPurchases'), payload)
    setMsg('Compra lançada com sucesso.')
  }
  purchase.value = { date: '', category: '', description: '', value: null }
  editingPurchase.value = null
  await Promise.all([loadPurchases()])
}

function editPurchase(p) {
  editingPurchase.value = p
  purchase.value = {
    date: p.date,
    category: p.category,
    description: p.description || '',
    value: p.value
  }
}

function cancelPurchaseEdit() {
  editingPurchase.value = null
  purchase.value = { date: '', category: '', description: '', value: null }
}

async function deletePurchase(p) {
  if (!window.confirm(`Excluir a compra de ${fmtBrString(p.date)} (${fmtBRL(p.value)})?`)) return
  await deleteDoc(doc(db, 'mealPurchases', p.id))
  setMsg('Compra excluída.')
  await loadPurchases()
}

function openCloseModal() {
  showCloseModal.value = true
}

async function confirmClosePeriod() {
  const d = calc.value
  const snapshot = {
    status: 'closed',
    closedAt: serverTimestamp(),
    config: { ...config.value },
    purchasesTotal: d.purchasesTotal,
    cook: { ...d.cook },
    totalCost: d.totalCost,
    employeesMeals: d.employeesMeals,
    visitorsMeals: d.visitorsMeals,
    totalMeals: d.totalMeals,
    unitCost: d.unitCost,
    percentualFuncionario: config.value.percentualFuncionario,
    discountPerMeal: d.discountPerMeal,
    employees: d.rows.map(r => ({ ...r })),
    purchases: purchases.value.map(p => ({
      id: p.id,
      date: p.date,
      category: p.category,
      description: p.description || '',
      value: p.value
    }))
  }
  await setDoc(doc(db, 'mealPeriods', selectedKey.value), snapshot, { merge: true })
  showCloseModal.value = false
  await loadPeriods()
  setMsg('Período fechado com sucesso. O resultado está preservado no histórico.')
}

async function reopenPeriod() {
  if (!window.confirm('Reabrir este período? O cálculo voltará a refletir compras, refeições e configurações atuais.')) return
  await updateDoc(doc(db, 'mealPeriods', selectedKey.value), { status: 'open', closedAt: null })
  await loadPeriods()
  setMsg('Período reaberto. O cálculo voltou a ser recalculado ao vivo.')
}

function exportExcel() {
  const d = calcDisplay.value
  const label = `${fmtBr(period.value.start)} a ${fmtBr(period.value.end)}`
  const money = v => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

  const rows = [
    ['Período', label],
    [],
    ['Refeições de funcionários', d.employeesMeals],
    ['Refeições de visitantes', d.visitorsMeals],
    ['Total de refeições consideradas', d.totalMeals],
    [],
    ['Total de compras', money(d.purchasesTotal)],
    ['Salário da cozinheira', money(d.cook.salario)],
    ['Férias + 1/3', money(d.cook.feriasTerco)],
    ['13º salário', money(d.cook.decimoTerceiro)],
    ['Vale-transporte', money(d.cook.valeTransporte)],
    ['Outros custos', money(d.cook.outros || 0)],
    ['Custo da cozinheira', money(d.cook.total)],
    ['Custo total do período', money(d.totalCost)],
    ['Custo médio por refeição', money(d.unitCost)],
    ['Percentual pago pelo funcionário', `${Math.round(d.percent * 10000) / 100}%`],
    ['Valor da refeição para desconto', money(d.discountPerMeal)],
    ['Total a descontar dos funcionários', money(d.totalDiscount)]
  ]

  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.aoa_to_sheet(rows)
  ws['!cols'] = [{ wch: 40 }, { wch: 22 }]
  XLSX.utils.book_append_sheet(wb, ws, 'Resumo')

  const empRows = d.rows.map(r => ({
    'Funcionário': r.name,
    'Refeições': r.meals,
    'Custo das refeições': money(r.mealCost),
    '% Funcionário': `${Math.round((r.percent || 0) * 10000) / 100}%`,
    'Valor a descontar': money(r.discount)
  }))
  empRows.push({
    'Funcionário': 'TOTAL',
    'Refeições': d.employeesMeals,
    'Custo das refeições': money(d.rows.reduce((s, r) => s + r.mealCost, 0)),
    '% Funcionário': '—',
    'Valor a descontar': money(d.totalDiscount)
  })
  const ws2 = XLSX.utils.json_to_sheet(empRows)
  ws2['!cols'] = [{ wch: 28 }, { wch: 12 }, { wch: 20 }, { wch: 16 }, { wch: 22 }]
  XLSX.utils.book_append_sheet(wb, ws2, 'Funcionários')

  XLSX.writeFile(wb, `calculo_refeicoes_${selectedKey.value}_${format(new Date(), 'yyyyMMdd_HHmm')}.xlsx`)
}

async function ensureSeeded() {
  const cfgRef = doc(db, 'mealConfig', 'settings')
  const cfgSnap = await getDoc(cfgRef)
  if (!cfgSnap.exists()) {
    await setDoc(cfgRef, { ...DEFAULT_CONFIG, updatedAt: serverTimestamp() })
  }
  const catSnap = await getDocs(collection(db, 'mealCategories'))
  if (catSnap.empty) {
    for (const name of ['FRUTARIA', 'AÇOUGUE', 'MERCADO']) {
      await addDoc(collection(db, 'mealCategories'), { name, createdAt: serverTimestamp() })
    }
  }
}

onMounted(async () => {
  await ensureSeeded()
  await Promise.all([
    loadConfig(),
    loadCategories(),
    loadPeriods(),
    loadPurchases()
  ])
  subscribeEmployees()
  subscribeRecords()
  subscribeVisitors()
})

onBeforeUnmount(() => {
  if (unsubRecords) unsubRecords()
  if (unsubEmployees) unsubEmployees()
  if (unsubVisitors) unsubVisitors()
})
</script>