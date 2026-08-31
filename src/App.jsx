import { useEffect, useMemo, useRef, useState } from "react";
import { wedding } from "./data";
import { supabase } from "./lib/supabase";
import { FaInstagram } from "react-icons/fa";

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
          <span>Dear,</span>

          <strong>{guest?.name || "Tamu Undangan"}</strong>
        </div>

        <button className="button button--gold" onClick={onOpen}>
          OPEN INVITATION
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
        “And among His signs is that He created for you spouses from among
        yourselves so that you may find tranquility in them; and He has placed
        between you affection and mercy.”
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
    }, 3000);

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
function Couple({ guest }) {
  console.log("GUEST:", guest);
  console.log("NAME STYLE:", guest?.name_style);
  const brideFullName =
    guest?.name_style === "with_title"
      ? wedding.bride.fullNameWithTitle
      : wedding.bride.fullName;
  const groomFullName =
    guest?.name_style === "with_title"
      ? wedding.groom.fullNameWithTitle
      : wedding.groom.fullName;
  return (
    <section className="section couple reveal">
      <div className="eyebrow">With Love</div>

      <h2>We Are Getting Married</h2>

      <p className="lead">
        With the blessing and grace of Allah SWT, we joyfully invite you to
        celebrate our special day with us.
      </p>

      <div className="couple__grid">
        {/* GROOM */}
        <div className="person">
          <div className="portrait portrait--groom">
            <FadeImageSlider images={wedding.groomImages} alt={groomFullName} />
          </div>

          <div className="person__role">The Groom</div>

          <h3>{groomFullName}</h3>

          <p>{wedding.groom.parents}</p>

          <a
            href={wedding.groom.instagram}
            className="instagram-button"
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaInstagram />
            Imam Patria
          </a>
        </div>

        {/* & */}
        <div className="couple__amp">&</div>

        {/* BRIDE */}
        <div className="person">
          <div className="portrait portrait--bride">
            <FadeImageSlider images={wedding.brideImages} alt={brideFullName} />
          </div>

          <div className="person__role">The Bride</div>

          <h3>{brideFullName}</h3>

          <p>{wedding.bride.parents}</p>

          <a
            href={wedding.bride.instagram}
            className="instagram-button"
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaInstagram />
            Rifka Beby
          </a>
        </div>
      </div>
    </section>
  );
}

