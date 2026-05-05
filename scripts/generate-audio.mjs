#!/usr/bin/env node
/**
 * generate-audio.mjs
 *
 * Generates English + Kannada narration audio files for the 12 sections
 * using Microsoft Edge TTS (free, neural voices, no API key required).
 *
 * Output: public/audios/sectionXX-name-{en,kn}.mp3
 *
 * Usage:
 *   npm install -g edge-tts        # one-time
 *   node scripts/generate-audio.mjs
 *
 * Requires Node.js 18+ and internet access.
 */

import { spawn } from 'node:child_process'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PROJECT_ROOT = path.resolve(__dirname, '..')
const OUT_DIR = path.join(PROJECT_ROOT, 'public', 'audios')

// Voice picks — change if you'd prefer a different timbre.
const VOICE = {
  en: 'en-IN-NeerjaNeural',     // Warm Indian English voice
  kn: 'kn-IN-SapnaNeural',      // Kannada (India)
}

const SECTIONS = [
  {
    file: 'section01-welcome',
    en: "Welcome to a dairy farm — where every practice, every routine, and every decision comes together to produce safe, quality milk, every single day. Dairying is one of the most important agricultural enterprises in India, supporting the livelihoods of over 70 million rural households. It provides year-round employment, a steady daily income, and is a critical source of nutrition for millions across the country — making it the backbone of rural India's economy. India is the largest milk producer in the world — producing more than 239 million tonnes of milk every year, from more than 80 million small farming families. In this walkthrough, we will see exactly how a dairy farm works — step by step, activity by activity.",
    kn: "ಒಂದು ಹೈನುಗಾರಿಕೆ ಫಾರ್ಮ್‌ಗೆ ಸ್ವಾಗತ — ಇಲ್ಲಿನ ಪ್ರತಿ ಕ್ರಮ, ಪ್ರತಿ ದಿನಚರಿ ಮತ್ತು ಪ್ರತಿ ನಿರ್ಣಯವು ಪ್ರತಿದಿನ ಸುರಕ್ಷಿತ ಮತ್ತು ಗುಣಮಟ್ಟದ ಹಾಲನ್ನು ಉತ್ಪಾದಿಸಲು ಒಗ್ಗೂಡಿಸುತ್ತದೆ. ಭಾರತದಲ್ಲಿ ಎಪ್ಪತ್ತು ದಶಲಕ್ಷಕ್ಕೂ ಹೆಚ್ಚು ಗ್ರಾಮೀಣ ಕುಟುಂಬಗಳ ಜೀವನಾಧಾರವಾಗಿರುವ ಹೈನುಗಾರಿಕೆ, ಭಾರತ ಗ್ರಾಮೀಣ ಆರ್ಥಿಕತೆಯ ಬೆನ್ನೆಲುಬು. ಭಾರತ ವಿಶ್ವದ ಅತಿದೊಡ್ಡ ಹಾಲು ಉತ್ಪಾದಕ ರಾಷ್ಟ್ರ — ಎಂಬತ್ತು ದಶಲಕ್ಷ ಸಣ್ಣ ರೈತ ಕುಟುಂಬಗಳಿಂದ ವರ್ಷಕ್ಕೆ ಇನ್ನೂರ ಮೂವತ್ತೊಂಬತ್ತು ದಶಲಕ್ಷ ಟನ್‌ಗಿಂತ ಹೆಚ್ಚು ಹಾಲು ಉತ್ಪಾದಿಸಲಾಗುತ್ತದೆ. ಈ ಪ್ರವಾಸದಲ್ಲಿ, ಒಂದು ಹೈನುಗಾರಿಕೆ ಫಾರ್ಮ್ ಹೇಗೆ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ ಎಂಬುದನ್ನು ಹಂತ ಹಂತವಾಗಿ ನೋಡೋಣ.",
  },
  {
    file: 'section02-potassium',
    en: "Before we set foot inside the farm, we pass through the first line of biosecurity — the potassium permanganate footbath. Potassium permanganate, or K M N O 4, is a powerful oxidizing agent. This deep red solution kills bacteria and fungi on contact. Every worker and visitor steps through this trough before entering the cattle area — ensuring no pathogen is carried in on footwear. This single step plays a critical role in preventing diseases like Foot and Mouth Disease from spreading within the herd.",
    kn: "ಫಾರ್ಮ್‌ಗೆ ಕಾಲಿಡುವ ಮೊದಲು, ಜೈವಸುರಕ್ಷೆಯ ಮೊದಲ ಹಂತವಾದ ಪೊಟ್ಯಾಸಿಯಮ್ ಪರ್ಮಾಂಗನೇಟ್ ಪಾದಸ್ನಾನ ತೊಟ್ಟಿಯಲ್ಲಿ ನಾವು ಹಾದು ಹೋಗುತ್ತೇವೆ. ಪೊಟ್ಯಾಸಿಯಮ್ ಪರ್ಮಾಂಗನೇಟ್ — ಒಂದು ಶಕ್ತಿಯುತ ಆಕ್ಸಿಡೈಸಿಂಗ್ ಏಜೆಂಟ್. ಈ ಗಾಢ ಕೆಂಪು ದ್ರಾವಣ ಸಂಪರ್ಕದಲ್ಲಿ ಬ್ಯಾಕ್ಟೀರಿಯಾ ಮತ್ತು ಶಿಲೀಂಧ್ರಗಳನ್ನು ನಾಶಮಾಡುತ್ತದೆ. ಪ್ರತಿ ಕಾರ್ಮಿಕ ಮತ್ತು ಭೇಟಿ ನೀಡುವವರು ಈ ತೊಟ್ಟಿಯಲ್ಲಿ ಹಾದು ಹೋಗುವುದರಿಂದ ಪಾದರಕ್ಷೆಗಳ ಮೂಲಕ ಯಾವುದೇ ರೋಗಾಣು ಒಳಗೆ ಬರುವುದಿಲ್ಲ. ಫೂಟ್ ಆಂಡ್ ಮೌತ್ ಡಿಸೀಸ್‌ನಂತಹ ಕಾಯಿಲೆಗಳು ಹಿಂಡಿನೊಳಗೆ ಹರಡುವುದನ್ನು ತಡೆಯಲು ಈ ಒಂದು ಹಂತ ನಿರ್ಣಾಯಕ ಪಾತ್ರ ವಹಿಸುತ್ತದೆ.",
  },
  {
    file: 'section03-housing',
    en: "Look around — this is the main cattle housing area. A well-designed shed is the foundation of a healthy, productive dairy herd. The shed faces East to West — allowing natural cross-ventilation along its full length throughout the day. The two rows of cattle face outward with their tails meeting at a central dung channel — the tail-to-tail system — which keeps feeding and dunging areas clearly separated. The roof is maintained at 11 to 12 feet at the ridge so hot air can rise and escape; poor ventilation alone can reduce milk production by 10 to 25 percent. Look up — ceiling fans provide additional airflow during peak summer. The floor below is compressed soil and limestone — not concrete — soft, dry, and comfortable. Automatic brushes let cattle groom themselves freely, reducing skin infections and improving circulation. Each animal wears a leg tag developed using Israeli dairy technology that tracks its number, breed, calving history, and activity. The spiderwebs in the corners are deliberately left undisturbed — natural, chemical-free pest control. Fresh water is available at all times; a cow drinks 50 to 65 litres per day, and milk is 87 percent water. Limestone powder is spread on the floor regularly to absorb moisture and neutralise urine odour. The quarantine pen is set apart — any sick animal is isolated immediately and a veterinarian is called within 24 hours.",
    kn: "ಸುತ್ತಲೂ ನೋಡಿ — ಇದು ಮುಖ್ಯ ಜಾನುವಾರು ವಸತಿ ಪ್ರದೇಶ. ಸುಯೋಜಿತ ಶೆಡ್ ಆರೋಗ್ಯಕರ ಮತ್ತು ಉತ್ಪಾದಕ ಹೈನು ಹಿಂಡಿನ ಆಧಾರ. ಶೆಡ್ ಪೂರ್ವದಿಂದ ಪಶ್ಚಿಮಕ್ಕೆ ಮುಖ ಮಾಡಿದೆ — ದಿನವಿಡೀ ನೈಸರ್ಗಿಕ ಅಡ್ಡ-ಗಾಳಿಯಾಡುವಿಕೆಗೆ ಅವಕಾಶ ನೀಡುತ್ತದೆ. ಎರಡು ಸಾಲಿನ ಜಾನುವಾರುಗಳು ಹೊರಮುಖವಾಗಿ ನಿಂತು ಬಾಲಗಳು ಮಧ್ಯದ ಸಗಣಿ ಚಾನೆಲ್‌ನಲ್ಲಿ ಸೇರುತ್ತವೆ — ಇದನ್ನು ಬಾಲ-ಬಾಲ ವ್ಯವಸ್ಥೆ ಎನ್ನುತ್ತಾರೆ. ಮೇಲಿನ ಚಾವಣಿ ಹನ್ನೊಂದರಿಂದ ಹನ್ನೆರಡು ಅಡಿ ಎತ್ತರವಿದ್ದು ಬಿಸಿ ಗಾಳಿ ಮೇಲೆ ಏರಿ ಹೊರಹೋಗಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ. ಮೇಲೆ ನೋಡಿ — ಚಾವಣಿ ಫ್ಯಾನ್‌ಗಳು ಬೇಸಿಗೆಯಲ್ಲಿ ಹೆಚ್ಚುವರಿ ಗಾಳಿ ಸಂಚಾರ ಒದಗಿಸುತ್ತವೆ. ಕೆಳಗಿನ ನೆಲ ಸಂಕುಚಿತ ಮಣ್ಣು ಮತ್ತು ಸುಣ್ಣದ ಪುಡಿಯ ಮಿಶ್ರಣ — ಮೃದು, ಒಣ ಮತ್ತು ಆರಾಮದಾಯಕ. ಸ್ವಯಂಚಾಲಿತ ಬ್ರಶ್‌ಗಳು ಜಾನುವಾರುಗಳಿಗೆ ಸ್ವತಂತ್ರವಾಗಿ ತಮ್ಮನ್ನು ಶುಚಿಗೊಳಿಸಿಕೊಳ್ಳಲು ಅವಕಾಶ ನೀಡುತ್ತವೆ. ಪ್ರತಿ ಪ್ರಾಣಿ ಇಸ್ರೇಲಿ ಹೈನು ತಂತ್ರಜ್ಞಾನವನ್ನು ಬಳಸಿ ಅಭಿವೃದ್ಧಿಪಡಿಸಿದ ಕಾಲಿನ ಟ್ಯಾಗ್ ಧರಿಸುತ್ತದೆ. ಮೂಲೆಗಳಲ್ಲಿನ ಜೇಡರಬಲೆಗಳು ಉದ್ದೇಶಪೂರ್ವಕವಾಗಿ ಬಿಡಲಾಗುತ್ತವೆ — ನೈಸರ್ಗಿಕ, ರಾಸಾಯನಿಕ-ಮುಕ್ತ ಕೀಟ ನಿಯಂತ್ರಣ. ಯಾವಾಗಲೂ ತಾಜಾ ನೀರು ಲಭ್ಯ. ಕ್ವಾರಂಟೈನ್ ಪೆನ್ ಪ್ರತ್ಯೇಕವಾಗಿದೆ — ಯಾವುದೇ ಅಸ್ವಸ್ಥ ಪ್ರಾಣಿಯನ್ನು ತಕ್ಷಣ ಪ್ರತ್ಯೇಕಿಸಲಾಗುತ್ತದೆ ಮತ್ತು ಇಪ್ಪತ್ತನಾಲ್ಕು ಗಂಟೆಗಳೊಳಗೆ ಪಶುವೈದ್ಯರನ್ನು ಕರೆಯಲಾಗುತ್ತದೆ.",
  },
  {
    file: 'section04-breed',
    en: "India has a rich diversity of dairy cattle breeds — classified into indigenous and exotic varieties. Around 50 indigenous breeds and 5 major exotic breeds are recognised across the country. Choosing the right breed depends on your farm's location, climate, available fodder, and target market. The Holstein Friesian crossbred is the most common breed in Karnataka — bold black and white markings, 12 to 18 litres of milk per day with 3.5 to 4 percent fat — but it requires careful management and is sensitive to heat. The Jersey crossbred is smaller, with richer 4.5 to 5 percent fat — ideal for ghee and paneer; it tolerates heat better and is popular in Malnad and coastal Karnataka. The Gir is an indigenous Indian breed known for heat tolerance and A2 milk. The Red Sindhi is well-suited to low-input farming. HF-Sahiwal crossbreeds combine high yield with tropical adaptability — a practical choice for semi-arid regions. Whatever breed is kept, the ideal standard is one calf per year — achieved by ensuring the cow conceives within 60 to 90 days after calving, maintaining a calving interval of 12 to 13 months. A good dairy animal across all breeds has a wedge-shaped body wider at the hindquarters, a large well-attached udder with prominent milk veins, bright eyes, clean skin, and strong well-shaped legs.",
    kn: "ಭಾರತದಲ್ಲಿ ಹೈನುಗಾರಿಕೆ ತಳಿಗಳ ಶ್ರೀಮಂತ ವೈವಿಧ್ಯವಿದೆ — ದೇಶೀಯ ಮತ್ತು ವಿದೇಶಿ ತಳಿಗಳಾಗಿ ವರ್ಗೀಕರಿಸಲಾಗಿದೆ. ಸುಮಾರು ಐವತ್ತು ದೇಶೀಯ ತಳಿಗಳು ಮತ್ತು ಐದು ಪ್ರಮುಖ ವಿದೇಶಿ ತಳಿಗಳನ್ನು ಗುರುತಿಸಲಾಗಿದೆ. ಸರಿಯಾದ ತಳಿಯ ಆಯ್ಕೆ ಫಾರ್ಮ್‌ನ ಸ್ಥಳ, ಹವಾಮಾನ, ಲಭ್ಯ ಮೇವು ಮತ್ತು ಗುರಿ ಮಾರುಕಟ್ಟೆಯನ್ನು ಆಧರಿಸಿದೆ. ಹೋಲ್‌ಸ್ಟೀನ್ ಫ್ರೈಸಿಯನ್ ಕರ್ನಾಟಕದ ಅತ್ಯಂತ ಸಾಮಾನ್ಯ ತಳಿ — ದಿನಕ್ಕೆ ಹನ್ನೆರಡರಿಂದ ಹದಿನೆಂಟು ಲೀಟರ್ ಹಾಲು ನೀಡುತ್ತದೆ. ಜರ್ಸಿ ತಳಿ ಸಣ್ಣ ದೇಹ, ಶ್ರೀಮಂತ ಕೊಬ್ಬಿನಾಂಶ — ತುಪ್ಪ ಮತ್ತು ಪನೀರ್‌ಗೆ ಸೂಕ್ತ. ಗಿರ್ ಒಂದು ದೇಶೀಯ ಭಾರತೀಯ ತಳಿ. ಯಾವ ತಳಿಯಾದರೂ, ವರ್ಷಕ್ಕೆ ಒಂದು ಕರು ಆದರ್ಶ ಮಾನದಂಡ — ಕರು ಜನಿಸಿದ ಅರವತ್ತರಿಂದ ತೊಂಬತ್ತು ದಿನಗಳ ಒಳಗೆ ಮತ್ತೆ ಗರ್ಭಧಾರಣೆ.",
  },
  {
    file: 'section05-ploughing',
    en: "The floor of the cattle shed is ploughed regularly — a practice that surprises most visitors, but is essential to animal welfare. Before ploughing, the floor is compacted — layers of dung, urine salts, and crusted soil have built up. This hard surface causes discomfort and increases hoof problems. After ploughing, the floor is loose, fresh, and absorbent — providing cushioning underfoot and allowing urine to drain naturally. The process loosens the top 4 to 6 inches of compacted floor using a tractor-mounted cultivator. It removes impacted dung layers, breaks up urine salt deposits, and directly reduces hoof rot and lameness — two of the most common welfare issues in Indian dairy farms.",
    kn: "ಜಾನುವಾರು ಶೆಡ್‌ನ ನೆಲವನ್ನು ನಿಯಮಿತವಾಗಿ ಉಳುಮೆ ಮಾಡಲಾಗುತ್ತದೆ — ಇದು ಭೇಟಿ ನೀಡುವವರಿಗೆ ಆಶ್ಚರ್ಯವನ್ನುಂಟು ಮಾಡುತ್ತದೆ ಆದರೆ ಪ್ರಾಣಿ ಕಲ್ಯಾಣಕ್ಕೆ ಅಗತ್ಯ. ಉಳುಮೆಗೆ ಮುಂಚೆ ನೆಲ ಸಂಕುಚಿತವಾಗಿರುತ್ತದೆ — ಸಗಣಿ, ಮೂತ್ರದ ಲವಣಗಳು ಮತ್ತು ಕಠಿಣ ಮಣ್ಣಿನ ಪದರಗಳು. ಈ ಗಟ್ಟಿ ಮೇಲ್ಮೈ ಗೊರಸಿನ ಸಮಸ್ಯೆಗಳನ್ನು ಹೆಚ್ಚಿಸುತ್ತದೆ. ಉಳುಮೆಯ ನಂತರ ನೆಲ ಸಡಿಲ, ತಾಜಾ ಮತ್ತು ಹೀರಿಕೊಳ್ಳುವ — ಮೃದು ಮತ್ತು ಮೂತ್ರ ನೈಸರ್ಗಿಕವಾಗಿ ಬಸಿಯಲು ಅವಕಾಶ. ಟ್ರ್ಯಾಕ್ಟರ್ ಜೋಡಿಸಿದ ಕಲ್ಟಿವೇಟರ್ ಬಳಸಿ ಮೇಲಿನ ನಾಲ್ಕರಿಂದ ಆರು ಇಂಚುಗಳನ್ನು ಸಡಿಲಗೊಳಿಸಲಾಗುತ್ತದೆ — ಗೊರಸು ಕೊಳೆತ ಮತ್ತು ಲಂಗಡಿತನವನ್ನು ನೇರವಾಗಿ ಕಡಿಮೆ ಮಾಡುತ್ತದೆ.",
  },
  {
    file: 'section06-feeding',
    en: "Feeding directly determines how much milk an animal produces. The right feed in the right quantity maintains health, supports reproduction, and maximises milk yield. Each animal receives a Total Mixed Ration — a carefully measured combination of green fodder, dry fodder, and concentrate — delivered twice daily, at 6 in the morning and 4 in the afternoon. Green fodder — Hybrid Napier grass, Maize, Berseem, and Lucerne — is chopped into 2 to 3 centimetre pieces using a chaff cutter; a milking cow requires 25 to 35 kilograms per day. Fifty grams of mineral mixture is added daily; Himalayan rock salt blocks are provided free-choice for sodium and trace minerals. One kilogram of concentrate is given for every 2.5 to 3 litres of milk produced — the mix includes groundnut cake, maize grain, wheat bran, and mineral mixture. Every animal also receives a 2.5 kilogram maintenance ration regardless of yield. For pregnant cows, an additional 0.5 to 1 kilogram is added in the last six weeks before calving — a practice called steaming up. Dry fodder is also provided, with urea treatment improving the digestibility of low-quality straw. Modern silage technology — fermented green fodder sealed for the dry season — ensures consistent nutrition year-round.",
    kn: "ಆಹಾರ ನೇರವಾಗಿ ಪ್ರಾಣಿ ಎಷ್ಟು ಹಾಲು ಉತ್ಪಾದಿಸುತ್ತದೆ ಎಂಬುದನ್ನು ನಿರ್ಧರಿಸುತ್ತದೆ. ಸರಿಯಾದ ಪ್ರಮಾಣದ ಸರಿಯಾದ ಆಹಾರ ಆರೋಗ್ಯವನ್ನು ಕಾಪಾಡುತ್ತದೆ. ಪ್ರತಿ ಪ್ರಾಣಿಗೆ ಒಟ್ಟು ಮಿಶ್ರ ರೇಷನ್ — ಹಸಿರು ಮೇವು, ಒಣ ಮೇವು ಮತ್ತು ಸಾಂದ್ರೀಕೃತ ಆಹಾರ — ದಿನಕ್ಕೆ ಎರಡು ಬಾರಿ, ಬೆಳಿಗ್ಗೆ ಆರು ಮತ್ತು ಮಧ್ಯಾಹ್ನ ನಾಲ್ಕು ಗಂಟೆಗೆ ನೀಡಲಾಗುತ್ತದೆ. ಹಸಿರು ಮೇವು — ನೇಪಿಯರ್ ಹುಲ್ಲು, ಜೋಳ, ಬರ್ಸೀಮ್ ಮತ್ತು ಲೂಸರ್ನ್ — ಎರಡರಿಂದ ಮೂರು ಸೆಂಟಿಮೀಟರ್ ತುಂಡುಗಳಾಗಿ ಕತ್ತರಿಸಲಾಗುತ್ತದೆ. ಒಂದು ಹಾಲು ನೀಡುವ ಹಸುವಿಗೆ ದಿನಕ್ಕೆ ಇಪ್ಪತ್ತೈದರಿಂದ ಮೂವತ್ತೈದು ಕಿಲೋಗ್ರಾಂ ಬೇಕು. ಐವತ್ತು ಗ್ರಾಂ ಖನಿಜ ಮಿಶ್ರಣ ಮತ್ತು ಹಿಮಾಲಯನ್ ಕಲ್ಲುಪ್ಪು ಬ್ಲಾಕ್‌ಗಳನ್ನು ನೀಡಲಾಗುತ್ತದೆ. ಪ್ರತಿ ಎರಡೂವರೆಯಿಂದ ಮೂರು ಲೀಟರ್ ಹಾಲಿಗೆ ಒಂದು ಕಿಲೋಗ್ರಾಂ ಸಾಂದ್ರೀಕೃತ ಆಹಾರ ನೀಡಲಾಗುತ್ತದೆ.",
  },
  {
    file: 'section07-calffeeding',
    en: "Calving triggers milk production and produces a calf — an additional asset to the farm, either as a future milking animal or for sale. The moment the calf is born, three steps are carried out immediately. First — the airways are cleared of all fluid from the nostrils and mouth. Second — the navel cord is dipped in 7 percent iodine solution within 15 minutes of birth, sealing it against bacterial infection and preventing septicaemia. Third — colostrum is fed within the first two hours, at 10 to 12 percent of the calf's body weight. This thick yellow first milk carries antibodies the calf cannot produce on its own; the gut can absorb them only in the first 24 hours of life — making that first feeding absolutely irreplaceable. The calf is then kept in a separate pen for the first three months. Dehorning is done at one to two weeks. Deworming begins at two to three weeks and repeats every three months. Calf starter concentrate is introduced from week one, developing the rumen until full weaning from milk at eight weeks. Grazing begins gradually from three to four weeks, building the calf's capacity for roughage. As she grows into a heifer, balanced feed supports steady development — until her first calving, when she joins the milking herd.",
    kn: "ಕರು ಜನನ ಹಾಲಿನ ಉತ್ಪಾದನೆಯನ್ನು ಪ್ರಚೋದಿಸುತ್ತದೆ ಮತ್ತು ಒಂದು ಕರುವನ್ನು ನೀಡುತ್ತದೆ — ಫಾರ್ಮ್‌ಗೆ ಹೆಚ್ಚುವರಿ ಆಸ್ತಿ. ಕರು ಜನಿಸಿದ ಕ್ಷಣದಲ್ಲಿ ಮೂರು ಹಂತಗಳನ್ನು ತಕ್ಷಣ ನಡೆಸಲಾಗುತ್ತದೆ. ಮೊದಲು — ಮೂಗು ಮತ್ತು ಬಾಯಿಯಿಂದ ಎಲ್ಲಾ ದ್ರವವನ್ನು ತೆಗೆದುಹಾಕಲಾಗುತ್ತದೆ. ಎರಡನೆಯದು — ಹದಿನೈದು ನಿಮಿಷಗಳ ಒಳಗೆ ಹೊಕ್ಕುಳ ಬಳ್ಳಿಯನ್ನು ಶೇಕಡಾ ಏಳರಷ್ಟು ಅಯೋಡಿನ್ ದ್ರಾವಣದಲ್ಲಿ ಅದ್ದಲಾಗುತ್ತದೆ. ಮೂರನೆಯದು — ಮೊದಲ ಎರಡು ಗಂಟೆಗಳ ಒಳಗೆ ಕರುವಿನ ದೇಹದ ತೂಕದ ಶೇಕಡಾ ಹತ್ತರಿಂದ ಹನ್ನೆರಡು ರಷ್ಟು ಗಿಣ್ಣು ನೀಡಲಾಗುತ್ತದೆ. ಈ ಮೊದಲ ಹಾಲಿನಲ್ಲಿ ಕರು ಸ್ವತಃ ಉತ್ಪಾದಿಸಲಾಗದ ಪ್ರತಿಕಾಯಗಳಿವೆ — ಮೊದಲ ಇಪ್ಪತ್ತನಾಲ್ಕು ಗಂಟೆಗಳಲ್ಲಿ ಮಾತ್ರ ಕರುಳು ಅವುಗಳನ್ನು ಹೀರಿಕೊಳ್ಳುತ್ತದೆ. ಕರುವನ್ನು ಮೂರು ತಿಂಗಳವರೆಗೆ ಪ್ರತ್ಯೇಕ ಪೆನ್‌ನಲ್ಲಿ ಇರಿಸಲಾಗುತ್ತದೆ.",
  },
  {
    file: 'section08-milking',
    en: "This is the milking parlour — the heart of the dairy farm. Everything that happens on the farm ultimately leads to this moment. Scientific clean milk production begins with handwashing — both hands, with soap and clean water for a full twenty seconds. Each teat is then wiped with a warm wet cloth — one clean cloth per animal — stimulating milk let-down, then dried with a separate clean dry cloth. Before milking begins, the strip cup test is performed: the first two to three streams from each teat are stripped onto a dark cup. Healthy milk appears clean, white, and smooth. Clots, flakes, or watery milk indicate mastitis — that quarter is immediately kept out of the collection bucket. Once a week, the California Mastitis Test mixes milk with reagent in a paddle; if it gels, mastitis bacteria are present even before symptoms appear. Milking is carried out by hand, machine, or the Automatic Milking System. Of the hand methods, full hand milking is best — smooth, no teat injury. Most cows are milked twice daily; high-yielding cows three times — more frequent milking signals the body to produce more. Immediately after milking, each teat is dipped in 0.5 percent iodine or 0.3 percent chlorhexidine. The teat canal stays open for 30 minutes after milking; teat dipping seals it and reduces mastitis by 40 to 60 percent. Right after, fresh fodder is placed in the manger to keep the cow standing for at least 20 minutes. Milk is collected in stainless steel vessels — non-corrosive, easy to clean — and after every use rinsed cold, washed warm with detergent, rinsed again, and air-dried inverted.",
    kn: "ಇದು ಹಾಲು ಕರೆಯುವ ಪಾರ್ಲರ್ — ಹೈನುಗಾರಿಕೆ ಫಾರ್ಮ್‌ನ ಹೃದಯ. ಶುದ್ಧ ಹಾಲು ಉತ್ಪಾದನೆ ಎರಡೂ ಕೈಗಳನ್ನು ಸಾಬೂನು ಮತ್ತು ನೀರಿನಿಂದ ಇಪ್ಪತ್ತು ಸೆಕೆಂಡುಗಳ ಕಾಲ ತೊಳೆಯುವುದರಿಂದ ಪ್ರಾರಂಭವಾಗುತ್ತದೆ. ಪ್ರತಿ ಮೊಲೆಯನ್ನು ಬೆಚ್ಚಗಿನ ಒದ್ದೆ ಬಟ್ಟೆಯಿಂದ ಒರೆಸಲಾಗುತ್ತದೆ — ಪ್ರತಿ ಪ್ರಾಣಿಗೆ ಒಂದು ಶುದ್ಧ ಬಟ್ಟೆ. ಸ್ಟ್ರಿಪ್ ಕಪ್ ಪರೀಕ್ಷೆ — ಪ್ರತಿ ಮೊಲೆಯಿಂದ ಮೊದಲ ಎರಡರಿಂದ ಮೂರು ಧಾರೆಗಳನ್ನು ಗಾಢ ಕಪ್‌ಗೆ ಸ್ಟ್ರಿಪ್ ಮಾಡಲಾಗುತ್ತದೆ. ಆರೋಗ್ಯಕರ ಹಾಲು ಶುದ್ಧ, ಬಿಳಿ ಮತ್ತು ನಯವಾಗಿರುತ್ತದೆ. ಹೆಚ್ಚಿನ ಹಸುಗಳನ್ನು ದಿನಕ್ಕೆ ಎರಡು ಬಾರಿ ಕರೆಯಲಾಗುತ್ತದೆ. ಹಾಲು ಕರೆದ ತಕ್ಷಣ, ಪ್ರತಿ ಮೊಲೆಯನ್ನು ಶೇಕಡಾ ಶೂನ್ಯ ಪಾಯಿಂಟ್ ಐದರಷ್ಟು ಅಯೋಡಿನ್‌ನಲ್ಲಿ ಅದ್ದಲಾಗುತ್ತದೆ — ಮಾಸ್ಟಿಟಿಸ್ ಅನ್ನು ಶೇಕಡಾ ನಲವತ್ತರಿಂದ ಅರವತ್ತರಷ್ಟು ಕಡಿಮೆ ಮಾಡುತ್ತದೆ.",
  },
  {
    file: 'section09-scrapping',
    en: "After every milking session — morning and evening — the shed floor is scraped clean. This is one of the most important hygiene routines on a dairy farm. Workers use long-handled scrapers to push all dung from the lying areas into the central dung channel; the dung flows through the channel to the collection point. Efficient scrapping prevents the build-up of dung on the floor — the primary source of mastitis-causing bacteria, hoof infections, and fly breeding. It also keeps the floor dry and reduces ammonia levels in the shed, which would otherwise irritate the respiratory systems of both animals and workers if left unchecked.",
    kn: "ಪ್ರತಿ ಹಾಲು ಕರೆಯುವ ಸೆಷನ್‌ನ ನಂತರ — ಬೆಳಗ್ಗೆ ಮತ್ತು ಸಂಜೆ — ಶೆಡ್ ನೆಲವನ್ನು ಶುದ್ಧವಾಗಿ ಸ್ಕ್ರೇಪ್ ಮಾಡಲಾಗುತ್ತದೆ. ಇದು ಹೈನುಗಾರಿಕೆ ಫಾರ್ಮ್‌ನ ಅತ್ಯಂತ ಮುಖ್ಯ ಶುಚಿತ್ವ ದಿನಚರಿಗಳಲ್ಲಿ ಒಂದು. ಕಾರ್ಮಿಕರು ಉದ್ದನೆಯ ಹಿಡಿಕೆಯ ಸ್ಕ್ರೇಪರ್‌ಗಳನ್ನು ಬಳಸಿ ಎಲ್ಲಾ ಸಗಣಿಯನ್ನು ಮಲಗುವ ಪ್ರದೇಶಗಳಿಂದ ಮಧ್ಯದ ಸಗಣಿ ಚಾನೆಲ್‌ಗೆ ತಳ್ಳುತ್ತಾರೆ. ಪರಿಣಾಮಕಾರಿ ಸ್ಕ್ರ್ಯಾಪಿಂಗ್ ಸಗಣಿ ಶೇಖರಣೆಯನ್ನು ತಡೆಯುತ್ತದೆ — ಮಾಸ್ಟಿಟಿಸ್, ಗೊರಸಿನ ಸೋಂಕು ಮತ್ತು ನೊಣ ತಳಿಗಳ ಮುಖ್ಯ ಮೂಲ.",
  },
  {
    file: 'section10-slurry',
    en: "All the dung and wash water scraped from the shed flows here — into the slurry collection system. The slurry pit collects a mixture of dung, urine, and wash water from the entire shed. This is not waste — it is a resource. Slurry from a well-managed dairy farm is one of the most nutrient-rich organic fertilizers available, containing nitrogen, phosphorus, and potassium in plant-available forms. The collected slurry is either applied directly to farm fields — improving soil fertility and reducing chemical fertilizer costs — or diverted to a biogas plant, where it is digested anaerobically to generate cooking gas and electricity, with the digested slurry used as an even richer fertilizer. This closed-loop system — from animal waste back to farm productivity — reduces costs, cuts the carbon footprint, and generates additional income from biogas.",
    kn: "ಶೆಡ್‌ನಿಂದ ಸ್ಕ್ರ್ಯಾಪ್ ಮಾಡಿದ ಎಲ್ಲಾ ಸಗಣಿ ಮತ್ತು ತೊಳೆಯುವ ನೀರು ಇಲ್ಲಿಗೆ ಹರಿಯುತ್ತದೆ — ಸ್ಲರಿ ಸಂಗ್ರಹ ವ್ಯವಸ್ಥೆಗೆ. ಸ್ಲರಿ ಪಿಟ್ ಸಗಣಿ, ಮೂತ್ರ ಮತ್ತು ತೊಳೆಯುವ ನೀರಿನ ಮಿಶ್ರಣವನ್ನು ಸಂಗ್ರಹಿಸುತ್ತದೆ. ಇದು ತ್ಯಾಜ್ಯವಲ್ಲ — ಇದು ಒಂದು ಸಂಪನ್ಮೂಲ. ಸ್ಲರಿ ಲಭ್ಯ ಅತ್ಯಂತ ಪೌಷ್ಟಿಕ ಸಾವಯವ ಗೊಬ್ಬರಗಳಲ್ಲಿ ಒಂದು — ಸಾರಜನಕ, ರಂಜಕ ಮತ್ತು ಪೊಟ್ಯಾಸಿಯಮ್. ಸಂಗ್ರಹಿಸಿದ ಸ್ಲರಿಯನ್ನು ನೇರವಾಗಿ ಹೊಲಗಳಿಗೆ ಅನ್ವಯಿಸಲಾಗುತ್ತದೆ ಅಥವಾ ಬಯೋಗ್ಯಾಸ್ ಸ್ಥಾವರಕ್ಕೆ ಕಳುಹಿಸಲಾಗುತ್ತದೆ — ಅಡುಗೆ ಅನಿಲ ಮತ್ತು ವಿದ್ಯುತ್ ಉತ್ಪಾದಿಸಲು. ಈ ಮುಚ್ಚಿದ-ಲೂಪ್ ವ್ಯವಸ್ಥೆ ವೆಚ್ಚಗಳನ್ನು ಕಡಿಮೆ ಮಾಡುತ್ತದೆ ಮತ್ತು ಬಯೋಗ್ಯಾಸ್‌ನಿಂದ ಹೆಚ್ಚುವರಿ ಆದಾಯ ಸೃಷ್ಟಿಸುತ್ತದೆ.",
  },
  {
    file: 'section11-milkcollection',
    en: "This is the milk collection and chilling room — the final stage on the farm. Fresh milk arrives from the milking parlour at body temperature — around 37 degrees Celsius. Bacteria double roughly every 20 minutes at that temperature. The milk must be chilled to 4 degrees Celsius within two hours to halt bacterial growth and preserve freshness. This is done using the Bulk Milk Cooler — the large insulated tank you can see here — which rapidly brings the temperature down and holds it until collection. At the cooperative collection centre, milk is tested using an electronic analyser that measures fat percentage and SNF — Solids Not Fat. The alcohol test checks acidity. Any milk failing these tests is rejected. Farmers are paid for quality — so better feeding directly means better income. Milk is then pasteurised at 72 degrees Celsius for 15 seconds — destroying harmful bacteria while retaining nutrients. Packed and sold, it stays fresh for 48 to 72 hours when refrigerated. Milk can also become curd, butter, ghee, paneer, buttermilk, khoa, ice cream, cheese, condensed milk, and milk powder — each adding greater value and income beyond raw milk alone.",
    kn: "ಇದು ಹಾಲು ಸಂಗ್ರಹ ಮತ್ತು ತಣ್ಣಗೆ ಮಾಡುವ ಕೋಣೆ — ಫಾರ್ಮ್‌ನಲ್ಲಿನ ಅಂತಿಮ ಹಂತ. ತಾಜಾ ಹಾಲು ಶರೀರ ತಾಪಮಾನದಲ್ಲಿ ಬರುತ್ತದೆ — ಸುಮಾರು ಮೂವತ್ತೇಳು ಡಿಗ್ರಿ ಸೆಲ್ಸಿಯಸ್. ಆ ತಾಪಮಾನದಲ್ಲಿ ಬ್ಯಾಕ್ಟೀರಿಯಾ ಪ್ರತಿ ಇಪ್ಪತ್ತು ನಿಮಿಷಕ್ಕೆ ದ್ವಿಗುಣಗೊಳ್ಳುತ್ತದೆ. ಎರಡು ಗಂಟೆಗಳ ಒಳಗೆ ಹಾಲು ನಾಲ್ಕು ಡಿಗ್ರಿ ಸೆಲ್ಸಿಯಸ್‌ಗೆ ತಣ್ಣಗಾಗಬೇಕು. ಬಲ್ಕ್ ಮಿಲ್ಕ್ ಕೂಲರ್ ಬಳಸಿ ಇದನ್ನು ಮಾಡಲಾಗುತ್ತದೆ. ಸಹಕಾರಿ ಸಂಗ್ರಹಣಾ ಕೇಂದ್ರದಲ್ಲಿ, ಎಲೆಕ್ಟ್ರಾನಿಕ್ ಅನಾಲೈಸರ್ ಬಳಸಿ ಕೊಬ್ಬು ಮತ್ತು ಎಸ್ ಎನ್ ಎಫ್ ಅನ್ನು ಅಳೆಯಲಾಗುತ್ತದೆ. ಹಾಲನ್ನು ಎಪ್ಪತ್ತೆರಡು ಡಿಗ್ರಿಗಳಲ್ಲಿ ಹದಿನೈದು ಸೆಕೆಂಡುಗಳ ಕಾಲ ಪಾಶ್ಚರೀಕರಿಸಲಾಗುತ್ತದೆ. ಹಾಲು ಮೊಸರು, ಬೆಣ್ಣೆ, ತುಪ್ಪ, ಪನೀರ್, ಮಜ್ಜಿಗೆ, ಖೋವಾ, ಐಸ್ ಕ್ರೀಮ್ ಆಗಬಹುದು — ಪ್ರತಿಯೊಂದೂ ಹೆಚ್ಚಿನ ಮೌಲ್ಯ ಸೇರಿಸುತ್ತದೆ.",
  },
  {
    file: 'section12-outro',
    en: "Every step — from animal care on the farm, to cooperative collection and processing — forms one continuous chain. Good practices at the farm lead to safe, high-quality milk on the table, every day, in every season, year after year. Thank you for joining us on this walkthrough of a dairy farm.",
    kn: "ಪ್ರತಿ ಹಂತ — ಫಾರ್ಮ್‌ನಲ್ಲಿ ಪ್ರಾಣಿ ಆರೈಕೆಯಿಂದ, ಸಹಕಾರಿ ಸಂಗ್ರಹಣೆ ಮತ್ತು ಸಂಸ್ಕರಣೆಯವರೆಗೆ — ಒಂದು ನಿರಂತರ ಸರಪಳಿಯನ್ನು ರೂಪಿಸುತ್ತದೆ. ಫಾರ್ಮ್‌ನಲ್ಲಿನ ಉತ್ತಮ ಅಭ್ಯಾಸಗಳು ಪ್ರತಿ ದಿನ, ಪ್ರತಿ ಋತುವಿನಲ್ಲಿ, ವರ್ಷದಿಂದ ವರ್ಷಕ್ಕೆ ಸುರಕ್ಷಿತ ಮತ್ತು ಗುಣಮಟ್ಟದ ಹಾಲನ್ನು ಮೇಜಿನ ಮೇಲೆ ತರುತ್ತವೆ. ಹೈನುಗಾರಿಕೆ ಫಾರ್ಮ್‌ನ ಈ ಪ್ರವಾಸದಲ್ಲಿ ನಮ್ಮೊಂದಿಗೆ ಸೇರಿದ್ದಕ್ಕಾಗಿ ಧನ್ಯವಾದಗಳು.",
  },
]

function runEdgeTts(text, voice, outFile) {
  return new Promise((resolve, reject) => {
    const child = spawn('edge-tts', ['--voice', voice, '--text', text, '--write-media', outFile], {
      stdio: ['ignore', 'inherit', 'inherit'],
    })
    child.on('close', (code) => {
      if (code === 0) resolve()
      else reject(new Error(`edge-tts exited with code ${code}`))
    })
    child.on('error', reject)
  })
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true })
  console.log(`Output directory: ${OUT_DIR}`)
  console.log(`Voices: en=${VOICE.en}, kn=${VOICE.kn}\n`)

  for (const section of SECTIONS) {
    for (const lang of ['en', 'kn']) {
      const outFile = path.join(OUT_DIR, `${section.file}-${lang}.mp3`)
      const voice = VOICE[lang]
      const text = section[lang]
      process.stdout.write(`Generating ${section.file}-${lang}.mp3 (${voice})... `)
      try {
        await runEdgeTts(text, voice, outFile)
        console.log('OK')
      } catch (err) {
        console.error(`FAILED: ${err.message}`)
        process.exit(1)
      }
    }
  }

  console.log('\nAll 24 audio files generated successfully.')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
