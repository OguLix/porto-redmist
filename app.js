import { REDMIST_DATA } from './data.js?v=2'
import { RedmistAudioEngine } from './audio.js?v=2'

const $ = (selector, root = document) => root.querySelector(selector)
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector))

const state = {
  carouselIndex: 0,
  galleryFilter: 'all',
  lightboxList: [...REDMIST_DATA.gallery],
  lightboxIndex: 0,
  selectedSizes: Object.fromEntries(
    REDMIST_DATA.merch.map((item) => [item.id, item.defaultSize || item.sizes[0]]),
  ),
  audioStarted: false,
  toastTimer: null,
}

/* ==========================================================================
   Shared Utilities
   ========================================================================== */

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function formatTime(seconds) {
  const safe = Math.max(0, Math.floor(seconds || 0))
  const mins = Math.floor(safe / 60)
  const secs = safe % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

function buildWhatsAppUrl(text) {
  const phone = REDMIST_DATA.contact.whatsappNumber.replace(/[^\d]/g, '')
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`
}

function showToast(message) {
  const toast = $('#toast')
  if (!toast) return
  toast.textContent = message
  toast.hidden = false
  if (state.toastTimer) window.clearTimeout(state.toastTimer)
  state.toastTimer = window.setTimeout(() => {
    toast.hidden = true
  }, 2800)
}

async function copyText(text, successMessage) {
  try {
    await navigator.clipboard.writeText(text)
    showToast(successMessage)
  } catch {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand('copy')
    textarea.remove()
    showToast(successMessage)
  }
}

/* ==========================================================================
   Live Tasikmalaya WIB Clock in Header
   ========================================================================== */

function startTasikClock() {
  const el = $('#tasik-clock')
  if (!el) return

  const update = () => {
    try {
      const now = new Date()
      const formatted = new Intl.DateTimeFormat('id-ID', {
        timeZone: 'Asia/Jakarta',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(now)
      el.textContent = `${formatted.replace('.', ':')} WIB`
      el.setAttribute('datetime', now.toISOString())
    } catch {
      el.textContent = 'WIB'
    }
  }

  update()
  window.setInterval(update, 15000)
}

/* ==========================================================================
   Persistent Audio Engine + Mini Deck Sync
   ========================================================================== */

let audioUiSync = null

const audioEngine = new RedmistAudioEngine(REDMIST_DATA.miniAlbum.tracks, (playerState) => {
  if (playerState.isPlaying) {
    state.audioStarted = true
  }

  if (typeof audioUiSync === 'function') {
    audioUiSync(playerState)
  }

  const miniDeck = $('#mini-deck')
  const onAlbumSpread = window.location.hash === '#work/mini-album'
  if (miniDeck) {
    miniDeck.hidden = !state.audioStarted || onAlbumSpread
    $('#mini-deck-num').textContent = playerState.track.number
    $('#mini-deck-title').textContent = playerState.track.title
    $('#mini-deck-time').textContent = `${formatTime(playerState.currentTime)} / ${formatTime(
      playerState.duration,
    )}`
    $('#mini-deck-toggle').textContent = playerState.isPlaying ? 'Jeda' : 'Putar'
  }
})

function initMiniDeckControls() {
  const toggleBtn = $('#mini-deck-toggle')
  const closeBtn = $('#mini-deck-close')

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => audioEngine.togglePlay())
  }
  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      audioEngine.pause()
      state.audioStarted = false
      const miniDeck = $('#mini-deck')
      if (miniDeck) miniDeck.hidden = true
    })
  }
}

/* ==========================================================================
   Native Fullscreen Lightbox (<dialog>)
   ========================================================================== */

function initLightbox() {
  const dialog = $('#photo-dialog')
  const img = $('#dialog-img')
  const count = $('#dialog-count')
  const title = $('#dialog-title')
  const meta = $('#dialog-meta')
  const closeBtn = $('#dialog-close')
  const prevBtn = $('#dialog-prev')
  const nextBtn = $('#dialog-next')

  const renderFrame = () => {
    const list = state.lightboxList
    if (!list.length) return
    const item = list[state.lightboxIndex]
    img.src = item.image
    img.alt = item.title
    count.textContent = `${String(state.lightboxIndex + 1).padStart(2, '0')} / ${String(
      list.length,
    ).padStart(2, '0')}`
    title.textContent = `${item.code ? `${item.code} · ` : ''}${item.title}`
    meta.textContent = `${item.categoryLabel} — ${item.location} · ${item.caption}`
  }

  const close = () => {
    if (dialog.open && typeof dialog.close === 'function') {
      dialog.close()
    } else {
      dialog.removeAttribute('open')
    }
  }

  const step = (delta) => {
    const total = state.lightboxList.length
    if (!total) return
    state.lightboxIndex = (state.lightboxIndex + delta + total) % total
    renderFrame()
  }

  closeBtn.addEventListener('click', close)
  prevBtn.addEventListener('click', () => step(-1))
  nextBtn.addEventListener('click', () => step(1))

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) close()
  })

  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      step(-1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      step(1)
    }
  })

  return {
    open(list, index) {
      state.lightboxList = list
      state.lightboxIndex = index
      renderFrame()
      if (typeof dialog.showModal === 'function') {
        dialog.showModal()
      } else {
        dialog.setAttribute('open', '')
      }
      closeBtn.focus()
    },
  }
}

let lightbox = null

/* ==========================================================================
   VIEW 1: FULL-SCREEN WORK CAROUSEL (#work)
   ========================================================================== */

function renderWorkCarousel(main) {
  const slides = REDMIST_DATA.showcase
  const current = slides[state.carouselIndex]

  main.innerHTML = `
    <section class="carousel-stage" aria-label="Showcase utama Band Redmist">
      <div class="carousel-viewport">
        <div class="slide-backdrop" id="slide-backdrop">
          <img id="slide-img" src="${escapeHtml(current.image)}" alt="${escapeHtml(current.imageAlt)}" referrerpolicy="no-referrer" />
          <div class="slide-scrim" aria-hidden="true"></div>
        </div>

        <span class="crop-mark tl" aria-hidden="true"></span>
        <span class="crop-mark tr" aria-hidden="true"></span>

        <div class="slide-content">
          <div>
            <p class="slide-meta">
              <span class="idx" id="slide-idx">${escapeHtml(current.index)} / 0${slides.length}</span>
              <span aria-hidden="true">·</span>
              <span id="slide-kicker">${escapeHtml(current.kicker)}</span>
            </p>
            <h1 class="slide-title" id="slide-title">${escapeHtml(current.title)}</h1>
            <p class="slide-subtitle" id="slide-subtitle">${escapeHtml(current.subtitle)}</p>
          </div>

          <div class="slide-aside">
            <div class="slide-spec">
              <span id="slide-year">${escapeHtml(current.year)}</span>
              <strong id="slide-tag">${escapeHtml(current.tag)}</strong>
            </div>
            <a href="#work/${escapeHtml(current.slug)}" class="cta-poster" id="slide-open-btn">
              Buka Spread →
            </a>
          </div>
        </div>
      </div>

      <div class="carousel-rail" role="region" aria-label="Indeks showcase">
        <div class="rail-tabs" id="rail-tabs">
          ${slides
            .map(
              (s, i) => `
              <button
                type="button"
                class="rail-tab${i === state.carouselIndex ? ' is-active' : ''}"
                data-slide="${i}"
                aria-current="${i === state.carouselIndex ? 'true' : 'false'}"
              >
                <span class="rail-num">${escapeHtml(s.index)}</span>
                <span class="rail-name">${escapeHtml(s.title)}</span>
              </button>
            `,
            )
            .join('')}
        </div>

        <div class="rail-arrows">
          <button type="button" class="arrow-btn" id="carousel-prev" aria-label="Slide sebelumnya">←</button>
          <button type="button" class="arrow-btn" id="carousel-next" aria-label="Slide berikutnya">→</button>
        </div>
      </div>
    </section>
  `

  const updateSlide = (nextIdx) => {
    state.carouselIndex = (nextIdx + slides.length) % slides.length
    const s = slides[state.carouselIndex]
    const backdrop = $('#slide-backdrop', main)
    const img = $('#slide-img', main)

    backdrop.classList.add('is-transitioning')
    window.setTimeout(() => {
      img.src = s.image
      img.alt = s.imageAlt
      $('#slide-idx', main).textContent = `${s.index} / 0${slides.length}`
      $('#slide-kicker', main).textContent = s.kicker
      $('#slide-title', main).textContent = s.title
      $('#slide-subtitle', main).textContent = s.subtitle
      $('#slide-year', main).textContent = s.year
      $('#slide-tag', main).textContent = s.tag
      $('#slide-open-btn', main).href = `#work/${s.slug}`

      $$('.rail-tab', main).forEach((tab, idx) => {
        const active = idx === state.carouselIndex
        tab.classList.toggle('is-active', active)
        tab.setAttribute('aria-current', String(active))
      })

      backdrop.classList.remove('is-transitioning')
    }, 120)
  }

  $$('.rail-tab', main).forEach((tab) => {
    tab.addEventListener('click', () => updateSlide(Number(tab.dataset.slide)))
  })

  $('#carousel-prev', main).addEventListener('click', () => updateSlide(state.carouselIndex - 1))
  $('#carousel-next', main).addEventListener('click', () => updateSlide(state.carouselIndex + 1))

  const onKeyDown = (event) => {
    if (window.location.hash && window.location.hash !== '#work') return
    if ($('#photo-dialog').open) return
    if (event.key === 'ArrowRight') {
      updateSlide(state.carouselIndex + 1)
    } else if (event.key === 'ArrowLeft') {
      updateSlide(state.carouselIndex - 1)
    }
  }

  document.addEventListener('keydown', onKeyDown)
  return () => document.removeEventListener('keydown', onKeyDown)
}

