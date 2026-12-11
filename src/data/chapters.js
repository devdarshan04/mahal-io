export const CHAPTERS = [
  {
    id: 'approach',
    index: '01',
    era: '1632 · THE ROYAL APPROACH',
    title: 'The Mirror of Paradise',
    subtitle: 'Charbagh Gardens & Reflecting Pool',
    description:
      'Commissioned by Emperor Shah Jahan for Mumtaz Mahal, the Taj Mahal rises at the end of a symmetrical Mughal garden. Its weathered Makrana marble shimmers in the lotus-filled reflecting channel, framed by cypress trees.',
    progress: 0.0,
    cameraPos: [0, 3.2, 134],
    lookAt: [0, 15.5, -10]
  },
  {
    id: 'hawz',
    index: '02',
    era: 'PARADISE GEOMETRY',
    title: 'Hawz-i-Kawthar',
    subtitle: 'The Raised Marble Lotus Tank',
    description:
      'At the exact crossroads of the four-part Charbagh sits the elevated marble tank symbolizing the heavenly Pool of Abundance. Fountains murmur beside carved marble benches overlooking the mausoleum.',
    progress: 0.14,
    cameraPos: [9.5, 4.0, 74],
    lookAt: [0, 18, -8]
  },
  {
    id: 'sandstone',
    index: '03',
    era: 'ARCHITECTURAL CONTRAST',
    title: 'Agra Red Sandstone & Mosque',
    subtitle: 'The Chameli Farsh Terrace',
    description:
      'Before ascending to pure white marble, the monument rests upon a vast red sandstone terrace flanked by twin masterpieces: the western Masjid (Mosque) and eastern Jawab, maintaining absolute bilateral symmetry.',
    progress: 0.29,
    cameraPos: [-56, 12, 46],
    lookAt: [-12, 14, -14]
  },
  {
    id: 'pishtaq',
    index: '04',
    era: 'PIETRA DURA & CALLIGRAPHY',
    title: 'The Monumental Pishtaq',
    subtitle: 'Grand Southern Iwan Arch',
    description:
      'Rising 33 meters high, the central pointed arch is inlaid with semi-precious carnelian, jasper, and lapis lazuli in delicate floral arabesques (parchin kari). Black marble calligraphy subtly enlarges upward to appear uniform from below.',
    progress: 0.44,
    cameraPos: [2.5, 14.2, 36],
    lookAt: [0, 20.5, -10]
  },
  {
    id: 'minaret',
    index: '05',
    era: 'OPTICAL MASTERY',
    title: 'The Four Minarets',
    subtitle: '40-Meter Towers Tilted Outward',
    description:
      'Each corner of the marble plinth anchors a three-tiered minaret crowned by an eight-columned chhatri. Built with an imperceptible outward lean, they protect the central dome should an earthquake ever strike.',
    progress: 0.58,
    cameraPos: [45, 22, 39],
    lookAt: [27.5, 24, 17.5]
  },
  {
    id: 'sanctum',
    index: '06',
    era: 'THE INNER SANCTUM',
    title: 'Carved Jali & Cenotaphs',
    subtitle: 'Octagonal Marble Chamber',
    description:
      'Behind delicate hand-carved marble jali lattice screens lies the octagonal chamber. Warm lantern light reveals the jewel-inlaid cenotaphs of Mumtaz Mahal at the center and Shah Jahan beside her.',
    progress: 0.72,
    cameraPos: [0, 8.2, 12.5],
    lookAt: [0, 7.6, -10]
  },
  {
    id: 'dome',
    index: '07',
    era: 'THE CROWN OF THE PALACE',
    title: 'Amrud Onion Dome & Kalasha',
    subtitle: 'Lotus Pedestal & Gilded Finial',
    description:
      'Perched atop a high cylindrical drum and encircled by four chhatri pavilions, the double-layered bulbous dome rises 73 meters above the gardens, culminating in an inverted lotus and gilded bronze crescent finial.',
    progress: 0.86,
    cameraPos: [-28, 43, 25],
    lookAt: [0, 42, -10]
  },
  {
    id: 'yamuna',
    index: '08',
    era: 'ETERNAL SILHOUETTE',
    title: 'Above the Yamuna River',
    subtitle: 'A Monument to Timeless Symmetry',
    description:
      'Anchored along the southern bank of the Yamuna River, the Taj Mahal shifts hue from blush pearl at dawn to crisp alabaster at noon and silver luminescence beneath the moonlight.',
    progress: 1.0,
    cameraPos: [62, 36, -70],
    lookAt: [0, 20, -4]
  }
];

