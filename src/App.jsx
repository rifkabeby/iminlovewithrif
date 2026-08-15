import { useEffect, useMemo, useRef, useState } from "react";
import { wedding } from "./data";
import { supabase } from "./lib/supabase";

function Icon({ name }) {
  const paths = {
    volume: (
      <>
        <path d="M11 5 6 9H3v6h3l5 4V5Z" />
        <path d="M15.5 8.5a5 5 0 0 1 0 7" />
        <path d="M18.5 5.5a9 9 0 0 1 0 13" />
      </>
    ),
    close: (
      <>
        <path d="m6 6 12 12M18 6 6 18" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="4" width="18" height="17" rx="2" />
        <path d="M16 2v4M8 2v4M3 10h18" />
      </>
    ),
    map: (
      <>
        <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    gift: (
      <>
        <rect x="3" y="8" width="18" height="13" rx="1" />
        <path d="M12 8v13M2 12h20M12 8H7.5a2.5 2.5 0 1 1 2.5-2.5C10 7 12 8 12 8Zm0 0h4.5A2.5 2.5 0 1 0 14 5.5C14 7 12 8 12 8Z" />
      </>
    ),
    send: (
      <>
        <path d="m22 2-7 20-4-9-9-4Z" />
        <path d="M22 2 11 13" />
      </>
    ),
    chevron: <path d="m9 18 6-6-6-6" />,
  };
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

function Opening({ onOpen, guest }) {
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    const images = wedding.openingImages || [];

    if (images.length <= 1) return;

    // Preload semua gambar
    images.forEach((src) => {
      const img = new Image();
      img.src = src;
    });

    const timer = setInterval(() => {
      setActiveImage((current) => {
        const next = current + 1;

        return next >= images.length ? 0 : next;
      });
    }, 1500);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="opening">
      <div className="opening__slides">
        {wedding.openingImages.map((image, index) => (
          <div
            key={image}
            className={`opening__slide ${
              index === activeImage ? "is-active" : ""
            }`}
            style={{
              backgroundImage: `url("${image}")`,
            }}
          />
        ))}
      </div>

      <div className="opening__backdrop" />

      <div className="opening__content">
        <div className="eyebrow">THE WEDDING OF</div>

        <h1>
          Rifka
          <span>&</span>
          Imam
        </h1>

        <div className="opening__date">{wedding.date}</div>

        <div className="opening__guest">
          <span>Kepada Yth.</span>

          <strong>{guest || "Tamu Undangan"}</strong>
        </div>

        <button className="button button--gold" onClick={onOpen}>
          BUKA UNDANGAN
        </button>
      </div>
    </div>
  );
}

function Hero() {
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    if (!wedding.heroImages || wedding.heroImages.length <= 1) {
      return;
    }

    // Preload semua foto
    wedding.heroImages.forEach((src) => {
      const img = new Image();
      img.src = src;
    });

    const timer = setInterval(() => {
      setActiveImage((current) => {
        const next = current + 1;

        return next >= wedding.heroImages.length ? 0 : next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <section className="hero" id="home">
      <div className="hero__slides">
        {wedding.heroImages.map((image, index) => (
          <div
            key={image}
            className={`hero__slide ${
              index === activeImage ? "is-active" : ""
            }`}
            style={{
              backgroundImage: `url("${image}")`,
            }}
          />
        ))}
      </div>

      <div className="hero__backdrop" />

      <div className="hero__content">
        <div className="eyebrow">The Wedding Of</div>

        <h1>
          Rifka <span>&</span> Imam
        </h1>

        <p>{wedding.date}</p>

        <div className="scroll-note">Scroll to explore</div>
      </div>
    </section>
  );
}
function Quote() {
  return (
    <section className="section quote reveal">
      <div className="ornament">❦</div>
      <div className="eyebrow">A Word From The Qur'an</div>
      <p className="arabic">
        وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا
        لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً
      </p>
      <p className="quote__translation">
        “Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan
        pasangan-pasangan untukmu dari jenismu sendiri agar kamu cenderung dan
        merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan
        sayang.”
      </p>
      <div className="quote__source">(QS. Ar-Rum: 21)</div>
    </section>
  );
}
function FadeImageSlider({ images, alt }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (!images || images.length <= 1) return;

    const timer = setInterval(() => {
      setActive((current) => (current + 1) % images.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [images]);

  return (
    <div className="fade-slider">
      {images.map((image, index) => (
        <img
          key={image}
          src={image}
          alt={alt}
          className={`fade-slider__image ${
            index === active ? "is-active" : ""
          }`}
        />
      ))}
    </div>
  );
}
function Couple() {
  return (
    <section className="section couple reveal">
      <div className="eyebrow">With Love</div>

      <h2>We Are Getting Married</h2>

      <p className="lead">
        Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud mengundang
        Bapak/Ibu/Saudara/i untuk hadir dalam hari bahagia kami.
      </p>

      <div className="couple__grid">
        {/* GROOM */}
        <div className="person">
          <div className="portrait portrait--groom">
            <FadeImageSlider
              images={wedding.groomImages}
              alt={wedding.groom.fullName}
            />
          </div>

          <div className="person__role">The Groom</div>

          <h3>{wedding.groom.fullName}</h3>

          <p>{wedding.groom.parents}</p>

          <a href={wedding.groom.instagram} className="text-link">
            Instagram
          </a>
        </div>

        {/* & */}
        <div className="couple__amp">&</div>

        {/* BRIDE */}
        <div className="person">
          <div className="portrait portrait--bride">
            <FadeImageSlider
              images={wedding.brideImages}
              alt={wedding.bride.fullName}
            />
          </div>

          <div className="person__role">The Bride</div>

          <h3>{wedding.bride.fullName}</h3>

          <p>{wedding.bride.parents}</p>

          <a href={wedding.bride.instagram} className="text-link">
            Instagram
          </a>
        </div>
      </div>
    </section>
  );
}

function Countdown() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const values = useMemo(() => {
    let diff = Math.max(0, new Date(wedding.isoDate).getTime() - now);
    const days = Math.floor(diff / 86400000);
    diff %= 86400000;
    const hours = Math.floor(diff / 3600000);
    diff %= 3600000;
    const minutes = Math.floor(diff / 60000);
    diff %= 60000;
    const seconds = Math.floor(diff / 1000);
    return { days, hours, minutes, seconds };
  }, [now]);
  return (
    <section className="countdown reveal">
      <div className="section section--compact">
        <div className="eyebrow">Counting Down To</div>
        <h2>Our Special Day</h2>
        <div className="countdown__grid">
          {Object.entries(values).map(([label, value]) => (
            <div className="countdown__item" key={label}>
              <strong>{String(value).padStart(2, "0")}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>
        <a className="button button--outline" href="#events">
          <Icon name="calendar" /> Save The Date
        </a>
      </div>
    </section>
  );
}

function EventCard({ title, event }) {
  return (
    <article className="event-card">
      <div className="event-card__icon">✦</div>
      <div className="eyebrow">{title}</div>
      <h3>{event.date}</h3>
      <p className="event-card__time">{event.time}</p>
      <div className="event-card__place">{event.place}</div>
      <p>{event.address}</p>
      <a
        className="button button--small"
        href={event.maps}
        target="_blank"
        rel="noreferrer"
      >
        <Icon name="map" /> Google Maps
      </a>
    </article>
  );
}

function Events() {
  return (
    <section className="section events reveal" id="events">
      <div className="eyebrow">Save The Date</div>
      <h2>Wedding Event</h2>
      <div className="events__grid">
        <EventCard title="Akad Nikah" event={wedding.akad} />
        <EventCard title="Resepsi" event={wedding.reception} />
      </div>
    </section>
  );
}

function ExtraLinks() {
  return (
    <section className="section extras reveal">
      <div className="extras__grid">
        <a
          className="extra-card"
          href={wedding.liveWedding}
          target="_blank"
          rel="noreferrer"
        >
          <span>◉</span>
          <strong>Live Wedding</strong>
          <small>Saksikan secara virtual</small>
        </a>
        <a
          className="extra-card"
          href={wedding.instagramFilter}
          target="_blank"
          rel="noreferrer"
        >
          <span>⌁</span>
          <strong>Instagram Filter</strong>
          <small>Abadikan momen bahagia</small>
        </a>
      </div>
    </section>
  );
}

function Story() {
  const stories = [
    [
      "Awal Bertemu",
      "Ceritakan bagaimana Imam dan Rifka pertama kali bertemu dan mulai mengenal satu sama lain.",
    ],
    [
      "Acara Lamaran",
      "Ceritakan momen ketika kedua keluarga dipertemukan dan langkah menuju pernikahan dimulai.",
    ],
    [
      "Kami Menikah",
      "Setelah perjalanan panjang, kami memilih untuk melanjutkan kisah ini dalam ikatan pernikahan.",
    ],
  ];
  return (
    <section className="section story reveal">
      <div className="eyebrow">Our Journey</div>
      <h2>Love Story</h2>
      <div className="story__timeline">
        {stories.map(([title, text], i) => (
          <div className="story__item" key={title}>
            <div className="story__line">
              <span>{String(i + 1).padStart(2, "0")}</span>
            </div>
            <div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Gallery() {
  const [selectedIndex, setSelectedIndex] = useState(null);

  const images = wedding.gallery;

  const closeModal = () => {
    setSelectedIndex(null);
  };

  const nextImage = (e) => {
    e?.stopPropagation();

    setSelectedIndex((current) =>
      current === images.length - 1 ? 0 : current + 1,
    );
  };

  const prevImage = (e) => {
    e?.stopPropagation();

    setSelectedIndex((current) =>
      current === 0 ? images.length - 1 : current - 1,
    );
  };

  useEffect(() => {
    if (selectedIndex === null) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        closeModal();
      }

      if (e.key === "ArrowRight") {
        nextImage();
      }

      if (e.key === "ArrowLeft") {
        prevImage();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedIndex]);

  return (
    <section className="section gallery reveal">
      <div className="eyebrow">Our Moments</div>

      <h2>Gallery</h2>

      <div className="gallery__grid">
        {images.map((src, i) => (
          <button
            className={`gallery__item gallery__item--${i + 1}`}
            key={src}
            type="button"
            onClick={() => setSelectedIndex(i)}
          >
            <img
              src={src}
              alt={`Rifka & Imam ${i + 1}`}
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />

            <div className="gallery__placeholder">Photo {i + 1}</div>
          </button>
        ))}
      </div>

      {selectedIndex !== null && (
        <div className="gallery-modal" onClick={closeModal}>
          <button
            className="gallery-modal__close"
            onClick={closeModal}
            type="button"
            aria-label="Tutup"
          >
            ×
          </button>

          <button
            className="gallery-modal__prev"
            onClick={prevImage}
            type="button"
            aria-label="Foto sebelumnya"
          >
            ‹
          </button>

          <div
            className="gallery-modal__content"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={images[selectedIndex]}
              alt={`Rifka & Imam ${selectedIndex + 1}`}
            />

            <div className="gallery-modal__counter">
              {selectedIndex + 1} / {images.length}
            </div>
          </div>

          <button
            className="gallery-modal__next"
            onClick={nextImage}
            type="button"
            aria-label="Foto berikutnya"
          >
            ›
          </button>
        </div>
      )}
    </section>
  );
}

function Gift({ onClose }) {
  const [copied, setCopied] = useState(null);

  const copy = async (number, index) => {
    try {
      await navigator.clipboard?.writeText(number);

      setCopied(index);

      setTimeout(() => {
        setCopied(null);
      }, 1800);
    } catch (error) {
      console.error("Failed to copy account number:", error);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal__close" onClick={onClose}>
          <Icon name="close" />
        </button>

        <div className="ornament">✦</div>

        <div className="eyebrow">Wedding Gift</div>

        <h2>Tanda Kasih</h2>

        <p>
          Bagi keluarga dan sahabat yang ingin memberikan tanda kasih, dapat
          melalui:
        </p>

        <div className="bank-list">
          {wedding.banks.map((bank, index) => (
            <div className="bank-card" key={bank.name}>
              <span className="bank-card__name">{bank.name}</span>

              <strong className="bank-card__number">{bank.number}</strong>

              <small className="bank-card__holder">a.n. {bank.holder}</small>

              <button
                className="button button--gold"
                onClick={() => copy(bank.number, index)}
              >
                {copied === index ? "Nomor Tersalin ✓" : "Salin Nomor Rekening"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function RSVP({ guestName, guestId, guestToken }) {
  const [form, setForm] = useState({
    name: guestName || "",
    guests: 1,
    attendance: "",
    message: "",
  });

  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const update = (key, value) => {
    setForm((f) => ({
      ...f,
      [key]: value,
    }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!guestId) {
      setError("Link undangan tidak valid.");
      return;
    }
    setLoading(true);
    setError("");
    setSent(false);

    try {
      // =========================
      // 1. SIMPAN KE SUPABASE
      // =========================
      const { data, error: supabaseError } = await supabase.rpc("submit_rsvp", {
        p_token: guestToken,
        p_name: form.name,
        p_guests: Number(form.guests),
        p_attendance: form.attendance,
        p_message: form.message || "",
      });

      if (supabaseError) {
        throw supabaseError;
      }
      console.log("RSVP saved:", data);
      // =========================
      // 2. BUAT PESAN WHATSAPP
      // =========================
      const text = [
        "Halo Rifka & Imam, saya ingin konfirmasi kehadiran.",
        `Nama: ${form.name}`,
        `Jumlah: ${form.guests}`,
        `Konfirmasi: ${form.attendance}`,
        form.message ? `Pesan: ${form.message}` : "",
      ]
        .filter(Boolean)
        .join("\n");

      // =========================
      // 3. BUKA WHATSAPP
      // =========================
      window.open(
        `https://wa.me/${wedding.whatsapp}?text=${encodeURIComponent(text)}`,
        "_blank",
      );

      setSent(true);
    } catch (err) {
      console.error("RSVP error:", err);

      setError("Maaf, RSVP belum berhasil disimpan. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section rsvp reveal" id="rsvp">
      <div className="eyebrow">Kindly Reply</div>

      <h2>RSVP</h2>

      <p className="lead">
        Diharapkan Bapak/Ibu/Saudara/i untuk mengisi konfirmasi kehadiran di
        bawah ini.
      </p>

      <form className="form" onSubmit={submit}>
        <label>
          Nama
          <input
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            required
            placeholder="Nama lengkap"
          />
        </label>

        <label>
          Jumlah Tamu
          <input
            type="number"
            min="1"
            max="5"
            value={form.guests}
            onChange={(e) => update("guests", e.target.value)}
            required
          />
        </label>

        <label>
          Konfirmasi
          <select
            value={form.attendance}
            onChange={(e) => update("attendance", e.target.value)}
            required
          >
            <option value="">Pilih jawaban</option>

            <option value="Iya, saya akan datang">Iya, saya akan datang</option>

            <option value="Saya masih ragu">Saya masih ragu</option>

            <option value="Maaf, saya tidak bisa datang">
              Maaf, saya tidak bisa datang
            </option>
          </select>
        </label>

        <label>
          Pesan / Ucapan
          <textarea
            rows="4"
            value={form.message}
            onChange={(e) => update("message", e.target.value)}
            placeholder="Tulis pesan singkat..."
          />
        </label>

        <button
          className="button button--gold"
          type="submit"
          disabled={loading}
        >
          <Icon name="send" />

          {loading ? "Menyimpan..." : "Reservasi via WhatsApp"}
        </button>

        {sent && (
          <small className="success">
            RSVP berhasil disimpan dan WhatsApp telah dibuka. ✓
          </small>
        )}

        {error && <small className="error">{error}</small>}
      </form>
    </section>
  );
}

function Wishes() {
  const [wishes, setWishes] = useState([]);
  const [form, setForm] = useState({
    name: "",
    message: "",
  });

  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  // =========================
  // AMBIL UCAPAN DARI SUPABASE
  // =========================
  useEffect(() => {
    const loadWishes = async () => {
      const { data, error } = await supabase
        .from("wishes")
        .select("id, name, message, created_at")
        .order("created_at", {
          ascending: false,
        });

      if (error) {
        console.error("Wishes error:", error);
        setError("Ucapan belum dapat dimuat.");
      } else {
        setWishes(data || []);
      }

      setLoading(false);
    };

    loadWishes();
  }, []);

  // =========================
  // SUBMIT UCAPAN
  // =========================
  const submit = async (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.message.trim()) {
      return;
    }

    setSending(true);
    setError("");
    setSent(false);

    try {
      const { data, error } = await supabase
        .from("wishes")
        .insert([
          {
            name: form.name.trim(),
            message: form.message.trim(),
          },
        ])
        .select()
        .single();

      if (error) {
        throw error;
      }

      // Tambahkan ucapan baru langsung ke tampilan
      setWishes((current) => [data, ...current]);

      // Kosongkan form
      setForm({
        name: "",
        message: "",
      });

      setSent(true);

      // Hilangkan pesan sukses setelah beberapa detik
      setTimeout(() => {
        setSent(false);
      }, 3000);
    } catch (err) {
      console.error("Submit wish error:", err);

      setError("Maaf, ucapan belum berhasil dikirim. Silakan coba lagi.");
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="section wishes reveal">
      <div className="eyebrow">Wedding Wish</div>

      <h2>Doa & Ucapan</h2>

      <form className="form form--wish" onSubmit={submit}>
        <input
          placeholder="Nama"
          value={form.name}
          onChange={(e) =>
            setForm({
              ...form,
              name: e.target.value,
            })
          }
          required
        />

        <textarea
          rows="3"
          placeholder="Tuliskan doa & ucapan terbaik..."
          value={form.message}
          onChange={(e) =>
            setForm({
              ...form,
              message: e.target.value,
            })
          }
          required
        />

        <button
          className="button button--gold"
          type="submit"
          disabled={sending}
        >
          {sending ? "Mengirim..." : "Kirim Ucapan"}
        </button>

        {sent && (
          <small className="success">
            Ucapan berhasil dikirim. Terima kasih! ✓
          </small>
        )}

        {error && <small className="error">{error}</small>}
      </form>

      {/* =========================
          DAFTAR UCAPAN
      ========================= */}

      <div className="wish-list">
        {loading && <p className="wish-loading">Memuat ucapan...</p>}

        {!loading && wishes.length === 0 && (
          <p className="wish-loading">
            Belum ada ucapan. Jadilah yang pertama memberikan doa.
          </p>
        )}

        {wishes.map((wish) => (
          <article className="wish" key={wish.id}>
            <strong>{wish.name}</strong>

            <p>{wish.message}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function Closing() {
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    if (!wedding.closingImages || wedding.closingImages.length <= 1) {
      return;
    }

    // Preload semua foto
    wedding.closingImages.forEach((src) => {
      const img = new Image();
      img.src = src;
    });

    const timer = setInterval(() => {
      setActiveImage((current) => {
        const next = current + 1;

        return next >= wedding.closingImages.length ? 0 : next;
      });
    }, 3500);

    return () => clearInterval(timer);
  }, []);

  return (
    <footer className="closing">
      <div className="closing__slides">
        {wedding.closingImages.map((image, index) => (
          <div
            key={image}
            className={`closing__slide ${
              index === activeImage ? "is-active" : ""
            }`}
            style={{
              backgroundImage: `url("${image}")`,
            }}
          />
        ))}
      </div>

      <div className="closing__backdrop" />

      <div className="closing__content">
        <div className="eyebrow">Thank You</div>

        <p>
          It is an honor and a joy for us to have you celebrate this special
          moment with us and share your prayers and blessings.
        </p>

        <div className="closing__names">
          Rifka <span>&</span> Imam
        </div>

        <small>12 • 09 • 2026</small>
      </div>
    </footer>
  );
}

function BottomNav({ musicOn, onMusic }) {
  return (
    <nav className="bottom-nav">
      <a href="#home">Home</a>
      <a href="#events">Event</a>
      <a href="#rsvp">RSVP</a>
      <button onClick={onMusic}>
        <Icon name="volume" /> {musicOn ? "On" : "Off"}
      </button>
    </nav>
  );
}

export default function App() {
  const params = new URLSearchParams(window.location.search);
  const guestToken = params.get("guest");

  const [guest, setGuest] = useState("");
  const [guestId, setGuestId] = useState(null);
  const [guestLoading, setGuestLoading] = useState(true);
  const [guestInvalid, setGuestInvalid] = useState(false);

  const [opened, setOpened] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [giftOpen, setGiftOpen] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    const loadGuest = async () => {
      if (!guestToken) {
        setGuest("");
        setGuestLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("guests")
        .select("id, name")
        .eq("token", guestToken)
        .single();

      if (error) {
        console.error("Guest error:", error);
        console.error("Guest token:", guestToken);

        setGuestInvalid(true);
        setGuestLoading(false);
        return;
      }

      if (!data) {
        console.error("Guest tidak ditemukan:", guestToken);

        setGuestInvalid(true);
        setGuestLoading(false);
        return;
      }

      setGuest(data.name);
      setGuestId(data.id);
      setGuestLoading(false);
    };

    loadGuest();
  }, [guestToken]);
  useEffect(() => {
    document.body.classList.toggle("locked", !opened);
  }, [opened]);

  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(
          (entry) =>
            entry.isIntersecting && entry.target.classList.add("is-visible"),
        );
      },
      { threshold: 0.12 },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [opened]);

  const toggleMusic = async () => {
    if (!audioRef.current) return;
    if (musicOn) {
      audioRef.current.pause();
      setMusicOn(false);
    } else {
      try {
        await audioRef.current.play();
        setMusicOn(true);
      } catch {
        setMusicOn(false);
      }
    }
  };
  const openInvitation = async () => {
    setOpened(true);

    try {
      await audioRef.current?.play();
      setMusicOn(true);
    } catch (error) {
      console.error("Music play error:", error);
      setMusicOn(false);
    }
  };
  if (guestLoading) {
    return (
      <div className="opening">
        <div className="opening__content">
          <div className="eyebrow">THE WEDDING OF</div>
          <h1>
            Imam
            <span>&</span>
            Rifka
          </h1>
          <p>Memuat undangan...</p>
        </div>
      </div>
    );
  }

  if (guestInvalid) {
    return (
      <div className="opening">
        <div className="opening__content">
          <div className="eyebrow">THE WEDDING OF</div>
          <h1>
            Imam
            <span>&</span>
            Rifka
          </h1>
          <p>Maaf, link undangan tidak valid.</p>
        </div>
      </div>
    );
  }
  if (!opened) {
    return (
      <>
        <audio ref={audioRef} src="/music/wedding.mp3" loop preload="auto" />

        <Opening guest={guest} onOpen={openInvitation} />
      </>
    );
  }

  return (
    <>
      <audio ref={audioRef} src="/music/wedding.mp3" loop preload="auto" />

      {!opened ? (
        <Opening guest={guest} onOpen={openInvitation} />
      ) : (
        <>
          <main>
            <Hero />
            <Quote />
            <Couple />
            <Countdown />
            <Events />
            <ExtraLinks />
            <Story />
            <Gallery />
            <section className="gift-banner reveal">
              <div className="gift-banner__inner">
                <div>
                  <div className="eyebrow">Wedding Gift</div>
                  <h2>Tanda Kasih</h2>
                  <p>
                    Doa dan kehadiran Anda adalah hadiah terindah bagi kami.
                  </p>
                </div>
                <button
                  className="button button--gold"
                  onClick={() => setGiftOpen(true)}
                >
                  <Icon name="gift" /> Klik di sini
                </button>
              </div>
            </section>
            <RSVP guestName={guest} guestId={guestId} guestToken={guestToken} />
            <Wishes />
            <Closing />
          </main>

          <BottomNav musicOn={musicOn} onMusic={toggleMusic} />

          {giftOpen && <Gift onClose={() => setGiftOpen(false)} />}
        </>
      )}
    </>
  );
}