/* ==========================================================================
   SHARED NEXT-SPREAD FOOTER BAR
   ========================================================================== */

function renderNextSpreadHtml(currentSlug) {
  const slides = REDMIST_DATA.showcase
  const idx = slides.findIndex((s) => s.slug === currentSlug)
  const next = slides[(idx + 1) % slides.length]

  return `
    <footer class="next-spread-bar">
      <div class="next-spread-inner">
        <div>
          <p class="kicker" style="color: var(--crimson-soft)">Spread Selanjutnya · ${escapeHtml(next.index)}</p>
          <a href="#work/${escapeHtml(next.slug)}" class="next-spread-link">
            <span>${escapeHtml(next.title)}</span>
            <span aria-hidden="true">→</span>
          </a>
        </div>
        <a href="#work" class="cta-poster cta-outline">Kembali ke Indeks Karya</a>
      </div>
    </footer>
  `
}

/* ==========================================================================
   SPREAD 01: MINI ALBUM EDITORIAL + AUDIO DECK (#work/mini-album)
   ========================================================================== */

function renderMiniAlbumSpread(main) {
  const { miniAlbum, socials } = REDMIST_DATA

  main.innerHTML = `
    <article class="editorial-page">
      <header class="spread-hero">
        <div class="spread-container">
          <a href="#work" class="back-link">← Kembali ke Showcase</a>
          <div class="spread-title-row">
            <div>
              <p class="kicker">01 · ${escapeHtml(miniAlbum.status)}</p>
              <h1 class="spread-display">${escapeHtml(miniAlbum.title)}</h1>
            </div>
            <p class="spread-deck">${escapeHtml(miniAlbum.releaseNote)}</p>
          </div>
        </div>
      </header>

      <section class="band band-paper" aria-label="Pemutar preview Mini Album">
        <div class="spread-container album-spread-grid">
          <div>
            <div class="vinyl-sleeve">
              <img src="${escapeHtml(miniAlbum.coverImage)}" alt="${escapeHtml(miniAlbum.coverAlt)}" referrerpolicy="no-referrer" />
            </div>
            <div class="sleeve-colophon">
              <span>${escapeHtml(miniAlbum.subtitle)}</span>
              <span class="tabular">3 TRACK PREVIEW</span>
            </div>
          </div>

          <div class="audio-sheet">
            <div class="audio-sheet-head">
              <div>
                <p class="kicker" id="spread-audio-status">Siap Diputar · Studio Riff Preview</p>
                <h2 class="audio-sheet-title" id="spread-track-title"></h2>
                <p class="audio-sheet-meta" id="spread-track-meta"></p>
              </div>
              <div class="eq-bars" id="spread-eq" aria-hidden="true">
                <span></span><span></span><span></span><span></span><span></span>
              </div>
            </div>

            <div class="audio-controls-row">
              <button type="button" class="ctrl-btn" id="sp-prev" aria-label="Track sebelumnya">←</button>
              <button type="button" class="cta-poster" id="sp-play" style="min-height:44px;padding:0.6rem 1.35rem">
                Putar Preview
              </button>
              <button type="button" class="ctrl-btn" id="sp-next" aria-label="Track berikutnya">→</button>
              <button type="button" class="ctrl-btn ctrl-btn-mute" id="sp-mute" aria-pressed="false">Suara: Aktif</button>
            </div>

            <div class="scrubber-row">
              <span id="sp-time-now">00:00</span>
              <input type="range" id="sp-scrubber" min="0" max="100" value="0" step="0.5" aria-label="Posisi durasi preview" />
              <span id="sp-time-total">00:28</span>
            </div>

            <ol class="track-table" id="sp-tracklist"></ol>
          </div>
        </div>
      </section>

      <section class="band band-ink" aria-label="Tautan platform streaming dan media sosial">
        <div class="spread-container">
          <p class="kicker">Listen &amp; Follow</p>
          <h2 class="editorial-h2">Dengarkan &amp; Ikuti Redmist</h2>
          <div class="platform-strip">
            ${socials
              .map(
                (s) => `
              <a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer" class="platform-cell">
                <div class="platform-top">
                  <span>${escapeHtml(s.name)}</span>
                  <span aria-hidden="true">↗</span>
                </div>
                <div>
                  <strong>${escapeHtml(s.handle)}</strong>
                  <div class="platform-note">${escapeHtml(s.note)}</div>
                </div>
              </a>
            `,
              )
              .join('')}
          </div>
        </div>
      </section>

      ${renderNextSpreadHtml('mini-album')}
    </article>
  `

  const tracklistEl = $('#sp-tracklist', main)
  const titleEl = $('#spread-track-title', main)
  const metaEl = $('#spread-track-meta', main)
  const statusEl = $('#spread-audio-status', main)
  const eqEl = $('#spread-eq', main)
  const playBtn = $('#sp-play', main)
  const muteBtn = $('#sp-mute', main)
  const timeNowEl = $('#sp-time-now', main)
  const timeTotalEl = $('#sp-time-total', main)
  const scrubberEl = $('#sp-scrubber', main)

  const renderTracks = (activeIndex) => {
    tracklistEl.innerHTML = miniAlbum.tracks
      .map(
        (t, i) => `
        <li>
          <button type="button" class="track-item-btn${i === activeIndex ? ' is-active' : ''}" data-track="${i}">
            <span class="track-item-num">${escapeHtml(t.number)}</span>
            <span>
              <span class="track-item-name">${escapeHtml(t.title)}</span>
              <span class="track-item-sub">${escapeHtml(t.tag)}</span>
            </span>
            <span class="tabular" style="font-size:0.8125rem">${formatTime(t.durationSec)}</span>
          </button>
        </li>
      `,
      )
      .join('')

    $$('.track-item-btn', tracklistEl).forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.track)
        if (audioEngine.currentIndex === idx) {
          audioEngine.togglePlay()
        } else {
          audioEngine.selectTrack(idx, true)
        }
      })
    })
  }

  audioUiSync = (ps) => {
    titleEl.textContent = ps.track.title
    metaEl.textContent = `${ps.track.tag} · ${ps.track.bpm} BPM`
    statusEl.textContent = ps.isPlaying
      ? `Sedang Diputar · ${ps.track.audioUrl ? 'Master Audio' : 'Studio Riff Preview'}`
      : `Dijeda · Track ${ps.track.number}`
    playBtn.textContent = ps.isPlaying ? 'Jeda Preview' : 'Putar Preview'
    eqEl.classList.toggle('is-playing', ps.isPlaying)
    muteBtn.setAttribute('aria-pressed', String(ps.isMuted))
    muteBtn.textContent = ps.isMuted ? 'Suara: Bisu' : 'Suara: Aktif'
    timeNowEl.textContent = formatTime(ps.currentTime)
    timeTotalEl.textContent = formatTime(ps.duration)
    scrubberEl.value = String(ps.duration > 0 ? Math.min(100, (ps.currentTime / ps.duration) * 100) : 0)
    renderTracks(ps.index)
  }

  playBtn.addEventListener('click', () => audioEngine.togglePlay())
  $('#sp-prev', main).addEventListener('click', () => audioEngine.prev())
  $('#sp-next', main).addEventListener('click', () => audioEngine.next())
  muteBtn.addEventListener('click', () => audioEngine.toggleMute())
  scrubberEl.addEventListener('input', (e) => audioEngine.seek(e.target.value))

  audioEngine.emit()

  return () => {
    audioUiSync = null
  }
}

