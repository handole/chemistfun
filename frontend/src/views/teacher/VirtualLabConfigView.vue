<script setup>
import { ref, onMounted, watch } from 'vue'
import { Check, Code2, Save } from 'lucide-vue-next'
import { api } from '@/api/client'
import StoichiometryLab from '@/views/virtual-lab/StoichiometryLab.vue'

const props = defineProps({
  initialMaterial: Object,
  user: Object
})

const materialsList = ref([])
const selectedMaterial = ref(null)
const loading = ref(false)
const saving = ref(false)
const saveSuccess = ref(false)
const showHtmlEditor = ref(false)
const labHtmlInput = ref('')
const labRefreshKey = ref(0)

const loadLabForMaterial = async (mat) => {
  if (!mat) return
  try {
    const lab = await api.content.getLab(mat.uuid)
    labHtmlInput.value = lab?.html || ''
  } catch {
    labHtmlInput.value = ''
  }
}

const saveMaterialLabHtml = async () => {
  if (!selectedMaterial.value) return
  saving.value = true
  saveSuccess.value = false
  try {
    await api.content.upsertLab(selectedMaterial.value.uuid, {
      material_id: selectedMaterial.value.id,
      ai_prompt_history: 'Saved via Virtual Lab HTML editor',
      config_data: {
        lab_type: 'stoikiolab_mr',
        lab_title: selectedMaterial.value.title,
      },
      html: labHtmlInput.value,
      status: 'ready',
    })
    saveSuccess.value = true
    labRefreshKey.value += 1
    setTimeout(() => (saveSuccess.value = false), 3000)
  } catch (err) {
    alert('Gagal menyimpan HTML lab: ' + err.message)
  } finally {
    saving.value = false
  }
}

const loadClassesAndMaterials = async () => {
  loading.value = true
  try {
    const allMats = []

    for (const lvl of ['X', 'XI', 'XII']) {
      try {
        const mods = await api.content.listModulesByGrade(lvl)
        for (const m of mods || []) {
          const mats = await api.content.listMaterials(m.id)
          allMats.push(...(mats || []))
        }
      } catch {}
    }

    try {
      const cls = await api.classes.list(null, true)
      for (const c of cls || []) {
        try {
          const mods = await api.content.listModules(c.id)
          for (const m of mods || []) {
            const mats = await api.content.listMaterials(m.id)
            allMats.push(...(mats || []))
          }
        } catch {}
      }
    } catch {}

    const unique = []
    const seen = new Set()
    for (const m of allMats) {
      if (!seen.has(m.uuid)) {
        seen.add(m.uuid)
        unique.push(m)
      }
    }

    if (props.initialMaterial && !seen.has(props.initialMaterial.uuid)) {
      unique.unshift(props.initialMaterial)
    }

    materialsList.value = unique

    if (props.initialMaterial) {
      selectedMaterial.value =
        unique.find((m) => m.uuid === props.initialMaterial.uuid) || props.initialMaterial
    } else if (unique.length > 0) {
      selectedMaterial.value = unique[0]
    }
    if (selectedMaterial.value) {
      await loadLabForMaterial(selectedMaterial.value)
    }
  } catch (err) {
    console.error('Gagal mengambil data:', err)
  } finally {
    loading.value = false
  }
}

watch(
  () => props.initialMaterial,
  (newMat) => {
    if (newMat) {
      if (!materialsList.value.some((m) => m.uuid === newMat.uuid)) {
        materialsList.value.unshift(newMat)
      }
      selectedMaterial.value = newMat
      loadLabForMaterial(newMat)
    }
  },
  { immediate: true }
)

watch(selectedMaterial, (newMat) => {
  if (newMat) loadLabForMaterial(newMat)
})

onMounted(() => {
  loadClassesAndMaterials()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <header class="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        <h1 class="text-xl font-semibold tracking-tight text-ink">Lab virtual</h1>
        <p class="mt-1 max-w-2xl text-xs leading-relaxed text-ink-muted">
          StoikioLab 3D/MR (4 Modul &amp; 12 Skenario) beserta Lembar Kerja (LKS Digital) untuk siswa.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2 self-start sm:self-auto">
        <label for="lab-material-select" class="whitespace-nowrap text-xs font-semibold text-ink-soft">Materi</label>
        <select
          v-if="materialsList.length > 0"
          id="lab-material-select"
          :value="selectedMaterial?.uuid"
          @change="(e) => (selectedMaterial = materialsList.find((m) => m.uuid === e.target.value))"
          class="max-w-xs truncate rounded-md border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink outline-none transition-colors focus:border-accent"
        >
          <option v-for="m in materialsList" :key="m.uuid" :value="m.uuid">{{ m.title }}</option>
        </select>
        <span v-else class="text-xs italic text-ink-faint">Belum ada materi</span>

        <button
          v-if="selectedMaterial"
          type="button"
          @click="showHtmlEditor = !showHtmlEditor"
          class="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink transition-colors hover:bg-sunken"
        >
          <Code2 class="h-3.5 w-3.5" />
          <span>{{ showHtmlEditor ? 'Tutup Editor HTML' : 'Edit HTML Lab' }}</span>
        </button>
      </div>
    </header>

    <div v-if="showHtmlEditor && selectedMaterial" class="space-y-3 rounded-xl border border-line bg-surface p-4">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-xs font-bold text-ink">Konten HTML Virtual Lab (`virtual_labs.html`)</h3>
          <p class="text-[11px] text-ink-muted">Disimpan untuk materi: <strong>{{ selectedMaterial.title }}</strong></p>
        </div>
        <button
          type="button"
          :disabled="saving"
          @click="saveMaterialLabHtml"
          class="inline-flex items-center gap-1.5 rounded-md bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-teal-700 disabled:opacity-50"
        >
          <Check v-if="saveSuccess" class="h-3.5 w-3.5" />
          <Save v-else class="h-3.5 w-3.5" />
          <span>{{ saveSuccess ? 'Tersimpan!' : saving ? 'Menyimpan...' : 'Simpan HTML Lab' }}</span>
        </button>
      </div>
      <textarea
        v-model="labHtmlInput"
        rows="10"
        placeholder="Tempelkan kode HTML lengkap halaman Virtual Lab di sini..."
        class="w-full rounded-lg border border-line bg-paper p-3 font-mono text-[11px] text-ink outline-none focus:border-teal-600"
      />
    </div>

    <StoichiometryLab
      :key="labRefreshKey"
      :material="selectedMaterial"
      :user="user"
    />
  </div>
</template>
