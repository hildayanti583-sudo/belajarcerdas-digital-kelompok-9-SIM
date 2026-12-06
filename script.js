
/* =========================================
   1. KONFIGURASI DAN STRUKTUR DATA
========================================= */

const schemas = {
  pelanggan: {
    label: "Pelanggan",
    fields: [
      ["Pelanggan_ID", "ID Pelanggan", "text", true],
      ["Nama_Pelanggan", "Nama Pelanggan", "text", true],
      ["Email", "Email", "email"],
      ["Kota", "Kota", "text"],
      ["Segmen", "Segmen", "select", ["Reguler", "Premium", "VIP"]]
    ]
  },
  kursus: {
    label: "Kursus",
    fields: [
      ["Kursus_ID", "ID Kursus", "text", true],
      ["Nama_Kursus", "Nama Kursus", "text", true],
      ["Kategori", "Kategori", "text", true],
      ["Harga_Normal_Rp", "Harga Normal (Rp)", "number"],
      ["Pengajar_ID", "ID Pengajar", "text"]
    ]
  },
  pengajar: {
    label: "Pengajar",
    fields: [
      ["Pengajar_ID", "ID Pengajar", "text", true],
      ["Nama_Pengajar", "Nama Pengajar", "text", true],
      ["Spesialisasi", "Spesialisasi", "text"],
      ["Status", "Status", "select", ["Aktif", "Tidak Aktif"]]
    ]
  },
  promosi: {
    label: "Promosi",
    fields: [
      ["Promosi_ID", "ID Promosi", "text", true],
      ["Nama_Promosi", "Nama Promosi", "text", true],
      ["Jenis_Promosi", "Jenis Promosi", "text"],
      ["Diskon_Persen", "Diskon (%)", "number"],
      ["Tanggal_Mulai", "Tanggal Mulai", "date"],
      ["Tanggal_Selesai", "Tanggal Selesai", "date"],
      ["Biaya_Promosi_Rp", "Biaya Promosi (Rp)", "number"]
    ]
  },
  langganan: {
    label: "Langganan",
    fields: [
      ["Langganan_ID", "ID Langganan", "text", true],
      ["Pelanggan_ID", "ID Pelanggan", "text", true],
      ["Kursus_ID", "ID Kursus", "text", true],
      ["Promosi_ID", "ID Promosi", "text"],
      ["Tanggal_Mulai", "Tanggal Mulai", "date", true],
      ["Tanggal_Selesai", "Tanggal Selesai", "date"],
      ["Status_Langganan", "Status Langganan", "select", ["Aktif", "Selesai", "Dibatalkan"]]
    ]
  },
  pembayaran: {
    label: "Pembayaran",
    fields: [
      ["Pembayaran_ID", "ID Pembayaran", "text", true],
      ["Langganan_ID", "ID Langganan", "text", true],
      ["Tanggal_Pembayaran", "Tanggal Pembayaran", "date", true],
      ["Jumlah_Rp", "Jumlah Pembayaran (Rp)", "number", true],
      ["Status_Pembayaran", "Status Pembayaran", "select", ["Lunas", "Menunggu", "Gagal"]]
    ]
  },
  aktivitas: {
    label: "Aktivitas",
    fields: [
      ["Aktivitas_ID", "ID Aktivitas", "text", true],
      ["Langganan_ID", "ID Langganan", "text"],
      ["Pelanggan_ID", "ID Pelanggan", "text"],
      ["Tanggal_Aktivitas", "Tanggal Aktivitas", "date"],
      ["Jenis_Aktivitas", "Jenis Aktivitas", "text"],
      ["Durasi_Menit", "Durasi (Menit)", "number"]
    ]
  },
  honor: {
    label: "Honor Pengajar",
    fields: [
      ["Honor_ID", "ID Honor", "text", true],
      ["Pengajar_ID", "ID Pengajar", "text", true],
      ["Kursus_ID", "ID Kursus", "text"],
      ["Tanggal", "Tanggal", "date", true],
      ["Jumlah_Pertemuan", "Jumlah Pertemuan", "number", true],
      ["Honor_Per_Pertemuan_Rp", "Honor per Pertemuan (Rp)", "number", true]
    ]
  },
  biaya: {
    label: "Biaya",
    fields: [
      ["Biaya_ID", "ID Biaya", "text", true],
      ["Tanggal", "Tanggal", "date", true],
      ["Jenis_Biaya", "Jenis Biaya", "text", true],
      ["Keterangan", "Keterangan", "text"],
      ["Jumlah_Rp", "Jumlah Biaya (Rp)", "number", true],
      ["Promosi_ID", "ID Promosi", "text"],
      ["Kursus_ID", "ID Kursus", "text"]
    ]
  }
};