function Countdown() {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => {
      setNow(Date.now());
    }, 1000);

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

    return {
      days,
      hours,
      minutes,
      seconds,
    };
  }, [now]);

  const labels = {
    days: "Days",
    hours: "Hours",
    minutes: "Minutes",
    seconds: "Seconds",
  };

  return (
    <section className="countdown reveal">
      <div className="section section--compact">
        <div className="eyebrow">Counting Down To</div>

        <h2>Our Special Day</h2>

        <div className="countdown__grid">
          {Object.entries(values).map(([label, value]) => (
            <div className="countdown__item" key={label}>
              <strong>{String(value).padStart(2, "0")}</strong>

              <span>{labels[label]}</span>
            </div>
          ))}
        </div>

        <button
          className="button button--outline"
          type="button"
          onClick={addToGoogleCalendar}
        >
          <Icon name="calendar" />
          Save The Date
        </button>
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
      {event.note && <p className="event-card__note">{event.note}</p>}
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
function addToGoogleCalendar() {
  const start = "20260912T080000";
  const end = "20260912T120000";

  const title = "Rifka & Imam — Wedding Day";

  const details = "Akad Nikah & Reception Rifka dan Imam.";

  const location = "Villa Srimanganti, Jakarta Timur";

  const url =
    "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    `&text=${encodeURIComponent(title)}` +
    `&dates=${start}/${end}` +
    `&details=${encodeURIComponent(details)}` +
    `&location=${encodeURIComponent(location)}`;

  window.open(url, "_blank");
}
function Events() {
  return (
    <section className="section events reveal" id="events">
      <div className="event-card__date">
        <div className="eyebrow">Save The Date</div>
        <h2>Wedding Event</h2>
        <div className="events__grid">
          <EventCard title="Akad Nikah" event={wedding.akad} />
          <EventCard title="Reception" event={wedding.reception} />
        </div>
      </div>
    </section>
  );
}

function Story() {
  const stories = [
    [
      "The Beginning",
      "A third-floor classroom at the Salemba campus bore witness to our first meeting. Sitting at the back of the room, I was left wide-eyed and spellbound as one of His most beautiful creations. With long, flowing curls walked in. As I silently offered up endless thanks, that exquisite being took the seat right next to me, further proving that love at first sight is truly real.",
    ],
    [
      "The Promise",
      "A box of chicken and rice bore witness as I declared my serious intentions to her father, my desire to ask for his beautiful daughter's hand in marriage. Her father warmly welcomed this sincere intent. Subsequently, June 27th marked the beginning of formally expressing this intention before both our extended families.",
    ],
    [
      "The Vow",
      "Love, affection, and even the occasional debate has added a dash to the journey of making a lifelong vow before God. The support of our extended families has made every step of the way feel effortless. May everything, we have planned come to fruition in accordance with His grace and blessing. Amen.",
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

            <div className="story__content">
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

        <h2>Wedding Gift</h2>

        <p>
          For family and friends who wish to share their love and blessings with
          us, you may do so through:
        </p>

        <div className="bank-list">
          {wedding.banks.map((bank, index) => (
            <div className="bank-card" key={bank.name}>
              <div className="bank-card__top">
                <span className="bank-card__name">{bank.name}</span>

                <button
                  className={`bank-card__copy ${
                    copied === index ? "is-copied" : ""
                  }`}
                  onClick={() => copy(bank.number, index)}
                  aria-label="Salin nomor rekening"
                  title="Salin nomor rekening"
                >
                  {copied === index ? (
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        d="M5 12.5l4 4L19 6.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <rect
                        x="8"
                        y="8"
                        width="11"
                        height="11"
                        rx="2"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      />
                      <path
                        d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      />
                    </svg>
                  )}
                </button>
              </div>

              <strong className="bank-card__number">{bank.number}</strong>

              <small className="bank-card__holder">a.n. {bank.holder}</small>

              <div className="bank-card__footer">
                <span>Wedding Gift</span>

                {copied === index && (
                  <span className="bank-card__copied">Copied ✓</span>
                )}
              </div>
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

  const [messages, setMessages] = useState([]);
  const [messagesLoading, setMessagesLoading] = useState(true);

  // =========================
  // LOAD MESSAGE DARI RSVP
  // =========================
  useEffect(() => {
    const loadMessages = async () => {
      setMessagesLoading(true);
      console.log("Supabase URL:", import.meta.env.VITE_SUPABASE_URL);
      const { data, error } = await supabase
        .from("rsvps")
        .select("id, name, message, created_at")
        .not("message", "is", null)
        .neq("message", "")
        .order("created_at", {
          ascending: false,
        });

      console.log("=== RSVP MESSAGES ===");
      console.log("Data:", data);
      console.log("Error:", error);
      console.log("Jumlah:", data?.length);

      if (error) {
        console.error("RSVP messages error:", error);
        setMessages([]);
      } else {
        setMessages(data || []);
      }

      setMessagesLoading(false);
    };

    loadMessages();
  }, []);
  const update = (key, value) => {
    setForm((f) => ({
      ...f,
      [key]: value,
    }));
  };

  const submit = async (e) => {
    e.preventDefault();

    if (!guestId || !guestToken) {
      setError("Link undangan tidak valid.");
      return;
    }

    if (!form.name.trim()) {
      setError("Nama wajib diisi.");
      return;
    }

    if (!form.attendance) {
      setError("Silakan pilih konfirmasi kehadiran.");
      return;
    }

    setLoading(true);
    setError("");
    setSent(false);

    try {
      // =========================
      // SIMPAN RSVP KE SUPABASE
      // =========================
      const { data, error: supabaseError } = await supabase.rpc("submit_rsvp", {
        p_token: guestToken,
        p_name: form.name.trim(),
        p_guests: Number(form.guests),
        p_attendance: form.attendance,
        p_message: form.message.trim(),
      });

      if (supabaseError) {
        throw supabaseError;
      }

      console.log("RSVP saved:", data);

      // =========================
      // UPDATE LIST MESSAGE
      // =========================
      if (form.message.trim()) {
        const { data: latestMessages, error: messagesError } = await supabase
          .from("rsvps")
          .select("id, name, message, created_at")
          .not("message", "is", null)
          .neq("message", "")
          .order("created_at", {
            ascending: false,
          });

        if (!messagesError) {
          setMessages(latestMessages || []);
        }
      }

      // =========================
      // SUCCESS
      // =========================
      setSent(true);
      setForm((f) => ({
        ...f,
        attendance: "",
        message: "",
      }));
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

      <h2>RSVP & Wishes</h2>

      <p className="lead">
        Please confirm your attendance and leave a message for us.
      </p>

      <form className="form" onSubmit={submit}>
        <label>
          Name
          <input
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            required
            placeholder="Name"
          />
        </label>

        <label>
          Number of Guests
          <select
            value={form.guests}
            onChange={(e) => update("guests", e.target.value)}
            required
          >
            <option value="1">1 Guest</option>
            <option value="2">2 Guests</option>
          </select>
        </label>

        <label>
          Attendance Confirmation
          <select
            value={form.attendance}
            onChange={(e) => update("attendance", e.target.value)}
            required
          >
            <option value="">Select an answer</option>

            <option value="Iya, saya akan datang">Yes, I Will Attend</option>

            <option value="Saya masih ragu">I’m Still Not Sure</option>

            <option value="Maaf, saya tidak bisa datang">
              Sorry, I Can’t Attend
            </option>
          </select>
        </label>

        <label>
          Message / Wedding Wishes
          <textarea
            rows="4"
            value={form.message}
            onChange={(e) => update("message", e.target.value)}
            placeholder="Write a short message and your best wishes..."
          />
        </label>

        <button
          className="button button--gold"
          type="submit"
          disabled={loading}
        >
          <Icon name="send" />
          {loading ? "Sending..." : "Send"}
        </button>

        {sent && (
          <small className="success">
            Your RSVP and message were successfully saved ✓
          </small>
        )}

        {error && <small className="error">{error}</small>}
      </form>

      {/* =========================
          MESSAGE / WISHES LIST
      ========================= */}
      <div className="wish-list">
        {messagesLoading && <p className="wish-loading">Loading messages...</p>}

        {!messagesLoading && messages.length === 0 && (
          <p className="wish-loading">
            No messages yet. Be the first to leave a prayer.
          </p>
        )}

        {messages.map((message) => (
          <article className="wish" key={message.id}>
            <strong>{message.name}</strong>

            <p>{message.message}</p>

            <small className="wish-time">{timeAgo(message.created_at)}</small>
          </article>
        ))}
      </div>
    </section>
  );
}
function timeAgo(dateString) {
  const now = new Date();
  const date = new Date(dateString);

  const seconds = Math.floor((now - date) / 1000);

  if (seconds < 60) {
    return "Just now";
  }

  const minutes = Math.floor(seconds / 60);

  if (minutes < 60) {
    return `${minutes} minute${minutes !== 1 ? "s" : ""} ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours} hour${hours !== 1 ? "s" : ""} ago`;
  }

  const days = Math.floor(hours / 24);

  if (days < 30) {
    return `${days} day${days !== 1 ? "s" : ""} ago`;
  }

  const months = Math.floor(days / 30);

  if (months < 12) {
    return `${months} month${months !== 1 ? "s" : ""} ago`;
  }

  const years = Math.floor(days / 365);

  return `${years} year${years !== 1 ? "s" : ""} ago`;
}
function Wishes() {
  const [wishes, setWishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  return (
    <section className="section wishes reveal">
      <div className="eyebrow">Wedding Wishes</div>

      <h2>Messages & Wishes</h2>

      <p className="lead">Thank you for your prayers and warm wishes for us.</p>

      {/* =========================
          DAFTAR UCAPAN
      ========================= */}

      <div className="wish-list">
        {loading && <p className="wish-loading">Loading messages...</p>}

        {!loading && error && <p className="error">{error}</p>}

        {!loading && !error && wishes.length === 0 && (
          <p className="wish-loading">
            No messages yet. Be the first to leave a prayer.
          </p>
        )}

        {wishes.map((wish) => (
          <article className="wish" key={wish.id}>
            <strong>{wish.name}</strong>

            <p>{wish.message}</p>

            <small className="wish-time">{timeAgo(wish.created_at)}</small>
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

        <div className="">With Love,</div>
        <div className="">Rifka & Imam</div>

        <small>12 • 09 • 2026</small>
      </div>
    </footer>
  );
}

function BottomNav({ musicOn, onMusic }) {
  const [active, setActive] = useState("home");

  useEffect(() => {
    const sections = document.querySelectorAll("section[id]");

    const handleScroll = () => {
      const scrollPosition = window.scrollY + window.innerHeight * 0.35;

      let currentSection = "home";

      sections.forEach((section) => {
        const sectionTop = section.offsetTop;
        const sectionBottom = sectionTop + section.offsetHeight;

        if (scrollPosition >= sectionTop && scrollPosition < sectionBottom) {
          currentSection = section.id;
        }
      });

      setActive(currentSection);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <nav className="bottom-nav">
      <a href="#home" className={active === "home" ? "active" : ""}>
        Home
      </a>

      <a href="#events" className={active === "events" ? "active" : ""}>
        Event
      </a>

      <a href="#rsvp" className={active === "rsvp" ? "active" : ""}>
        RSVP
      </a>

      <button type="button" onClick={onMusic}>
        <Icon name="volume" />
        <span>{musicOn ? "On" : "Off"}</span>
      </button>
    </nav>
  );
}
export default function App() {
  const params = new URLSearchParams(window.location.search);
  const guestToken = params.get("guest");

  const [guest, setGuest] = useState(null);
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
        setGuest(null);
        setGuestLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("guests")
        .select("id, name, token, name_style")
        .eq("token", guestToken)
        .maybeSingle();

      if (error) {
        console.error("Guest error:", error);
        console.error("Guest token:", guestToken);

        setGuestInvalid(true);
        setGuestLoading(false);
        return;
      }

      if (!data) {
        console.error("Guest not found:", guestToken);

        setGuestInvalid(true);
        setGuestLoading(false);
        return;
      }

      console.log("Guest found:", data);

      setGuest(data);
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
            Imam We are pleased to invite you to our wedding. Kindly check for
            more information about the event schedule and venue location by
            visiting: Rifka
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
            <Couple guest={guest} />
            <Countdown />
            <Events />
            <Story />
            <Gallery />
            <section className="gift-banner reveal">
              <div className="gift-banner__inner">
                <div>
                  <div className="eyebrow">Wedding Gift</div>

                  <h2>With Love</h2>

                  <p>
                    Your presence, prayers, and blessings are the greatest gifts
                    we could ever ask for.
                  </p>
                </div>

                <button
                  className="button"
                  type="button"
                  onClick={() => setGiftOpen(true)}
                >
                  <Icon name="gift" />
                  Wedding Gift
                </button>
              </div>
            </section>
            <RSVP
              guestName={guest?.name}
              guestId={guestId}
              guestToken={guestToken}
            />
            {/* <Wishes /> */}
            <Closing />
          </main>

          <BottomNav musicOn={musicOn} onMusic={toggleMusic} />

          {giftOpen && <Gift onClose={() => setGiftOpen(false)} />}
        </>
      )}
    </>
  );
}
