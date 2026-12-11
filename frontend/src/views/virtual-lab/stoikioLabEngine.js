/**
 * StoikioLab 3D/MR — Engine data & perhitungan untuk 4 Modul / 12 Skenario Stoikiometri.
 */

export const STOIKIO_MODULES = [
  {
    id: 1,
    title: 'Hukum Dasar Kimia',
    shortLabel: 'Modul 1 (4 Skenario)',
    scenarios: [
      { id: 'lavoisier', label: '1. Lavoisier (PbI₂)' },
      { id: 'proust', label: '2. Proust (Fe + S)' },
      { id: 'dalton', label: '3. Dalton (CO vs CO₂)' },
      { id: 'gaylussac', label: '4. Gay-Lussac & Avogadro' },
    ],
  },
  {
    id: 2,
    title: 'Konsep Mol & Gas/Larutan',
    shortLabel: 'Modul 2 (3 Skenario)',
    scenarios: [
      { id: 'mol', label: '5. Ar, Mr & Konsep Mol' },
      { id: 'gas', label: '6. Volume STP & Non-STP' },
      { id: 'molaritas', label: '7. Molaritas (CuSO₄)' },
    ],
  },
  {
    id: 3,
    title: 'Kadar Zat',
    shortLabel: 'Modul 3 (2 Skenario)',
    scenarios: [
      { id: 'kadar', label: '8. % Massa, % Vol & ppm' },
      { id: 'kadar_unsur', label: '9. Kadar Unsur Senyawa' },
    ],
  },
  {
    id: 4,
    title: 'Rumus, Hidrat & Reaksi',
    shortLabel: 'Modul 4 (3 Skenario)',
    scenarios: [
      { id: 're_rm', label: '10. Rumus Empiris & Molekul' },
      { id: 'hidrat', label: '11. Senyawa Hidrat' },
      { id: 'pembatas', label: '12. Reaksi & Pereaksi Pembatas' },
    ],
  },
]

export const MOL_SUBS = {
  C: { name: 'Karbon (C)', type: 'Atom', mr: 12, cpk: [{ l: 'C (Hitam)', c: '#1e293b', b: '#64748b' }] },
  O2: { name: 'Oksigen (O₂)', type: 'Molekul Diatomik', mr: 32, cpk: [{ l: 'O (Merah)', c: '#ef4444', b: '#991b1b' }] },
  H2O: {
    name: 'Air (H₂O)',
    type: 'Molekul',
    mr: 18,
    cpk: [
      { l: 'O (Merah)', c: '#ef4444', b: '#991b1b' },
      { l: 'H (Putih)', c: '#f8fafc', b: '#94a3b8' },
    ],
  },
  NaCl: {
    name: 'Natrium Klorida (NaCl)',
    type: 'Senyawa Ion',
    mr: 58.5,
    cpk: [
      { l: 'Na⁺ (Ungu Muda)', c: '#c084fc', b: '#9333ea' },
      { l: 'Cl⁻ (Hijau)', c: '#10b981', b: '#047857' },
    ],
  },
}

export const KU_SUBS = {
  urea: {
    name: 'Urea',
    form: 'CO(NH₂)₂',
    mr: 60,
    els: [
      { s: 'C', n: 1, ar: 12, c: '#1e293b' },
      { s: 'O', n: 1, ar: 16, c: '#ef4444' },
      { s: 'N', n: 2, ar: 14, c: '#3b82f6' },
      { s: 'H', n: 4, ar: 1, c: '#94a3b8' },
    ],
  },
  glukosa: {
    name: 'Glukosa',
    form: 'C₆H₁₂O₆',
    mr: 180,
    els: [
      { s: 'C', n: 6, ar: 12, c: '#1e293b' },
      { s: 'H', n: 12, ar: 1, c: '#94a3b8' },
      { s: 'O', n: 6, ar: 16, c: '#ef4444' },
    ],
  },
  air: {
    name: 'Air',
    form: 'H₂O',
    mr: 18,
    els: [
      { s: 'H', n: 2, ar: 1, c: '#94a3b8' },
      { s: 'O', n: 1, ar: 16, c: '#ef4444' },
    ],
  },
  caco3: {
    name: 'Kalsium Karbonat',
    form: 'CaCO₃',
    mr: 100,
    els: [
      { s: 'Ca', n: 1, ar: 40, c: '#64748b' },
      { s: 'C', n: 1, ar: 12, c: '#1e293b' },
      { s: 'O', n: 3, ar: 16, c: '#ef4444' },
    ],
  },
}

export const RE_SUBS = {
  glukosa: { name: 'Glukosa', re: 'CH₂O', rm: 'C₆H₁₂O₆', mrRe: 30, mrRm: 180, n: 6, pct: '40% C, 6,67% H, 53,33% O' },
  butena: { name: 'Butena', re: 'CH₂', rm: 'C₄H₈', mrRe: 14, mrRm: 56, n: 4, pct: '85,7% C, 14,3% H' },
  benzena: { name: 'Benzena', re: 'CH', rm: 'C₆H₆', mrRe: 13, mrRm: 78, n: 6, pct: '92,3% C, 7,7% H' },
}

export const CPK_GLOBAL_LEGEND = [
  { l: 'H (Hidrogen) — Putih', c: '#f8fafc', b: '#94a3b8' },
  { l: 'C (Karbon) — Hitam', c: '#1e293b', b: '#64748b' },
  { l: 'O (Oksigen) — Merah', c: '#ef4444', b: '#991b1b' },
  { l: 'N (Nitrogen) — Biru', c: '#3b82f6', b: '#1d4ed8' },
  { l: 'S (Belerang) — Kuning', c: '#facc15', b: '#a16207' },
  { l: 'Fe (Besi) — Oranye', c: '#c2410c', b: '#7c2d12' },
  { l: 'Cu²⁺ (Tembaga) — Biru Tembaga', c: '#0284c7', b: '#0369a1' },
  { l: 'Pb²⁺ (Timbal) — Abu Tua', c: '#475569', b: '#1e293b' },
  { l: 'I⁻ (Iodin) — Ungu', c: '#9333ea', b: '#6b21a8' },
  { l: 'Ag⁺ (Perak) — Perak', c: '#cbd5e1', b: '#64748b' },
  { l: 'Cl⁻ (Klorin) — Hijau', c: '#10b981', b: '#047857' },
  { l: 'Na⁺ / K⁺ — Ungu Muda', c: '#c084fc', b: '#9333ea' },
]