/* =========================================
   2. PENYIMPANAN DATA SEMENTARA
========================================= */

// Membuat seluruh tabel dalam kondisi kosong.
function createEmptyData() {
  return {
    pelanggan: [],
    kursus: [],
    pengajar: [],
    promosi: [],
    langganan: [],
    pembayaran: [],
    aktivitas: [],
    honor: [],
    biaya: []
  };
}

// Data hanya disimpan sementara di memori halaman.
let dataStore = createEmptyData();

let currentTable = "pelanggan";
let editingIndex = null;
let charts = {};
let notificationTimer = null;

/* =========================================
   3. FUNGSI DASAR
========================================= */

// Tidak menyimpan data ke localStorage.
// Data akan hilang ketika halaman dimuat ulang.
function saveData() {
  // Penyimpanan permanen dinonaktifkan.
}

function formatRupiah(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(Number(value) || 0);
}

function numberValue(value) {
  if (typeof value === "number") return value;

  const cleaned = String(value ?? "")
    .replace(/[^\d,.-]/g, "")
    .replace(/\./g, "")
    .replace(",", ".");

  return Number(cleaned) || 0;
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function parseDate(value) {
  if (!value) return null;

  if (value instanceof Date && !isNaN(value)) {
    return value;
  }

  if (typeof value === "number") {
    const date = new Date(Date.UTC(1899, 11, 30) + value * 86400000);
    return isNaN(date) ? null : date;
  }

  const text = String(value).trim();

  let match = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);

  if (match) {
    return new Date(
      Number(match[3]),
      Number(match[2]) - 1,
      Number(match[1])
    );
  }

  match = text.match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (match) {
    return new Date(
      Number(match[1]),
      Number(match[2]) - 1,
      Number(match[3])
    );
  }

  const date = new Date(text);
  return isNaN(date) ? null : date;
}