/* ==========================================================================
   SPREAD 02: LIVE ARCHIVE PROOF SHEET + LIGHTBOX (#work/live-archive)
   ========================================================================== */

function renderLiveArchiveSpread(main) {
  main.innerHTML = `
    <article class="editorial-page">
      <header class="spread-hero">
        <div class="spread-container">
          <a href="#work" class="back-link">← Kembali ke Showcase</a>
          <div class="spread-title-row">
            <div>
              <p class="kicker">02 · Live Archive &amp; Proof Sheet</p>
              <h1 class="spread-display">LIVE ARCHIVE</h1>
            </div>
            <p class="spread-deck">
              Lembar kontak dokumentasi panggung, sesi latihan rutin, dan proses rekaman Mini Album. Foto konsep awal ini siap diganti dokumentasi asli Band Redmist; klik gambar mana pun untuk membuka mode layar penuh.
            </p>
          </div>
        </div>
      </header>

      <section class="band band-paper" aria-label="Galeri dokumentasi filterable">
        <div class="spread-container">
          <div class="proof-toolbar">
            <div>
              <p class="kicker">Contact Sheet · Kategori Validasi v1.1</p>
              <h2 class="editorial-h2">Arsip Panggung &amp; Studio</h2>
            </div>

            <div class="proof-filters" id="proof-filters" role="group" aria-label="Filter kategori foto">
              <button type="button" class="proof-filter-btn${state.galleryFilter === 'all' ? ' is-active' : ''}" data-filter="all">Semua</button>
              <button type="button" class="proof-filter-btn${state.galleryFilter === 'manggung' ? ' is-active' : ''}" data-filter="manggung">Manggung</button>
              <button type="button" class="proof-filter-btn${state.galleryFilter === 'latihan' ? ' is-active' : ''}" data-filter="latihan">Latihan</button>
              <button type="button" class="proof-filter-btn${state.galleryFilter === 'recording' ? ' is-active' : ''}" data-filter="recording">Recording</button>
            </div>
          </div>

          <div class="proof-grid" id="proof-grid"></div>
        </div>
      </section>

      ${renderNextSpreadHtml('live-archive')}
    </article>
  `

  const gridEl = $('#proof-grid', main)

  const paintGrid = () => {
    const list =
      state.galleryFilter === 'all'
        ? [...REDMIST_DATA.gallery]
        : REDMIST_DATA.gallery.filter((item) => item.category === state.galleryFilter)

    gridEl.innerHTML = list
      .map(
        (item, index) => `
        <article class="proof-card${state.galleryFilter === 'all' && index === 0 ? ' is-wide' : ''}">
          <button type="button" class="proof-trigger" data-idx="${index}" aria-label="Perbesar foto: ${escapeHtml(item.title)}">
            <div class="proof-frame">
              <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy" referrerpolicy="no-referrer" />
            </div>
            <div class="proof-caption">
              <div>
                <h3 class="proof-title">${escapeHtml(item.title)}</h3>
                <p class="proof-loc">${escapeHtml(item.categoryLabel)} · ${escapeHtml(item.location)}</p>
              </div>
              <span class="proof-code">${escapeHtml(item.code)}</span>
            </div>
          </button>
        </article>
      `,
      )
      .join('')

    $$('.proof-trigger', gridEl).forEach((btn) => {
      btn.addEventListener('click', () => {
        lightbox.open(list, Number(btn.dataset.idx))
      })
    })
  }

  $$('.proof-filter-btn', main).forEach((btn) => {
    btn.addEventListener('click', () => {
      state.galleryFilter = btn.dataset.filter || 'all'
      $$('.proof-filter-btn', main).forEach((b) => b.classList.toggle('is-active', b === btn))
      paintGrid()
    })
  })

  paintGrid()
}

