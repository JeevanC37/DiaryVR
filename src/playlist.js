const MEDIA_BASE_URL = (import.meta.env.VITE_MEDIA_BASE_URL || '').replace(/\/$/, '')

function asset(path) {
  if (!MEDIA_BASE_URL || /^https?:\/\//i.test(path)) return path
  return `${MEDIA_BASE_URL}${path}`
}

function createSources(filename) {
  const dotIndex = filename.lastIndexOf('.')
  const name = dotIndex >= 0 ? filename.slice(0, dotIndex) : filename
  const extension = dotIndex >= 0 ? filename.slice(dotIndex) : '.mp4'

  return {
    high: asset(`/videos/${filename}`),
    smooth: asset(`/videos/quest/${name}-smooth${extension}`),
  }
}

export const VIDEO_QUALITY_OPTIONS = [
  {
    id: 'auto',
    label: 'Auto',
    description: 'Quest prefers smoother files when available.',
  },
  {
    id: 'high',
    label: 'High',
    description: 'Use the full-resolution chapter video.',
  },
  {
    id: 'smooth',
    label: 'Smooth',
    description: 'Use the smaller Quest-optimized encode.',
  },
]

/**
 * VIDEOS — 12-chapter dairy farm walkthrough.
 *
 * Each entry holds the section's primary 360 background, the WebVTT cue
 * track, narration audio, and a textual narration shown by the subtitle
 * panel. The VTT track drives in-section BG/OVERLAY switches via the
 * useVTTCues hook in VRScene.
 */
export const VIDEOS = [
  {
    id: 0,
    title: 'Welcome to the Dairy Farm',
    subtitle: 'Introduction & Overview',
    description:
      'A 360° welcome to the farm. Sets the scale of Indian dairy — 70 million households, 239 million tonnes a year — and previews the walkthrough.',
    sources: createSources('Welcome.mp4'),
    thumbnail: asset('/videos/thumb_01.jpg'),
    duration: null,
    vtt: asset('/vtt/section01-welcome.vtt'),
    audio: {
      en: asset('/audios/section01-welcome-en.mp3'),
      kn: asset('/audios/section01-welcome-kn.mp3'),
    },
    bgSequence: ['Welcome1.mp4', 'Welcome.mp4', 'Welcome360bg3.mp4'],
    overlays: [],
    narration: {
      en: 'Welcome to a dairy farm — where every practice, every routine, and every decision comes together to produce safe, quality milk, every single day. Dairying is one of the most important agricultural enterprises in India, supporting the livelihoods of over 70 million rural households. It provides year-round employment, a steady daily income, and is a critical source of nutrition for millions across the country — making it the backbone of rural India\'s economy. India is the largest milk producer in the world — producing more than 239 million tonnes of milk every year, from more than 80 million small farming families. In this walkthrough, we will see exactly how a dairy farm works — step by step, activity by activity.',
      kn: 'ಒಂದು ಹೈನುಗಾರಿಕೆ ಫಾರ್ಮ್‌ಗೆ ಸ್ವಾಗತ — ಇಲ್ಲಿನ ಪ್ರತಿ ಕ್ರಮ, ಪ್ರತಿ ದಿನಚರಿ ಮತ್ತು ಪ್ರತಿ ನಿರ್ಣಯವು ಪ್ರತಿದಿನ ಸುರಕ್ಷಿತ ಮತ್ತು ಗುಣಮಟ್ಟದ ಹಾಲನ್ನು ಉತ್ಪಾದಿಸಲು ಒಗ್ಗೂಡಿಸುತ್ತದೆ. ಭಾರತದಲ್ಲಿ 70 ದಶಲಕ್ಷಕ್ಕೂ ಹೆಚ್ಚು ಗ್ರಾಮೀಣ ಕುಟುಂಬಗಳ ಜೀವನಾಧಾರವಾಗಿರುವ ಹೈನುಗಾರಿಕೆ, ಭಾರತ ಗ್ರಾಮೀಣ ಆರ್ಥಿಕತೆಯ ಬೆನ್ನೆಲುಬು. ಭಾರತ ವಿಶ್ವದ ಅತಿದೊಡ್ಡ ಹಾಲು ಉತ್ಪಾದಕ ರಾಷ್ಟ್ರ — 80 ದಶಲಕ್ಷ ಸಣ್ಣ ರೈತ ಕುಟುಂಬಗಳಿಂದ ವರ್ಷಕ್ಕೆ 239 ದಶಲಕ್ಷ ಟನ್‌ಗೂ ಹೆಚ್ಚು ಹಾಲು ಉತ್ಪಾದಿಸಲಾಗುತ್ತದೆ. ಈ ಪ್ರವಾಸದಲ್ಲಿ, ಒಂದು ಹೈನುಗಾರಿಕೆ ಫಾರ್ಮ್ ಹೇಗೆ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ ಎಂಬುದನ್ನು ಹಂತ ಹಂತವಾಗಿ ನೋಡೋಣ.',
    },
  },
  {
    id: 1,
    title: 'Potassium Permanganate Footbath',
    subtitle: 'Biosecurity at the Entrance',
    description:
      'Before entering the cattle area, every worker and visitor steps through a deep red potassium permanganate footbath — the first line of biosecurity.',
    sources: createSources('PotassiumPermanganate.mp4'),
    thumbnail: asset('/videos/thumb_02.jpg'),
    duration: null,
    vtt: asset('/vtt/section02-potassium.vtt'),
    audio: {
      en: asset('/audios/section02-potassium-en.mp3'),
      kn: asset('/audios/section02-potassium-kn.mp3'),
    },
    bgSequence: ['PotassiumPermanganate.mp4'],
    overlays: [],
    narration: {
      en: 'Before we set foot inside the farm, we pass through the first line of biosecurity — the potassium permanganate footbath. Potassium permanganate — or KMnO₄ — is a powerful oxidizing agent. This deep red solution kills bacteria and fungi on contact. Every worker and visitor steps through this trough before entering the cattle area — ensuring no pathogen is carried in on footwear. This single step plays a critical role in preventing diseases like Foot and Mouth Disease from spreading within the herd.',
      kn: 'ಫಾರ್ಮ್‌ಗೆ ಕಾಲಿಡುವ ಮೊದಲು, ಜೈವಸುರಕ್ಷೆಯ ಮೊದಲ ಹಂತವಾದ ಪೊಟ್ಯಾಸಿಯಮ್ ಪರ್ಮಾಂಗನೇಟ್ ಪಾದಸ್ನಾನ ತೊಟ್ಟಿಯಲ್ಲಿ ನಾವು ಹಾದು ಹೋಗುತ್ತೇವೆ. ಪೊಟ್ಯಾಸಿಯಮ್ ಪರ್ಮಾಂಗನೇಟ್ — ಅಥವಾ KMnO₄ — ಒಂದು ಶಕ್ತಿಯುತ ಆಕ್ಸಿಡೈಸಿಂಗ್ ಏಜೆಂಟ್. ಈ ಗಾಢ ಕೆಂಪು ದ್ರಾವಣ ಸಂಪರ್ಕದಲ್ಲಿ ಬ್ಯಾಕ್ಟೀರಿಯಾ ಮತ್ತು ಶಿಲೀಂಧ್ರಗಳನ್ನು ನಾಶಮಾಡುತ್ತದೆ. ಪ್ರತಿ ಕಾರ್ಮಿಕ ಮತ್ತು ಭೇಟಿ ನೀಡುವವರು ಈ ತೊಟ್ಟಿಯಲ್ಲಿ ಹಾದು ಹೋಗುವುದರಿಂದ ಪಾದರಕ್ಷೆಗಳ ಮೂಲಕ ಯಾವುದೇ ರೋಗಾಣು ಒಳಗೆ ಬರುವುದಿಲ್ಲ. ಫೂಟ್ ಆಂಡ್ ಮೌತ್ ಡಿಸೀಸ್‌ನಂತಹ ಕಾಯಿಲೆಗಳು ಹಿಂಡಿನೊಳಗೆ ಹರಡುವುದನ್ನು ತಡೆಯಲು ಈ ಒಂದು ಹಂತ ನಿರ್ಣಾಯಕ ಪಾತ್ರ ವಹಿಸುತ್ತದೆ.',
    },
  },
  {
    id: 2,
    title: 'Cattle Housing',
    subtitle: 'Shed Design, Ventilation & Hygiene',
    description:
      'Tail-to-tail layout, East–West cross ventilation, soil-and-limestone floors, and the small details — automatic brushes, leg tags, water troughs, the quarantine pen — that keep the herd healthy.',
    sources: createSources('Ventilation1.mp4'),
    thumbnail: asset('/videos/thumb_03.jpg'),
    duration: null,
    vtt: asset('/vtt/section03-housing.vtt'),
    audio: {
      en: asset('/audios/section03-housing-en.mp3'),
      kn: asset('/audios/section03-housing-kn.mp3'),
    },
    bgSequence: [
      'Ventilation1.mp4',
      'Ventilation2.mp4',
      'Housing360bg.mp4',
      'fan360bg.mp4',
      'Housing360bg.mp4',
      'Quarantine360bg.jpg',
    ],
    overlays: [
      'Brushing.mp4',
      'IsraelTag.mp4',
      'SpiderWeb.mp4',
      'WaterSetup.mp4',
      'Limestone.jpg',
    ],
    narration: {
      en: 'Look around — this is the main cattle housing area. A well-designed shed is the foundation of a healthy, productive dairy herd. The shed faces East to West — allowing natural cross-ventilation along its full length throughout the day. The two rows of cattle face outward with their tails meeting at a central dung channel — the tail-to-tail system — which keeps feeding and dunging areas clearly separated. The roof is maintained at 11 to 12 feet at the ridge so hot air can rise and escape; poor ventilation alone can reduce milk production by 10 to 25 percent. Look up — ceiling fans provide additional airflow during peak summer. The floor below is compressed soil and limestone — not concrete — soft, dry, and comfortable. Automatic brushes let cattle groom themselves freely, reducing skin infections and improving circulation. Each animal wears a leg tag developed using Israeli dairy technology that tracks its number, breed, calving history, and activity. The spiderwebs in the corners are deliberately left undisturbed — natural, chemical-free pest control. Fresh water is available at all times; a cow drinks 50 to 65 litres per day, and milk is 87 percent water. Limestone powder is spread on the floor regularly to absorb moisture and neutralise urine odour. The quarantine pen is set apart — any sick animal is isolated immediately and a veterinarian is called within 24 hours.',
      kn: 'ಸುತ್ತಲೂ ನೋಡಿ — ಇದು ಮುಖ್ಯ ಜಾನುವಾರು ವಸತಿ ಪ್ರದೇಶ. ಸುಯೋಜಿತ ಶೆಡ್ ಆರೋಗ್ಯಕರ ಮತ್ತು ಉತ್ಪಾದಕ ಹೈನು ಹಿಂಡಿನ ಆಧಾರ. ಶೆಡ್ ಪೂರ್ವದಿಂದ ಪಶ್ಚಿಮಕ್ಕೆ ಮುಖ ಮಾಡಿದೆ — ದಿನವಿಡೀ ನೈಸರ್ಗಿಕ ಅಡ್ಡ-ಗಾಳಿಯಾಡುವಿಕೆಗೆ ಅವಕಾಶ ನೀಡುತ್ತದೆ. ಎರಡು ಸಾಲಿನ ಜಾನುವಾರುಗಳು ಹೊರಮುಖವಾಗಿ ನಿಂತು ಬಾಲಗಳು ಮಧ್ಯದ ಸಗಣಿ ಚಾನೆಲ್‌ನಲ್ಲಿ ಸೇರುತ್ತವೆ — ಇದನ್ನು ಬಾಲ-ಬಾಲ ವ್ಯವಸ್ಥೆ ಎನ್ನುತ್ತಾರೆ. ಮೇಲಿನ ಚಾವಣಿ 11 ರಿಂದ 12 ಅಡಿ ಎತ್ತರವಿದ್ದು ಬಿಸಿ ಗಾಳಿ ಮೇಲೆ ಏರಿ ಹೊರಹೋಗಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ; ಕಳಪೆ ಗಾಳಿಯಾಡುವಿಕೆ ಮಾತ್ರ ಹಾಲಿನ ಉತ್ಪಾದನೆಯನ್ನು 10 ರಿಂದ 25 ಪ್ರತಿಶತದಷ್ಟು ಕಡಿಮೆ ಮಾಡಬಹುದು. ಮೇಲೆ ನೋಡಿ — ಚಾವಣಿ ಫ್ಯಾನ್‌ಗಳು ಬೇಸಿಗೆಯಲ್ಲಿ ಹೆಚ್ಚುವರಿ ಗಾಳಿ ಸಂಚಾರ ಒದಗಿಸುತ್ತವೆ. ಕೆಳಗಿನ ನೆಲ ಸಂಕುಚಿತ ಮಣ್ಣು ಮತ್ತು ಸುಣ್ಣದ ಪುಡಿಯ ಮಿಶ್ರಣ — ಮೃದು, ಒಣ ಮತ್ತು ಆರಾಮದಾಯಕ. ಸ್ವಯಂಚಾಲಿತ ಬ್ರಶ್‌ಗಳು ಜಾನುವಾರುಗಳಿಗೆ ಸ್ವತಂತ್ರವಾಗಿ ತಮ್ಮನ್ನು ಶುಚಿಗೊಳಿಸಿಕೊಳ್ಳಲು ಅವಕಾಶ ನೀಡುತ್ತವೆ. ಪ್ರತಿ ಪ್ರಾಣಿ ಇಸ್ರೇಲಿ ಹೈನು ತಂತ್ರಜ್ಞಾನವನ್ನು ಬಳಸಿ ಅಭಿವೃದ್ಧಿಪಡಿಸಿದ ಕಾಲಿನ ಟ್ಯಾಗ್ ಧರಿಸುತ್ತದೆ. ಮೂಲೆಗಳಲ್ಲಿನ ಜೇಡರಬಲೆಗಳು ಉದ್ದೇಶಪೂರ್ವಕವಾಗಿ ಬಿಡಲಾಗುತ್ತವೆ — ನೈಸರ್ಗಿಕ, ರಾಸಾಯನಿಕ-ಮುಕ್ತ ಕೀಟ ನಿಯಂತ್ರಣ. ಯಾವಾಗಲೂ ತಾಜಾ ನೀರು ಲಭ್ಯ; ಒಂದು ಹಸು ದಿನಕ್ಕೆ 50 ರಿಂದ 65 ಲೀಟರ್ ಕುಡಿಯುತ್ತದೆ, ಮತ್ತು ಹಾಲು 87 ಪ್ರತಿಶತ ನೀರು. ಕ್ವಾರಂಟೈನ್ ಪೆನ್ ಪ್ರತ್ಯೇಕವಾಗಿದೆ — ಯಾವುದೇ ಅಸ್ವಸ್ಥ ಪ್ರಾಣಿಯನ್ನು ತಕ್ಷಣ ಪ್ರತ್ಯೇಕಿಸಲಾಗುತ್ತದೆ ಮತ್ತು 24 ಗಂಟೆಗಳೊಳಗೆ ಪಶುವೈದ್ಯರನ್ನು ಕರೆಯಲಾಗುತ್ತದೆ.',
    },
  },
  {
    id: 3,
    title: 'Breed Selection',
    subtitle: 'Indigenous & Exotic Dairy Breeds',
    description:
      'India has ~50 indigenous and 5 major exotic dairy breeds. This chapter walks through Holstein Friesian, Jersey, Gir, Red Sindhi, HF-Sahiwal crossbreeds — and the calving interval that defines herd productivity.',
    sources: createSources('Cattle360bg.mp4'),
    thumbnail: asset('/videos/thumb_04.jpg'),
    duration: null,
    vtt: asset('/vtt/section04-breed.vtt'),
    audio: {
      en: asset('/audios/section04-breed-en.mp3'),
      kn: asset('/audios/section04-breed-kn.mp3'),
    },
    bgSequence: ['Cattle360bg.mp4'],
    overlays: [
      'BreedSelection1.mp4',
      'BreedSelection2.mp4',
      'BreedSelection3.mp4',
      'BreedSelection4.mp4',
      'BreedSelection5.mp4',
      'BreedSelection6.mp4',
    ],
    narration: {
      en: 'India has a rich diversity of dairy cattle breeds — classified into indigenous and exotic varieties. Around 50 indigenous breeds and 5 major exotic breeds are recognised across the country. Choosing the right breed depends on your farm\'s location, climate, available fodder, and target market. The Holstein Friesian crossbred is the most common breed in Karnataka — bold black and white markings, 12 to 18 litres of milk per day with 3.5 to 4 percent fat — but it requires careful management and is sensitive to heat. The Jersey crossbred is smaller, with richer 4.5 to 5 percent fat — ideal for ghee and paneer; it tolerates heat better and is popular in Malnad and coastal Karnataka. The Gir is an indigenous Indian breed known for heat tolerance and A2 milk. The Red Sindhi is well-suited to low-input farming. HF-Sahiwal crossbreeds combine high yield with tropical adaptability — a practical choice for semi-arid regions. Whatever breed is kept, the ideal standard is one calf per year — achieved by ensuring the cow conceives within 60 to 90 days after calving, maintaining a calving interval of 12 to 13 months. A good dairy animal across all breeds has a wedge-shaped body wider at the hindquarters, a large well-attached udder with prominent milk veins, bright eyes, clean skin, and strong well-shaped legs.',
      kn: 'ಭಾರತದಲ್ಲಿ ಹೈನುಗಾರಿಕೆ ತಳಿಗಳ ಶ್ರೀಮಂತ ವೈವಿಧ್ಯವಿದೆ — ದೇಶೀಯ ಮತ್ತು ವಿದೇಶಿ ತಳಿಗಳಾಗಿ ವರ್ಗೀಕರಿಸಲಾಗಿದೆ. ಸುಮಾರು 50 ದೇಶೀಯ ತಳಿಗಳು ಮತ್ತು 5 ಪ್ರಮುಖ ವಿದೇಶಿ ತಳಿಗಳನ್ನು ಗುರುತಿಸಲಾಗಿದೆ. ಸರಿಯಾದ ತಳಿಯ ಆಯ್ಕೆ ಫಾರ್ಮ್‌ನ ಸ್ಥಳ, ಹವಾಮಾನ, ಲಭ್ಯ ಮೇವು ಮತ್ತು ಗುರಿ ಮಾರುಕಟ್ಟೆಯನ್ನು ಆಧರಿಸಿದೆ. ಹೋಲ್‌ಸ್ಟೀನ್ ಫ್ರೈಸಿಯನ್ ಕರ್ನಾಟಕದ ಅತ್ಯಂತ ಸಾಮಾನ್ಯ ತಳಿ — ದಿನಕ್ಕೆ 12 ರಿಂದ 18 ಲೀಟರ್ ಹಾಲು. ಜರ್ಸಿ ಸಣ್ಣ ದೇಹ, ಶ್ರೀಮಂತ 4.5 ರಿಂದ 5 ಪ್ರತಿಶತ ಕೊಬ್ಬು — ತುಪ್ಪ ಮತ್ತು ಪನೀರ್‌ಗೆ ಸೂಕ್ತ. ಗಿರ್ ಒಂದು ದೇಶೀಯ ಭಾರತೀಯ ತಳಿ. ಯಾವ ತಳಿಯಾದರೂ, ವರ್ಷಕ್ಕೆ ಒಂದು ಕರು ಆದರ್ಶ ಮಾನದಂಡ — ಕರು ಜನಿಸಿದ 60 ರಿಂದ 90 ದಿನಗಳ ಒಳಗೆ ಮತ್ತೆ ಗರ್ಭಧಾರಣೆ.',
    },
  },
  {
    id: 4,
    title: 'Ploughing the Shed Floor',
    subtitle: 'Loosening the Resting Surface',
    description:
      'Regular ploughing of the cattle shed floor — surprising at first, but essential. Loosens compacted dung and urine salts, prevents hoof rot, and gives a soft, absorbent resting surface.',
    sources: createSources('Ploughing.mp4'),
    thumbnail: asset('/videos/thumb_05.jpg'),
    duration: null,
    vtt: asset('/vtt/section05-ploughing.vtt'),
    audio: {
      en: asset('/audios/section05-plouging-en.mp3'),
      kn: asset('/audios/section05-plouging-kn.mp3'),
    },
    bgSequence: ['Ploughing360bg.mp4'],
    overlays: ['BeforePloughing.jpg', 'AfterPloughing.jpg'],
    narration: {
      en: 'The floor of the cattle shed is ploughed regularly — a practice that surprises most visitors, but is essential to animal welfare. Before ploughing, the floor is compacted — layers of dung, urine salts, and crusted soil have built up. This hard surface causes discomfort and increases hoof problems. After ploughing, the floor is loose, fresh, and absorbent — providing cushioning underfoot and allowing urine to drain naturally. The process loosens the top 4 to 6 inches of compacted floor using a tractor-mounted cultivator. It removes impacted dung layers, breaks up urine salt deposits, and directly reduces hoof rot and lameness — two of the most common welfare issues in Indian dairy farms.',
      kn: 'ಜಾನುವಾರು ಶೆಡ್‌ನ ನೆಲವನ್ನು ನಿಯಮಿತವಾಗಿ ಉಳುಮೆ ಮಾಡಲಾಗುತ್ತದೆ — ಇದು ಭೇಟಿ ನೀಡುವವರಿಗೆ ಆಶ್ಚರ್ಯವನ್ನುಂಟು ಮಾಡುತ್ತದೆ ಆದರೆ ಪ್ರಾಣಿ ಕಲ್ಯಾಣಕ್ಕೆ ಅಗತ್ಯ. ಉಳುಮೆಗೆ ಮುಂಚೆ ನೆಲ ಸಂಕುಚಿತವಾಗಿರುತ್ತದೆ — ಸಗಣಿ, ಮೂತ್ರದ ಲವಣಗಳು ಮತ್ತು ಕಠಿಣ ಮಣ್ಣಿನ ಪದರಗಳು. ಈ ಗಟ್ಟಿ ಮೇಲ್ಮೈ ಗೊರಸಿನ ಸಮಸ್ಯೆಗಳನ್ನು ಹೆಚ್ಚಿಸುತ್ತದೆ. ಉಳುಮೆಯ ನಂತರ ನೆಲ ಸಡಿಲ, ತಾಜಾ ಮತ್ತು ಹೀರಿಕೊಳ್ಳುವ — ಮೃದು ಮತ್ತು ಮೂತ್ರ ನೈಸರ್ಗಿಕವಾಗಿ ಬಸಿಯಲು ಅವಕಾಶ. ಟ್ರ್ಯಾಕ್ಟರ್ ಜೋಡಿಸಿದ ಕಲ್ಟಿವೇಟರ್ ಬಳಸಿ ಮೇಲಿನ 4 ರಿಂದ 6 ಇಂಚುಗಳನ್ನು ಸಡಿಲಗೊಳಿಸಲಾಗುತ್ತದೆ — ಗೊರಸು ಕೊಳೆತ ಮತ್ತು ಲಂಗಡಿತನವನ್ನು ನೇರವಾಗಿ ಕಡಿಮೆ ಮಾಡುತ್ತದೆ.',
    },
  },
  {
    id: 5,
    title: 'Cattle Feeding',
    subtitle: 'Total Mixed Ration & Mineral Supplementation',
    description:
      'Twice-daily feeding at 6 am and 4 pm with a measured TMR — green fodder, dry fodder, concentrate. Mineral mixture, Himalayan rock salt, steaming up before calving, and silage for the dry season.',
    sources: createSources('CattleFeeding1.mp4'),
    thumbnail: asset('/videos/thumb_06.jpg'),
    duration: null,
    vtt: asset('/vtt/section06-feeding.vtt'),
    audio: {
      en: asset('/audios/section06-feeding-en.mp3'),
      kn: asset('/audios/section06-feeding-kn.mp3'),
    },
    bgSequence: [
      'CattleFeeding1_360.mp4',
      'HimalayanRockSalt_360.mp4',
      'Feeder1_360bg.mp4',
    ],
    overlays: [
      'Feeder.mp4',
      'Mineralization.mp4',
      'MilkingFeeder.mp4',
      'Feeder1.mp4',
    ],
    narration: {
      en: 'Feeding directly determines how much milk an animal produces. The right feed in the right quantity maintains health, supports reproduction, and maximises milk yield. Each animal receives a Total Mixed Ration — a carefully measured combination of green fodder, dry fodder, and concentrate — delivered twice daily, at 6 in the morning and 4 in the afternoon. Green fodder — Hybrid Napier grass, Maize, Berseem, and Lucerne — is chopped into 2 to 3 centimetre pieces using a chaff cutter; a milking cow requires 25 to 35 kilograms per day. Fifty grams of mineral mixture is added daily; Himalayan rock salt blocks are provided free-choice for sodium and trace minerals. One kilogram of concentrate is given for every 2.5 to 3 litres of milk produced — the mix includes groundnut cake, maize grain, wheat bran, and mineral mixture. Every animal also receives a 2.5 kilogram maintenance ration regardless of yield. For pregnant cows, an additional 0.5 to 1 kilogram is added in the last six weeks before calving — a practice called steaming up. Dry fodder is also provided, with urea treatment improving the digestibility of low-quality straw. Modern silage technology — fermented green fodder sealed for the dry season — ensures consistent nutrition year-round.',
      kn: 'ಆಹಾರ ನೇರವಾಗಿ ಪ್ರಾಣಿ ಎಷ್ಟು ಹಾಲು ಉತ್ಪಾದಿಸುತ್ತದೆ ಎಂಬುದನ್ನು ನಿರ್ಧರಿಸುತ್ತದೆ. ಸರಿಯಾದ ಪ್ರಮಾಣದ ಸರಿಯಾದ ಆಹಾರ ಆರೋಗ್ಯವನ್ನು ಕಾಪಾಡುತ್ತದೆ. ಪ್ರತಿ ಪ್ರಾಣಿಗೆ ಒಟ್ಟು ಮಿಶ್ರ ರೇಷನ್ — ಹಸಿರು ಮೇವು, ಒಣ ಮೇವು ಮತ್ತು ಸಾಂದ್ರೀಕೃತ ಆಹಾರ — ದಿನಕ್ಕೆ ಎರಡು ಬಾರಿ, ಬೆಳಿಗ್ಗೆ 6 ಮತ್ತು ಮಧ್ಯಾಹ್ನ 4 ಗಂಟೆಗೆ ನೀಡಲಾಗುತ್ತದೆ. ಹಸಿರು ಮೇವು — ನೇಪಿಯರ್ ಹುಲ್ಲು, ಜೋಳ, ಬರ್ಸೀಮ್ ಮತ್ತು ಲೂಸರ್ನ್ — 2 ರಿಂದ 3 ಸೆಂಟಿಮೀಟರ್ ತುಂಡುಗಳಾಗಿ ಕತ್ತರಿಸಲಾಗುತ್ತದೆ; ಒಂದು ಹಾಲು ನೀಡುವ ಹಸುವಿಗೆ ದಿನಕ್ಕೆ 25 ರಿಂದ 35 ಕಿಲೋಗ್ರಾಂ ಬೇಕು. 50 ಗ್ರಾಂ ಖನಿಜ ಮಿಶ್ರಣ ಮತ್ತು ಹಿಮಾಲಯನ್ ಕಲ್ಲುಪ್ಪು ಬ್ಲಾಕ್‌ಗಳನ್ನು ನೀಡಲಾಗುತ್ತದೆ. ಪ್ರತಿ 2.5 ರಿಂದ 3 ಲೀಟರ್ ಹಾಲಿಗೆ ಒಂದು ಕಿಲೋಗ್ರಾಂ ಸಾಂದ್ರೀಕೃತ ಆಹಾರ ನೀಡಲಾಗುತ್ತದೆ.',
    },
  },
  {
    id: 6,
    title: 'Calf Feeding',
    subtitle: 'From Newborn to Heifer',
    description:
      'The first 24 hours are irreplaceable. Clearing airways, iodine on the navel, colostrum within two hours — then dehorning, deworming, calf starter, and gradual transition to roughage and pasture.',
    sources: createSources('CalfFeeding360bg.mp4'),
    thumbnail: asset('/videos/thumb_07.jpg'),
    duration: null,
    vtt: asset('/vtt/section07-calffeeding.vtt'),
    audio: {
      en: asset('/audios/section07-calffeeding-en.mp3'),
      kn: asset('/audios/section07-calffeeding-kn.mp3'),
    },
    bgSequence: ['CalfFeeding360.mp4'],
    overlays: [
      'CalfFeeding1.mp4',
      'CalfFeeding2.mp4',
      'CalfFeeding3.mp4',
      'CalfFeeding4.mp4',
    ],
    narration: {
      en: 'Calving triggers milk production and produces a calf — an additional asset to the farm, either as a future milking animal or for sale. The moment the calf is born, three steps are carried out immediately. First — the airways are cleared of all fluid from the nostrils and mouth. Second — the navel cord is dipped in 7 percent iodine solution within 15 minutes of birth, sealing it against bacterial infection and preventing septicaemia. Third — colostrum is fed within the first two hours, at 10 to 12 percent of the calf\'s body weight. This thick yellow first milk carries antibodies the calf cannot produce on its own; the gut can absorb them only in the first 24 hours of life — making that first feeding absolutely irreplaceable. The calf is then kept in a separate pen for the first three months. Dehorning is done at one to two weeks using caustic paste or hot iron. Deworming begins at two to three weeks and repeats every three months. Calf starter concentrate is introduced from week one, developing the rumen until full weaning from milk at eight weeks. Grazing begins gradually from three to four weeks, building the calf\'s capacity for roughage. As she grows into a heifer, balanced feed supports steady development — until her first calving, when she joins the milking herd.',
      kn: 'ಕರು ಜನನ ಹಾಲಿನ ಉತ್ಪಾದನೆಯನ್ನು ಪ್ರಚೋದಿಸುತ್ತದೆ ಮತ್ತು ಒಂದು ಕರುವನ್ನು ನೀಡುತ್ತದೆ — ಫಾರ್ಮ್‌ಗೆ ಹೆಚ್ಚುವರಿ ಆಸ್ತಿ. ಕರು ಜನಿಸಿದ ಕ್ಷಣದಲ್ಲಿ ಮೂರು ಹಂತಗಳನ್ನು ತಕ್ಷಣ ನಡೆಸಲಾಗುತ್ತದೆ. ಮೊದಲು — ಮೂಗು ಮತ್ತು ಬಾಯಿಯಿಂದ ಎಲ್ಲಾ ದ್ರವವನ್ನು ತೆಗೆದುಹಾಕಲಾಗುತ್ತದೆ. ಎರಡನೆಯದು — 15 ನಿಮಿಷಗಳ ಒಳಗೆ ಹೊಕ್ಕುಳ ಬಳ್ಳಿಯನ್ನು 7 ಪ್ರತಿಶತ ಅಯೋಡಿನ್ ದ್ರಾವಣದಲ್ಲಿ ಅದ್ದಲಾಗುತ್ತದೆ. ಮೂರನೆಯದು — ಮೊದಲ ಎರಡು ಗಂಟೆಗಳ ಒಳಗೆ ಕರುವಿನ ದೇಹದ ತೂಕದ 10 ರಿಂದ 12 ಪ್ರತಿಶತದಷ್ಟು ಗಿಣ್ಣು ನೀಡಲಾಗುತ್ತದೆ. ಈ ಮೊದಲ ಹಾಲಿನಲ್ಲಿ ಕರು ಸ್ವತಃ ಉತ್ಪಾದಿಸಲಾಗದ ಪ್ರತಿಕಾಯಗಳಿವೆ — ಮೊದಲ 24 ಗಂಟೆಗಳಲ್ಲಿ ಮಾತ್ರ ಕರುಳು ಅವುಗಳನ್ನು ಹೀರಿಕೊಳ್ಳುತ್ತದೆ. ಕರುವನ್ನು ಮೂರು ತಿಂಗಳವರೆಗೆ ಪ್ರತ್ಯೇಕ ಪೆನ್‌ನಲ್ಲಿ ಇರಿಸಲಾಗುತ್ತದೆ. ಕೋಡು ತೆಗೆಯುವಿಕೆ ಒಂದರಿಂದ ಎರಡು ವಾರಗಳಲ್ಲಿ. ಎಂಟು ವಾರಗಳಲ್ಲಿ ಪೂರ್ಣ ಹಾಲು ಬಿಡಿಸುವಿಕೆ.',
    },
  },
  {
    id: 7,
    title: 'Milking',
    subtitle: 'Clean Milk Production',
    description:
      'The heart of the dairy farm. Hand-washing, warm-cloth teat prep, the strip cup test, the California Mastitis Test, hand vs machine vs AMS, post-milking teat dip, and stainless-steel hygiene.',
    sources: createSources('Milking.mp4'),
    thumbnail: asset('/videos/thumb_08.jpg'),
    duration: null,
    vtt: asset('/vtt/section08-milking.vtt'),
    audio: {
      en: asset('/audios/section08-milking-en.mp3'),
      kn: asset('/audios/section08-milking-kn.mp3'),
    },
    bgSequence: ['Milking.mp4'],
    overlays: ['Milking1.mp4'],
    narration: {
      en: 'This is the milking parlour — the heart of the dairy farm. Everything that happens on the farm ultimately leads to this moment. Scientific clean milk production begins with handwashing — both hands, with soap and clean water for a full twenty seconds. Each teat is then wiped with a warm wet cloth — one clean cloth per animal — stimulating milk let-down, then dried with a separate clean dry cloth. Before milking begins, the strip cup test is performed: the first two to three streams from each teat are stripped onto a dark cup. Healthy milk appears clean, white, and smooth. Clots, flakes, or watery milk indicate mastitis — that quarter is immediately kept out of the collection bucket. Once a week, the California Mastitis Test mixes milk with reagent in a paddle; if it gels, mastitis bacteria are present even before symptoms appear. Milking is carried out by hand, machine, or the Automatic Milking System. Of the hand methods, full hand milking is best — smooth, no teat injury. Most cows are milked twice daily; high-yielding cows three times — more frequent milking signals the body to produce more. Immediately after milking, each teat is dipped in 0.5 percent iodine or 0.3 percent chlorhexidine. The teat canal stays open for 30 minutes after milking; teat dipping seals it and reduces mastitis by 40 to 60 percent. Right after, fresh fodder is placed in the manger to keep the cow standing for at least 20 minutes. Milk is collected in stainless steel vessels — non-corrosive, easy to clean — and after every use rinsed cold, washed warm with detergent, rinsed again, and air-dried inverted.',
      kn: 'ಇದು ಹಾಲು ಕರೆಯುವ ಪಾರ್ಲರ್ — ಹೈನುಗಾರಿಕೆ ಫಾರ್ಮ್‌ನ ಹೃದಯ. ಶುದ್ಧ ಹಾಲು ಉತ್ಪಾದನೆ ಎರಡೂ ಕೈಗಳನ್ನು ಸಾಬೂನು ಮತ್ತು ನೀರಿನಿಂದ 20 ಸೆಕೆಂಡುಗಳ ಕಾಲ ತೊಳೆಯುವುದರಿಂದ ಪ್ರಾರಂಭವಾಗುತ್ತದೆ. ಪ್ರತಿ ಮೊಲೆಯನ್ನು ಬೆಚ್ಚಗಿನ ಒದ್ದೆ ಬಟ್ಟೆಯಿಂದ ಒರೆಸಲಾಗುತ್ತದೆ — ಪ್ರತಿ ಪ್ರಾಣಿಗೆ ಒಂದು ಶುದ್ಧ ಬಟ್ಟೆ. ಸ್ಟ್ರಿಪ್ ಕಪ್ ಪರೀಕ್ಷೆ — ಪ್ರತಿ ಮೊಲೆಯಿಂದ ಮೊದಲ ಎರಡರಿಂದ ಮೂರು ಧಾರೆಗಳನ್ನು ಗಾಢ ಕಪ್‌ಗೆ ಸ್ಟ್ರಿಪ್ ಮಾಡಲಾಗುತ್ತದೆ. ಆರೋಗ್ಯಕರ ಹಾಲು ಶುದ್ಧ, ಬಿಳಿ ಮತ್ತು ನಯವಾಗಿರುತ್ತದೆ. ಹೆಚ್ಚಿನ ಹಸುಗಳನ್ನು ದಿನಕ್ಕೆ ಎರಡು ಬಾರಿ ಕರೆಯಲಾಗುತ್ತದೆ. ಹಾಲು ಕರೆದ ತಕ್ಷಣ, ಪ್ರತಿ ಮೊಲೆಯನ್ನು 0.5 ಪ್ರತಿಶತ ಅಯೋಡಿನ್‌ನಲ್ಲಿ ಅದ್ದಲಾಗುತ್ತದೆ — ಮಾಸ್ಟಿಟಿಸ್ ಅನ್ನು 40 ರಿಂದ 60 ಪ್ರತಿಶತ ಕಡಿಮೆ ಮಾಡುತ್ತದೆ.',
    },
  },
  {
    id: 8,
    title: 'Scrapping',
    subtitle: 'Daily Floor Cleaning',
    description:
      'After every milking session — morning and evening — workers scrape dung from the lying areas into the central dung channel, preventing mastitis bacteria, hoof infections, and ammonia build-up.',
    sources: createSources('Scrapping.mp4'),
    thumbnail: asset('/videos/thumb_09.jpg'),
    duration: null,
    vtt: asset('/vtt/section09-scrapping.vtt'),
    audio: {
      en: asset('/audios/section09-scrapping-en.mp3'),
      kn: asset('/audios/section09-scrapping-kn.mp3'),
    },
    bgSequence: ['Scrapping.mp4'],
    overlays: [],
    narration: {
      en: 'After every milking session — morning and evening — the shed floor is scraped clean. This is one of the most important hygiene routines on a dairy farm. Workers use long-handled scrapers to push all dung from the lying areas into the central dung channel; the dung flows through the channel to the collection point. Efficient scrapping prevents the build-up of dung on the floor — the primary source of mastitis-causing bacteria, hoof infections, and fly breeding. It also keeps the floor dry and reduces ammonia levels in the shed, which would otherwise irritate the respiratory systems of both animals and workers if left unchecked.',
      kn: 'ಪ್ರತಿ ಹಾಲು ಕರೆಯುವ ಸೆಷನ್‌ನ ನಂತರ — ಬೆಳಗ್ಗೆ ಮತ್ತು ಸಂಜೆ — ಶೆಡ್ ನೆಲವನ್ನು ಶುದ್ಧವಾಗಿ ಸ್ಕ್ರೇಪ್ ಮಾಡಲಾಗುತ್ತದೆ. ಇದು ಹೈನುಗಾರಿಕೆ ಫಾರ್ಮ್‌ನ ಅತ್ಯಂತ ಮುಖ್ಯ ಶುಚಿತ್ವ ದಿನಚರಿಗಳಲ್ಲಿ ಒಂದು. ಕಾರ್ಮಿಕರು ಉದ್ದನೆಯ ಹಿಡಿಕೆಯ ಸ್ಕ್ರೇಪರ್‌ಗಳನ್ನು ಬಳಸಿ ಎಲ್ಲಾ ಸಗಣಿಯನ್ನು ಮಲಗುವ ಪ್ರದೇಶಗಳಿಂದ ಮಧ್ಯದ ಸಗಣಿ ಚಾನೆಲ್‌ಗೆ ತಳ್ಳುತ್ತಾರೆ. ಪರಿಣಾಮಕಾರಿ ಸ್ಕ್ರ್ಯಾಪಿಂಗ್ ಸಗಣಿ ಶೇಖರಣೆಯನ್ನು ತಡೆಯುತ್ತದೆ — ಮಾಸ್ಟಿಟಿಸ್, ಗೊರಸಿನ ಸೋಂಕು ಮತ್ತು ನೊಣ ತಳಿಗಳ ಮುಖ್ಯ ಮೂಲ.',
    },
  },
  {
    id: 9,
    title: 'Slurry Collection',
    subtitle: 'Closed-Loop Waste to Resource',
    description:
      'Dung, urine and wash water flow into the slurry pit — not waste, but a resource. Applied to fields as organic fertilizer, or sent to a biogas plant for cooking gas and electricity.',
    sources: createSources('SlurryCollection.mp4'),
    thumbnail: asset('/videos/thumb_10.jpg'),
    duration: null,
    vtt: asset('/vtt/section10-slurry.vtt'),
    audio: {
      en: asset('/audios/section10-slurry-en.mp3'),
      kn: asset('/audios/section10-slurry-kn.mp3'),
    },
    bgSequence: ['SlurryCollection.mp4', 'Slurry.jpg'],
    overlays: ['Slurry1.mp4', 'Slurry2.mp4'],
    narration: {
      en: 'All the dung and wash water scraped from the shed flows here — into the slurry collection system. The slurry pit collects a mixture of dung, urine, and wash water from the entire shed. This is not waste — it is a resource. Slurry from a well-managed dairy farm is one of the most nutrient-rich organic fertilizers available, containing nitrogen, phosphorus, and potassium in plant-available forms. The collected slurry is either applied directly to farm fields — improving soil fertility and reducing chemical fertilizer costs — or diverted to a biogas plant, where it is digested anaerobically to generate cooking gas and electricity, with the digested slurry used as an even richer fertilizer. This closed-loop system — from animal waste back to farm productivity — reduces costs, cuts the carbon footprint, and generates additional income from biogas.',
      kn: 'ಶೆಡ್‌ನಿಂದ ಸ್ಕ್ರ್ಯಾಪ್ ಮಾಡಿದ ಎಲ್ಲಾ ಸಗಣಿ ಮತ್ತು ತೊಳೆಯುವ ನೀರು ಇಲ್ಲಿಗೆ ಹರಿಯುತ್ತದೆ — ಸ್ಲರಿ ಸಂಗ್ರಹ ವ್ಯವಸ್ಥೆಗೆ. ಸ್ಲರಿ ಪಿಟ್ ಸಗಣಿ, ಮೂತ್ರ ಮತ್ತು ತೊಳೆಯುವ ನೀರಿನ ಮಿಶ್ರಣವನ್ನು ಸಂಗ್ರಹಿಸುತ್ತದೆ. ಇದು ತ್ಯಾಜ್ಯವಲ್ಲ — ಇದು ಒಂದು ಸಂಪನ್ಮೂಲ. ಸ್ಲರಿ ಲಭ್ಯ ಅತ್ಯಂತ ಪೌಷ್ಟಿಕ ಸಾವಯವ ಗೊಬ್ಬರಗಳಲ್ಲಿ ಒಂದು — ಸಾರಜನಕ, ರಂಜಕ ಮತ್ತು ಪೊಟ್ಯಾಸಿಯಮ್. ಸಂಗ್ರಹಿಸಿದ ಸ್ಲರಿಯನ್ನು ನೇರವಾಗಿ ಹೊಲಗಳಿಗೆ ಅನ್ವಯಿಸಲಾಗುತ್ತದೆ ಅಥವಾ ಬಯೋಗ್ಯಾಸ್ ಸ್ಥಾವರಕ್ಕೆ ಕಳುಹಿಸಲಾಗುತ್ತದೆ — ಅಡುಗೆ ಅನಿಲ ಮತ್ತು ವಿದ್ಯುತ್ ಉತ್ಪಾದಿಸಲು. ಈ ಮುಚ್ಚಿದ-ಲೂಪ್ ವ್ಯವಸ್ಥೆ ವೆಚ್ಚಗಳನ್ನು ಕಡಿಮೆ ಮಾಡುತ್ತದೆ ಮತ್ತು ಬಯೋಗ್ಯಾಸ್‌ನಿಂದ ಹೆಚ್ಚುವರಿ ಆದಾಯ ಸೃಷ್ಟಿಸುತ್ತದೆ.',
    },
  },
  {
    id: 10,
    title: 'Milk Collection',
    subtitle: 'Chilling, Testing, Pasteurisation',
    description:
      'Fresh milk arrives at 37 °C. Within two hours it must reach 4 °C in the Bulk Milk Cooler. Then fat/SNF testing, alcohol test, pasteurisation at 72 °C — and onward to curd, butter, ghee, paneer, ice cream and more.',
    sources: createSources('Condenser.mp4'),
    thumbnail: asset('/videos/thumb_11.jpg'),
    duration: null,
    vtt: asset('/vtt/section11-milkcollection.vtt'),
    audio: {
      en: asset('/audios/section11-milkcollection-en.mp3'),
      kn: asset('/audios/section11-milkcollection-kn.mp3'),
    },
    bgSequence: ['Condenser_360.mp4', 'MilkCollection_360.mp4'],
    overlays: [],
    narration: {
      en: 'This is the milk collection and chilling room — the final stage on the farm. Fresh milk arrives from the milking parlour at body temperature — around 37 degrees Celsius. Bacteria double roughly every 20 minutes at that temperature. The milk must be chilled to 4 degrees Celsius within two hours to halt bacterial growth and preserve freshness. This is done using the Bulk Milk Cooler — the large insulated tank you can see here — which rapidly brings the temperature down and holds it until collection. At the cooperative collection centre, milk is tested using an electronic analyser that measures fat percentage and SNF — Solids Not Fat. The alcohol test checks acidity. Any milk failing these tests is rejected. Farmers are paid for quality — so better feeding directly means better income. Milk is then pasteurised at 72 degrees Celsius for 15 seconds — destroying harmful bacteria while retaining nutrients. Packed and sold, it stays fresh for 48 to 72 hours when refrigerated. Milk can also become curd, butter, ghee, paneer, buttermilk, khoa, ice cream, cheese, condensed milk, and milk powder — each adding greater value and income beyond raw milk alone.',
      kn: 'ಇದು ಹಾಲು ಸಂಗ್ರಹ ಮತ್ತು ತಣ್ಣಗೆ ಮಾಡುವ ಕೋಣೆ — ಫಾರ್ಮ್‌ನಲ್ಲಿನ ಅಂತಿಮ ಹಂತ. ತಾಜಾ ಹಾಲು ಶರೀರ ತಾಪಮಾನದಲ್ಲಿ ಬರುತ್ತದೆ — ಸುಮಾರು 37 ಡಿಗ್ರಿ ಸೆಲ್ಸಿಯಸ್. ಆ ತಾಪಮಾನದಲ್ಲಿ ಬ್ಯಾಕ್ಟೀರಿಯಾ ಪ್ರತಿ 20 ನಿಮಿಷಕ್ಕೆ ದ್ವಿಗುಣಗೊಳ್ಳುತ್ತದೆ. ಎರಡು ಗಂಟೆಗಳ ಒಳಗೆ ಹಾಲು 4 ಡಿಗ್ರಿ ಸೆಲ್ಸಿಯಸ್‌ಗೆ ತಣ್ಣಗಾಗಬೇಕು. ಬಲ್ಕ್ ಮಿಲ್ಕ್ ಕೂಲರ್ ಬಳಸಿ ಇದನ್ನು ಮಾಡಲಾಗುತ್ತದೆ. ಸಹಕಾರಿ ಸಂಗ್ರಹಣಾ ಕೇಂದ್ರದಲ್ಲಿ, ಎಲೆಕ್ಟ್ರಾನಿಕ್ ಅನಾಲೈಸರ್ ಬಳಸಿ ಕೊಬ್ಬು ಮತ್ತು SNF ಅನ್ನು ಅಳೆಯಲಾಗುತ್ತದೆ. ಆಲ್ಕೋಹಾಲ್ ಪರೀಕ್ಷೆ ಆಮ್ಲೀಯತೆಯನ್ನು ಪರಿಶೀಲಿಸುತ್ತದೆ. ಹಾಲನ್ನು 72 ಡಿಗ್ರಿಗಳಲ್ಲಿ 15 ಸೆಕೆಂಡುಗಳ ಕಾಲ ಪಾಶ್ಚರೀಕರಿಸಲಾಗುತ್ತದೆ. ಹಾಲು ಮೊಸರು, ಬೆಣ್ಣೆ, ತುಪ್ಪ, ಪನೀರ್, ಮಜ್ಜಿಗೆ, ಖೋವಾ, ಐಸ್ ಕ್ರೀಮ್ ಆಗಬಹುದು — ಪ್ರತಿಯೊಂದೂ ಹೆಚ್ಚಿನ ಮೌಲ್ಯ ಸೇರಿಸುತ್ತದೆ.',
    },
  },
  {
    id: 11,
    title: 'Closing',
    subtitle: 'From Farm to Table',
    description:
      'The full chain — animal care, cooperative collection, processing — comes together. Good practices on the farm produce safe, high-quality milk every day, in every season.',
    sources: createSources('EndVideo.mp4'),
    thumbnail: asset('/videos/thumb_12.jpg'),
    duration: null,
    vtt: asset('/vtt/section12-outro.vtt'),
    audio: {
      en: asset('/audios/section12-outro-en.mp3'),
      kn: asset('/audios/section12-outro-kn.mp3'),
    },
    bgSequence: ['EndVideo.mp4'],
    overlays: [],
    narration: {
      en: 'Every step — from animal care on the farm, to cooperative collection and processing — forms one continuous chain. Good practices at the farm lead to safe, high-quality milk on the table, every day, in every season, year after year. Thank you for joining us on this walkthrough of a dairy farm.',
      kn: 'ಪ್ರತಿ ಹಂತ — ಫಾರ್ಮ್‌ನಲ್ಲಿ ಪ್ರಾಣಿ ಆರೈಕೆಯಿಂದ, ಸಹಕಾರಿ ಸಂಗ್ರಹಣೆ ಮತ್ತು ಸಂಸ್ಕರಣೆಯವರೆಗೆ — ಒಂದು ನಿರಂತರ ಸರಪಳಿಯನ್ನು ರೂಪಿಸುತ್ತದೆ. ಫಾರ್ಮ್‌ನಲ್ಲಿನ ಉತ್ತಮ ಅಭ್ಯಾಸಗಳು ಪ್ರತಿ ದಿನ, ಪ್ರತಿ ಋತುವಿನಲ್ಲಿ, ವರ್ಷದಿಂದ ವರ್ಷಕ್ಕೆ ಸುರಕ್ಷಿತ ಮತ್ತು ಗುಣಮಟ್ಟದ ಹಾಲನ್ನು ಮೇಜಿನ ಮೇಲೆ ತರುತ್ತವೆ. ಹೈನುಗಾರಿಕೆ ಫಾರ್ಮ್‌ನ ಈ ಪ್ರವಾಸದಲ್ಲಿ ನಮ್ಮೊಂದಿಗೆ ಸೇರಿದ್ದಕ್ಕಾಗಿ ಧನ್ಯವಾದಗಳು.',
    },
  },
]