function formatDate(value) {
  if (!value) return "-";

  const date = parseDate(value);
  if (!date) return escapeHTML(value);

  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function dateInRange(value, start, end) {
  const date = parseDate(value);
  if (!date) return false;

  const startDate = start ? new Date(start + "T00:00:00") : null;
  const endDate = end ? new Date(end + "T23:59:59") : null;

  return (!startDate || date >= startDate) &&
         (!endDate || date <= endDate);
}

function sum(values) {
  return values.reduce(
    (total, value) => total + (Number(value) || 0),
    0
  );
}

function getPrimaryKey(table) {
  return schemas[table].fields[0][0];
}

function notify(message) {
  const box = document.getElementById("appNotification");
  if (!box) return;

  box.textContent = message;
  box.classList.remove("hidden");

  clearTimeout(notificationTimer);

  notificationTimer = setTimeout(() => {
    box.classList.add("hidden");
  }, 3000);
}

/* =========================================
   4. LOGIN DAN NAVIGASI
========================================= */

const loginPage = document.getElementById("loginPage");
const app = document.getElementById("app");

document.getElementById("loginForm").addEventListener("submit", event => {
  event.preventDefault();

  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;
  const error = document.getElementById("loginError");

  if (username === "operator" && password === "12345") {
    error.textContent = "";
    loginPage.classList.add("hidden");
    app.classList.remove("hidden");

    showPage("dashboard");
    refreshAll();
  } else {
    error.textContent = "Username atau password demo tidak sesuai.";
  }
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  app.classList.add("hidden");
  loginPage.classList.remove("hidden");
  document.getElementById("loginForm").reset();
});

function showPage(page) {
  document.querySelectorAll(".page-section").forEach(section => {
    section.classList.add("hidden");
  });

  const target = document.getElementById("page-" + page);
  if (target) target.classList.remove("hidden");

  document.querySelectorAll(".nav-link").forEach(button => {
    button.classList.toggle("active", button.dataset.page === page);
  });

  const labels = {
    dashboard: "Dashboard",
    data: "Manajemen Data",
    processing: "Pengolahan Data",
    reports: "Laporan & Visualisasi"
  };

  document.getElementById("breadcrumbCurrent").textContent =
    labels[page] || "Dashboard";

  if (page === "data") {
    renderTable();
  }

  if (page === "dashboard" || page === "reports") {
    refreshDashboard();
    drawCharts();
  }
}

document.querySelectorAll(".nav-link").forEach(button => {
  button.addEventListener("click", () => {
    showPage(button.dataset.page);
  });
});

/* =========================================
   5. MANAJEMEN TABEL
========================================= */

function displayValue(table, field, value) {
  if (value === null || value === undefined || value === "") {
    return "-";
  }

  if (field.toLowerCase().includes("tanggal")) {
    return formatDate(value);
  }

  if (
    field.endsWith("_Rp") ||
    field.includes("Honor_Per_Pertemuan") ||
    field === "Harga_Normal_Rp" ||
    field === "Jumlah_Rp" ||
    field === "Biaya_Promosi_Rp"
  ) {
    return formatRupiah(value);
  }

  return escapeHTML(value);
}

function renderTable(tableKey = currentTable, searchTerm = "") {
  currentTable = tableKey;

  const schema = schemas[tableKey];
  const rows = dataStore[tableKey] || [];

  const head = document.getElementById("tableHead");
  const body = document.getElementById("tableBody");

  if (!schema) return;

  document.getElementById("currentTableLabel").textContent =
    "Data " + schema.label;

  head.innerHTML = `
    <tr>
      ${schema.fields.map(field =>
        `<th>${escapeHTML(field[1])}</th>`
      ).join("")}
      <th>Aksi</th>
    </tr>
  `;

  const filtered = rows
    .map((row, index) => ({ row, index }))
    .filter(item => {
      const text = Object.values(item.row).join(" ").toLowerCase();
      return text.includes(searchTerm.toLowerCase());
    });

  if (filtered.length === 0) {
    body.innerHTML = `
      <tr>
        <td colspan="${schema.fields.length + 1}"
            style="text-align:center;padding:30px">
          Tidak ada data yang ditemukan.
        </td>
      </tr>
    `;
  } else {
    body.innerHTML = filtered.map(item => `
      <tr>
        ${schema.fields.map(field => `
          <td>${displayValue(
            tableKey,
            field[0],
            item.row[field[0]]
          )}</td>
        `).join("")}
        <td>
          <button class="table-action"
            data-action="edit"
            data-index="${item.index}">Edit</button>

          <button class="table-action delete"
            data-action="delete"
            data-index="${item.index}">Hapus</button>
        </td>
      </tr>
    `).join("");
  }

  document.getElementById("tableCount").textContent =
    `Menampilkan ${filtered.length} dari ${rows.length} data`;
}

document.getElementById("dataTabs").addEventListener("click", event => {
  const button = event.target.closest("[data-table]");
  if (!button) return;

  currentTable = button.dataset.table;

  document.querySelectorAll(".tab").forEach(tab => {
    tab.classList.toggle("active", tab === button);
  });

  document.getElementById("tableSearch").value = "";
  renderTable(currentTable);
});

document.getElementById("tableSearch").addEventListener("input", event => {
  renderTable(currentTable, event.target.value);
});

document.getElementById("tableBody").addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  const index = Number(button.dataset.index);

  if (button.dataset.action === "edit") {
    openDataModal(currentTable, index);
  }

  if (button.dataset.action === "delete") {
    deleteData(currentTable, index);
  }
});

/* =========================================
   6. TAMBAH, EDIT, DAN HAPUS DATA
========================================= */

const dataModal = document.getElementById("dataModal");
const dataForm = document.getElementById("dataForm");

function openDataModal(table, index = null) {
  currentTable = table;
  editingIndex = index;

  const schema = schemas[table];
  const existing = index !== null ? dataStore[table][index] : {};

  document.getElementById("modalTitle").textContent =
    index === null
      ? "Tambah Data " + schema.label
      : "Edit Data " + schema.label;

  document.getElementById("modalDescription").textContent =
    index === null
      ? "Masukkan informasi baru."
      : "Perbarui informasi data.";

  const formFields = document.getElementById("formFields");

  formFields.innerHTML = schema.fields.map(field => {
    const [key, label, type, requiredOrOptions] = field;

    const required = requiredOrOptions === true;
    const options = Array.isArray(requiredOrOptions)
      ? requiredOrOptions
      : [];

    let control = "";

    if (type === "select") {
      control = `
        <select id="field_${key}" name="${key}"
          ${required ? "required" : ""}>
          <option value="">Pilih ${escapeHTML(label)}</option>
          ${options.map(option => `
            <option value="${escapeHTML(option)}"
              ${String(existing[key] ?? "") === option ? "selected" : ""}>
              ${escapeHTML(option)}
            </option>
          `).join("")}
        </select>
      `;
    } else {
      control = `
        <input
          id="field_${key}"
          name="${key}"
          type="${type}"
          value="${escapeHTML(existing[key] ?? "")}"
          ${required ? "required" : ""}
          ${type === "number" ? 'min="0" step="any"' : ""}
          placeholder="Masukkan ${escapeHTML(label.toLowerCase())}"
        >
      `;
    }

    return `
      <div class="field">
        <label for="field_${key}">
          ${escapeHTML(label)}${required ? " *" : ""}
        </label>
        ${control}
      </div>
    `;
  }).join("");

  dataModal.classList.remove("hidden");
}