/* ==========================================================================
   SPREAD 03: OFFICIAL MERCH LOOKBOOK (#work/official-merch)
   ========================================================================== */

function renderMerchSpread(main) {
  main.innerHTML = `
    <article class="editorial-page">
      <header class="spread-hero">
        <div class="spread-container">
          <a href="#work" class="back-link">← Kembali ke Showcase</a>
          <div class="spread-title-row">
            <div>
              <p class="kicker">03 · Official Merch · Batch 01</p>
              <h1 class="spread-display">MERCH DROP</h1>
            </div>
            <p class="spread-deck">
              Setiap pesanan merchandise membantu operasional latihan, produksi Mini Album, dan perjalanan panggung luar kota Band Redmist. Pilih ukuran lalu lanjutkan pre-order langsung ke WhatsApp tanpa akun.
            </p>
          </div>
        </div>
      </header>

      <section class="band band-paper" aria-label="Katalog Official Merch Redmist">
        <div class="spread-container merch-lookbook" id="merch-lookbook"></div>
      </section>

      ${renderNextSpreadHtml('official-merch')}
    </article>
  `

  const lookbookEl = $('#merch-lookbook', main)

  REDMIST_DATA.merch.forEach((item) => {
    const orderMsg = () =>
      `Halo Redmist! Saya ingin Pre-Order Official Merch:\n• Item: ${item.name}\n• Ukuran: ${state.selectedSizes[item.id]}\n• Estimasi Harga: ${item.price}\n\nApakah slot pre-order masih tersedia?`

    const card = document.createElement('article')
    card.className = 'merch-sheet'
    card.innerHTML = `
      <div class="merch-photo">
        <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.alt)}" loading="lazy" referrerpolicy="no-referrer" />
      </div>
      <div class="merch-details">
        <p class="kicker">${escapeHtml(item.code)} · ${escapeHtml(item.edition)}</p>
        <div class="merch-row">
          <h2 class="merch-title">${escapeHtml(item.name)}</h2>
          <span class="merch-price">${escapeHtml(item.price)}</span>
        </div>
        <p class="merch-spec">${escapeHtml(item.material)}</p>
        <div class="size-row">
          <span class="size-caption">Pilih Ukuran</span>
          <div class="size-group" role="group" aria-label="Ukuran ${escapeHtml(item.name)}">
            ${item.sizes
              .map(
                (size) => `
              <button type="button" class="size-pill-btn${state.selectedSizes[item.id] === size ? ' is-active' : ''}" data-size="${escapeHtml(size)}">${escapeHtml(size)}</button>
            `,
              )
              .join('')}
          </div>
        </div>
        <div class="merch-cta-row">
          <a href="${buildWhatsAppUrl(orderMsg())}" target="_blank" rel="noopener noreferrer" class="cta-poster wa-merch-btn" style="min-height:44px;padding:0.65rem 1.25rem">
            Pre-Order WhatsApp ↗
          </a>
          <button type="button" class="cta-poster cta-outline-light copy-merch-btn" style="min-height:44px;padding:0.65rem 1.15rem">
            Salin Pesanan
          </button>
        </div>
      </div>
    `

    const waBtn = $('.wa-merch-btn', card)
    const copyBtn = $('.copy-merch-btn', card)

    $$('.size-pill-btn', card).forEach((sBtn) => {
      sBtn.addEventListener('click', () => {
        state.selectedSizes[item.id] = sBtn.dataset.size
        $$('.size-pill-btn', card).forEach((b) => b.classList.toggle('is-active', b === sBtn))
        waBtn.href = buildWhatsAppUrl(orderMsg())
      })
    })

    copyBtn.addEventListener('click', () => {
      copyText(orderMsg(), `Format pesanan ${item.name} (${state.selectedSizes[item.id]}) disalin.`)
    })

    lookbookEl.append(card)
  })
}

