<script setup>
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import {
  BookOpen,
  CheckCircle2,
  ClipboardList,
  FlaskConical,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
} from 'lucide-vue-next'
import { api } from '@/api/client'
import {
  buildParticlesForScenario,
  buildScenarioSnapshot,
  CPK_GLOBAL_LEGEND,
  defaultSimParams,
  drawParticle,
  FALLBACK_WORKSHEETS,
  KU_SUBS,
  MOL_SUBS,
  RE_SUBS,
  resolveScenarioFromMaterial,
  STOIKIO_MODULES,
} from './stoikioLabEngine'

const props = defineProps({
  material: Object,
  user: Object,
  readOnly: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['scenario-change'])

const activeSection = ref('lab') // 'lab' | 'lks' | 'panduan'
const labHtml = ref('')
const loadingLabHtml = ref(false)
const activeMod = ref(1)
const activeScen = ref('lavoisier')
const simState = ref('ready') // 'ready' | 'running' | 'paused' | 'done'
const simProg = ref(0)
const slowMo = ref(false)
const zoomLvl = ref(1)

const P = reactive(defaultSimParams())

const currentModule = computed(
  () => STOIKIO_MODULES.find((m) => m.id === activeMod.value) || STOIKIO_MODULES[0]
)
const snapshot = computed(() =>
  buildScenarioSnapshot(activeScen.value, P, simState.value, simProg.value)
)
const maxBarVal = computed(() =>
  Math.max(...(snapshot.value.bars || []).map((b) => b.v), 0.001)
)

const statusText = computed(() => {
  if (simState.value === 'running') return 'Simulasi Berlangsung... Amati sinkronisasi 3 panel!'
  if (simState.value === 'paused') return 'Simulasi Dijeda — Tekan Lanjut untuk meneruskan.'
  if (simState.value === 'done') return 'Simulasi Selesai — Amati hasil pada ketiga panel!'
  return 'Siap Bereaksi — Atur variabel lalu tekan "Mulai".'
})

// Canvas Engine
const canvasRef = ref(null)
const particleCount = ref(0)
let particles = []
let animFrameId = null

const getCanvasSize = () => {
  const canvas = canvasRef.value
  const w = canvas?.getBoundingClientRect?.().width || canvas?.parentElement?.clientWidth || 320
  return { w: Math.max(240, w), h: 265 }
}

const resizeCanvas = () => {
  const canvas = canvasRef.value
  if (!canvas || typeof canvas.getContext !== 'function') return
  const { w, h } = getCanvasSize()
  const dpr = window.devicePixelRatio || 1
  canvas.width = w * dpr
  canvas.height = h * dpr
  const ctx = canvas.getContext('2d')
  if (ctx && typeof ctx.setTransform === 'function') {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
}

const rebuildParticles = () => {
  const { w, h } = getCanvasSize()
  particles = buildParticlesForScenario(activeScen.value, P, w, h)
  particleCount.value = particles.length
}

const animate = () => {
  const canvas = canvasRef.value
  if (!canvas || typeof canvas.getContext !== 'function') return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const { w, h } = getCanvasSize()
  ctx.clearRect(0, 0, w, h)

  const sp = (slowMo.value ? 0.4 : 1.0) * (activeScen.value === 'gas' ? 1 + P.gas_T / 70 : 1)

  if (activeScen.value === 'dalton') {
    ctx.strokeStyle = 'rgba(148,163,184,0.35)'
    ctx.setLineDash([4, 4])
    ctx.beginPath()
    ctx.moveTo(w / 2, 0)
    ctx.lineTo(w / 2, h)
    ctx.stroke()
    ctx.setLineDash([])
  }

  if (simState.value === 'running') {
    simProg.value += 0.006 * (slowMo.value ? 0.4 : 1)
    if (simProg.value >= 1) {
      simProg.value = 1
      simState.value = 'done'
      if (activeScen.value === 'hidrat') P.hid_heat = 100
    }
  }

  particles.forEach((p) => {
    if (p.wr && simProg.value >= p.th) return
    if (
      ['pbi2', 'fes', 'nh3', 'agcl', 'h2o'].includes(p.k) &&
      simProg.value < p.th
    ) {
      return
    }

    if (simState.value !== 'paused') {
      if (p.k === 'ku_atom') {
        p.x += ((simProg.value > 0.1 ? p.tx : w / 2) - p.x) * 0.05
        p.y += ((simProg.value > 0.1 ? p.ty : h / 2) - p.y) * 0.05
      } else if (p.k === 're_unit') {
        const rad = (1 - simProg.value) * 75 + 24
        const tx = w / 2 + Math.cos(p.ang + simProg.value * 2) * rad
        const ty = h / 2 + Math.sin(p.ang + simProg.value * 2) * rad
        p.x += (tx - p.x) * 0.08
        p.y += (ty - p.y) * 0.08
      } else if (p.k === 'cu_lat') {
        // stays in crystal lattice
      } else if (p.k === 'h2o_hid') {
        if (Math.max(simProg.value, P.hid_heat / 100) > p.th) {
          p.y += p.vy * sp
          p.x += p.vx * sp
          if (p.y < 14) p.y = 14
        }
      } else if (p.k === 'pbi2' || p.k === 'agcl') {
        if (p.y < h - 20) p.y += 1.1 * sp
      } else {
        p.x += (p.vx || 0) * sp
        p.y += (p.vy || 0) * sp
        const minX = activeScen.value === 'dalton' && p.k === 'co2' ? w / 2 + 14 : 16
        const maxX = activeScen.value === 'dalton' && p.k === 'co' ? w / 2 - 14 : w - 16
        if (p.x < minX || p.x > maxX) p.vx *= -1
        if (p.y < 18 || p.y > h - 18) p.vy *= -1
      }
    }
    drawParticle(ctx, p, zoomLvl.value)
  })

  animFrameId = requestAnimationFrame(animate)
}

const resetSim = () => {
  simState.value = 'ready'
  simProg.value = 0
  if (activeScen.value === 'hidrat') P.hid_heat = 0
  rebuildParticles()
}

const startSim = () => {
  if (simState.value === 'done') {
    simProg.value = 0
    if (activeScen.value === 'hidrat') P.hid_heat = 0
    rebuildParticles()
  }
  simState.value = 'running'
}

const togglePause = () => {
  if (simState.value === 'running') simState.value = 'paused'
  else if (simState.value === 'paused') simState.value = 'running'
}

const selectModule = (modId, specificScen = null) => {
  activeMod.value = modId
  const mod = STOIKIO_MODULES.find((m) => m.id === modId) || STOIKIO_MODULES[0]
  activeScen.value = specificScen || mod.scenarios[0].id
  resetSim()
  emit('scenario-change', { module: activeMod.value, scenario: activeScen.value })
}

const selectScenario = (scenId) => {
  activeScen.value = scenId
  resetSim()
  emit('scenario-change', { module: activeMod.value, scenario: activeScen.value })
}

const jumpToScenario = (modId, scenId) => {
  activeSection.value = 'lab'
  selectModule(modId, scenId)
  setTimeout(resizeCanvas, 40)
}

// =========================================================================
// LKS DIGITAL (TERHUBUNG KE TABEL worksheets & worksheet_submissions)
// =========================================================================
const worksheets = ref([...FALLBACK_WORKSHEETS])
const worksheetAnswers = reactive({})
const worksheetResults = reactive({})
const submittingWs = ref({})

const loadWorksheets = async (materialId = null) => {
  try {
    let list = materialId
      ? await api.content.listWorksheets({ material_id: materialId })
      : await api.content.listWorksheets()
    if ((!Array.isArray(list) || list.length === 0) && materialId) {
      list = await api.content.listWorksheets()
    }
    if (Array.isArray(list) && list.length > 0) {
      worksheets.value = list
    } else {
      worksheets.value = [...FALLBACK_WORKSHEETS]
    }
    const subs = await api.content.listMyWorksheetSubmissions()
    if (Array.isArray(subs)) {
      const wsById = Object.fromEntries(worksheets.value.map((w) => [w.id, w]))
      for (const s of subs) {
        const ws = wsById[s.worksheet_id]
        if (ws) {
          worksheetAnswers[ws.uuid] = { ...(s.answers || {}) }
          worksheetResults[ws.uuid] = {
            is_correct: s.is_correct,
            score: s.score,
            feedback: s.feedback,
          }
        }
      }
    }
  } catch {
    // Fallback to embedded worksheets when offline or unauthenticated
  }
}

const syncWithMaterial = async (mat) => {
  if (!mat) {
    labHtml.value = ''
    await loadWorksheets(null)
    return
  }

  let labConfig = null
  loadingLabHtml.value = true
  try {
    const lab = await api.content.getLab(mat.uuid)
    labHtml.value = lab?.html || ''
    if (lab && lab.config_data) {
      labConfig = lab.config_data
    }
  } catch {
    labHtml.value = ''
  } finally {
    loadingLabHtml.value = false
  }

  if (!labHtml.value) {
    const resolved = resolveScenarioFromMaterial(mat, labConfig)
    if (resolved) {
      selectModule(resolved.module, resolved.scenario)
    }
  }
  await loadWorksheets(mat.id)
}

watch(
  () => props.material,
  (newMat) => {
    syncWithMaterial(newMat)
  },
  { immediate: true }
)

const getWsAnswer = (wsUuid, key) => worksheetAnswers[wsUuid]?.[key] ?? ''
const setWsAnswer = (wsUuid, key, val) => {
  if (!worksheetAnswers[wsUuid]) worksheetAnswers[wsUuid] = {}
  worksheetAnswers[wsUuid][key] = val
}

const submitWorksheet = async (ws) => {
  const ans = worksheetAnswers[ws.uuid] || {}
  submittingWs.value[ws.uuid] = true
  try {
    if (!String(ws.uuid).startsWith('fallback-')) {
      const res = await api.content.submitWorksheet(ws.uuid, ans)
      worksheetResults[ws.uuid] = {
        is_correct: res.is_correct,
        score: res.score,
        feedback: res.feedback,
      }
      return
    }
  } catch {
    // Fallback to local verification if API unavailable
  } finally {
    submittingWs.value[ws.uuid] = false
  }

  // Local verification fallback
  const fields = ws.fields_schema || []
  let okCount = 0
  const wrong = []
  for (const f of fields) {
    const raw = ans[f.key]
    const num = parseFloat(String(raw ?? '').replace(',', '.'))
    const tol = Number(f.tolerance ?? 0.1)
    if (!Number.isNaN(num) && Math.abs(num - Number(f.expected)) <= tol) {
      okCount += 1
    } else {
      wrong.push(f.label)
    }
  }
  const allOk = okCount === fields.length
  worksheetResults[ws.uuid] = {
    is_correct: allOk,
    score: fields.length ? Math.round((okCount / fields.length) * 100) : 100,
    feedback: allOk
      ? 'Benar! Jawaban LKS sesuai hasil simulasi Virtual Lab.'
      : `Periksa kembali: ${wrong.join(', ')}.`,
  }
}

onMounted(() => {
  resizeCanvas()
  rebuildParticles()
  animate()
  window.addEventListener('resize', resizeCanvas)
})

onUnmounted(() => {
  if (animFrameId) cancelAnimationFrame(animFrameId)
  window.removeEventListener('resize', resizeCanvas)
})
</script>

<template>
  <!-- Dynamic HTML Page from virtual_labs.html (FK material_id) -->
  <div v-if="labHtml" class="overflow-hidden rounded-xl border border-line bg-surface">
    <iframe
      :srcdoc="labHtml"
      sandbox="allow-scripts allow-same-origin"
      class="h-[840px] w-full border-0 bg-white"
      :title="props.material?.title || 'Virtual Lab'"
    />
  </div>

  <!-- Fallback: Built-in Vue StoikioLab when virtual_labs.html is not set -->
  <div v-else class="space-y-4">
    <!-- Header & Sub-Navigation -->
    <div class="flex flex-col justify-between gap-3 rounded-xl border border-line bg-surface p-4 sm:flex-row sm:items-center">
      <div class="flex items-center gap-3">
        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white">
          <FlaskConical class="h-5 w-5" />
        </div>
        <div>
          <h2 class="text-sm font-bold text-ink">
            {{ props.material?.title ? `StoikioLab 3D/MR — ${props.material.title}` : 'StoikioLab 3D/MR — Virtual Lab Multi-Representasi' }}
          </h2>
          <p class="text-xs text-ink-muted">4 Modul • 12 Skenario Tersinkronisasi (Makroskopik, Submikroskopik, Simbolik) &amp; LKS Digital</p>
        </div>
      </div>

      <div class="flex flex-wrap gap-1 rounded-lg border border-line bg-paper p-1" role="tablist">
        <button
          type="button"
          role="tab"
          :aria-selected="activeSection === 'lab'"
          @click="activeSection = 'lab'"
          class="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors"
          :class="activeSection === 'lab' ? 'bg-surface text-ink shadow-2xs' : 'text-ink-muted hover:text-ink'"
        >
          <FlaskConical class="h-3.5 w-3.5" />
          Lab 12 Skenario
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="activeSection === 'lks'"
          @click="activeSection = 'lks'"
          class="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors"
          :class="activeSection === 'lks' ? 'bg-surface text-ink shadow-2xs' : 'text-ink-muted hover:text-ink'"
        >
          <ClipboardList class="h-3.5 w-3.5" />
          LKS Digital ({{ worksheets.length }})
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="activeSection === 'panduan'"
          @click="activeSection = 'panduan'"
          class="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors"
          :class="activeSection === 'panduan' ? 'bg-surface text-ink shadow-2xs' : 'text-ink-muted hover:text-ink'"
        >
          <BookOpen class="h-3.5 w-3.5" />
          Panduan &amp; Rumus
        </button>
      </div>
    </div>

    <!-- =================================================================
         TAB 1: VIRTUAL LAB (4 MODUL, 12 SKENARIO, 3 PANEL TERSINKRONISASI)
         ================================================================= -->
    <div v-show="activeSection === 'lab'" class="space-y-4">
      <!-- 2-Tier Module & Scenario Selector -->
      <div class="space-y-3 rounded-xl border border-line bg-surface p-4">
        <div class="grid grid-cols-2 gap-2 lg:grid-cols-4">
          <button
            v-for="mod in STOIKIO_MODULES"
            :key="mod.id"
            type="button"
            @click="selectModule(mod.id)"
            class="rounded-xl border p-2.5 text-left transition-all"
            :class="
              activeMod === mod.id
                ? 'border-teal-600 bg-slate-900 text-white shadow-sm'
                : 'border-line bg-paper text-ink hover:border-teal-500'
            "
          >
            <div class="text-[10px] font-bold uppercase tracking-wider" :class="activeMod === mod.id ? 'text-teal-300' : 'text-ink-muted'">
              {{ mod.shortLabel }}
            </div>
            <div class="mt-0.5 text-xs font-bold">{{ mod.title }}</div>
          </button>
        </div>

        <div class="flex flex-wrap gap-1.5 border-t border-line pt-3">
          <button
            v-for="scen in currentModule.scenarios"
            :key="scen.id"
            type="button"
            @click="selectScenario(scen.id)"
            class="rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors"
            :class="
              activeScen === scen.id
                ? 'border-teal-600 bg-teal-600 text-white'
                : 'border-line bg-paper text-ink-muted hover:border-teal-500 hover:text-ink'
            "
          >
            {{ scen.label }}
          </button>
        </div>
      </div>

      <!-- Status Bar -->
      <div
        class="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold"
        :class="{
          'border-teal-300 bg-teal-50 text-teal-900': simState === 'ready',
          'border-amber-300 bg-amber-50 text-amber-900': simState === 'running' || simState === 'paused',
          'border-emerald-300 bg-emerald-50 text-emerald-900': simState === 'done',
        }"
      >
        <span>{{ statusText }}</span>
        <span class="rounded-full bg-white/80 px-2.5 py-0.5 font-mono text-[11px] font-bold">
          {{ Math.round(simProg * 100) }}%
        </span>
      </div>

      <!-- 3 Synchronized Panels -->
      <div class="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:items-start">
        <!-- PANEL 1: MAKROSKOPIK -->
        <div class="overflow-hidden rounded-xl border border-line bg-surface">
          <div class="flex items-center justify-between border-b border-line bg-sky-50/70 px-4 py-2.5">
            <span class="text-xs font-bold text-sky-900">Panel 1: Makroskopik</span>
            <span class="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-800">{{ snapshot.macroTag }}</span>
          </div>
          <div class="space-y-3 p-4">
            <div class="flex min-h-[220px] items-center justify-center rounded-xl border border-dashed border-line bg-paper p-2" v-html="snapshot.macroSvg" />
            <div class="space-y-1.5 rounded-xl border border-line bg-paper p-3 text-xs">
              <div v-for="(m, idx) in snapshot.macroMetrics" :key="idx" class="flex items-center justify-between gap-2">
                <span class="text-ink-muted">{{ m.label }}:</span>
                <strong class="font-mono" :class="m.highlight ? 'text-teal-700' : 'text-ink'">{{ m.value }}</strong>
              </div>
              <p v-if="snapshot.macroNote" class="pt-1 text-[11px] text-ink-muted">{{ snapshot.macroNote }}</p>
            </div>
          </div>
        </div>

        <!-- PANEL 2: SUBMIKROSKOPIK -->
        <div class="overflow-hidden rounded-xl border border-line bg-surface">
          <div class="flex items-center justify-between border-b border-line bg-slate-100 px-4 py-2.5">
            <span class="text-xs font-bold text-slate-900">Panel 2: Submikroskopik</span>
            <span class="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-white">{{ snapshot.submicroScale }}</span>
          </div>
          <div class="space-y-3 p-4">
            <div class="relative overflow-hidden rounded-xl border border-slate-700 bg-slate-950">
              <canvas ref="canvasRef" class="block h-[265px] w-full" />
              <div class="pointer-events-none absolute bottom-2 left-2 rounded-md border border-slate-700 bg-slate-900/85 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                Zoom: {{ zoomLvl === 1 ? '1.0x' : '1.5x' }} • Speed: {{ slowMo ? '0.5x' : '1.0x' }}
              </div>
            </div>

            <div class="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              <button type="button" @click="startSim" class="flex items-center justify-center gap-1 rounded-lg bg-teal-600 px-2.5 py-2 text-xs font-bold text-white hover:bg-teal-700">
                <Play class="h-3.5 w-3.5" /> Mulai
              </button>
              <button type="button" @click="togglePause" class="flex items-center justify-center gap-1 rounded-lg bg-amber-500 px-2.5 py-2 text-xs font-bold text-white hover:bg-amber-600">
                <Pause class="h-3.5 w-3.5" /> {{ simState === 'paused' ? 'Lanjut' : 'Jeda' }}
              </button>
              <button type="button" @click="resetSim" class="flex items-center justify-center gap-1 rounded-lg border border-line bg-paper px-2.5 py-2 text-xs font-bold text-ink hover:bg-slate-100">
                <RotateCcw class="h-3.5 w-3.5" /> Reset
              </button>
              <button type="button" @click="slowMo = !slowMo" class="rounded-lg border border-line bg-surface px-2.5 py-2 text-xs font-bold text-ink hover:bg-paper">
                {{ slowMo ? '0.5x' : '1x' }}
              </button>
            </div>

            <div class="flex items-center justify-between text-xs">
              <button type="button" @click="zoomLvl = zoomLvl === 1 ? 1.45 : 1" class="flex items-center gap-1 rounded-lg border border-line px-2.5 py-1 font-semibold text-ink hover:bg-paper">
                <ZoomIn class="h-3.5 w-3.5" /> Zoom: {{ zoomLvl === 1 ? '1.0x' : '1.5x' }}
              </button>
              <span class="font-mono text-[11px] text-ink-muted">Partikel: {{ particleCount }}</span>
            </div>

            <div class="border-t border-line pt-2.5">
              <div class="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-ink-muted">Kode Warna CPK</div>
              <div class="flex flex-wrap gap-1.5">
                <span
                  v-for="(item, i) in snapshot.legend"
                  :key="i"
                  class="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-2 py-0.5 text-[11px] font-semibold text-ink"
                >
                  <span class="h-2.5 w-2.5 rounded-full border" :style="{ backgroundColor: item.c, borderColor: item.b || '#64748b' }" />
                  {{ item.l }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- PANEL 3: SIMBOLIK -->
        <div class="overflow-hidden rounded-xl border border-line bg-surface">
          <div class="flex items-center justify-between border-b border-line bg-teal-50/70 px-4 py-2.5">
            <span class="text-xs font-bold text-teal-900">Panel 3: Simbolik</span>
            <span class="rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-bold text-teal-800">Rumus &amp; Data</span>
          </div>
          <div class="space-y-3 p-4">
            <div class="rounded-xl bg-slate-900 px-3 py-2.5 text-center font-mono text-xs font-bold text-teal-300">
              {{ snapshot.symEq }}
            </div>

            <!-- Interactive Controls per Scenario -->
            <div class="space-y-2.5 rounded-xl border border-line bg-paper p-3 text-xs">
              <template v-if="activeScen === 'lavoisier'">
                <div>
                  <div class="flex justify-between"><span>Mol Pb(NO₃)₂</span><strong class="font-mono">{{ P.lav_n1.toFixed(1) }} mol</strong></div>
                  <input type="range" min="0.1" max="0.8" step="0.1" v-model.number="P.lav_n1" @input="resetSim" class="w-full accent-teal-600" />
                </div>
                <div>
                  <div class="flex justify-between"><span>Mol KI</span><strong class="font-mono">{{ P.lav_n2.toFixed(1) }} mol</strong></div>
                  <input type="range" min="0.2" max="1.4" step="0.1" v-model.number="P.lav_n2" @input="resetSim" class="w-full accent-teal-600" />
                </div>
              </template>

              <template v-else-if="activeScen === 'proust'">
                <div>
                  <div class="flex justify-between"><span>Massa Serbuk Fe</span><strong class="font-mono">{{ P.pr_fe }} g</strong></div>
                  <input type="range" min="7" max="28" step="1" v-model.number="P.pr_fe" @input="resetSim" class="w-full accent-teal-600" />
                </div>
                <div>
                  <div class="flex justify-between"><span>Massa Serbuk S</span><strong class="font-mono">{{ P.pr_s }} g</strong></div>
                  <input type="range" min="4" max="20" step="1" v-model.number="P.pr_s" @input="resetSim" class="w-full accent-teal-600" />
                </div>
              </template>

              <template v-else-if="activeScen === 'dalton'">
                <div>
                  <div class="flex justify-between"><span>Massa Karbon (C) Tetap</span><strong class="font-mono">{{ P.dal_c }} g</strong></div>
                  <input type="range" min="6" max="36" step="6" v-model.number="P.dal_c" @input="resetSim" class="w-full accent-teal-600" />
                </div>
              </template>

              <template v-else-if="activeScen === 'gaylussac'">
                <div>
                  <div class="flex justify-between"><span>Volume Gas N₂ (L)</span><strong class="font-mono">{{ P.gl_n2 }} L</strong></div>
                  <input type="range" min="1" max="5" step="1" v-model.number="P.gl_n2" @input="resetSim" class="w-full accent-teal-600" />
                </div>
              </template>

              <template v-else-if="activeScen === 'mol'">
                <div class="grid grid-cols-4 gap-1">
                  <button
                    v-for="k in Object.keys(MOL_SUBS)"
                    :key="k"
                    type="button"
                    @click="P.mol_sub = k; resetSim()"
                    class="rounded-md border px-2 py-1 font-bold"
                    :class="P.mol_sub === k ? 'border-teal-600 bg-teal-600 text-white' : 'border-line bg-surface text-ink-muted'"
                  >
                    {{ k }}
                  </button>
                </div>
                <div>
                  <div class="flex justify-between"><span>Jumlah Mol (n)</span><strong class="font-mono">{{ P.mol_n.toFixed(1) }} mol</strong></div>
                  <input type="range" min="0.5" max="3.0" step="0.5" v-model.number="P.mol_n" @input="resetSim" class="w-full accent-teal-600" />
                </div>
              </template>

              <template v-else-if="activeScen === 'gas'">
                <div class="flex items-center justify-between">
                  <span class="font-semibold">Preset:</span>
                  <button type="button" @click="P.gas_T = 0; P.gas_P = 1; resetSim()" class="rounded-md bg-teal-600 px-2 py-1 text-[11px] font-bold text-white">
                    Reset ke STP (0°C, 1 atm)
                  </button>
                </div>
                <div>
                  <div class="flex justify-between"><span>Mol Gas (n)</span><strong class="font-mono">{{ P.gas_n.toFixed(1) }} mol</strong></div>
                  <input type="range" min="0.2" max="2.0" step="0.1" v-model.number="P.gas_n" @input="resetSim" class="w-full accent-teal-600" />
                </div>
                <div>
                  <div class="flex justify-between"><span>Suhu (T)</span><strong class="font-mono">{{ P.gas_T }}°C ({{ P.gas_T + 273 }} K)</strong></div>
                  <input type="range" min="0" max="100" step="1" v-model.number="P.gas_T" class="w-full accent-teal-600" />
                </div>
                <div>
                  <div class="flex justify-between"><span>Tekanan (P)</span><strong class="font-mono">{{ P.gas_P.toFixed(1) }} atm</strong></div>
                  <input type="range" min="0.5" max="4.0" step="0.5" v-model.number="P.gas_P" class="w-full accent-teal-600" />
                </div>
              </template>

              <template v-else-if="activeScen === 'molaritas'">
                <div>
                  <div class="flex justify-between"><span>Mol CuSO₄ (n)</span><strong class="font-mono">{{ P.m_n.toFixed(2) }} mol</strong></div>
                  <input type="range" min="0.05" max="0.80" step="0.05" v-model.number="P.m_n" @input="resetSim" class="w-full accent-teal-600" />
                </div>
                <div>
                  <div class="flex justify-between"><span>Volume Awal (V₁)</span><strong class="font-mono">{{ P.m_V.toFixed(2) }} L</strong></div>
                  <input type="range" min="0.20" max="1.00" step="0.10" v-model.number="P.m_V" @input="resetSim" class="w-full accent-teal-600" />
                </div>
                <div>
                  <div class="flex justify-between"><span>Target Pengenceran (V₂)</span><strong class="font-mono">{{ P.m_V2.toFixed(1) }} L</strong></div>
                  <input type="range" min="0.5" max="2.0" step="0.1" v-model.number="P.m_V2" class="w-full accent-teal-600" />
                </div>
              </template>

              <template v-else-if="activeScen === 'kadar'">
                <div class="grid grid-cols-3 gap-1">
                  <button type="button" @click="P.kad_mode = 'mass'; resetSim()" class="rounded-md border px-2 py-1 font-bold" :class="P.kad_mode === 'mass' ? 'border-teal-600 bg-teal-600 text-white' : 'border-line bg-surface text-ink-muted'">% Massa</button>
                  <button type="button" @click="P.kad_mode = 'vol'; resetSim()" class="rounded-md border px-2 py-1 font-bold" :class="P.kad_mode === 'vol' ? 'border-teal-600 bg-teal-600 text-white' : 'border-line bg-surface text-ink-muted'">% Volume</button>
                  <button type="button" @click="P.kad_mode = 'ppm'; resetSim()" class="rounded-md border px-2 py-1 font-bold" :class="P.kad_mode === 'ppm' ? 'border-teal-600 bg-teal-600 text-white' : 'border-line bg-surface text-ink-muted'">ppm</button>
                </div>
                <div>
                  <div class="flex justify-between"><span>Zat Terlarut</span><strong class="font-mono">{{ P.kad_sol }}</strong></div>
                  <input type="range" min="5" max="50" step="5" v-model.number="P.kad_sol" @input="resetSim" class="w-full accent-teal-600" />
                </div>
                <div>
                  <div class="flex justify-between"><span>Total Campuran</span><strong class="font-mono">{{ P.kad_mode === 'ppm' ? (P.kad_tot / 100).toFixed(1) + ' kg' : P.kad_tot }}</strong></div>
                  <input type="range" min="100" max="500" step="50" v-model.number="P.kad_tot" @input="resetSim" class="w-full accent-teal-600" />
                </div>
              </template>

              <template v-else-if="activeScen === 'kadar_unsur'">
                <div class="grid grid-cols-2 gap-1 sm:grid-cols-4">
                  <button
                    v-for="(val, key) in KU_SUBS"
                    :key="key"
                    type="button"
                    @click="P.ku_sub = key; resetSim()"
                    class="rounded-md border px-2 py-1 font-bold"
                    :class="P.ku_sub === key ? 'border-teal-600 bg-teal-600 text-white' : 'border-line bg-surface text-ink-muted'"
                  >
                    {{ val.name }}
                  </button>
                </div>
              </template>

              <template v-else-if="activeScen === 're_rm'">
                <div class="grid grid-cols-3 gap-1">
                  <button
                    v-for="(val, key) in RE_SUBS"
                    :key="key"
                    type="button"
                    @click="P.re_sub = key; resetSim()"
                    class="rounded-md border px-2 py-1 font-bold"
                    :class="P.re_sub === key ? 'border-teal-600 bg-teal-600 text-white' : 'border-line bg-surface text-ink-muted'"
                  >
                    {{ val.name }}
                  </button>
                </div>
              </template>

              <template v-else-if="activeScen === 'hidrat'">
                <div>
                  <div class="flex justify-between"><span>Intensitas Pemanasan</span><strong class="font-mono">{{ Math.round(Math.max(P.hid_heat / 100, simProg) * 100) }}%</strong></div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    v-model.number="P.hid_heat"
                    @input="simProg = P.hid_heat / 100"
                    class="w-full accent-teal-600"
                  />
                </div>
              </template>

              <template v-else-if="activeScen === 'pembatas'">
                <div class="grid grid-cols-2 gap-1">
                  <button type="button" @click="P.pem_rxn = 'agcl'; P.pem_n1 = 0.02; P.pem_n2 = 0.03; resetSim()" class="rounded-md border px-2 py-1 font-bold" :class="P.pem_rxn === 'agcl' ? 'border-teal-600 bg-teal-600 text-white' : 'border-line bg-surface text-ink-muted'">
                    AgNO₃ + NaCl
                  </button>
                  <button type="button" @click="P.pem_rxn = 'air'; P.pem_n1 = 4; P.pem_n2 = 3; resetSim()" class="rounded-md border px-2 py-1 font-bold" :class="P.pem_rxn === 'air' ? 'border-teal-600 bg-teal-600 text-white' : 'border-line bg-surface text-ink-muted'">
                    2H₂ + O₂ → 2H₂O
                  </button>
                </div>
                <div>
                  <div class="flex justify-between"><span>Mol {{ P.pem_rxn === 'agcl' ? 'AgNO₃' : 'H₂' }}</span><strong class="font-mono">{{ P.pem_n1 }} mol</strong></div>
                  <input type="range" :min="P.pem_rxn === 'agcl' ? 0.01 : 1" :max="P.pem_rxn === 'agcl' ? 0.05 : 8" :step="P.pem_rxn === 'agcl' ? 0.01 : 1" v-model.number="P.pem_n1" @input="resetSim" class="w-full accent-teal-600" />
                </div>
                <div>
                  <div class="flex justify-between"><span>Mol {{ P.pem_rxn === 'agcl' ? 'NaCl' : 'O₂' }}</span><strong class="font-mono">{{ P.pem_n2 }} mol</strong></div>
                  <input type="range" :min="P.pem_rxn === 'agcl' ? 0.01 : 1" :max="P.pem_rxn === 'agcl' ? 0.05 : 6" :step="P.pem_rxn === 'agcl' ? 0.01 : 1" v-model.number="P.pem_n2" @input="resetSim" class="w-full accent-teal-600" />
                </div>
              </template>
            </div>

            <!-- Table -->
            <div class="overflow-x-auto rounded-lg border border-line">
              <table class="w-full text-left text-xs">
                <thead class="bg-paper text-[11px] font-bold text-ink-muted">
                  <tr>
                    <th v-for="h in snapshot.tableHeaders" :key="h" class="px-2.5 py-1.5">{{ h }}</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-line font-mono">
                  <tr v-for="(row, rIdx) in snapshot.tableRows" :key="rIdx">
                    <td v-for="(cell, cIdx) in row" :key="cIdx" class="px-2.5 py-1.5">{{ cell }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Bar Chart -->
            <div class="space-y-2 rounded-xl border border-line bg-paper p-3">
              <div class="text-[11px] font-bold text-ink">Visualisasi Grafik Batang</div>
              <div v-for="(b, idx) in snapshot.bars" :key="idx">
                <div class="mb-0.5 flex justify-between text-[11px]">
                  <span class="text-ink-muted">{{ b.l }}</span>
                  <strong class="font-mono text-ink">{{ b.txt }}</strong>
                </div>
                <div class="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div class="h-full rounded-full transition-all duration-300" :style="{ width: `${Math.min(100, (b.v / maxBarVal) * 100)}%`, backgroundColor: b.c }" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- =================================================================
         TAB 2: LKS DIGITAL (TERSIMPAN DI TABEL worksheets & worksheet_submissions)
         ================================================================= -->
    <div v-show="activeSection === 'lks'" class="space-y-4">
      <div class="rounded-xl border border-line bg-surface p-4">
        <span class="rounded-full bg-teal-100 px-2.5 py-0.5 text-[11px] font-bold text-teal-800">LKS Digital • Guided Discovery</span>
        <h3 class="mt-2 text-base font-bold text-ink">Lembar Kerja Penyelidikan Terbimbing</h3>
        <p class="mt-0.5 text-xs text-ink-muted">Pilih kegiatan sesuai modul, eksplorasi langsung di Virtual Lab, lalu periksa dan simpan jawabanmu.</p>
      </div>

      <div v-for="ws in worksheets" :key="ws.uuid" class="space-y-3 rounded-xl border border-line bg-surface p-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="rounded-full bg-slate-900 px-2.5 py-0.5 text-[11px] font-bold text-white">Modul {{ ws.module_number }}</span>
            <h4 class="text-sm font-bold text-ink">{{ ws.title }}</h4>
          </div>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="(refItem, rIdx) in ws.scenario_refs || []"
              :key="rIdx"
              type="button"
              @click="jumpToScenario(refItem.module, refItem.scenario)"
              class="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              {{ refItem.label || 'Buka Skenario di Virtual Lab' }}
            </button>
          </div>
        </div>

        <p class="text-xs leading-relaxed text-ink-muted" v-html="ws.prompt_html" />

        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div v-for="f in ws.fields_schema || []" :key="f.key" class="flex items-center justify-between gap-2 rounded-lg border border-line bg-paper px-3 py-2">
            <label :for="`ws-${ws.uuid}-${f.key}`" class="text-xs font-semibold text-ink">{{ f.label }}:</label>
            <input
              :id="`ws-${ws.uuid}-${f.key}`"
              :type="f.type || 'number'"
              :step="f.step || 'any'"
              :value="getWsAnswer(ws.uuid, f.key)"
              @input="(e) => setWsAnswer(ws.uuid, f.key, e.target.value)"
              placeholder="?"
              class="w-24 rounded-md border border-line bg-surface px-2.5 py-1 text-center font-mono text-xs font-bold text-ink outline-none focus:border-teal-600"
            />
          </div>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            :disabled="submittingWs[ws.uuid]"
            @click="submitWorksheet(ws)"
            class="flex items-center gap-1.5 rounded-lg bg-teal-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-teal-700 disabled:opacity-60"
          >
            <CheckCircle2 class="h-3.5 w-3.5" />
            {{ submittingWs[ws.uuid] ? 'Memeriksa...' : 'Periksa & Simpan Jawaban' }}
          </button>
        </div>

        <div
          v-if="worksheetResults[ws.uuid]"
          class="rounded-lg border px-3 py-2 text-xs font-medium"
          :class="worksheetResults[ws.uuid].is_correct ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : 'border-rose-300 bg-rose-50 text-rose-900'"
        >
          {{ worksheetResults[ws.uuid].feedback }}
        </div>
      </div>
    </div>

    <!-- =================================================================
         TAB 3: PANDUAN & RUMUS CEPAT
         ================================================================= -->
    <div v-show="activeSection === 'panduan'" class="space-y-4">
      <div class="rounded-xl border border-line bg-surface p-4">
        <h3 class="mb-3 text-sm font-bold text-ink">Legenda Kode Warna Atom Standar CPK (12 Skenario)</h3>
        <div class="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          <div v-for="(item, idx) in CPK_GLOBAL_LEGEND" :key="idx" class="flex items-center gap-2 rounded-lg border border-line bg-paper px-2.5 py-1.5 text-xs font-semibold text-ink">
            <span class="h-3 w-3 shrink-0 rounded-full border" :style="{ backgroundColor: item.c, borderColor: item.b }" />
            <span>{{ item.l }}</span>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div class="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
          <strong class="text-sm">1. Hukum-Hukum Dasar Kimia</strong>
          <ul class="mt-2 list-disc space-y-1 pl-4">
            <li><strong>Lavoisier:</strong> Σm<sub>reaktan</sub> = Σm<sub>produk</sub> (sistem tertutup).</li>
            <li><strong>Proust:</strong> Perbandingan massa unsur penyusun senyawa selalu tetap (mis. Fe:S = 7:4).</li>
            <li><strong>Dalton:</strong> Jika massa unsur A tetap, rasio massa unsur B berupa bilangan bulat sederhana.</li>
            <li><strong>Gay-Lussac &amp; Avogadro:</strong> Pada P, T sama → V<sub>1</sub>/V<sub>2</sub> = n<sub>1</sub>/n<sub>2</sub> = Koef<sub>1</sub>/Koef<sub>2</sub>.</li>
          </ul>
        </div>
        <div class="rounded-xl border border-sky-200 bg-sky-50 p-4 text-xs text-sky-950">
          <strong class="text-sm">2. Segitiga Mol, Gas Ideal &amp; Molaritas</strong>
          <ul class="mt-2 list-disc space-y-1 pl-4">
            <li><strong>Mol &amp; Massa:</strong> n = m / A<sub>r</sub> atau n = m / M<sub>r</sub></li>
            <li><strong>Jumlah Partikel:</strong> N = n × 6,02 × 10<sup>23</sup></li>
            <li><strong>Volume STP (0°C, 1 atm):</strong> V<sub>STP</sub> = n × 22,4 L/mol</li>
            <li><strong>Gas Non-STP:</strong> P · V = n · R · T (R = 0,082 L·atm/mol·K)</li>
            <li><strong>Molaritas &amp; Pengenceran:</strong> M = n / V(L); M<sub>1</sub>V<sub>1</sub> = M<sub>2</sub>V<sub>2</sub></li>
          </ul>
        </div>
        <div class="rounded-xl border border-teal-200 bg-teal-50 p-4 text-xs text-teal-950">
          <strong class="text-sm">3. Kadar Zat</strong>
          <ul class="mt-2 list-disc space-y-1 pl-4">
            <li><strong>% Massa:</strong> (m<sub>zat</sub> / m<sub>campuran</sub>) × 100%</li>
            <li><strong>% Volume:</strong> (V<sub>zat</sub> / V<sub>campuran</sub>) × 100%</li>
            <li><strong>bpj (ppm):</strong> (m<sub>zat</sub> / m<sub>campuran</sub>) × 10<sup>6</sup> = mg/kg atau mg/L</li>
            <li><strong>Kadar Unsur:</strong> [(x · A<sub>r</sub>) / M<sub>r</sub>] × 100%</li>
          </ul>
        </div>
        <div class="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-950">
          <strong class="text-sm">4. Rumus Kimia, Hidrat &amp; Pereaksi Pembatas</strong>
          <ul class="mt-2 list-disc space-y-1 pl-4">
            <li><strong>RE → RM:</strong> Cari rasio mol (%m/A<sub>r</sub>) → (M<sub>r</sub> RE) × n = M<sub>r</sub> RM</li>
            <li><strong>Hidrat:</strong> x = n(H<sub>2</sub>O) / n(garam anhidrat)</li>
            <li><strong>Stoikiometri Reaksi:</strong> n<sub>dicari</sub> = (Koef<sub>dicari</sub> / Koef<sub>diketahui</sub>) × n<sub>diketahui</sub></li>
            <li><strong>Pereaksi Pembatas:</strong> Reaktan dengan hasil bagi (n<sub>awal</sub> / koefisien) terkecil.</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>