function closeDataModal() {
  dataModal.classList.add("hidden");
  dataForm.reset();
  editingIndex = null;
}

document.getElementById("addDataBtn").addEventListener("click", () => {
  openDataModal(currentTable);
});

document.getElementById("closeModal").addEventListener("click", closeDataModal);
document.getElementById("cancelModal").addEventListener("click", closeDataModal);

dataModal.addEventListener("click", event => {
  if (event.target === dataModal) closeDataModal();
});

dataForm.addEventListener("submit", event => {
  event.preventDefault();

  const schema = schemas[currentTable];
  const formData = new FormData(dataForm);
  const record = {};

  schema.fields.forEach(field => {
    const key = field[0];
    const type = field[2];

    let value = formData.get(key);

    if (type === "number") {
      value = numberValue(value);
    } else {
      value = String(value ?? "").trim();
    }

    record[key] = value;
  });

  const primaryKey = getPrimaryKey(currentTable);

  const duplicate = dataStore[currentTable].some((row, index) => {
    return String(row[primaryKey]).toLowerCase() ===
      String(record[primaryKey]).toLowerCase() &&
      index !== editingIndex;
  });

  if (duplicate) {
    notify("ID sudah digunakan. Silakan gunakan ID yang berbeda.");
    return;
  }

  const isEditing = editingIndex !== null;

  if (!isEditing) {
    dataStore[currentTable].push(record);
  } else {
    dataStore[currentTable][editingIndex] = record;
  }

  saveData();
  closeDataModal();
  renderTable();
  refreshAll();

  notify(
    isEditing
      ? "Data berhasil diperbarui."
      : "Data berhasil ditambahkan."
  );
});

function deleteData(table, index) {
  const record = dataStore[table][index];
  const primaryKey = getPrimaryKey(table);

  if (!confirm(
    `Apakah Anda yakin ingin menghapus data ${record[primaryKey]}?`
  )) {
    return;
  }

  dataStore[table].splice(index, 1);

  saveData();
  renderTable();
  refreshAll();

  notify("Data berhasil dihapus.");
}

/* =========================================
   7. IMPORT EXCEL DAN CSV
========================================= */

document.getElementById("importBtn").addEventListener("click", () => {
  document.getElementById("fileInput").click();
});

document.getElementById("fileInput").addEventListener("change", async event => {
  const file = event.target.files[0];
  if (!file) return;

  try {
    const extension = file.name.split(".").pop().toLowerCase();
    let rows = [];

    if (extension === "csv") {
      rows = parseCSV(await file.text());
      rows = normalizeImportedRows(currentTable, rows);

    } else if (["xlsx", "xls"].includes(extension)) {
      if (typeof XLSX === "undefined") {
        throw new Error(
          "Library Excel belum tersedia. Periksa koneksi internet."
        );
      }

      const buffer = await file.arrayBuffer();

      const workbook = XLSX.read(buffer, {
        type: "array",
        cellDates: true
      });

      let bestRows = [];
      let bestScore = 0;

      workbook.SheetNames.forEach(sheetName => {
        const sheet = workbook.Sheets[sheetName];

        const sourceRows = XLSX.utils.sheet_to_json(sheet, {
          defval: "",
          raw: false
        });

        if (!sourceRows.length) return;

        const normalized = normalizeImportedRows(
          currentTable,
          sourceRows
        );

        const score = normalized.reduce((max, row) => {
          return Math.max(max, Object.keys(row).length);
        }, 0);

        if (score > bestScore) {
          bestScore = score;
          bestRows = normalized;
        }
      });

      if (!bestRows.length) {
        throw new Error(
          "Tidak ditemukan sheet yang sesuai dengan kategori " +
          schemas[currentTable].label
        );
      }

      rows = bestRows;

    } else {
      throw new Error("Gunakan file Excel atau CSV.");
    }

    const primaryKey = getPrimaryKey(currentTable);

    const existingIds = new Set(
      dataStore[currentTable].map(row =>
        String(row[primaryKey] || "").trim().toLowerCase()
      )
    );

    const valid = [];
    let skipped = 0;

    rows.forEach(row => {
      const id = String(row[primaryKey] || "")
        .trim()
        .toLowerCase();

      if (!id || existingIds.has(id)) {
        skipped++;
        return;
      }

      existingIds.add(id);
      valid.push(row);
    });

    if (!valid.length) {
      throw new Error(
        "Tidak ada data baru. Periksa kolom ID atau data duplikat."
      );
    }

    const approved = confirm(
      `Ditemukan ${valid.length} data baru untuk kategori ` +
      `${schemas[currentTable].label}.\n` +
      `${skipped} baris dilewati karena ID kosong atau duplikat.\n\n` +
      "Lanjutkan impor?"
    );

    if (!approved) return;

    dataStore[currentTable].push(...valid);

    saveData();
    renderTable();
    refreshAll();

    notify(`${valid.length} data berhasil diimpor.`);

  } catch (error) {
    console.error("Import error:", error);
    alert("Import gagal: " + error.message);

  } finally {
    event.target.value = "";
  }
});

