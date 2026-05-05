import { useEffect, useState } from 'react'

const ICONS = {
  vr: '🥽',
  desktop: '🖥️',
  bullet: '●',
  globe: '🌐',
  spec: '⚙️',
}

export default function LandingScreen({
  chapters,
  diagnostics,
  language,
  onLanguageChange,
  onEnterVR,
  onEnterDesktop,
}) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const t = window.setTimeout(() => setMounted(true), 30)
    return () => window.clearTimeout(t)
  }, [])

  const totalRuntime = '~16 min'
  const t = (en, kn) => (language === 'kn' ? kn : en)

  return (
    <div style={styles.root}>
      <div style={styles.bgGradient} />
      <div style={styles.bgGrid} />

      <div style={{ ...styles.shell, opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(12px)' }}>
        {/* Hero */}
        <header style={styles.hero}>
          <div style={styles.brand}>
            <div style={styles.brandMark}>RV</div>
            <div style={styles.brandLockup}>
              <div style={styles.brandLine}>{t('R V College of Engineering', 'ಆರ್ ವಿ ಎನ್ಜಿನಿಯರಿಂಗ್ ಕಾಲೇಜು')}</div>
              <div style={styles.brandSub}>Bengaluru</div>
            </div>
          </div>

          <div style={styles.langSwitch}>
            <button
              type="button"
              onClick={() => onLanguageChange?.('en')}
              style={{ ...styles.langBtn, ...(language === 'en' ? styles.langBtnActive : null) }}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange?.('kn')}
              style={{ ...styles.langBtn, ...(language === 'kn' ? styles.langBtnActive : null) }}
            >
              ಕನ್ನಡ
            </button>
          </div>
        </header>

        <main style={styles.main}>
          {/* Left: title + description + CTAs */}
          <section style={styles.left}>
            <span style={styles.tag}>360° IMMERSIVE TUTORIAL</span>
            <h1 style={styles.title}>
              {t('The Dairy Farm,', 'ಹೈನುಗಾರಿಕೆ ಫಾರ್ಮ್,')}<br />
              <span style={styles.titleAccent}>{t('Step by Step.', 'ಹಂತ ಹಂತವಾಗಿ.')}</span>
            </h1>
            <p style={styles.description}>
              {t(
                'A guided 360° walkthrough of an Indian dairy farm — from biosecurity at the gate, through housing, breed selection, feeding, milking, and cooperative collection. Twelve chapters, narrated in English and Kannada.',
                'ಭಾರತೀಯ ಹೈನುಗಾರಿಕೆ ಫಾರ್ಮ್‌ನ ಮಾರ್ಗದರ್ಶಿತ 360° ಪರ್ಯಟನೆ — ಬಯೋಸೆಕ್ಯುರಿಟಿಯಿಂದ ಆರಂಭಿಸಿ, ವಸತಿ, ತಳಿ ಆಯ್ಕೆ, ಆಹಾರ, ಹಾಲು ಕರೆಯುವಿಕೆ ಮತ್ತು ಸಹಕಾರಿ ಸಂಗ್ರಹಣೆಯವರೆಗೆ. ಹನ್ನೆರಡು ಅಧ್ಯಾಯಗಳು, ಇಂಗ್ಲಿಷ್ ಮತ್ತು ಕನ್ನಡದಲ್ಲಿ ನಿರೂಪಣೆ.',
              )}
            </p>

            <ul style={styles.statsRow}>
              <li style={styles.stat}>
                <span style={styles.statValue}>{chapters.length}</span>
                <span style={styles.statLabel}>{t('CHAPTERS', 'ಅಧ್ಯಾಯಗಳು')}</span>
              </li>
              <li style={styles.statDivider} aria-hidden />
              <li style={styles.stat}>
                <span style={styles.statValue}>{totalRuntime}</span>
                <span style={styles.statLabel}>{t('RUNTIME', 'ಅವಧಿ')}</span>
              </li>
              <li style={styles.statDivider} aria-hidden />
              <li style={styles.stat}>
                <span style={styles.statValue}>360°</span>
                <span style={styles.statLabel}>{t('STEREO', 'ಸ್ಟೀರಿಯೋ')}</span>
              </li>
            </ul>

            <div style={styles.btnRow}>
              <button
                type="button"
                style={{
                  ...styles.btnPrimary,
                  ...(diagnostics.canEnterVR ? null : styles.btnDisabled),
                }}
                onClick={onEnterVR}
                disabled={!diagnostics.canEnterVR}
              >
                <span style={styles.btnIcon}>{ICONS.vr}</span>
                {t('Enter VR', 'VR ಪ್ರಾರಂಭಿಸಿ')}
              </button>
              <button type="button" style={styles.btnSecondary} onClick={onEnterDesktop}>
                <span style={styles.btnIcon}>{ICONS.desktop}</span>
                {t('Watch on Screen', 'ಸ್ಕ್ರೀನ್‌ನಲ್ಲಿ ನೋಡಿ')}
              </button>
            </div>

            {diagnostics.messages.length > 0 && (
              <div style={styles.notes}>
                {diagnostics.messages.map((message, idx) => (
                  <div key={idx} style={styles.note}>
                    <span style={styles.noteDot}>{ICONS.bullet}</span>
                    <span>{message}</span>
                  </div>
                ))}
              </div>
            )}

            <p style={styles.footnote}>
              {t(
                'Best experienced on Meta Quest 3 / Quest 2 with the Meta Quest Browser. Headphones recommended.',
                'Meta Quest 3 / Quest 2 ಮತ್ತು Meta Quest Browser ನೊಂದಿಗೆ ಉತ್ತಮ ಅನುಭವ. ಹೆಡ್‌ಫೋನ್‌ಗಳನ್ನು ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ.',
              )}
            </p>
          </section>

          {/* Right: chapter list */}
          <aside style={styles.right}>
            <div style={styles.chapterCard}>
              <div style={styles.chapterCardHeader}>
                <span style={styles.chapterCardTitle}>{t('Chapter Guide', 'ಅಧ್ಯಾಯ ಪಟ್ಟಿ')}</span>
                <span style={styles.chapterCardCount}>
                  {String(chapters.length).padStart(2, '0')}
                </span>
              </div>
              <ol style={styles.chapterList}>
                {chapters.map((chapter, index) => (
                  <li key={chapter.id} style={styles.chapterItem}>
                    <span style={styles.chapterIndex}>{String(index + 1).padStart(2, '0')}</span>
                    <div style={styles.chapterText}>
                      <div style={styles.chapterTitle}>{chapter.title}</div>
                      <div style={styles.chapterSubtitle}>{chapter.subtitle}</div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </main>

        <footer style={styles.footer}>
          <span style={styles.footerText}>
            © R V College of Engineering, Bengaluru · Insta360 X4 Capture · React Three Fiber + WebXR
          </span>
        </footer>
      </div>
    </div>
  )
}

const styles = {
  root: {
    width: '100%',
    height: '100%',
    position: 'relative',
    overflow: 'hidden',
    fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif",
    color: '#f7fbff',
  },
  bgGradient: {
    position: 'absolute',
    inset: 0,
    background:
      'radial-gradient(ellipse at 20% 0%, rgba(245, 199, 126, 0.18) 0%, transparent 55%), radial-gradient(ellipse at 90% 90%, rgba(106, 122, 62, 0.25) 0%, transparent 50%), linear-gradient(180deg, #04060d 0%, #060912 50%, #04060d 100%)',
    zIndex: 0,
  },
  bgGrid: {
    position: 'absolute',
    inset: 0,
    backgroundImage:
      'linear-gradient(rgba(245,199,126,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(245,199,126,0.045) 1px, transparent 1px)',
    backgroundSize: '64px 64px',
    maskImage:
      'radial-gradient(ellipse at 50% 30%, rgba(0,0,0,0.7) 0%, transparent 70%)',
    WebkitMaskImage:
      'radial-gradient(ellipse at 50% 30%, rgba(0,0,0,0.7) 0%, transparent 70%)',
    zIndex: 1,
  },
  shell: {
    position: 'relative',
    zIndex: 2,
    width: '100%',
    height: '100%',
    maxWidth: 1240,
    margin: '0 auto',
    padding: '32px 40px',
    display: 'flex',
    flexDirection: 'column',
    transition: 'opacity 600ms ease-out, transform 600ms ease-out',
  },
  hero: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 28,
    borderBottom: '1px solid rgba(245, 199, 126, 0.12)',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
  },
  brandMark: {
    width: 44,
    height: 44,
    borderRadius: 12,
    background:
      'linear-gradient(135deg, rgba(245, 199, 126, 0.95) 0%, rgba(217, 154, 62, 0.85) 100%)',
    color: '#1a1408',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 800,
    fontSize: 16,
    letterSpacing: '0.04em',
    boxShadow: '0 8px 24px rgba(245, 199, 126, 0.18)',
  },
  brandLockup: { display: 'flex', flexDirection: 'column' },
  brandLine: { fontSize: 14, fontWeight: 600, letterSpacing: '0.02em' },
  brandSub: {
    fontSize: 11,
    color: '#9aa8c5',
    letterSpacing: '0.18em',
    textTransform: 'uppercase',
    marginTop: 2,
  },
  langSwitch: {
    display: 'flex',
    gap: 4,
    padding: 4,
    background: 'rgba(13, 22, 40, 0.5)',
    border: '1px solid rgba(245, 199, 126, 0.15)',
    borderRadius: 999,
  },
  langBtn: {
    border: 'none',
    background: 'transparent',
    color: '#c4b98f',
    padding: '6px 14px',
    fontSize: 12,
    letterSpacing: '0.06em',
    fontWeight: 600,
    borderRadius: 999,
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
  langBtnActive: {
    background: 'linear-gradient(135deg, #f5c77e 0%, #d99a3e 100%)',
    color: '#1a1408',
  },
  main: {
    flex: 1,
    display: 'grid',
    gridTemplateColumns: '1.15fr 1fr',
    gap: 56,
    alignItems: 'center',
    paddingTop: 36,
    paddingBottom: 24,
  },
  left: { display: 'flex', flexDirection: 'column' },
  tag: {
    alignSelf: 'flex-start',
    fontSize: 11,
    letterSpacing: '0.22em',
    fontWeight: 600,
    color: '#f5c77e',
    background: 'rgba(245, 199, 126, 0.1)',
    border: '1px solid rgba(245, 199, 126, 0.28)',
    padding: '6px 14px',
    borderRadius: 999,
    marginBottom: 22,
    fontFamily: '"JetBrains Mono", ui-monospace, monospace',
  },
  title: {
    fontSize: 60,
    fontWeight: 800,
    lineHeight: 1.04,
    margin: '0 0 18px',
    letterSpacing: '-0.02em',
  },
  titleAccent: {
    background: 'linear-gradient(135deg, #f5c77e 0%, #e8a838 60%, #d99a3e 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
  description: {
    fontSize: 16,
    lineHeight: 1.65,
    color: '#c4cce0',
    margin: '0 0 28px',
    maxWidth: 560,
  },
  statsRow: {
    listStyle: 'none',
    margin: '0 0 32px',
    padding: 0,
    display: 'flex',
    alignItems: 'center',
    gap: 20,
  },
  stat: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 700,
    color: '#f7fbff',
    fontFamily: '"JetBrains Mono", ui-monospace, monospace',
  },
  statLabel: {
    fontSize: 10,
    letterSpacing: '0.22em',
    color: '#7a8aa6',
    fontWeight: 600,
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    height: 32,
    background: 'rgba(245, 199, 126, 0.18)',
  },
  btnRow: {
    display: 'flex',
    gap: 12,
    marginBottom: 22,
  },
  btnPrimary: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 10,
    padding: '14px 26px',
    background: 'linear-gradient(135deg, #f5c77e 0%, #d99a3e 100%)',
    color: '#1a1408',
    border: 'none',
    borderRadius: 12,
    fontSize: 15,
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'inherit',
    letterSpacing: '0.02em',
    boxShadow: '0 14px 36px rgba(245, 199, 126, 0.25)',
    transition: 'transform 150ms ease, box-shadow 150ms ease',
  },
  btnSecondary: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 10,
    padding: '14px 26px',
    background: 'rgba(13, 22, 40, 0.55)',
    color: '#f7fbff',
    border: '1px solid rgba(245, 199, 126, 0.28)',
    borderRadius: 12,
    fontSize: 15,
    fontWeight: 600,
    cursor: 'pointer',
    fontFamily: 'inherit',
    letterSpacing: '0.02em',
    backdropFilter: 'blur(6px)',
  },
  btnIcon: { fontSize: 18, lineHeight: 1 },
  btnDisabled: {
    opacity: 0.4,
    cursor: 'not-allowed',
    boxShadow: 'none',
  },
  notes: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
    marginBottom: 14,
    maxWidth: 560,
  },
  note: {
    display: 'flex',
    gap: 10,
    alignItems: 'flex-start',
    padding: '10px 14px',
    background: 'rgba(113, 185, 255, 0.06)',
    border: '1px solid rgba(113, 185, 255, 0.18)',
    borderRadius: 10,
    fontSize: 12,
    color: '#bddfff',
    lineHeight: 1.55,
  },
  noteDot: {
    color: '#71b9ff',
    flexShrink: 0,
    fontSize: 8,
    marginTop: 6,
  },
  footnote: {
    margin: 0,
    fontSize: 12,
    color: '#7a8aa6',
    lineHeight: 1.6,
    maxWidth: 480,
  },
  right: {
    display: 'flex',
    alignItems: 'stretch',
    justifyContent: 'flex-end',
  },
  chapterCard: {
    width: '100%',
    maxWidth: 480,
    background: 'rgba(13, 22, 40, 0.55)',
    border: '1px solid rgba(245, 199, 126, 0.18)',
    borderRadius: 18,
    padding: '24px 22px',
    backdropFilter: 'blur(12px)',
    boxShadow: '0 30px 80px rgba(0, 0, 0, 0.45)',
  },
  chapterCardHeader: {
    display: 'flex',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingBottom: 12,
    borderBottom: '1px solid rgba(245, 199, 126, 0.12)',
    marginBottom: 6,
  },
  chapterCardTitle: {
    fontSize: 12,
    letterSpacing: '0.22em',
    fontWeight: 600,
    color: '#f5c77e',
    textTransform: 'uppercase',
  },
  chapterCardCount: {
    fontSize: 11,
    fontFamily: '"JetBrains Mono", ui-monospace, monospace',
    color: '#7a8aa6',
    letterSpacing: '0.1em',
  },
  chapterList: {
    listStyle: 'none',
    margin: 0,
    padding: 0,
    maxHeight: 380,
    overflowY: 'auto',
  },
  chapterItem: {
    display: 'flex',
    gap: 14,
    padding: '12px 4px',
    borderBottom: '1px solid rgba(245, 199, 126, 0.08)',
    alignItems: 'flex-start',
  },
  chapterIndex: {
    fontFamily: '"JetBrains Mono", ui-monospace, monospace',
    fontSize: 11,
    color: '#f5c77e',
    minWidth: 24,
    paddingTop: 3,
    fontWeight: 700,
    letterSpacing: '0.05em',
  },
  chapterText: { flex: 1 },
  chapterTitle: {
    fontSize: 14,
    fontWeight: 600,
    color: '#f7fbff',
    marginBottom: 2,
  },
  chapterSubtitle: {
    fontSize: 12,
    color: '#9aa8c5',
    lineHeight: 1.5,
  },
  footer: {
    paddingTop: 20,
    borderTop: '1px solid rgba(245, 199, 126, 0.08)',
    textAlign: 'center',
  },
  footerText: {
    fontSize: 11,
    color: '#5a6a88',
    letterSpacing: '0.16em',
    fontFamily: '"JetBrains Mono", ui-monospace, monospace',
  },
}
