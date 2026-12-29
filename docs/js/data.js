/**
 * BLACKTHORNE OS — Grounded UK Intelligence Lore & Simulation Data
 */

export const SIGINT_NODES = [
  { id: 'LDN', name: 'LONDON-VAUXHALL', role: 'HQ GATEWAY', lat: 51.487, lon: -0.124, ip: '10.44.8.19', country: 'UK', latency: 2 },
  { id: 'CHEL', name: 'GCHQ-CHELTENHAM', role: 'SIGINT CORE', lat: 51.899, lon: -2.124, ip: '10.44.19.2', country: 'UK', latency: 5 },
  { id: 'MWH', name: 'MENWITH-HILL', role: 'SATCOM RELAY', lat: 54.008, lon: -1.689, ip: '172.29.114.2', country: 'UK', latency: 7 },
  { id: 'REK', name: 'REYKJAVIK-FARICE', role: 'DARK PROXY', lat: 64.146, lon: -21.942, ip: '185.220.41.9', country: 'IS', latency: 18 },
  { id: 'ZRH', name: 'ZURICH-DARK-IX', role: 'ONION BRIDGE', lat: 47.376, lon: 8.541, ip: '185.40.91.202', country: 'CH', latency: 23 },
  { id: 'CYP', name: 'AYIOS-NIKOLAOS', role: 'MED LISTENING', lat: 35.091, lon: 33.896, ip: '172.30.88.14', country: 'CY', latency: 36 },
  { id: 'KAL', name: 'KALININGRAD-SIGINT', role: 'HOSTILE NODE', lat: 54.710, lon: 20.452, ip: '91.198.174.44', country: 'RU', latency: 41, hostile: true },
  { id: 'MSK', name: 'MOSCOW-CORE-07', role: 'TARGET UPLINK', lat: 55.755, lon: 37.617, ip: '194.84.22.14', country: 'RU', latency: 49, hostile: true },
  { id: 'NYC', name: 'NEW-YORK-CABLE-4', role: 'ATLANTIC TAP', lat: 40.712, lon: -74.006, ip: '198.51.100.77', country: 'US', latency: 68 },
  { id: 'SGP', name: 'SINGAPORE-SEAMEWE', role: 'INDO-PAC RELAY', lat: 1.352, lon: 103.819, ip: '203.0.113.42', country: 'SG', latency: 142 }
];

export const INTRUSION_TARGETS = [
  {
    name: 'KREMLIN-SAT-UPLINK',
    ip: '194.84.22.14',
    nodeId: 'MSK',
    layers: ['PERIMETER WAF', 'GOST-R TUNNEL', 'HSM AUTH RING', 'KERNEL ROOT'],
    finalKey: '7F9A-44C1-0E8B-D219-A40C-883F-1B92-CC04'
  },
  {
    name: 'GENEVA-SWIFT-VAULT',
    ip: '185.40.91.202',
    nodeId: 'ZRH',
    layers: ['TLS PINNING', 'SWIFT HSM GATE', 'LEDGER VAULT', 'AUDIT WIPE'],
    finalKey: '4C12-99E0-FA31-77D4-09B1-5E2C-8F00-31AA'
  },
  {
    name: 'KALININGRAD-SIGINT',
    ip: '91.198.174.44',
    nodeId: 'KAL',
    layers: ['RF SCRAMBLER', 'DMR TRUNK', 'COMSEC MATRIX', 'DUMP BUFFER'],
    finalKey: 'A03E-118F-C442-67B9-92D0-FE18-3341-7C6B'
  },
  {
    name: 'PORT-DOVER-SCADA',
    ip: '10.88.210.7',
    nodeId: 'LDN',
    layers: ['MODBUS GUARD', 'PLC WATCHDOG', 'MANIFEST DB', 'GATE OVERRIDE'],
    finalKey: '19D4-82B7-550A-E319-44F2-0C88-61A3-90DF'
  }
];