/* ==========================================================================
   VIEW 2: BAND / STUDIO PROFILE & 6-MEMBER ROSTER (#about / #work/manifesto)
   ========================================================================== */

function renderProfileView(main, fromSpread = false) {
  const { story, highlights, lineup } = REDMIST_DATA

  main.innerHTML = `
    <article class="editorial-page">
      <header class="spread-hero">
        <div class="spread-container">
          ${fromSpread ? '<a href="#work" class="back-link">← Kembali ke Showcase</a>' : ''}
          <div class="spread-title-row">
            <div>
              <p class="kicker">Band Profile · Tasikmalaya Underground</p>
              <h1 class="spread-display">R<span class="reversed-e" aria-hidden="true">E</span>DMIST</h1>
            </div>
            <p class="spread-deck">
              Band metalcore independen di bawah naungan SMK Satya Bhakti, Kota Tasikmalaya. Berdiri 30 Oktober 2023 dan terus melangkah menancapkan bendera dari panggung lokal hingga lintas kota.
            </p>
          </div>
        </div>
      </header>

      <section class="band band-paper" aria-label="Kisah dan spesifikasi band">
        <div class="spread-container profile-grid">
          <div class="profile-body">
            <p class="kicker">Asal-Usul · Kabut Merah</p>
            <h2 class="profile-lead">${escapeHtml(story.heading)}</h2>
            ${story.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
          </div>

          <aside aria-label="Lembar spesifikasi Band Redmist">
            <p class="kicker">Band Spec Sheet</p>
            <dl class="spec-sheet">
              ${highlights
                .map(
                  (h) => `
                <div class="spec-row">
                  <dt>${escapeHtml(h.label)}</dt>
                  <dd>${escapeHtml(h.value)}</dd>
                </div>
              `,
                )
                .join('')}
            </dl>
          </aside>
        </div>
      </section>

      <section class="band band-crimson" aria-label="Pernyataan band">
        <div class="spread-container">
          <p class="kicker">Manifesto</p>
          <blockquote class="quote-banner">${escapeHtml(story.quote)}</blockquote>
          <p style="margin:1rem 0 0;font-size:0.875rem;font-weight:700;letter-spacing:0.06em;text-transform:uppercase">${escapeHtml(story.quoteAuthor)}</p>
        </div>
      </section>

      <section class="band band-ink" aria-label="Daftar lengkap 6 personel dan kru Redmist">
        <div class="spread-container">
          <p class="kicker">Lineup &amp; Crew · 6 Personel Aktif</p>
          <h2 class="editorial-h2">Orang-Orang di Balik Redmist</h2>
          <div class="roster-grid">
            ${lineup
              .map(
                (m) => `
              <article class="roster-cell">
                <div class="roster-head">
                  <div>
                    <h3 class="roster-name">${escapeHtml(m.fullName ? `${m.name} (${m.fullName})` : m.name)}</h3>
                    <p class="roster-role">${escapeHtml(m.role)}</p>
                  </div>
                  <div class="roster-monogram" aria-hidden="true">${escapeHtml(m.initials)}</div>
                </div>
                <p class="roster-bio">${escapeHtml(m.bio)}</p>
              </article>
            `,
              )
              .join('')}
          </div>
        </div>
      </section>

      ${fromSpread ? renderNextSpreadHtml('manifesto') : ''}
    </article>
  `
}