export const FALLBACK_WORKSHEETS = [
  {
    uuid: 'fallback-lks-1',
    module_number: 1,
    title: 'Kegiatan 1 • Hukum Perbandingan Tetap (Proust: Fe + S → FeS)',
    scenario_refs: [{ module: 1, scenario: 'proust', label: 'Buka Skenario di Virtual Lab' }],
    prompt_html: 'Pada perbandingan massa tetap Fe : S = <strong>7 : 4</strong>, jika kamu mereaksikan <strong>14 g Fe</strong> dan <strong>10 g S</strong> di Virtual Lab, isilah hasil pengamatanmu:',
    fields_schema: [
      { key: 'lks1_fes', label: 'Massa FeS terbentuk (g)', type: 'number', step: '1', expected: 22, tolerance: 0.1 },
      { key: 'lks1_sisa', label: 'Massa S tersisa (g)', type: 'number', step: '1', expected: 2, tolerance: 0.1 },
    ],
  },
  {
    uuid: 'fallback-lks-2',
    module_number: 2,
    title: 'Kegiatan 2 • Volume Molar STP & Gas Ideal (PV = nRT)',
    scenario_refs: [{ module: 2, scenario: 'gas', label: 'Buka Skenario di Virtual Lab' }],
    prompt_html: 'Atur <strong>n = 0,5 mol</strong> pada Virtual Lab Gas. Catat volume pada kondisi <strong>STP (0°C, 1 atm)</strong>, lalu ubah ke <strong>27°C (300 K) dan 2 atm</strong>:',
    fields_schema: [
      { key: 'lks2_stp', label: 'Volume pada STP (L)', type: 'number', step: '0.1', expected: 11.2, tolerance: 0.15 },
      { key: 'lks2_non', label: 'Volume pada 27°C, 2 atm (L)', type: 'number', step: '0.01', expected: 6.15, tolerance: 0.1 },
    ],
  },
  {
    uuid: 'fallback-lks-3',
    module_number: 3,
    title: 'Kegiatan 3 • Kadar Zat (% Massa) & Kadar Unsur Urea',
    scenario_refs: [{ module: 3, scenario: 'kadar', label: 'Buka Skenario di Virtual Lab' }],
    prompt_html: 'Uji di Virtual Lab Kadar Zat: (a) <strong>20 g NaCl + 80 g air</strong> menghasilkan % massa berapa? (b) Pada skenario Kadar Unsur, berapa % unsur <strong>N</strong> dalam Urea CO(NH<sub>2</sub>)<sub>2</sub> (bulatkan 1 desimal)?',
    fields_schema: [
      { key: 'lks3_pm', label: '% Massa NaCl (%)', type: 'number', step: '0.1', expected: 20, tolerance: 0.2 },
      { key: 'lks3_un', label: '% Unsur N dalam Urea (%)', type: 'number', step: '0.1', expected: 46.7, tolerance: 0.3 },
    ],
  },
  {
    uuid: 'fallback-lks-4',
    module_number: 4,
    title: 'Kegiatan 4 • Senyawa Hidrat & Tabel MRS Pereaksi Pembatas',
    scenario_refs: [
      { module: 4, scenario: 'hidrat', label: 'Buka Hidrat' },
      { module: 4, scenario: 'pembatas', label: 'Buka Pembatas' },
    ],
    prompt_html: '1) Pemanasan 24,95 g CuSO<sub>4</sub>·xH<sub>2</sub>O menyisakan 15,95 g CuSO<sub>4</sub>. Berapa nilai <strong>x</strong>?<br>2) Pada reaksi <strong>2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O</strong> dengan <strong>4 mol H<sub>2</sub></strong> dan <strong>3 mol O<sub>2</sub></strong>, lengkapi mol akhir pada Tabel MRS:',
    fields_schema: [
      { key: 'lks4_x', label: 'Nilai x Hidrat', type: 'number', step: '1', expected: 5, tolerance: 0.1 },
      { key: 'lks4_h2', label: 'Sisa H₂ (mol)', type: 'number', step: '1', expected: 0, tolerance: 0.1 },
      { key: 'lks4_o2', label: 'Sisa O₂ (mol)', type: 'number', step: '1', expected: 1, tolerance: 0.1 },
      { key: 'lks4_h2o', label: 'Produk H₂O (mol)', type: 'number', step: '1', expected: 4, tolerance: 0.1 },
    ],
  },
]

export function findModuleForScenario(scenId) {
  for (const mod of STOIKIO_MODULES) {
    if (mod.scenarios.some((s) => s.id === scenId)) return mod.id
  }
  return 1
}

export function resolveScenarioFromMaterial(material, labConfig = null) {
  if (labConfig?.default_scenario) {
    const scen = labConfig.default_scenario
    const mod = labConfig.default_module || findModuleForScenario(scen)
    return { module: mod, scenario: scen }
  }

  const title = (material?.title || '').toLowerCase()
  if (!title) return null

  const keywordMap = [
    ['lavoisier', 1, 'lavoisier'],
    ['proust', 1, 'proust'],
    ['dalton', 1, 'dalton'],
    ['gay', 1, 'gaylussac'],
    ['avogadro', 1, 'gaylussac'],
    ['hukum dasar', 1, 'lavoisier'],
    ['gas', 2, 'gas'],
    ['stp', 2, 'gas'],
    ['molaritas', 2, 'molaritas'],
    ['mol', 2, 'mol'],
    ['kadar unsur', 3, 'kadar_unsur'],
    ['kadar', 3, 'kadar'],
    ['ppm', 3, 'kadar'],
    ['empiris', 4, 're_rm'],
    ['hidrat', 4, 'hidrat'],
    ['pembatas', 4, 'pembatas'],
    ['mrs', 4, 'pembatas'],
    ['stoikio', 1, 'lavoisier'],
  ]

  for (const [kw, mod, scen] of keywordMap) {
    if (title.includes(kw)) return { module: mod, scenario: scen }
  }
  return null
}

export function defaultSimParams() {
  return {
    lav_n1: 0.3,
    lav_n2: 0.6,
    pr_fe: 14,
    pr_s: 10,
    dal_c: 12,
    gl_n2: 2,
    mol_sub: 'H2O',
    mol_n: 1.0,
    gas_n: 0.5,
    gas_T: 0,
    gas_P: 1.0,
    m_n: 0.2,
    m_V: 0.5,
    m_V2: 1.0,
    kad_mode: 'mass',
    kad_sol: 20,
    kad_tot: 100,
    ku_sub: 'urea',
    re_sub: 'glukosa',
    hid_heat: 0,
    pem_rxn: 'agcl',
    pem_n1: 0.02,
    pem_n2: 0.03,
  }
}