function parseCSV(text) {
  const lines = [];
  let row = [];
  let cell = "";
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1];

    if (char === '"' && quoted && next === '"') {
      cell += '"';
      i++;

    } else if (char === '"') {
      quoted = !quoted;

    } else if (char === "," && !quoted) {
      row.push(cell);
      cell = "";

    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && next === "\n") i++;

      row.push(cell);

      if (row.some(value => value.trim() !== "")) {
        lines.push(row);
      }

      row = [];
      cell = "";

    } else {
      cell += char;
    }
  }

  row.push(cell);

  if (row.some(value => value.trim() !== "")) {
    lines.push(row);
  }

  if (!lines.length) return [];

  const headers = lines.shift().map(header =>
    String(header).replace(/^\uFEFF/, "").trim()
  );

  return lines.map(values => {
    const record = {};

    headers.forEach((header, index) => {
      record[header] = values[index] ?? "";
    });

    return record;
  });
}

function normalizeHeader(value) {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function normalizeImportedRows(table, rows) {
  const fields = schemas[table].fields;
  const aliases = {};

  fields.forEach(([key, label]) => {
    aliases[normalizeHeader(key)] = key;
    aliases[normalizeHeader(label)] = key;
  });

  const commonAliases = {
    idpelanggan: "Pelanggan_ID",
    pelangganid: "Pelanggan_ID",
    idkursus: "Kursus_ID",
    kursusid: "Kursus_ID",
    idpengajar: "Pengajar_ID",
    pengajarid: "Pengajar_ID",
    idpromosi: "Promosi_ID",
    promosiid: "Promosi_ID",
    idlangganan: "Langganan_ID",
    langgananid: "Langganan_ID",
    idpembayaran: "Pembayaran_ID",
    pembayaranid: "Pembayaran_ID",
    idaktivitas: "Aktivitas_ID",
    aktivitasid: "Aktivitas_ID",
    idhonor: "Honor_ID",
    honorid: "Honor_ID",
    idbiaya: "Biaya_ID",
    biayaid: "Biaya_ID",

    tanggal: table === "pembayaran"
      ? "Tanggal_Pembayaran"
      : table === "aktivitas"
      ? "Tanggal_Aktivitas"
      : "Tanggal",

    tanggalbayar: "Tanggal_Pembayaran",
    tanggalpembayaran: "Tanggal_Pembayaran",
    tanggalaktivitas: "Tanggal_Aktivitas",
    tanggalmulai: "Tanggal_Mulai",
    tanggalselesai: "Tanggal_Selesai",

    jumlah: table === "honor"
      ? "Jumlah_Pertemuan"
      : "Jumlah_Rp",

    jumlahpembayaran: "Jumlah_Rp",
    jumlahbiaya: "Jumlah_Rp",
    harganormal: "Harga_Normal_Rp",
    biayapromosi: "Biaya_Promosi_Rp",
    durasi: "Durasi_Menit",
    durasimenit: "Durasi_Menit",
    jumlahpertemuan: "Jumlah_Pertemuan",
    honorperpertemuan: "Honor_Per_Pertemuan_Rp",

    status: table === "pembayaran"
      ? "Status_Pembayaran"
      : table === "langganan"
      ? "Status_Langganan"
      : "Status"
  };

  Object.assign(aliases, commonAliases);

  return rows.map(source => {
    const result = {};

    Object.entries(source).forEach(([header, rawValue]) => {
      const key = aliases[normalizeHeader(header)];

      if (!key || !fields.some(field => field[0] === key)) {
        return;
      }

      const field = fields.find(item => item[0] === key);
      let value = rawValue;

      if (field[2] === "number") {
        value = numberValue(value);

      } else if (field[2] === "date") {
        const parsed = parseDate(value);

        if (parsed) {
          value = [
            parsed.getFullYear(),
            String(parsed.getMonth() + 1).padStart(2, "0"),
            String(parsed.getDate()).padStart(2, "0")
          ].join("-");
        } else {
          value = String(value ?? "").trim();
        }

      } else {
        value = String(value ?? "").trim();
      }

      result[key] = value;
    });

    return result;
  }).filter(row => Object.keys(row).length > 0);
}

/* =========================================
   8. PERHITUNGAN KEUANGAN
========================================= */

function calculateFinance(start = "", end = "") {
  const inPeriod = (date) => {
    if (!start && !end) return true;
    return dateInRange(date, start, end);
  };

  const payments = dataStore.pembayaran.filter(row =>
    row.Status_Pembayaran === "Lunas" &&
    inPeriod(row.Tanggal_Pembayaran)
  );

  const expenses = dataStore.biaya.filter(row =>
    inPeriod(row.Tanggal)
  );

  const honors = dataStore.honor.filter(row =>
    inPeriod(row.Tanggal)
  );

  const revenue = sum(
    payments.map(row => numberValue(row.Jumlah_Rp))
  );

  const operationalCost = sum(
    expenses.map(row => numberValue(row.Jumlah_Rp))
  );

  const honorCost = sum(
    honors.map(row =>
      numberValue(row.Jumlah_Pertemuan) *
      numberValue(row.Honor_Per_Pertemuan_Rp)
    )
  );

  const totalCost = operationalCost + honorCost;

  return {
    revenue,
    operationalCost,
    honorCost,
    totalCost,
    net: revenue - totalCost
  };
}

/* =========================================
   9. DASHBOARD DAN LAPORAN
========================================= */

function refreshDashboard() {
  const finance = calculateFinance();

  document.getElementById("dashboardCustomers").textContent =
    dataStore.pelanggan.length;

  document.getElementById("dashboardSubscriptions").textContent =
    dataStore.langganan.length;

  document.getElementById("dashboardRevenue").textContent =
    formatRupiah(finance.revenue);

  document.getElementById("dashboardCost").textContent =
    formatRupiah(finance.totalCost);

  document.getElementById("reportCustomers").textContent =
    dataStore.pelanggan.length;

  document.getElementById("reportSubscriptions").textContent =
    dataStore.langganan.length;

  document.getElementById("reportRevenue").textContent =
    formatRupiah(finance.revenue);

  document.getElementById("reportCost").textContent =
    formatRupiah(finance.totalCost);

  const hasFinanceData =
    dataStore.pembayaran.some(row => row.Status_Pembayaran === "Lunas") ||
    dataStore.biaya.length > 0 ||
    dataStore.honor.length > 0;

  document.getElementById("reportNet").innerHTML = `
    <span>ⓘ</span>
    <p>
      ${
        hasFinanceData
          ? `Hasil selisih pendapatan dan biaya:
             <strong>${formatRupiah(finance.net)}</strong>.
             ${
               finance.net > 0
                 ? "Nilai menunjukkan surplus."
                 : finance.net < 0
                 ? "Nilai menunjukkan defisit."
                 : "Pendapatan dan biaya berada dalam nilai yang sama."
             }`
          : "Belum ada data keuangan yang dapat ditampilkan. Hasil sementara: Rp0."
      }
    </p>
  `;

  document.getElementById("dashboardDate").textContent =
    new Date().toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
}

function refreshAll() {
  refreshDashboard();

  if (
    !document.getElementById("page-reports").classList.contains("hidden")
  ) {
    drawCharts();
  }

  if (
    !document.getElementById("page-dashboard").classList.contains("hidden")
  ) {
    drawCharts();
  }
}

/* =========================================
   10. PENGOLAHAN DATA
========================================= */

document.getElementById("runAnalysis").addEventListener("click", () => {
  const start = document.getElementById("startPeriod").value;
  const end = document.getElementById("endPeriod").value;
  const type = document.getElementById("analysisType").value;

  if (start && end && start > end) {
    showAnalysisMessage(
      "Periode awal tidak boleh melebihi periode akhir.",
      "error"
    );
    return;
  }

  if (!start || !end) {
    showAnalysisMessage(
      "Silakan pilih periode awal dan akhir terlebih dahulu.",
      "error"
    );
    return;
  }

  const finance = calculateFinance(start, end);

  document.getElementById("resultRevenue").textContent =
    formatRupiah(finance.revenue);

  document.getElementById("resultCost").textContent =
    formatRupiah(finance.totalCost);

  document.getElementById("resultNet").textContent =
    formatRupiah(finance.net);

  let details = "";

  if (type === "keuangan") {
    details = `
      <p><strong>Analisis Keuangan</strong></p>
      <ul>
        <li>Pendapatan dari pembayaran lunas: ${formatRupiah(finance.revenue)}</li>
        <li>Biaya operasional: ${formatRupiah(finance.operationalCost)}</li>
        <li>Honor pengajar: ${formatRupiah(finance.honorCost)}</li>
        <li>Total biaya: ${formatRupiah(finance.totalCost)}</li>
        <li>Selisih pendapatan dan biaya: ${formatRupiah(finance.net)}</li>
      </ul>
      <p>
        ${
          finance.revenue === 0 && finance.totalCost === 0
            ? "Belum terdapat data keuangan pada periode yang dipilih."
            : `Berdasarkan data pada periode tersebut, perusahaan mengalami
               ${finance.net >= 0 ? "surplus" : "defisit"} sebesar
               <strong>${formatRupiah(Math.abs(finance.net))}</strong>.`
        }
      </p>
    `;
  }

  if (type === "pelanggan") {
    const subscriptions = dataStore.langganan.filter(row =>
      dateInRange(row.Tanggal_Mulai, start, end)
    );

    const customerIds = new Set(
      subscriptions.map(row => row.Pelanggan_ID)
    );

    const segments = {};

    customerIds.forEach(id => {
      const customer = dataStore.pelanggan.find(
        row => row.Pelanggan_ID === id
      );

      const segment = customer?.Segmen || "Tidak diketahui";
      segments[segment] = (segments[segment] || 0) + 1;
    });

    details = `
      <p><strong>Analisis Pelanggan</strong></p>
      <ul>
        <li>Jumlah langganan baru pada periode: ${subscriptions.length}</li>
        <li>Jumlah pelanggan unik yang berlangganan: ${customerIds.size}</li>
        <li>Distribusi segmen:
          ${
            Object.entries(segments)
              .map(([key, value]) => `${escapeHTML(key)} (${value})`)
              .join(", ") || "Belum tersedia"
          }
        </li>
      </ul>
    `;
  }

  if (type === "kursus") {
    const subscriptions = dataStore.langganan.filter(row =>
      dateInRange(row.Tanggal_Mulai, start, end)
    );

    const counts = {};

    subscriptions.forEach(row => {
      const course = dataStore.kursus.find(
        item => item.Kursus_ID === row.Kursus_ID
      );

      const name = course?.Nama_Kursus ||
        row.Kursus_ID ||
        "Tidak diketahui";

      counts[name] = (counts[name] || 0) + 1;
    });

    const ranking = Object.entries(counts)
      .sort((a, b) => b[1] - a[1]);

    details = `
      <p><strong>Analisis Kursus</strong></p>
      <ul>
        <li>Total langganan baru: ${subscriptions.length}</li>
        <li>Jumlah kursus yang diminati: ${ranking.length}</li>
        ${
          ranking.map(([name, count]) =>
            `<li>${escapeHTML(name)}: ${count} langganan</li>`
          ).join("")
        }
      </ul>
      ${
        ranking.length === 0
          ? "<p>Belum terdapat data langganan pada periode yang dipilih.</p>"
          : ""
      }
    `;
  }

  if (type === "promosi") {
    const subscriptions = dataStore.langganan.filter(row =>
      dateInRange(row.Tanggal_Mulai, start, end) && row.Promosi_ID
    );

    const promotionCounts = {};

    subscriptions.forEach(row => {
      const promotion = dataStore.promosi.find(
        item => item.Promosi_ID === row.Promosi_ID
      );

      const name = promotion?.Nama_Promosi || row.Promosi_ID;
      promotionCounts[name] = (promotionCounts[name] || 0) + 1;
    });

    details = `
      <p><strong>Analisis Promosi</strong></p>
      <ul>
        <li>Langganan yang mencantumkan promosi: ${subscriptions.length}</li>
        ${
          Object.entries(promotionCounts).map(([name, count]) =>
            `<li>${escapeHTML(name)}: ${count} langganan</li>`
          ).join("")
        }
      </ul>
      ${
        subscriptions.length === 0
          ? "<p>Belum terdapat data penggunaan promosi pada periode yang dipilih.</p>"
          : ""
      }
      <p>
        Hasil ini menggambarkan jumlah langganan yang tercatat menggunakan
        promosi, bukan bukti bahwa promosi menyebabkan peningkatan penjualan.
      </p>
    `;
  }

  document.getElementById("analysisDetails").innerHTML = details;

  showAnalysisMessage(
    "Pengolahan data berhasil dijalankan.",
    "success"
  );
});

function showAnalysisMessage(message, type) {
  const box = document.getElementById("analysisMessage");

  box.innerHTML = `
    <span>${type === "error" ? "⚠" : "✓"}</span>
    <p>${escapeHTML(message)}</p>
  `;

  if (type === "error") {
    box.style.background = "#fff7ed";
    box.style.borderColor = "#fed7aa";
    box.style.color = "#9a3412";
  } else {
    box.style.background = "#f0fdf4";
    box.style.borderColor = "#bbf7d0";
    box.style.color = "#166534";
  }
}

/* =========================================
   11. GRAFIK DAN VISUALISASI
========================================= */

function monthlyTotals(table, dateField, amountFunction, start = "", end = "") {
  const labels = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agu", "Sep", "Okt", "Nov", "Des"
  ];

  const values = Array(12).fill(0);

  dataStore[table].forEach(row => {
    const date = parseDate(row[dateField]);

    if (!date || !dateInRange(row[dateField], start, end)) {
      return;
    }

    values[date.getMonth()] += amountFunction(row);
  });

  return { labels, values };
}

