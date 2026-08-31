import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";
import * as XLSX from "xlsx";

function createSlug(name) {
  return name
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}
export default function Admin() {
  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(true);

  const [rsvps, setRsvps] = useState([]);
  const [wishes, setWishes] = useState([]);

  const [loading, setLoading] = useState(false);
  const [guests, setGuests] = useState([]);
  const [importing, setImporting] = useState(false);
  const [importMessage, setImportMessage] = useState("");
  // const [guestPage, setGuestPage] = useState(1);
  // const guestsPerPage = 5;

  const [guestSearch, setGuestSearch] = useState("");
  const [showAddGuest, setShowAddGuest] = useState(false);
  const [newGuestName, setNewGuestName] = useState("");
  const [addingGuest, setAddingGuest] = useState(false);
  const [addGuestMessage, setAddGuestMessage] = useState("");
  const [rsvpPage, setRsvpPage] = useState(1);
  const rsvpsPerPage = 10;
  const rsvpStartIndex = (rsvpPage - 1) * rsvpsPerPage;
  const [updatingGuest, setUpdatingGuest] = useState(null);
  const paginatedRsvps = rsvps.slice(
    rsvpStartIndex,
    rsvpStartIndex + rsvpsPerPage,
  );

  const totalRsvpPages = Math.ceil(rsvps.length / rsvpsPerPage);
  const loadGuests = async () => {
    const { data, error } = await supabase
      .from("guests")
      .select("*")
      .order("created_at", {
        ascending: false,
      });

    if (error) {
      console.error("Guest error:", error);
      return;
    }

    setGuests(data || []);
  };
  const handleExcelUpload = async (e) => {
  const file = e.target.files?.[0];

  if (!file) return;

  try {
    // =========================
    // 1. BACA FILE EXCEL
    // =========================
    const arrayBuffer = await file.arrayBuffer();

    const workbook = XLSX.read(arrayBuffer, {
      type: "array",
    });

    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];

    const rows = XLSX.utils.sheet_to_json(worksheet, {
      header: 1,
      defval: "",
    });

    console.log("Excel rows:", rows);

    // =========================
    // 2. AMBIL NAMA DARI EXCEL
    // =========================
    // Baris pertama dianggap header
    const names = rows
      .slice(1)
      .map((row) => String(row[0] || "").trim())
      .filter((name) => name !== "");

    console.log("Nama dari Excel:", names);

    if (names.length === 0) {
      alert("Tidak ada nama tamu yang ditemukan di Excel.");
      e.target.value = "";
      return;
    }

    // =========================
    // 3. AMBIL DATA TAMU DI DB
    // =========================
    const { data: existingGuests, error: existingError } = await supabase
      .from("guests")
      .select("id, name, slug, token, name_style");

    if (existingError) {
      throw existingError;
    }

    console.log("Guest di database:", existingGuests);

    // =========================
    // 4. CEK NAMA YANG SUDAH ADA
    // =========================
    const existingNames = new Set(
      (existingGuests || []).map((guest) =>
        guest.name.trim().toLowerCase()
      )
    );

    // INI PENTING:
    // newNames HARUS dibuat sebelum digunakan
    const newNames = names.filter(
      (name) => !existingNames.has(name.toLowerCase())
    );

    console.log("Nama baru:", newNames);

    if (newNames.length === 0) {
      alert("Semua nama dari Excel sudah ada di database.");
      e.target.value = "";
      return;
    }

    // =========================
    // 5. BUAT SLUG
    // =========================
    const createSlug = (name) => {
      return name
        .toLowerCase()
        .trim()
        .replace(/[^\p{L}\p{N}\s-]/gu, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");
    };

    // Slug yang sudah digunakan
    const usedSlugs = new Set(
      (existingGuests || [])
        .map((guest) => guest.slug)
        .filter(Boolean)
        .map((slug) => slug.toLowerCase())
    );

    // =========================
    // 6. SIAPKAN DATA UNTUK INSERT
    // =========================
    const guestsToInsert = [];

    newNames.forEach((name) => {
      const baseSlug = createSlug(name);

      let slug = baseSlug;
      let counter = 2;

      // Kalau slug sudah digunakan,
      // otomatis menjadi -2, -3, dst.
      while (usedSlugs.has(slug.toLowerCase())) {
        slug = `${baseSlug}-${counter}`;
        counter++;
      }

      usedSlugs.add(slug.toLowerCase());

      guestsToInsert.push({
        name: name,
        slug: slug,
        token: crypto.randomUUID(),
        name_style: "without_title",
      });
    });

    console.log("Data yang akan dimasukkan:", guestsToInsert);

    // =========================
    // 7. INSERT KE DATABASE
    // =========================
    const { error: insertError } = await supabase
      .from("guests")
      .insert(guestsToInsert);

    if (insertError) {
      throw insertError;
    }

    // =========================
    // 8. REFRESH DATA
    // =========================
    await loadData();

    alert(
      `Berhasil menambahkan ${guestsToInsert.length} tamu baru.\n\n` +
      `${names.length - newNames.length} nama sudah ada dan dilewati.`
    );

    // Reset input
    e.target.value = "";
  } catch (error) {
    console.error("Gagal membaca Excel:", error);

    alert(`Gagal upload Excel: ${error.message}`);

    e.target.value = "";
  }
};



  const handleGuestCSV = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    try {
      setImporting(true);
      setImportMessage("");

      const text = await file.text();

      const lines = text
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);

      if (lines.length < 2) {
        throw new Error("CSV belum memiliki data tamu.");
      }

      const headers = lines[0]
        .split(",")
        .map((header) => header.trim().toLowerCase());

      const nameIndex = headers.findIndex(
        (header) => header === "nama" || header === "name",
      );

      if (nameIndex === -1) {
        throw new Error('CSV harus memiliki kolom "Nama" atau "Name".');
      }

      const names = lines
        .slice(1)
        .map((line) => {
          const columns = line.split(",");

          return columns[nameIndex]?.replace(/^"|"$/g, "").trim();
        })
        .filter(Boolean);

      if (names.length === 0) {
        throw new Error("Tidak ada nama tamu yang ditemukan.");
      }

      const guestsToInsert = names.map((name) => ({
        name,
        token: crypto.randomUUID().replace(/-/g, ""),
        slug: createSlug(name),
      }));

      const { error } = await supabase.from("guests").upsert(guestsToInsert, {
        onConflict: "slug",
      });

      if (error) {
        throw error;
      }

      setImportMessage(`${names.length} tamu berhasil diimport.`);

      await loadGuests();
    } catch (error) {
      console.error("Import guest error:", error);

      setImportMessage(error.message || "Gagal mengimport tamu.");
    } finally {
      setImporting(false);

      e.target.value = "";
    }
  };

  const deleteGuest = async (id, name) => {
    const confirmed = window.confirm(`Hapus tamu "${name}"?`);

    if (!confirmed) return;

    const { error } = await supabase.from("guests").delete().eq("id", id);

    if (error) {
      console.error("Delete guest error:", error);

      setImportMessage("Gagal menghapus tamu.");

      return;
    }

    setGuests((current) => current.filter((guest) => guest.id !== id));

    setImportMessage(`"${name}" berhasil dihapus.`);
  };

  useEffect(() => {
    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setChecking(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const checkSession = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    setSession(session);
    setChecking(false);
  };

  const loadData = async () => {
    setLoading(true);

    const { data: rsvpData, error: rsvpError } = await supabase
      .from("rsvps")
      .select("*")
      .order("created_at", {
        ascending: false,
      });

    const { data: wishesData, error: wishesError } = await supabase
      .from("wishes")
      .select("*")
      .order("created_at", {
        ascending: false,
      });

    if (rsvpError) {
      console.error("RSVP error:", rsvpError);
    }

    if (wishesError) {
      console.error("Wishes error:", wishesError);
    }

    setRsvps(rsvpData || []);
    setWishes(wishesData || []);

    setLoading(false);
  };

  useEffect(() => {
    if (session) {
      loadData();
      loadGuests();
    }
  }, [session]);

  const logout = async () => {
    await supabase.auth.signOut();
  };

  if (checking) {
    return (
      <div className="admin-page">
        <div className="admin-loading">Memeriksa login...</div>
      </div>
    );
  }

  if (!session) {
    return <AdminLogin />;
  }

  const hadir = rsvps.filter(
    (item) => item.attendance === "Iya, saya akan datang",
  ).length;

  const ragu = rsvps.filter(
    (item) => item.attendance === "Saya masih ragu",
  ).length;

  const tidakHadir = rsvps.filter(
    (item) => item.attendance === "Maaf, saya tidak bisa datang",
  ).length;

  const totalGuests = rsvps
    .filter((item) => item.attendance === "Iya, saya akan datang")
    .reduce((total, item) => total + Number(item.guests || 0), 0);
  const addGuest = async (e) => {
    e.preventDefault();

    const name = newGuestName.trim();

    if (!name) {
      setAddGuestMessage("Nama tamu wajib diisi.");
      return;
    }

    setAddingGuest(true);
    setAddGuestMessage("");

    // Cek apakah nama sudah ada
    const { data: existingGuest, error: checkError } = await supabase
      .from("guests")
      .select("id, name")
      .ilike("name", name);

    if (checkError) {
      console.error("Check guest error:", checkError);
      setAddGuestMessage("Gagal memeriksa nama tamu.");
      setAddingGuest(false);
      return;
    }

    if (existingGuest && existingGuest.length > 0) {
      setAddGuestMessage("Nama tamu tersebut sudah ada.");
      setAddingGuest(false);
      return;
    }

    const token = crypto.randomUUID().replace(/-/g, "");

    const { data, error } = await supabase
      .from("guests")
      .insert([
        {
          name,
          token,
          slug: createSlug(name),
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Add guest error:", error);
      setAddGuestMessage("Tamu gagal ditambahkan.");
      setAddingGuest(false);
      return;
    }

    setGuests((current) => [data, ...current]);

    setNewGuestName("");
    setAddGuestMessage("Tamu berhasil ditambahkan.");
    setAddingGuest(false);
  };

  const filteredGuests = guests.filter((guest) =>
    guest.name?.toLowerCase().includes(guestSearch.toLowerCase()),
  );
  // const totalGuestPages = Math.ceil(filteredGuests.length / guestsPerPage);

  // const guestStartIndex = (guestPage - 1) * guestsPerPage;

  // const paginatedGuests = filteredGuests.slice(
  //   guestStartIndex,
  //   guestStartIndex + guestsPerPage,
  // );
  const toggleInvitationSent = async (guest) => {
    setUpdatingGuest(guest.id);

    const newStatus = !guest.invitation_sent;

    const { error } = await supabase
      .from("guests")
      .update({
        invitation_sent: newStatus,
      })
      .eq("id", guest.id);

    if (error) {
      console.error("Update invitation status error:", error);
      setUpdatingGuest(null);
      return;
    }

    setGuests((current) =>
      current.map((item) =>
        item.id === guest.id
          ? {
              ...item,
              invitation_sent: newStatus,
            }
          : item,
      ),
    );

    setUpdatingGuest(null);
  };
  const updateNameStyle = async (guestId, style) => {
    const { error } = await supabase
      .from("guests")
      .update({
        name_style: style,
      })
      .eq("id", guestId);

    if (error) {
      console.error("Update name style error:", error);
      return;
    }

    setGuests((current) =>
      current.map((guest) =>
        guest.id === guestId
          ? {
              ...guest,
              name_style: style,
            }
          : guest,
      ),
    );
  };

  return (
    <div className="admin-page">
      <header className="admin-header">
        <div>
          <div className="eyebrow">Wedding Administration</div>

          <h1>Rifka & Imam</h1>

          <p>RSVP & Wedding Wishes</p>
        </div>

        <button className="button button--gold" onClick={logout}>
          Logout
        </button>
      </header>

      <main className="admin-content">
        {/* =========================
            STATISTICS
        ========================= */}

        <section className="admin-stats">
          <StatCard title="Total RSVP" value={rsvps.length} />

          <StatCard title="Akan Hadir" value={hadir} />

          <StatCard title="Masih Ragu" value={ragu} />

          <StatCard title="Tidak Hadir" value={tidakHadir} />

          <StatCard title="Total Tamu" value={totalGuests} />
        </section>

        {/* =========================
            RSVP
        ========================= */}

        <section className="admin-card">
          <div className="admin-card__header">
            <div>
              <div className="eyebrow">Guest Confirmation</div>

              <h2>Daftar RSVP</h2>
            </div>

            <div className="admin-actions">
              <button className="button" onClick={loadData} disabled={loading}>
                {loading ? "Memuat..." : "Refresh"}
              </button>

              <button
                className="button button--gold"
                onClick={() => exportRSVP(rsvps)}
                disabled={rsvps.length === 0}
              >
                Export CSV
              </button>
            </div>
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Nama</th>
                  <th>Jumlah</th>
                  <th>Kehadiran</th>
                  <th>Pesan</th>
                  <th>Tanggal</th>
                </tr>
              </thead>

              <tbody>
                {rsvps.length === 0 ? (
                  <tr>
                    <td colSpan="5">Belum ada RSVP.</td>
                  </tr>
                ) : (
                  paginatedRsvps.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.name}</strong>
                      </td>

                      <td>{item.guests}</td>

                      <td>
                        <span className="admin-status">{item.attendance}</span>
                      </td>

                      <td>{item.message || "-"}</td>

                      <td>{formatDate(item.created_at)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            {/* PAGINATION */}
            <div className="admin-pagination">
              <div className="admin-pagination__info">
                Menampilkan{" "}
                <strong>{rsvps.length === 0 ? 0 : rsvpStartIndex + 1}</strong>
                {"–"}
                <strong>
                  {Math.min(rsvpStartIndex + rsvpsPerPage, rsvps.length)}
                </strong>
                {" dari "}
                <strong>{rsvps.length}</strong> RSVP
              </div>

              <div className="admin-pagination__controls">
                <button
                  className="button"
                  disabled={rsvpPage === 1}
                  onClick={() => setRsvpPage((page) => Math.max(1, page - 1))}
                >
                  ← Sebelumnya
                </button>

                <span>
                  Halaman <strong>{rsvpPage}</strong> dari{" "}
                  <strong>{totalRsvpPages || 1}</strong>
                </span>

                <button
                  className="button"
                  disabled={rsvpPage >= totalRsvpPages || totalRsvpPages === 0}
                  onClick={() =>
                    setRsvpPage((page) => Math.min(totalRsvpPages, page + 1))
                  }
                >
                  Berikutnya →
                </button>
              </div>
            </div>
          </div>
        </section>
        {/* =========================
              GUEST LIST
          ========================= */}

        <section className="admin-card">
          <div className="admin-card__header">
            <div>
              <div className="eyebrow">Personalized Invitation</div>

              <h2>Guest List</h2>

              <p>Import daftar tamu dan buat link undangan personal.</p>
            </div>
            <div className="admin-actions">
              <button className="button" onClick={loadData} disabled={loading}>
                {loading ? "Memuat..." : "Refresh"}
              </button>

              <label className="button button--gold">
                Upload Excel
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleExcelUpload}
                  hidden
                />
              </label>

              <button
                className="button button--gold"
                onClick={() => exportRSVP(rsvps)}
                disabled={rsvps.length === 0}
              >
                Export CSV
              </button>
            </div>
            <label className="button button--gold admin-upload">
              {importing ? "Importing..." : "Import CSV"}

              <input
                type="file"
                accept=".csv"
                hidden
                disabled={importing}
                onChange={handleGuestCSV}
              />
            </label>
          </div>

          {importMessage && (
            <div className="admin-import-message">{importMessage}</div>
          )}
          <div className="admin-card__header">
            <div>
              <div className="eyebrow">Guest Management</div>
              <h2>Daftar Tamu</h2>
            </div>

            <button
              className="button button--gold"
              onClick={() => {
                setShowAddGuest(true);
                setAddGuestMessage("");
              }}
            >
              + Tambah Tamu
            </button>
          </div>

          <div className="guest-toolbar">
            <input
              type="text"
              placeholder="Cari nama tamu..."
              value={guestSearch}
              onChange={(e) => {
                setGuestSearch(e.target.value);
                setGuestPage(1);
              }}
            />

            <span>
              {filteredGuests.length} dari {guests.length} tamu
            </span>
          </div>
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Nama Tamu</th>
                  <th>RSVP</th>
                  <th>Jumlah</th>
                  <th>Personalized Link</th>
                  <th>Undangan</th>
                  <th>Aksi</th>
                </tr>
              </thead>

              <tbody>
                {guests.length === 0 ? (
                  <tr>
                    <td colSpan="6">Belum ada tamu.</td>
                  </tr>
                ) : (
                  // paginatedGuests.map((guest) => {
                  filteredGuests.map((guest) => {
                    const link = `${window.location.origin}/?guest=${guest.token}`;

                    const rsvp = rsvps.find(
                      (item) => item.guest_id === guest.id,
                    );

                    return (
                      <tr key={guest.id}>
                        <td>
                          <strong>{guest.name}</strong>
                        </td>
                        <td>
                          {rsvp ? (
                            <span className="admin-status">
                              {rsvp.attendance}
                            </span>
                          ) : (
                            <span>Belum RSVP</span>
                          )}
                        </td>

                        <td>{rsvp ? rsvp.guests : "-"}</td>
                        <td>
                          <label className="guest-sent-checkbox">
                            <input
                              type="checkbox"
                              checked={guest.invitation_sent || false}
                              disabled={updatingGuest === guest.id}
                              onChange={() => toggleInvitationSent(guest)}
                            />

                            <span>
                              {guest.invitation_sent
                                ? "Sudah dikirim"
                                : "Belum dikirim"}
                            </span>
                          </label>
                          <select
                            value={guest.name_style || "without_title"}
                            onChange={(e) =>
                              updateNameStyle(guest.id, e.target.value)
                            }
                          >
                            <option value="without_title">Tanpa Gelar</option>

                            <option value="with_title">Dengan Gelar</option>
                          </select>
                        </td>
                        <td>
                          <small>{link}</small>
                        </td>

                        <td>
                          <div className="admin-guest-actions">
                            <button
                              className="button"
                              onClick={() => {
                                const link = `${window.location.origin}/?guest=${guest.token}`;

                                const message = [
                                  `Dear ${guest.name},`,
                                  ``,
                                  `We are pleased to invite you to our wedding.`,
                                  ``,
                                  `Kindly check for more information about the event schedule and venue location by visiting:`,
                                  ``,
                                  link,
                                  ``,
                                  `It would be a great honor for us if you could attend and give us your blessing and prayers.`,
                                  ``,
                                  `Warm Regards,`,
                                  `Imam & Rifka`,
                                ].join("\r\n");

                                const whatsappUrl =
                                  `https://api.whatsapp.com/send?text=` +
                                  encodeURIComponent(message);

                                window.open(whatsappUrl, "_blank");
                              }}
                            >
                              Kirim WhatsApp
                            </button>

                            <button
                              className="button button--danger"
                              onClick={() => deleteGuest(guest.id, guest.name)}
                            >
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
            {/* <div className="admin-pagination">
              <div className="admin-pagination__info">
                Menampilkan{" "}
                <strong>
                  {filteredGuests.length === 0 ? 0 : guestStartIndex + 1}
                </strong>
                {"–"}
                <strong>
                  {Math.min(
                    guestStartIndex + guestsPerPage,
                    filteredGuests.length,
                  )}
                </strong>
                {" dari "}
                <strong>{filteredGuests.length}</strong> tamu
              </div>

              <div className="admin-pagination__controls">
                <button
                  className="button"
                  disabled={guestPage === 1}
                  onClick={() => setGuestPage((page) => Math.max(1, page - 1))}
                >
                  ← Sebelumnya
                </button>

                <span>
                  Halaman <strong>{guestPage}</strong> dari{" "}
                  <strong>{totalGuestPages || 1}</strong>
                </span>

                <button
                  className="button"
                  disabled={guestPage >= totalGuestPages}
                  onClick={() =>
                    setGuestPage((page) => Math.min(totalGuestPages, page + 1))
                  }
                >
                  Berikutnya →
                </button>
              </div>
            </div> */}
          </div>
        </section>
        {/* =========================
            WISHES
        ========================= */}

        {/* <section className="admin-card">
          <div className="admin-card__header">
            <div>
              <div className="eyebrow">Wedding Wishes</div>

              <h2>Doa & Ucapan</h2>
            </div>
          </div>

          <div className="admin-wishes">
            {wishes.length === 0 ? (
              <p>Belum ada ucapan.</p>
            ) : (
              wishes.map((wish) => (
                <article className="admin-wish" key={wish.id}>
                  <strong>{wish.name}</strong>

                  <p>{wish.message}</p>

                  <small>{formatDate(wish.created_at)}</small>
                </article>
              ))
            )}
          </div>
        </section> */}
      </main>
      {showAddGuest && (
        <div className="modal-backdrop" onClick={() => setShowAddGuest(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="modal__close"
              onClick={() => setShowAddGuest(false)}
            >
              ×
            </button>

            <div className="eyebrow">Guest Management</div>

            <h2>Tambah Tamu</h2>

            <p>
              Tambahkan tamu secara manual. Link personal akan dibuat otomatis.
            </p>

            <form onSubmit={addGuest} className="form">
              <label>
                Nama Tamu
                <input
                  type="text"
                  value={newGuestName}
                  onChange={(e) => setNewGuestName(e.target.value)}
                  placeholder="Contoh: Pak Bambang"
                  autoFocus
                  required
                />
              </label>

              <button
                className="button button--gold"
                type="submit"
                disabled={addingGuest}
              >
                {addingGuest ? "Menambahkan..." : "Tambah Tamu"}
              </button>

              {addGuestMessage && (
                <small className="success">{addGuestMessage}</small>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================
   LOGIN
========================= */

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const login = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError("Email atau password salah.");
    }

    setLoading(false);
  };

  return (
    <div className="admin-login">
      <div className="admin-login__card">
        <div className="eyebrow">Rifka & Imam</div>

        <h1>Admin Login</h1>

        <p>Masuk untuk melihat RSVP dan ucapan.</p>

        <form className="form" onSubmit={login}>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              required
            />
          </label>

          <button
            className="button button--gold"
            type="submit"
            disabled={loading}
          >
            {loading ? "Masuk..." : "Login"}
          </button>

          {error && <small className="error">{error}</small>}
        </form>
      </div>
    </div>
  );
}

/* =========================
   STAT CARD
========================= */

function StatCard({ title, value }) {
  return (
    <div className="admin-stat">
      <span>{title}</span>

      <strong>{value}</strong>
    </div>
  );
}

/* =========================
   DATE FORMAT
========================= */

function formatDate(date) {
  if (!date) return "-";

  return new Date(date).toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}
function exportRSVP(rsvps) {
  if (!rsvps || rsvps.length === 0) {
    return;
  }

  const headers = ["Nama", "Jumlah Tamu", "Kehadiran", "Pesan", "Tanggal"];

  const rows = rsvps.map((item) => [
    item.name || "",
    item.guests || "",
    item.attendance || "",
    item.message || "",
    formatDate(item.created_at),
  ]);

  const csv = [headers, ...rows]
    .map((row) =>
      row
        .map((value) => {
          const text = String(value).replace(/"/g, '""');

          return `"${text}"`;
        })
        .join(","),
    )
    .join("\n");

  // BOM supaya Excel membaca UTF-8 dengan benar
  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = "RSVP-Imam-Rifka.csv";

  document.body.appendChild(link);

  link.click();

  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

function parseCSV(text) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return [];
  }

  const headers = lines[0]
    .split(",")
    .map((header) => header.trim().toLowerCase());

  const nameIndex = headers.findIndex(
    (header) => header === "nama" || header === "name",
  );

  if (nameIndex === -1) {
    throw new Error('CSV harus memiliki kolom "Nama" atau "Name".');
  }

  return lines
    .slice(1)
    .map((line) => {
      const columns = line.split(",");

      return columns[nameIndex]?.replace(/^"|"$/g, "").trim();
    })
    .filter(Boolean);
}

async function importGuestsFromCSV(file) {
  const text = await file.text();

  const names = parseCSV(text);

  if (names.length === 0) {
    throw new Error("Tidak ada nama tamu yang ditemukan.");
  }

  const guests = names.map((name) => ({
    name,
    slug: createSlug(name),
  }));

  const { data, error } = await supabase
    .from("guests")
    .upsert(guests, {
      onConflict: "slug",
    })
    .select();

  if (error) {
    throw error;
  }

  return data;
}