export const HOTSPOTS = [
  {
    id: 'hs-dome',
    title: 'Great Onion Dome (Amrud)',
    subtitle: '35m Double-Shell Marble Dome',
    description:
      'Its double-shell construction elevates the outer skyline silhouette while keeping the interior vaulted ceiling intimately proportioned.',
    position: [0, 46, -10]
  },
  {
    id: 'hs-finial',
    title: 'Gilded Kalasha Finial',
    subtitle: 'Persian & Hindu Motifs',
    description:
      'Blending Islamic crescent imagery with the traditional Hindu kalasha water pot and lotus petals, towering 10 meters atop the dome.',
    position: [0, 60, -10]
  },
  {
    id: 'hs-pishtaq',
    title: 'Pishtaq & Pietra Dura',
    subtitle: 'Semi-Precious Stone Inlay',
    description:
      'Forty-three types of gemstones—including jade, turquoise, and carnelian—were hand-cut and set flush into carved Makrana marble recesses.',
    position: [0, 23.5, 9.5]
  },
  {
    id: 'hs-minaret',
    title: 'Corner Minaret',
    subtitle: 'Three Cantilevered Balconies',
    description:
      'Standing 40 meters tall with internal spiral staircases and subtle outward tilt for seismic protection of the tomb.',
    position: [27.5, 29, 17.5]
  },
  {
    id: 'hs-mosque',
    title: 'Western Mosque (Masjid)',
    subtitle: 'Agra Red Sandstone Sanctuary',
    description:
      'Built of warm red sandstone with inlaid white marble spandrels and three marble domes, facing Mecca to the west.',
    position: [-76, 18, -10]
  },
  {
    id: 'hs-pool',
    title: 'Al-Kawthar Reflecting Channel',
    subtitle: 'Mirror of the Mausoleum',
    description:
      'Fed by terracotta and copper conduits from the Yamuna River, adorned with carved marble fountain spouts and floating lotus blossoms.',
    position: [0, 1.2, 62]
  },
  {
    id: 'hs-sanctum',
    title: 'Inner Cenotaph Chamber',
    subtitle: 'Marble Jali & Twin Tombs',
    description:
      'Surrounded by a single-slab octagonal marble lattice screen inlaid with floral motifs; the actual graves rest in a quiet crypt below.',
    position: [0, 8.2, -10]
  }
];

export const ATMOSPHERES = {
  dawn: {
    id: 'dawn',
    label: 'Dawn',
    sublabel: 'Blush Mist',
    skyTop: '#2c365e',
    skyMid: '#946b89',
    skyHorizon: '#f2b89b',
    sunColor: '#ffd2b3',
    sunIntensity: 1.9,
    sunPos: [85, 24, 55],
    ambientColor: '#a698be',
    ambientIntensity: 0.72,
    hemiSky: '#c7a4c4',
    hemiGround: '#59473f',
    hemiIntensity: 0.65,
    fogColor: '#d9a99c',
    fogDensity: 0.0022,
    exposure: 1.04,
    starOpacity: 0.12,
    cloudColor: '#f5d2c4',
    cloudOpacity: 0.7,
    lanternIntensity: 2.2
  },
  golden: {
    id: 'golden',
    label: 'Golden Hour',
    sublabel: 'Amber Glow',
    skyTop: '#2f659c',
    skyMid: '#94869e',
    skyHorizon: '#f5b16c',
    sunColor: '#ffd194',
    sunIntensity: 2.8,
    sunPos: [-95, 36, 52],
    ambientColor: '#cbb4a2',
    ambientIntensity: 0.72,
    hemiSky: '#f2c18d',
    hemiGround: '#6b4f3b',
    hemiIntensity: 0.78,
    fogColor: '#e3ad7f',
    fogDensity: 0.0017,
    exposure: 1.06,
    starOpacity: 0.0,
    cloudColor: '#ffe3c4',
    cloudOpacity: 0.75,
    lanternIntensity: 1.8
  },
  noon: {
    id: 'noon',
    label: 'Daylight',
    sublabel: 'Azure Sky',
    skyTop: '#193d7a',
    skyMid: '#376cb3',
    skyHorizon: '#87b2e0',
    sunColor: '#fff9ed',
    sunIntensity: 3.15,
    sunPos: [-65, 92, 74],
    ambientColor: '#b7cce0',
    ambientIntensity: 0.68,
    hemiSky: '#8fc0f0',
    hemiGround: '#665b4e',
    hemiIntensity: 0.78,
    fogColor: '#9dc0e3',
    fogDensity: 0.0011,
    exposure: 0.98,
    starOpacity: 0.0,
    cloudColor: '#ffffff',
    cloudOpacity: 0.88,
    lanternIntensity: 0.75
  },
  night: {
    id: 'night',
    label: 'Moonlit Night',
    sublabel: 'Sharad Purnima',
    skyTop: '#050917',
    skyMid: '#0f1c38',
    skyHorizon: '#1d3258',
    sunColor: '#b9d1ff',
    sunIntensity: 1.45,
    sunPos: [-70, 68, 65],
    ambientColor: '#364b78',
    ambientIntensity: 0.58,
    hemiSky: '#435e94',
    hemiGround: '#1a1e2e',
    hemiIntensity: 0.52,
    fogColor: '#101d36',
    fogDensity: 0.002,
    exposure: 1.1,
    starOpacity: 0.95,
    cloudColor: '#3c5178',
    cloudOpacity: 0.25,
    lanternIntensity: 5.5
  }
};