function drawCharts() {
  if (typeof Chart === "undefined") return;

  const revenueCanvas = document.getElementById("revenueChart");
  const reportCanvas = document.getElementById("reportChart");
  const courseCanvas = document.getElementById("courseChart");

  const monthlyRevenue = monthlyTotals(
    "pembayaran",
    "Tanggal_Pembayaran",
    row => row.Status_Pembayaran === "Lunas"
      ? numberValue(row.Jumlah_Rp)
      : 0
  );

  const monthlyCost = monthlyTotals(
    "biaya",
    "Tanggal",
    row => numberValue(row.Jumlah_Rp)
  );

  const monthlyHonor = monthlyTotals(
    "honor",
    "Tanggal",
    row =>
      numberValue(row.Jumlah_Pertemuan) *
      numberValue(row.Honor_Per_Pertemuan_Rp)
  );

  const costValues = monthlyCost.values.map((value, index) =>
    value + monthlyHonor.values[index]
  );

  const months = monthlyRevenue.labels;

  const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "bottom" }
    },
    scales: {
      y: { beginAtZero: true },
      x: { grid: { display: false } }
    }
  };

  if (revenueCanvas) {
    if (charts.revenue) charts.revenue.destroy();

    charts.revenue = new Chart(revenueCanvas, {
      type: "line",
      data: {
        labels: months,
        datasets: [{
          label: "Pendapatan",
          data: monthlyRevenue.values,
          borderColor: "#2563eb",
          backgroundColor: "rgba(37,99,235,.10)",
          fill: true,
          tension: 0.35
        }]
      },
      options: {
        ...commonOptions,
        plugins: {
          legend: { display: false }
        }
      }
    });
  }

  if (reportCanvas) {
    if (charts.report) charts.report.destroy();

    charts.report = new Chart(reportCanvas, {
      type: "bar",
      data: {
        labels: months,
        datasets: [
          {
            label: "Pendapatan",
            data: monthlyRevenue.values,
            backgroundColor: "#3979e8",
            borderRadius: 5
          },
          {
            label: "Biaya",
            data: costValues,
            backgroundColor: "#f0ad55",
            borderRadius: 5
          }
        ]
      },
      options: commonOptions
    });
  }

  if (courseCanvas) {
    if (charts.course) charts.course.destroy();

    const counts = {};

    dataStore.langganan.forEach(row => {
      const course = dataStore.kursus.find(
        item => item.Kursus_ID === row.Kursus_ID
      );

      const name = course?.Nama_Kursus ||
        row.Kursus_ID ||
        "Tidak diketahui";

      counts[name] = (counts[name] || 0) + 1;
    });

    const entries = Object.entries(counts);

    charts.course = new Chart(courseCanvas, {
      type: "doughnut",
      data: {
        labels: entries.length
          ? entries.map(item => item[0])
          : ["Belum ada data"],
        datasets: [{
          data: entries.length
            ? entries.map(item => item[1])
            : [0],
          backgroundColor: [
            "#2563eb", "#8b72df", "#2eaf83", "#f0ad55",
            "#e16b83", "#38a6b9", "#64748b", "#c084fc"
          ],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "bottom"
          }
        }
      }
    });
  }
}

/* =========================================
   12. CETAK LAPORAN
========================================= */

document.getElementById("printReport").addEventListener("click", () => {
  window.print();
});

/* =========================================
   13. INISIALISASI APLIKASI
========================================= */

function initializeApp() {
  // Setiap halaman dimuat, seluruh data kembali kosong.
  dataStore = createEmptyData();

  renderTable("pelanggan");

  const today = new Date();
  const end = today.toISOString().slice(0, 10);

  const startDate = new Date(
    today.getFullYear(),
    today.getMonth(),
    1
  );

  const start = [
    startDate.getFullYear(),
    String(startDate.getMonth() + 1).padStart(2, "0"),
    "01"
  ].join("-");

  document.getElementById("startPeriod").value = start;
  document.getElementById("endPeriod").value = end;

  refreshDashboard();
}

initializeApp();