export const DOSSIERS = [
  {
    id: 'BT-FILE-7741',
    code: 'OP IRONCLAD // STRAP 3',
    title: 'VIKTOR SOKOLOV',
    classification: 'TOP SECRET // UK EYES ONLY',
    status: 'ACTIVE TRACKING',
    clearance: 'OMEGA-4',
    location: 'LONDON / ZURICH CORRIDOR',
    nodeId: 'MSK',
    dob: '14 OCT 1978',
    nationality: 'RUSSIAN FEDERATION / MALTA (PASSPORT)',
    handler: 'DIR. A. CALDWELL (BLACKTHORNE)',
    threat: 'CRITICAL — TIER 1',
    portraitSeed: 'sokolov',
    summary: [
      'Former Signals Directorate cryptographer operating under diplomatic cover in Geneva before defecting to private state-backed cyber-mercenary consortium ',
      { redacted: 'VANGUARD-NORTH (GRU UNIT 74455)' },
      '. Intercepted cargo telemetry links Subject to an encrypted relay crate cleared through ',
      { redacted: 'HEATHROW TERMINAL 4 BONDED BAY 19' },
      ' at 03:14 UTC.'
    ],
    intel: [
      'Financial audit via Zurich Dark-IX flagged three shell transfers totalling ',
      { redacted: '£4,850,000 GBP via ZURICH-PRIVATE-902' },
      ' routed to a UK parliamentary infrastructure contractor. Biometric match confirmed on ',
      { redacted: 'CAM-02 CANARY WHARF GARAGE B2' },
      ' within the last 18 minutes. Authorisation granted under Warrant BT-440 for live device compromise and silent exfiltration.'
    ],
    intercepts: [
      '[02:41:09 Z] DMR-438.925: "Package cleared customs. Courier en route to Vauxhall drop."',
      '[02:58:44 Z] SWIFT-MSG: Settlement ref #ZH-88412 released upon handshake token.',
      '[03:11:18 Z] CELL-IMSI: Burner handset activated 400m north of Westminster Bridge.'
    ]
  },
  {
    id: 'BT-FILE-8019',
    code: 'INTERCEPT // WHITEHALL-04',
    title: 'MARCUS HARGREAVES',
    classification: 'TOP SECRET // STRAP 3',
    status: 'INTERNAL REVIEW',
    clearance: 'DIRECTORATE',
    location: 'WHITEHALL, LONDON SW1A',
    nodeId: 'LDN',
    dob: '03 MAR 1971',
    nationality: 'UNITED KINGDOM',
    handler: 'INTERNAL COUNTER-INTEL UNIT',
    threat: 'HIGH — COMPROMISE RISK',
    portraitSeed: 'hargreaves',
    summary: [
      'Deputy Permanent Under-Secretary Liaison to Cabinet Office Joint Intelligence Committee. Automated DLP audit detected anomalous off-hours access to ',
      { redacted: 'BLACKTHORNE COMPARTMENT OMEGA-4' },
      ' from an unregistered air-gapped terminal in ',
      { redacted: 'OLD ADMIRALTY BUILDING SUB-BASEMENT 2' },
      '.'
    ],
    intel: [
      'Cross-referencing travel manifests indicates undeclared 14-hour stopover in ',
      { redacted: 'VIENNA (SCHWECHAT PRIVATE HANGAR 4)' },
      ' matching Sokolov courier flight telemetry. Do not alert Metropolitan Police or MI5 Box 500 until Blackthorne forensic dump completes.'
    ],
    intercepts: [
      '[23:18:02 Z] BADGE-LOG: Card #WH-0192 swiped at Annex North Gate — outside duty hours.',
      '[23:24:51 Z] USB-AUDIT: Unauthorised Kingston encrypted volume mounted for 42 seconds.'
    ]
  },
  {
    id: 'BT-FILE-3310',
    code: 'ASSET // KESTREL-9',
    title: 'ELENA VANCE (FIELD ASSET)',
    classification: 'SECRET // BLACKTHORNE',
    status: 'DEEP COVER — LIVE',
    clearance: 'STRAP-3',
    location: 'ZURICH / BAHNHOFSTRASSE',
    nodeId: 'ZRH',
    dob: '29 JUL 1986',
    nationality: 'UNITED KINGDOM / SWISS RESIDENT',
    handler: 'GAMBIT (BLACKTHORNE)',
    threat: 'FRIENDLY ASSET — PROTECT',
    portraitSeed: 'vance',
    summary: [
      'Blackthorne deep-cover financial auditor embedded within ',
      { redacted: 'HELVETIA SOVEREIGN CLEARING HOUSE' },
      '. Provides direct tap keys for encrypted SWIFT batches tied to Operation Ironclad.'
    ],
    intel: [
      'Asset requested emergency extraction protocol ',
      { redacted: 'NIGHTINGALE-BLUE via GENEVA RAIL CORRIDOR' },
      ' after noticing counter-surveillance outside her Zurich flat. Dead-drop burst transmission scheduled for 04:00 Zulu.'
    ],
    intercepts: [
      '[01:12:30 Z] BURST-HF: "Ledger key copied. Two tails on Bahnhofstrasse. Advise."'
    ]
  },
  {
    id: 'BT-FILE-9902',
    code: 'INFRA // SKYNET-5D',
    title: 'SUBSEA CABLE TAP — FARICE-1',
    classification: 'TOP SECRET // UKUSA',
    status: 'OPERATIONAL',
    clearance: 'OMEGA-4',
    location: 'NORTH ATLANTIC / REYKJAVIK',
    nodeId: 'REK',
    dob: 'COMMISSIONED 2019',
    nationality: 'HM GOVERNMENT / MOD',
    handler: 'MENWITH-HILL RELAY COMMAND',
    threat: 'STRATEGIC ASSET',
    portraitSeed: 'farice',
    summary: [
      'Passive optical prism splitter installed on ',
      { redacted: 'FARICE-1 SEGMENT C (SCOTLAND–ICELAND)' },
      ' providing zero-latency raw mirror feeds to Blackthorne Core and Cheltenham.'
    ],
    intel: [
      'Unidentified autonomous underwater vehicle detected 1.4 nautical miles east of repeater ',
      { redacted: 'RPT-14 (61.42°N, 12.18°W)' },
      '. Royal Navy frigate HMS Somerset diverted under NATO exercise cover.'
    ],
    intercepts: [
      '[00:44:15 Z] HYDROPHONE-7: Low-frequency cavitation signature detected near Repeater 14.'
    ]
  }
];