/* ==========================================================================
   VIEW 3: POSTCARD CONTACT (#contact — Static WhatsApp Postcard!)
   ========================================================================== */

function renderContactPostcard(main) {
  const { contact, socials, story } = REDMIST_DATA

  main.innerHTML = `
    <article class="editorial-page">
      <header class="spread-hero">
        <div class="spread-container">
          <div class="spread-title-row">
            <div>
              <p class="kicker">Direct Postcard · Statis Tanpa Database</p>
              <h1 class="spread-display">KIRIM PESAN</h1>
            </div>
            <p class="spread-deck">
              Tulis kartu pos singkat untuk tawaran tampil, kolaborasi komunitas, liputan media, atau pre-order merchandise. Pesan otomatis terangkai dan langsung siap dikirim ke WhatsApp Contact Person Redmist.
            </p>
          </div>
        </div>
      </header>

      <section class="band band-ink" aria-label="Kartu pos kontak WhatsApp Band Redmist">
        <div class="postcard-wrap">
          <form class="postcard" id="postcard-form" novalidate>
            <div class="postcard-left">
              <div>
                <p class="kicker">Sisi Pesan · Kartu Pos Redmist</p>
                <h2 class="postcard-heading">Tulis Pesan Untuk Band</h2>
                <p class="postcard-note">Tidak memerlukan akun atau database — isi singkat lalu kirim ke WhatsApp.</p>
              </div>

              <div class="pc-field">
                <label for="pc-message" class="pc-label">Pesan / Detail Singkat</label>
                <textarea
                  id="pc-message"
                  class="pc-input pc-textarea"
                  placeholder="Ceritakan singkat rencana acara, kolaborasi, atau merch yang ingin dipesan..."
                  required
                ></textarea>
                <p class="pc-error" id="pc-err-msg" role="alert" hidden></p>
              </div>

              <div class="pc-ready" id="pc-ready" hidden>
                <span>Kartu pos siap dikirim ke WhatsApp CP:</span>
                <a href="#" target="_blank" rel="noopener noreferrer" id="pc-wa-link">Buka WhatsApp →</a>
              </div>

              <div class="pc-actions">
                <button type="submit" class="cta-poster" style="min-height:46px;padding:0.65rem 1.35rem">
                  Siapkan Kartu Pos WA
                </button>
                <button type="button" class="cta-poster cta-outline-light" id="pc-copy-btn" style="min-height:46px;padding:0.65rem 1.15rem">
                  Salin Teks
                </button>
              </div>
            </div>

            <div class="postcard-divider" aria-hidden="true"></div>

            <div class="postcard-right">
              <div class="stamp-row">
                <div class="postmark">
                  TASIKMALAYA · ID<br />
                  METALCORE POST<br />
                  EST. 30·10·2023
                </div>
                <div class="stamp-box" aria-hidden="true">
                  <strong>R<span class="reversed-e">E</span>DMIST</strong>
                  <span>Tasikmalaya</span>
                  <span>46196</span>
                </div>
              </div>

              <div class="pc-field">
                <label for="pc-name" class="pc-label">Dari (Nama / Penyelenggara)</label>
                <input
                  type="text"
                  id="pc-name"
                  class="pc-input"
                  placeholder="Contoh: Panitia Kilat Fest / Raka"
                  autocomplete="name"
                  required
                />
                <p class="pc-error" id="pc-err-name" role="alert" hidden></p>
              </div>

              <div class="pc-field">
                <label for="pc-type" class="pc-label">Keperluan</label>
                <select id="pc-type" class="pc-input">
                  ${contact.inquiryTypes
                    .map((t) => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`)
                    .join('')}
                </select>
              </div>

              <div class="pc-field">
                <label for="pc-city" class="pc-label">Kota / Lokasi (Opsional)</label>
                <input type="text" id="pc-city" class="pc-input" placeholder="Contoh: Tasikmalaya / Bandung" />
              </div>

              <div class="pc-address-block">
                <strong>Kepada: ${escapeHtml(contact.contactPerson)}</strong>
                <div>${escapeHtml(story.studioAddress)}</div>
                <div>WA: ${escapeHtml(contact.whatsappDisplay)}</div>
                <div>Email: ${escapeHtml(contact.email)}</div>
              </div>
            </div>
          </form>

          <div class="platform-strip" style="margin-top:2.5rem">
            ${socials
              .map(
                (s) => `
              <a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer" class="platform-cell">
                <div class="platform-top">
                  <span>${escapeHtml(s.name)}</span>
                  <span aria-hidden="true">↗</span>
                </div>
                <div>
                  <strong>${escapeHtml(s.handle)}</strong>
                  <div class="platform-note">${escapeHtml(s.note)}</div>
                </div>
              </a>
            `,
              )
              .join('')}
          </div>
        </div>
      </section>
    </article>
  `

  const form = $('#postcard-form', main)
  const nameInput = $('#pc-name', main)
  const typeInput = $('#pc-type', main)
  const cityInput = $('#pc-city', main)
  const msgInput = $('#pc-message', main)
  const errName = $('#pc-err-name', main)
  const errMsg = $('#pc-err-msg', main)
  const readyBox = $('#pc-ready', main)
  const waLink = $('#pc-wa-link', main)
  const copyBtn = $('#pc-copy-btn', main)

  const compose = () => {
    const city = cityInput.value.trim()
    const cityLine = city ? `\n• Kota/Lokasi: ${city}` : ''
    return `Halo Redmist!\n\nSaya ${nameInput.value.trim()} ingin menghubungi terkait *${typeInput.value}*.${cityLine}\n\nPesan:\n${msgInput.value.trim()}\n\nTerima kasih!`
  }

  const validate = () => {
    let ok = true
    if (nameInput.value.trim().length < 2) {
      errName.textContent = 'Mohon isi nama Anda atau nama penyelenggara.'
      errName.hidden = false
      nameInput.setAttribute('aria-invalid', 'true')
      ok = false
    } else {
      errName.hidden = true
      nameInput.setAttribute('aria-invalid', 'false')
    }

    if (msgInput.value.trim().length < 10) {
      errMsg.textContent = 'Mohon tulis detail pesan minimal 10 karakter.'
      errMsg.hidden = false
      msgInput.setAttribute('aria-invalid', 'true')
      ok = false
    } else {
      errMsg.hidden = true
      msgInput.setAttribute('aria-invalid', 'false')
    }

    return ok
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault()
    if (!validate()) return
    const text = compose()
    waLink.href = buildWhatsAppUrl(text)
    readyBox.hidden = false
    showToast('Kartu pos WhatsApp siap! Klik Buka WhatsApp atau Salin Teks.')
    waLink.focus()
  })

  copyBtn.addEventListener('click', () => {
    if (!validate()) return
    const text = compose()
    waLink.href = buildWhatsAppUrl(text)
    readyBox.hidden = false
    copyText(text, 'Teks kartu pos WhatsApp disalin ke clipboard.')
  })
}

/* ==========================================================================
   Hash Router (Matches Remix Graphic Designer Portfolio Navigation!)
   ========================================================================== */

let activeCleanup = null

function syncActiveNav(routeKey) {
  $$('.chrome-nav a').forEach((link) => {
    const active = link.dataset.nav === routeKey
    link.classList.toggle('is-active', active)
    if (active) {
      link.setAttribute('aria-current', 'page')
    } else {
      link.removeAttribute('aria-current')
    }
  })
}

function renderRoute() {
  if (typeof activeCleanup === 'function') {
    activeCleanup()
    activeCleanup = null
  }

  const main = $('#app-main')
  const rawHash = (window.location.hash || '#work').replace(/^#/, '')
  const [section, slug] = rawHash.split('/')

  window.scrollTo({ top: 0, behavior: 'instant' })

  if (section === 'about') {
    syncActiveNav('about')
    renderProfileView(main, false)
  } else if (section === 'contact') {
    syncActiveNav('contact')
    renderContactPostcard(main)
  } else if (section === 'work' && slug) {
    syncActiveNav('work')
    const idx = REDMIST_DATA.showcase.findIndex((s) => s.slug === slug)
    if (idx >= 0) state.carouselIndex = idx

    if (slug === 'mini-album') {
      activeCleanup = renderMiniAlbumSpread(main)
    } else if (slug === 'live-archive') {
      renderLiveArchiveSpread(main)
    } else if (slug === 'official-merch') {
      renderMerchSpread(main)
    } else if (slug === 'manifesto') {
      renderProfileView(main, true)
    } else {
      activeCleanup = renderWorkCarousel(main)
    }
  } else {
    syncActiveNav('work')
    activeCleanup = renderWorkCarousel(main)
  }

  // Sync persistent mini-deck visibility across route changes
  audioEngine.emit()
}

function init() {
  startTasikClock()
  initMiniDeckControls()
  lightbox = initLightbox()

  window.addEventListener('hashchange', renderRoute)
  renderRoute()
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init)
} else {
  init()
}