export function buildScenarioSnapshot(scen, P, simState, simProg) {
  const f = simState === 'ready' ? 0 : simProg

  if (scen === 'lavoisier') {
    const n1 = P.lav_n1
    const n2 = P.lav_n2
    const ext = Math.min(n1 / 1, n2 / 2)
    const mTot = n1 * 331 + n2 * 166
    const mPbi2 = (ext * f * 461).toFixed(2)
    return {
      macroTag: 'Labu Tertutup & Neraca',
      submicroScale: '1 partikel = 0,1 mol',
      macroSvg: `<svg viewBox="0 0 260 210" style="width:100%;max-width:260px;">
        <rect width="260" height="210" fill="#f8fafc" rx="10"/>
        <polygon points="113,18 147,18 143,34 117,34" fill="#475569"/>
        <path d="M115,34 L115,64 L72,130 Q68,139 78,139 L182,139 Q192,139 188,130 L145,64 L145,34 Z" fill="#fff" stroke="#64748b" stroke-width="3"/>
        <path d="M88,105 L172,105 L185,130 Q188,136 180,136 L80,136 Q72,136 75,130 Z" fill="#e0f2fe" opacity="0.88"/>
        <path d="M76,136 L184,136 L181,126 L79,126 Z" fill="#facc15" opacity="${(f * 0.95).toFixed(2)}"/>
        <rect x="52" y="142" width="156" height="7" rx="3" fill="#94a3b8"/>
        <path d="M35,149 L225,149 L235,198 Q236,204 228,204 L32,204 Q24,204 25,198 Z" fill="#1e293b"/>
        <rect x="64" y="159" width="132" height="31" rx="6" fill="#064e3b" stroke="#10b981" stroke-width="1.5"/>
        <text x="130" y="180" text-anchor="middle" font-family="monospace" font-size="15" font-weight="700" fill="#34d399">${mTot.toFixed(2)} g</text>
      </svg>`,
      macroMetrics: [
        { label: 'Massa Awal (Reaktan)', value: `${mTot.toFixed(2)} g` },
        { label: 'Massa Akhir (Produk+Sisa)', value: `${mTot.toFixed(2)} g`, highlight: true },
      ],
      macroNote: `Endapan kuning PbI₂ terbentuk: ${mPbi2} g. Massa sistem tertutup tetap konstan!`,
      symEq: 'Pb(NO₃)₂(aq) + 2KI(aq) → PbI₂(s)↓ + 2KNO₃(aq)',
      tableHeaders: ['Sistem', 'Σm Reaktan', 'Σm Produk + Sisa'],
      tableRows: [['Tertutup', `${mTot.toFixed(2)} g`, `${mTot.toFixed(2)} g (Kekal)`]],
      bars: [
        { l: 'Massa Awal', v: mTot, txt: `${mTot.toFixed(1)} g`, c: '#0284c7' },
        { l: 'Massa Akhir', v: mTot, txt: `${mTot.toFixed(1)} g`, c: '#10b981' },
      ],
      legend: [
        { l: 'Pb²⁺', c: '#475569' },
        { l: 'I⁻', c: '#9333ea' },
        { l: 'PbI₂(s)', c: '#facc15', b: '#a16207' },
        { l: 'K⁺', c: '#c084fc' },
      ],
    }
  }

  if (scen === 'proust') {
    const fe = P.pr_fe
    const s = P.pr_s
    const unit = Math.min(fe / 7, s / 4)
    const feR = unit * 7 * f
    const sR = unit * 4 * f
    const fes = feR + sR
    const feSisa = fe - feR
    const sSisa = s - sR
    return {
      macroTag: 'Cawan Pemanasan',
      submicroScale: 'Rasio Massa Fe:S = 7:4',
      macroSvg: `<svg viewBox="0 0 260 210" style="width:100%;max-width:260px;">
        <rect width="260" height="210" fill="#f8fafc" rx="10"/>
        <path d="M60,95 L200,95 L182,140 Q176,148 165,148 L95,148 Q84,148 78,140 Z" fill="#fff" stroke="#64748b" stroke-width="3"/>
        <ellipse cx="130" cy="130" rx="44" ry="12" fill="${f > 0.5 ? '#1e293b' : '#94a3b8'}"/>
        <circle cx="110" cy="128" r="8" fill="#c2410c" opacity="${(1 - f * 0.8).toFixed(2)}"/>
        <circle cx="148" cy="128" r="8" fill="#facc15" opacity="${(1 - f * 0.8).toFixed(2)}"/>
        <path d="M118,195 Q130,152 142,195 Z" fill="#f97316" opacity="${simState === 'running' ? 0.9 : 0.25}"/>
        <rect x="115" y="192" width="30" height="12" rx="3" fill="#334155"/>
        <text x="130" y="34" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">Fe(s) + S(s) → FeS(s) [Hitam]</text>
      </svg>`,
      macroMetrics: [
        { label: 'Padatan Hitam FeS', value: `${fes.toFixed(1)} g`, highlight: true },
        { label: 'Sisa Fe | Sisa S', value: `${feSisa.toFixed(1)} g | ${sSisa.toFixed(1)} g` },
      ],
      symEq: 'Fe(s) + S(s) → FeS(s)  |  m(Fe) : m(S) = 7 : 4',
      tableHeaders: ['Zat', 'Awal (g)', 'Bereaksi', 'Sisa'],
      tableRows: [
        ['Fe', `${fe}`, feR.toFixed(1), feSisa.toFixed(1)],
        ['S', `${s}`, sR.toFixed(1), sSisa.toFixed(1)],
        ['FeS', '0', '-', `${fes.toFixed(1)} g`],
      ],
      bars: [
        { l: 'FeS Terbentuk', v: fes, txt: `${fes.toFixed(1)} g`, c: '#1e293b' },
        { l: 'Sisa Fe', v: feSisa, txt: `${feSisa.toFixed(1)} g`, c: '#c2410c' },
        { l: 'Sisa S', v: sSisa, txt: `${sSisa.toFixed(1)} g`, c: '#eab308' },
      ],
      legend: [
        { l: 'Fe (Oranye)', c: '#c2410c' },
        { l: 'S (Kuning)', c: '#facc15', b: '#a16207' },
        { l: 'FeS (Padatan)', c: '#1e293b' },
      ],
    }
  }

  if (scen === 'dalton') {
    const mC = P.dal_c
    const mO1 = (mC / 12) * 16
    const mO2 = (mC / 12) * 32
    return {
      macroTag: '2 Reaktor Gas (CO vs CO₂)',
      submicroScale: '1C:1O vs 1C:2O',
      macroSvg: `<svg viewBox="0 0 260 210" style="width:100%;max-width:260px;">
        <rect width="260" height="210" fill="#f8fafc" rx="10"/>
        <rect x="18" y="38" width="104" height="120" rx="12" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.5"/>
        <text x="70" y="60" text-anchor="middle" font-size="12" font-weight="800" fill="#075985">Reaktor I: CO</text>
        <text x="70" y="95" text-anchor="middle" font-size="11" fill="#334155">C = ${mC} g</text>
        <text x="70" y="114" text-anchor="middle" font-size="11" font-weight="700" fill="#dc2626">O = ${mO1.toFixed(0)} g</text>
        <text x="70" y="142" text-anchor="middle" font-size="11" font-weight="800" fill="#0f172a">Total: ${(mC + mO1).toFixed(0)} g</text>
        <rect x="138" y="38" width="104" height="120" rx="12" fill="#ccfbf1" stroke="#0d9488" stroke-width="2.5"/>
        <text x="190" y="60" text-anchor="middle" font-size="12" font-weight="800" fill="#115e59">Reaktor II: CO₂</text>
        <text x="190" y="95" text-anchor="middle" font-size="11" fill="#334155">C = ${mC} g</text>
        <text x="190" y="114" text-anchor="middle" font-size="11" font-weight="700" fill="#dc2626">O = ${mO2.toFixed(0)} g</text>
        <text x="190" y="142" text-anchor="middle" font-size="11" font-weight="800" fill="#0f172a">Total: ${(mC + mO2).toFixed(0)} g</text>
        <text x="130" y="186" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0f172a">Rasio O(CO) : O(CO₂) = 1 : 2</text>
      </svg>`,
      macroMetrics: [
        { label: 'Massa C Tetap', value: `${mC} g` },
        { label: 'Perbandingan O(I) : O(II)', value: `${mO1.toFixed(0)} : ${mO2.toFixed(0)} = 1 : 2`, highlight: true },
      ],
      symEq: 'Hukum Dalton: m(O)CO : m(O)CO₂ = 1 : 2',
      tableHeaders: ['Senyawa', 'm(C)', 'm(O)', 'Rasio O'],
      tableRows: [
        ['CO', `${mC} g`, `${mO1.toFixed(0)} g`, '1'],
        ['CO₂', `${mC} g`, `${mO2.toFixed(0)} g`, '2'],
      ],
      bars: [
        { l: 'Massa O pada CO', v: mO1, txt: `${mO1.toFixed(0)} g (1x)`, c: '#0284c7' },
        { l: 'Massa O pada CO₂', v: mO2, txt: `${mO2.toFixed(0)} g (2x)`, c: '#0d9488' },
      ],
      legend: [
        { l: 'C (Hitam)', c: '#1e293b' },
        { l: 'O (Merah)', c: '#ef4444' },
      ],
    }
  }

  if (scen === 'gaylussac') {
    const vN2 = P.gl_n2
    const vH2 = vN2 * 3
    const vNH3 = vN2 * 2
    const vTotInit = vN2 + vH2
    const vCurr = vTotInit - (vTotInit - vNH3) * f
    const pistonY = 42 + (1 - vCurr / 24) * 70
    return {
      macroTag: 'Silinder Berpiston (P,T Tetap)',
      submicroScale: 'V ∝ n (1 : 3 : 2)',
      macroSvg: `<svg viewBox="0 0 260 210" style="width:100%;max-width:260px;">
        <rect width="260" height="210" fill="#f8fafc" rx="10"/>
        <rect x="75" y="32" width="110" height="150" rx="8" fill="#e0f2fe" stroke="#334155" stroke-width="3"/>
        <rect x="78" y="${pistonY}" width="104" height="14" fill="#475569"/>
        <rect x="124" y="10" width="12" height="${pistonY - 10}" fill="#94a3b8"/>
        <text x="130" y="${pistonY + 42}" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">V = ${vCurr.toFixed(1)} L</text>
        <text x="130" y="198" text-anchor="middle" font-size="11" font-weight="700" fill="#0f766e">P &amp; T Konstan (V₁/n₁ = V₂/n₂)</text>
      </svg>`,
      macroMetrics: [
        { label: 'Volume Awal (N₂+H₂)', value: `${vTotInit} L` },
        { label: 'Volume Akhir (NH₃)', value: `${vNH3} L`, highlight: true },
      ],
      symEq: 'N₂(g) + 3H₂(g) → 2NH₃(g)  |  V = 1 : 3 : 2',
      tableHeaders: ['Gas', 'Koef', 'Volume (L)', 'Rasio Molekul'],
      tableRows: [
        ['N₂', '1', `${vN2} L`, `${vN2}x`],
        ['H₂', '3', `${vH2} L`, `${vH2}x`],
        ['NH₃', '2', `${(vNH3 * f).toFixed(1)} L`, `${(vNH3 * f).toFixed(1)}x`],
      ],
      bars: [
        { l: 'V(N₂)', v: vN2, txt: `${vN2} L`, c: '#3b82f6' },
        { l: 'V(H₂)', v: vH2, txt: `${vH2} L`, c: '#64748b' },
        { l: 'V(NH₃)', v: vNH3 * f, txt: `${(vNH3 * f).toFixed(1)} L`, c: '#0d9488' },
      ],
      legend: [
        { l: 'N (Biru)', c: '#3b82f6' },
        { l: 'H (Putih)', c: '#f8fafc', b: '#94a3b8' },
        { l: 'NH₃', c: '#818cf8' },
      ],
    }
  }

  if (scen === 'mol') {
    const sub = MOL_SUBS[P.mol_sub]
    const n = P.mol_n
    const m = n * sub.mr
    const part = (n * 6.02).toFixed(2)
    return {
      macroTag: 'Neraca Analitik Digital',
      submicroScale: `N = ${part} × 10²³`,
      macroSvg: `<svg viewBox="0 0 260 210" style="width:100%;max-width:260px;">
        <rect width="260" height="210" fill="#f8fafc" rx="10"/>
        <rect x="85" y="55" width="90" height="80" rx="10" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.5"/>
        <text x="130" y="92" text-anchor="middle" font-size="16" font-weight="800" fill="#0f172a">${P.mol_sub}</text>
        <text x="130" y="114" text-anchor="middle" font-size="11" font-weight="700" fill="#0369a1">${n.toFixed(1)} mol</text>
        <rect x="52" y="140" width="156" height="7" rx="3" fill="#94a3b8"/>
        <path d="M35,147 L225,147 L235,196 Q236,202 228,202 L32,202 Q24,202 25,196 Z" fill="#1e293b"/>
        <rect x="64" y="157" width="132" height="31" rx="6" fill="#064e3b" stroke="#10b981" stroke-width="1.5"/>
        <text x="130" y="178" text-anchor="middle" font-family="monospace" font-size="15" font-weight="700" fill="#34d399">${m.toFixed(1)} g</text>
      </svg>`,
      macroMetrics: [
        { label: `Zat (${sub.type})`, value: sub.name },
        { label: 'Massa (m = n × Mr)', value: `${m.toFixed(1)} gram`, highlight: true },
        { label: 'Jumlah Partikel (N)', value: `${part} × 10²³` },
      ],
      symEq: 'n = m / Mr  |  N = n × 6,02 × 10²³',
      tableHeaders: ['Ar / Mr', 'Mol (n)', 'Massa (g)'],
      tableRows: [[`${sub.mr} g/mol`, n.toFixed(1), `${m.toFixed(1)} g`]],
      bars: [
        { l: 'Massa C (1 mol)', v: 12, txt: '12 g', c: '#64748b' },
        { l: `Massa ${P.mol_sub} (${n} mol)`, v: m, txt: `${m.toFixed(1)} g`, c: '#0d9488' },
      ],
      legend: sub.cpk,
    }
  }

  if (scen === 'gas') {
    const n = P.gas_n
    const T = P.gas_T
    const P_atm = P.gas_P
    const TK = T + 273
    const isStp = T === 0 && P_atm === 1
    const V = isStp ? n * 22.4 : (n * 0.082 * TK) / P_atm
    const py = Math.max(36, Math.min(132, 145 - (V / 50) * 100))
    return {
      macroTag: isStp ? 'Kondisi STP (0°C, 1 atm)' : 'Gas Ideal (Non-STP)',
      submicroScale: `T=${TK} K • P=${P_atm} atm`,
      macroSvg: `<svg viewBox="0 0 260 210" style="width:100%;max-width:260px;">
        <rect width="260" height="210" fill="#f8fafc" rx="10"/>
        <rect x="75" y="30" width="110" height="150" rx="8" fill="#e0f2fe" stroke="#334155" stroke-width="3"/>
        <rect x="78" y="${py}" width="104" height="12" fill="#0f172a"/>
        <rect x="124" y="10" width="12" height="${py - 10}" fill="#94a3b8"/>
        <text x="130" y="${py + 36}" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">V = ${V.toFixed(2)} L</text>
        <text x="36" y="105" text-anchor="middle" font-size="10" font-weight="700" fill="#dc2626">${T}°C</text>
        <text x="224" y="105" text-anchor="middle" font-size="10" font-weight="700" fill="#0284c7">${P_atm} atm</text>
      </svg>`,
      macroMetrics: [
        { label: 'Volume Gas (V)', value: `${V.toFixed(2)} Liter`, highlight: true },
        { label: 'Suhu (T) | Tekanan (P)', value: `${TK} K | ${P_atm} atm` },
      ],
      symEq: isStp ? `V_STP = n × 22,4 = ${V.toFixed(2)} L` : `PV = nRT → V = ${V.toFixed(2)} L`,
      tableHeaders: ['n (mol)', 'T (K)', 'P (atm)', 'Volume (L)'],
      tableRows: [[n.toFixed(1), `${TK}`, P_atm.toFixed(1), V.toFixed(2)]],
      bars: [
        { l: 'Volume STP (0°C, 1 atm)', v: n * 22.4, txt: `${(n * 22.4).toFixed(2)} L`, c: '#64748b' },
        { l: 'Volume Aktual', v: V, txt: `${V.toFixed(2)} L`, c: '#0d9488' },
      ],
      legend: [{ l: 'Molekul Gas (N₂)', c: '#3b82f6' }],
    }
  }

  if (scen === 'molaritas') {
    const n = P.m_n
    const V = P.m_V
    const M = n / V
    const V2 = P.m_V2
    const M2 = (M * V) / V2
    const alpha = Math.min(0.92, Math.max(0.15, M * 0.45))
    return {
      macroTag: 'Labu Ukur CuSO₄',
      submicroScale: `Kepekatan: ${M.toFixed(2)} M`,
      macroSvg: `<svg viewBox="0 0 260 210" style="width:100%;max-width:260px;">
        <rect width="260" height="210" fill="#f8fafc" rx="10"/>
        <path d="M116,25 L116,80 L76,155 Q72,175 95,175 L165,175 Q188,175 184,155 L144,80 L144,25 Z" fill="#fff" stroke="#475569" stroke-width="3"/>
        <path d="M90,130 L170,130 L182,155 Q185,172 165,172 L95,172 Q75,172 78,155 Z" fill="rgba(2,132,199,${alpha.toFixed(2)})"/>
        <line x1="112" y1="62" x2="148" y2="62" stroke="#dc2626" stroke-width="1.5" stroke-dasharray="3,2"/>
        <text x="130" y="196" text-anchor="middle" font-size="12" font-weight="800" fill="#0369a1">Larutan CuSO₄ ${M.toFixed(2)} M (${(V * 1000).toFixed(0)} mL)</text>
      </svg>`,
      macroMetrics: [
        { label: 'Molaritas (M = n/V)', value: `${M.toFixed(2)} M`, highlight: true },
        { label: `Pengenceran ke ${V2.toFixed(1)} L`, value: `M₂ = ${M2.toFixed(2)} M` },
      ],
      symEq: `M = n / V = ${M.toFixed(2)} M  |  M₁V₁ = M₂V₂`,
      tableHeaders: ['Keadaan', 'Mol (n)', 'Vol (L)', 'Molaritas'],
      tableRows: [
        ['Awal (M₁)', n.toFixed(2), V.toFixed(2), `${M.toFixed(2)} M`],
        ['Encer (M₂)', n.toFixed(2), V2.toFixed(1), `${M2.toFixed(2)} M`],
      ],
      bars: [
        { l: 'Molaritas Awal (M₁)', v: M, txt: `${M.toFixed(2)} M`, c: '#0284c7' },
        { l: 'Setelah Pengenceran (M₂)', v: M2, txt: `${M2.toFixed(2)} M`, c: '#14b8a6' },
      ],
      legend: [
        { l: 'Cu²⁺ (Biru Tembaga)', c: '#0284c7' },
        { l: 'SO₄²⁻', c: '#facc15', b: '#a16207' },
      ],
    }
  }

  if (scen === 'kadar') {
    const mode = P.kad_mode
    const sol = P.kad_sol
    const tot = P.kad_tot
    let resTxt = ''
    let eqTxt = ''
    let unitS = 'g'
    let unitT = 'g'
    let valPct = 0
    if (mode === 'mass') {
      valPct = (sol / tot) * 100
      resTxt = `${valPct.toFixed(1)}% b/b`
      eqTxt = `% Massa = (${sol}/${tot}) × 100% = ${resTxt}`
    } else if (mode === 'vol') {
      unitS = 'mL'
      unitT = 'mL'
      valPct = (sol / tot) * 100
      resTxt = `${valPct.toFixed(1)}% v/v`
      eqTxt = `% Volume = (${sol}/${tot}) × 100% = ${resTxt}`
    } else {
      unitS = 'mg'
      unitT = 'kg'
      valPct = sol / (tot / 100)
      resTxt = `${valPct.toFixed(1)} ppm (bpj)`
      eqTxt = `bpj = ${sol} mg / ${(tot / 100).toFixed(1)} kg = ${resTxt}`
    }
    const totalDisp = mode === 'ppm' ? `${(tot / 100).toFixed(1)} kg` : `${tot} ${unitT}`
    return {
      macroTag: mode === 'ppm' ? 'Detektor Ion Logam' : 'Gelas Kimia Campuran',
      submicroScale: mode === 'ppm' ? 'Mode Mikroskopis (ppm)' : 'Proporsi Zat Terlarut',
      macroSvg: `<svg viewBox="0 0 260 210" style="width:100%;max-width:260px;">
        <rect width="260" height="210" fill="#f8fafc" rx="10"/>
        <rect x="75" y="45" width="110" height="125" rx="8" fill="#e0f2fe" stroke="#475569" stroke-width="3"/>
        <rect x="78" y="85" width="104" height="82" fill="${mode === 'ppm' ? '#ccfbf1' : '#bae6fd'}"/>
        <rect x="85" y="10" width="90" height="26" rx="6" fill="#0f172a"/>
        <text x="130" y="28" text-anchor="middle" font-family="monospace" font-size="12" font-weight="700" fill="#34d399">${resTxt}</text>
        <text x="130" y="192" text-anchor="middle" font-size="11" font-weight="700" fill="#334155">Zat Terlarut: ${sol} ${unitS} | Total: ${totalDisp}</text>
      </svg>`,
      macroMetrics: [{ label: 'Kadar Terukur', value: resTxt, highlight: true }],
      symEq: eqTxt,
      tableHeaders: ['Mode', 'Zat Terlarut', 'Campuran', 'Hasil'],
      tableRows: [[mode.toUpperCase(), `${sol} ${unitS}`, totalDisp, resTxt]],
      bars: [{ l: 'Kadar Zat Terlarut', v: Math.min(100, valPct), txt: resTxt, c: '#0d9488' }],
      legend: [
        { l: 'Zat Terlarut', c: '#9333ea' },
        { l: 'Pelarut Air', c: '#38bdf8' },
      ],
    }
  }

  if (scen === 'kadar_unsur') {
    const s = KU_SUBS[P.ku_sub]
    return {
      macroTag: 'Alat Analisis Unsur',
      submicroScale: 'Pembongkaran Molekul CPK',
      macroSvg: `<svg viewBox="0 0 260 210" style="width:100%;max-width:260px;">
        <rect width="260" height="210" fill="#f8fafc" rx="10"/>
        <rect x="30" y="30" width="200" height="145" rx="14" fill="#1e293b" stroke="#0d9488" stroke-width="2.5"/>
        <text x="130" y="62" text-anchor="middle" font-size="13" font-weight="800" fill="#5eead4">ELEMENTAL ANALYZER</text>
        <text x="130" y="96" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">${s.name}</text>
        <text x="130" y="124" text-anchor="middle" font-family="monospace" font-size="13" fill="#cbd5e1">Mr = ${s.mr} g/mol</text>
        <text x="130" y="154" text-anchor="middle" font-size="11" fill="#34d399">${f > 0.5 ? 'Analisis Komposisi Selesai ✓' : 'Tekan Mulai untuk Membongkar Molekul'}</text>
      </svg>`,
      macroMetrics: [
        { label: 'Senyawa Uji', value: `${s.name} (${s.form})` },
        { label: 'Massa Molekul Relatif', value: `Mr = ${s.mr}`, highlight: true },
      ],
      symEq: '% Unsur = [(x · Ar) / Mr] × 100%',
      tableHeaders: ['Unsur', 'Jumlah (x)', 'x · Ar', '% Massa'],
      tableRows: s.els.map((e) => [e.s, `${e.n}`, `${e.n * e.ar}`, `${((e.n * e.ar / s.mr) * 100).toFixed(1)}%`]),
      bars: s.els.map((e) => ({
        l: `Kadar ${e.s}`,
        v: (e.n * e.ar / s.mr) * 100,
        txt: `${((e.n * e.ar / s.mr) * 100).toFixed(1)}%`,
        c: e.c,
      })),
      legend: s.els.map((e) => ({ l: e.s, c: e.c })),
    }
  }

  if (scen === 're_rm') {
    const s = RE_SUBS[P.re_sub]
    return {
      macroTag: 'Spektrometer Massa',
      submicroScale: `Penggandaan ${s.n}× Unit RE`,
      macroSvg: `<svg viewBox="0 0 260 210" style="width:100%;max-width:260px;">
        <rect width="260" height="210" fill="#f8fafc" rx="10"/>
        <rect x="25" y="25" width="210" height="155" rx="14" fill="#0b192c" stroke="#14b8a6" stroke-width="2.5"/>
        <text x="130" y="52" text-anchor="middle" font-size="11" font-weight="800" fill="#5eead4">MASS SPECTROMETER</text>
        <text x="130" y="88" text-anchor="middle" font-family="monospace" font-size="22" font-weight="800" fill="#fff">Mr = ${s.mrRm}</text>
        <text x="130" y="118" text-anchor="middle" font-size="11" fill="#cbd5e1">${s.pct}</text>
        <text x="130" y="152" text-anchor="middle" font-size="12" font-weight="700" fill="#34d399">n = ${s.mrRm} / ${s.mrRe} = ${s.n}</text>
      </svg>`,
      macroMetrics: [
        { label: 'Rumus Empiris (RE)', value: `${s.re} (Mr = ${s.mrRe})` },
        { label: 'Rumus Molekul (RM)', value: `${s.rm} (Mr = ${s.mrRm})`, highlight: true },
      ],
      symEq: `(${s.re})${s.n} → ${s.rm}`,
      tableHeaders: ['Tahap', 'Nilai'],
      tableRows: [
        ['1. Rasio Mol (%m/Ar)', s.re],
        ['2. Kelipatan n = Mr RM / Mr RE', `${s.mrRm} / ${s.mrRe} = ${s.n}`],
        ['3. Rumus Molekul', s.rm],
      ],
      bars: [
        { l: 'Mr Rumus Empiris', v: s.mrRe, txt: `${s.mrRe} g/mol`, c: '#64748b' },
        { l: 'Mr Rumus Molekul', v: s.mrRm, txt: `${s.mrRm} g/mol`, c: '#0d9488' },
      ],
      legend: [
        { l: 'C (Hitam)', c: '#1e293b' },
        { l: 'H (Putih)', c: '#f8fafc', b: '#94a3b8' },
        { l: 'O (Merah)', c: '#ef4444' },
      ],
    }
  }

  if (scen === 'hidrat') {
    const h = Math.max(P.hid_heat / 100, f)
    const mCurr = 24.95 - 9.0 * h
    const mAir = 9.0 * h
    const r = Math.round(2 + (241 - 2) * h)
    const g = Math.round(132 + (245 - 132) * h)
    const b = Math.round(199 + (249 - 199) * h)
    return {
      macroTag: 'Cawan Porselen & Bunsen',
      submicroScale: `Dehidrasi: ${Math.round(h * 100)}%`,
      macroSvg: `<svg viewBox="0 0 260 210" style="width:100%;max-width:260px;">
        <rect width="260" height="210" fill="#f8fafc" rx="10"/>
        <text x="130" y="26" text-anchor="middle" font-size="11" font-weight="700" fill="#0284c7" opacity="${h > 0.1 ? 1 : 0}">☁ Uap H₂O menguap (${mAir.toFixed(2)} g)</text>
        <path d="M65,65 L195,65 L178,108 Q174,116 164,116 L96,116 Q86,116 82,108 Z" fill="#fff" stroke="#64748b" stroke-width="3"/>
        <ellipse cx="130" cy="100" rx="42" ry="12" fill="rgb(${r},${g},${b})" stroke="#94a3b8"/>
        <path d="M120,145 Q130,114 140,145 Z" fill="#f97316" opacity="${h > 0.05 ? 0.9 : 0.2}"/>
        <rect x="52" y="148" width="156" height="48" rx="8" fill="#1e293b"/>
        <rect x="68" y="157" width="124" height="30" rx="5" fill="#064e3b" stroke="#10b981"/>
        <text x="130" y="177" text-anchor="middle" font-family="monospace" font-size="14" font-weight="700" fill="#34d399">${mCurr.toFixed(2)} g</text>
      </svg>`,
      macroMetrics: [
        { label: 'Massa Kristal Awal', value: '24.95 g' },
        { label: 'Massa Terukur Sekarang', value: `${mCurr.toFixed(2)} g`, highlight: true },
      ],
      macroNote: h > 0.85 ? 'Kristal biru berubah menjadi putih anhidrat CuSO₄!' : 'Panaskan kristal biru CuSO₄·5H₂O untuk melepaskan air kristal.',
      symEq: 'CuSO₄·5H₂O(s) → CuSO₄(s) + 5H₂O(g)↑',
      tableHeaders: ['Komponen', 'Massa (g)', 'Mol', 'Rasio'],
      tableRows: [
        ['CuSO₄', '15.95', '0.10', '1'],
        ['H₂O lepas', mAir.toFixed(2), (mAir / 18).toFixed(2), (mAir / 1.8).toFixed(1)],
      ],
      bars: [
        { l: 'CuSO₄ Anhidrat', v: 15.95, txt: '15.95 g', c: '#64748b' },
        { l: 'Air Kristal Lepas', v: mAir, txt: `${mAir.toFixed(2)} g`, c: '#38bdf8' },
      ],
      legend: [
        { l: 'Cu²⁺ (Biru)', c: '#0284c7' },
        { l: 'SO₄²⁻', c: '#facc15', b: '#a16207' },
        { l: 'H₂O (Uap)', c: '#38bdf8' },
      ],
    }
  }

  // Skenario 12: pembatas
  const isAg = P.pem_rxn === 'agcl'
  const n1 = P.pem_n1
  const n2 = P.pem_n2
  const c1 = isAg ? 1 : 2
  const c2 = 1
  const cp = isAg ? 1 : 2
  const ext = Math.min(n1 / c1, n2 / c2)
  const r1 = ext * c1 * f
  const r2 = ext * c2 * f
  const p1 = ext * cp * f
  const s1 = Math.max(0, n1 - r1)
  const s2 = Math.max(0, n2 - r2)
  const lim = n1 / c1 < n2 / c2 - 1e-9 ? (isAg ? 'AgNO₃' : 'H₂') : n2 / c2 < n1 / c1 - 1e-9 ? (isAg ? 'NaCl' : 'O₂') : 'Tepat Habis'
  const dec = isAg ? 2 : 1
  return {
    macroTag: isAg ? 'Endapan Putih AgCl(s)' : 'Reaktor Gas 2H₂ + O₂',
    submicroScale: isAg ? '1 partikel = 0,01 mol' : '1 partikel = 1 mol',
    macroSvg: isAg
      ? `<svg viewBox="0 0 260 210" style="width:100%;max-width:260px;">
        <rect width="260" height="210" fill="#f8fafc" rx="10"/>
        <path d="M115,28 L115,62 L72,135 Q68,144 78,144 L182,144 Q192,144 188,135 L145,62 L145,28 Z" fill="#fff" stroke="#64748b" stroke-width="3"/>
        <path d="M88,105 L172,105 L185,135 Q188,141 180,141 L80,141 Q72,141 75,135 Z" fill="#e0f2fe"/>
        <path d="M76,141 L184,141 L181,130 L79,130 Z" fill="#ffffff" stroke="#cbd5e1" opacity="${(f * 0.95).toFixed(2)}"/>
        <text x="130" y="176" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">Endapan Putih AgCl: ${(p1 * 143.5).toFixed(2)} g</text>
      </svg>`
      : `<svg viewBox="0 0 260 210" style="width:100%;max-width:260px;">
        <rect width="260" height="210" fill="#f8fafc" rx="10"/>
        <rect x="65" y="38" width="130" height="106" rx="14" fill="#e0f2fe" stroke="#475569" stroke-width="3"/>
        <rect x="72" y="45" width="116" height="92" rx="10" fill="#38bdf8" opacity="${(f * 0.45).toFixed(2)}"/>
        <text x="130" y="96" text-anchor="middle" font-size="12" font-weight="800" fill="#0c4a6e">Uap H₂O: ${p1.toFixed(1)} mol</text>
        <text x="130" y="176" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">Pereaksi Pembatas: ${lim}</text>
      </svg>`,
    macroMetrics: [
      { label: 'Pereaksi Pembatas', value: lim, highlight: true },
      { label: 'Produk Terbentuk', value: `${p1.toFixed(dec)} mol` },
    ],
    symEq: isAg ? 'AgNO₃ + NaCl → AgCl(s)↓ + NaNO₃' : '2H₂(g) + O₂(g) → 2H₂O(g)',
    tableHeaders: ['MRS', isAg ? 'AgNO₃' : 'H₂', isAg ? 'NaCl' : 'O₂', isAg ? 'AgCl' : 'H₂O'],
    tableRows: [
      ['M', n1.toFixed(dec), n2.toFixed(dec), '0'],
      ['R', `-${r1.toFixed(dec)}`, `-${r2.toFixed(dec)}`, `+${p1.toFixed(dec)}`],
      ['S', s1.toFixed(dec), s2.toFixed(dec), p1.toFixed(dec)],
    ],
    bars: [
      { l: `${isAg ? 'AgNO₃' : 'H₂'} Sisa`, v: s1, txt: `${s1.toFixed(dec)} mol`, c: '#0284c7' },
      { l: `${isAg ? 'NaCl' : 'O₂'} Sisa`, v: s2, txt: `${s2.toFixed(dec)} mol`, c: '#e11d48' },
      { l: `${isAg ? 'AgCl' : 'H₂O'} Produk`, v: p1, txt: `${p1.toFixed(dec)} mol`, c: '#10b981' },
    ],
    legend: isAg
      ? [
          { l: 'Ag⁺', c: '#cbd5e1' },
          { l: 'Cl⁻', c: '#10b981' },
          { l: 'AgCl(s)', c: '#ffffff', b: '#64748b' },
        ]
      : [
          { l: 'H (Putih)', c: '#f8fafc', b: '#94a3b8' },
          { l: 'O (Merah)', c: '#ef4444' },
          { l: 'H₂O', c: '#38bdf8' },
        ],
  }
}