export const AUDIO_TRANSCRIPT_LINES = [
  { ts: '03:11:04', speaker: 'VOICE-A', clean: 'Confirm the Canary Wharf drop is clear of Box 500 tails.', noisy: 'Confirm the [STATIC] drop is clear of [GARBLED] tails.' },
  { ts: '03:11:11', speaker: 'VOICE-B', clean: 'Confirmed. Sub-level B2 camera loop is running on a 40-second splice.', noisy: 'Confirmed. Sub-level [STATIC] loop is running on a [DROPOUT] splice.' },
  { ts: '03:11:19', speaker: 'VOICE-A', clean: 'Transfer the Whitehall cipher keys once Zurich clears the four-point-eight.', noisy: 'Transfer the [GARBLED] keys once Zurich clears the [STATIC].' },
  { ts: '03:11:28', speaker: 'VOICE-B', clean: 'Wait — receiving RF interference on 438.925. Someone is scraping the trunk.', noisy: 'Wait — receiving [STATIC] on 438.925. Someone is [GARBLED] trunk.' },
  { ts: '03:11:37', speaker: 'VOICE-A', clean: 'Burn the handset in sixty seconds. Move to Vauxhall Pier fallback.', noisy: 'Burn the [DROPOUT] sixty seconds. Move to [STATIC] fallback.' },
  { ts: '03:11:46', speaker: 'VOICE-B', clean: 'Copy. Package is armed and encrypted with Sokolov primary token.', noisy: 'Copy. Package is [STATIC] encrypted with [GARBLED] token.' }
];

export const MOVIE_MAGIC_COMMANDS = [
  'scan 194.84.22.14 --stealth --ports 22,443,8443',
  'trace moscow --hops 4 --mask-origin',
  'inject payload/bt-zero-day.bin --target 194.84.22.14 --bypass-waf',
  'decrypt /var/vault/ironclad_ledger.enc --cipher aes-256-gcm',
  'exfil --silent --dest whitehall-sub01:/mnt/strap3/ironclad.tar.gz',
  'intercept --freq 438.925 --lock-dmr --clean'
];