export function buildParticlesForScenario(scen, P, w, h) {
  const list = []
  const rp = (spd = 1.6) => ({
    x: 24 + Math.random() * (w - 48),
    y: 26 + Math.random() * (h - 56),
    vx: (Math.random() - 0.5) * spd,
    vy: (Math.random() - 0.5) * spd,
  })

  if (scen === 'lavoisier') {
    const c1 = Math.round(P.lav_n1 * 10)
    const c2 = Math.round(P.lav_n2 * 10)
    const ext = Math.min(c1, Math.floor(c2 / 2))
    for (let i = 0; i < c1; i++) list.push({ ...rp(), k: 'pb', wr: i < ext, th: (i + 0.5) / Math.max(1, ext) })
    for (let i = 0; i < c2; i++) list.push({ ...rp(), k: 'i', wr: i < ext * 2, th: (i + 0.5) / Math.max(1, ext * 2) })
    for (let i = 0; i < ext; i++) list.push({ ...rp(), k: 'pbi2', th: (i + 0.5) / Math.max(1, ext) })
  } else if (scen === 'proust') {
    const c1 = Math.max(2, Math.round(P.pr_fe / 3.5))
    const c2 = Math.max(2, Math.round(P.pr_s / 2))
    const ext = Math.min(c1, c2)
    for (let i = 0; i < c1; i++) list.push({ ...rp(), k: 'fe', wr: i < ext, th: (i + 0.5) / Math.max(1, ext) })
    for (let i = 0; i < c2; i++) list.push({ ...rp(), k: 's', wr: i < ext, th: (i + 0.5) / Math.max(1, ext) })
    for (let i = 0; i < ext; i++) list.push({ ...rp(), k: 'fes', th: (i + 0.5) / Math.max(1, ext) })
  } else if (scen === 'dalton') {
    for (let i = 0; i < 6; i++) {
      list.push({
        x: 25 + Math.random() * (w / 2 - 40),
        y: 30 + Math.random() * (h - 60),
        vx: (Math.random() - 0.5) * 1.4,
        vy: (Math.random() - 0.5) * 1.4,
        k: 'co',
      })
    }
    for (let i = 0; i < 6; i++) {
      list.push({
        x: w / 2 + 15 + Math.random() * (w / 2 - 40),
        y: 30 + Math.random() * (h - 60),
        vx: (Math.random() - 0.5) * 1.4,
        vy: (Math.random() - 0.5) * 1.4,
        k: 'co2',
      })
    }
  } else if (scen === 'gaylussac') {
    const n = P.gl_n2
    for (let i = 0; i < n; i++) list.push({ ...rp(), k: 'n2', wr: true, th: (i + 0.5) / n })
    for (let i = 0; i < n * 3; i++) list.push({ ...rp(), k: 'h2', wr: true, th: (i + 0.5) / (n * 3) })
    for (let i = 0; i < n * 2; i++) list.push({ ...rp(), k: 'nh3', th: (i + 0.5) / (n * 2) })
  } else if (scen === 'mol') {
    const cnt = Math.round(P.mol_n * 8)
    for (let i = 0; i < cnt; i++) list.push({ ...rp(1.2), k: `mol_${P.mol_sub}` })
  } else if (scen === 'gas') {
    const cnt = Math.round(P.gas_n * 14)
    for (let i = 0; i < cnt; i++) list.push({ ...rp(1.8), k: 'n2' })
  } else if (scen === 'molaritas') {
    const cnt = Math.min(32, Math.max(4, Math.round((P.m_n / P.m_V) * 14)))
    for (let i = 0; i < cnt; i++) list.push({ ...rp(1.2), k: i % 2 === 0 ? 'cu' : 'so4' })
  } else if (scen === 'kadar') {
    const tot = 24
    const solN = P.kad_mode === 'ppm' ? Math.max(1, Math.round(P.kad_sol / 20)) : Math.max(2, Math.round((P.kad_sol / P.kad_tot) * tot))
    for (let i = 0; i < tot; i++) list.push({ ...rp(1.3), k: i < solN ? 'solute' : 'solvent' })
  } else if (scen === 'kadar_unsur') {
    const s = KU_SUBS[P.ku_sub]
    s.els.forEach((e, idx) => {
      for (let i = 0; i < e.n; i++) {
        list.push({
          x: w / 2 + (Math.random() - 0.5) * 30,
          y: h / 2 + (Math.random() - 0.5) * 30,
          tx: 35 + (idx * (w - 70)) / Math.max(1, s.els.length - 1),
          ty: 55 + i * 22,
          c: e.c,
          k: 'ku_atom',
        })
      }
    })
  } else if (scen === 're_rm') {
    const s = RE_SUBS[P.re_sub]
    for (let i = 0; i < s.n; i++) {
      list.push({
        x: 30 + Math.random() * (w - 60),
        y: 30 + Math.random() * (h - 60),
        ang: (i / s.n) * Math.PI * 2,
        k: 're_unit',
      })
    }
  } else if (scen === 'hidrat') {
    for (let i = 0; i < 6; i++) list.push({ x: 60 + (i % 3) * 70, y: 165 + Math.floor(i / 3) * 38, k: 'cu_lat' })
    for (let i = 0; i < 15; i++) {
      list.push({
        x: 55 + (i % 5) * 38,
        y: 155 + Math.floor(i / 5) * 24,
        vx: (Math.random() - 0.5) * 0.8,
        vy: -0.8 - Math.random() * 0.9,
        k: 'h2o_hid',
        th: i / 15,
      })
    }
  } else if (scen === 'pembatas') {
    const isAg = P.pem_rxn === 'agcl'
    const sf = isAg ? 100 : 1
    const c1 = Math.round(P.pem_n1 * sf)
    const c2 = Math.round(P.pem_n2 * sf)
    const ext = Math.min(Math.floor(c1 / (isAg ? 1 : 2)), c2)
    const rc1 = ext * (isAg ? 1 : 2)
    const rc2 = ext
    const pc = ext * (isAg ? 1 : 2)
    for (let i = 0; i < c1; i++) list.push({ ...rp(), k: isAg ? 'ag' : 'h2', wr: i < rc1, th: (i + 0.5) / Math.max(1, rc1) })
    for (let i = 0; i < c2; i++) list.push({ ...rp(), k: isAg ? 'cl' : 'o2', wr: i < rc2, th: (i + 0.5) / Math.max(1, rc2) })
    for (let i = 0; i < pc; i++) list.push({ ...rp(), k: isAg ? 'agcl' : 'h2o', th: (i + 0.5) / Math.max(1, pc) })
  }

  return list
}

function drawAtom(ctx, x, y, r, fill, stroke = '#1e293b') {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fillStyle = fill
  ctx.fill()
  ctx.lineWidth = 1.4
  ctx.strokeStyle = stroke
  ctx.stroke()
}

export function drawParticle(ctx, p, zoom) {
  ctx.save()
  ctx.translate(p.x, p.y)
  ctx.scale(zoom, zoom)
  switch (p.k) {
    case 'pb': drawAtom(ctx, 0, 0, 8.5, '#475569', '#cbd5e1'); break
    case 'i': drawAtom(ctx, 0, 0, 6.5, '#9333ea', '#e9d5ff'); break
    case 'pbi2':
      drawAtom(ctx, 0, 0, 8.5, '#facc15', '#a16207')
      drawAtom(ctx, -8, 3, 5.5, '#9333ea', '#facc15')
      drawAtom(ctx, 8, 3, 5.5, '#9333ea', '#facc15')
      break
    case 'fe': drawAtom(ctx, 0, 0, 8, '#c2410c', '#fdba74'); break
    case 's': drawAtom(ctx, 0, 0, 7, '#facc15', '#a16207'); break
    case 'fes':
      drawAtom(ctx, -5, 0, 7.5, '#c2410c', '#1e293b')
      drawAtom(ctx, 5, 0, 6.5, '#facc15', '#1e293b')
      break
    case 'co':
      drawAtom(ctx, -5, 0, 7, '#1e293b', '#94a3b8')
      drawAtom(ctx, 6, 0, 7, '#ef4444', '#991b1b')
      break
    case 'co2':
      drawAtom(ctx, 0, 0, 7, '#1e293b', '#94a3b8')
      drawAtom(ctx, -10, 0, 6.5, '#ef4444', '#991b1b')
      drawAtom(ctx, 10, 0, 6.5, '#ef4444', '#991b1b')
      break
    case 'n2':
      drawAtom(ctx, -6, 0, 7, '#3b82f6', '#1e40af')
      drawAtom(ctx, 6, 0, 7, '#3b82f6', '#1e40af')
      break
    case 'h2':
      drawAtom(ctx, -4.5, 0, 4.8, '#f8fafc', '#94a3b8')
      drawAtom(ctx, 4.5, 0, 4.8, '#f8fafc', '#94a3b8')
      break
    case 'nh3':
      drawAtom(ctx, 0, -2, 7.5, '#3b82f6', '#1e40af')
      drawAtom(ctx, -7, 5, 4.5, '#f8fafc', '#94a3b8')
      drawAtom(ctx, 7, 5, 4.5, '#f8fafc', '#94a3b8')
      drawAtom(ctx, 0, 8, 4.5, '#f8fafc', '#94a3b8')
      break
    case 'mol_C': drawAtom(ctx, 0, 0, 7.5, '#1e293b', '#94a3b8'); break
    case 'mol_O2':
    case 'o2':
      drawAtom(ctx, -6, 0, 7, '#ef4444', '#991b1b')
      drawAtom(ctx, 6, 0, 7, '#ef4444', '#991b1b')
      break
    case 'mol_H2O':
    case 'h2o':
    case 'h2o_hid':
      drawAtom(ctx, 0, -2, 7, '#ef4444', '#991b1b')
      drawAtom(ctx, -7, 5, 4.5, '#f8fafc', '#94a3b8')
      drawAtom(ctx, 7, 5, 4.5, '#f8fafc', '#94a3b8')
      break
    case 'mol_NaCl':
      drawAtom(ctx, -5, 0, 6.5, '#c084fc', '#9333ea')
      drawAtom(ctx, 6, 0, 7.5, '#10b981', '#047857')
      break
    case 'cu':
    case 'cu_lat': drawAtom(ctx, 0, 0, 8, '#0284c7', '#bae6fd'); break
    case 'so4': drawAtom(ctx, 0, 0, 7.5, '#facc15', '#a16207'); break
    case 'solute': drawAtom(ctx, 0, 0, 6.5, '#9333ea', '#e9d5ff'); break
    case 'solvent': drawAtom(ctx, 0, 0, 5, '#38bdf8', '#0284c7'); break
    case 'ku_atom': drawAtom(ctx, 0, 0, 7.5, p.c, '#ffffff'); break
    case 're_unit':
      drawAtom(ctx, 0, 0, 6.5, '#1e293b', '#94a3b8')
      drawAtom(ctx, -7, 5, 4.5, '#f8fafc', '#94a3b8')
      drawAtom(ctx, 7, 5, 5.5, '#ef4444', '#991b1b')
      break
    case 'ag': drawAtom(ctx, 0, 0, 7.5, '#cbd5e1', '#475569'); break
    case 'cl': drawAtom(ctx, 0, 0, 6.8, '#10b981', '#065f46'); break
    case 'agcl':
      drawAtom(ctx, -5, 0, 7, '#ffffff', '#64748b')
      drawAtom(ctx, 5, 0, 6.5, '#10b981', '#ffffff')
      break
  }
  ctx.restore()
}
