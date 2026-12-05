(function () {
  "use strict";

  const STORAGE_KEY = "greenloop_thaihoa_v1";

  const WASTE_RATES = {
    paper: { label: "Giấy vở / Sách báo cũ", unit: "kg", gpPerUnit: 10, co2PerUnit: 1.5 },
    pet: { label: "Chai nhựa PET sạch", unit: "kg", gpPerUnit: 15, co2PerUnit: 2.2 },
    alu: { label: "Lon nhôm nước giải khát", unit: "kg", gpPerUnit: 25, co2PerUnit: 4.5 },
    battery: { label: "Pin cũ thu gom an toàn", unit: "viên", gpPerUnit: 5, co2PerUnit: 0.4 }
  };

  const CATEGORY_SUGGESTED_GP = {
    "SGK": 45,
    "Sách tham khảo": 50,
    "Đồng phục": 65,
    "Dụng cụ": 60
  };

  const GREEN_AI_KB = [
    {
      keywords: ["trà sữa", "ly nhựa", "ống hút", "cốc nhựa"],
      title: "Ly / Chai trà sữa nhựa",
      category: "Tái chế có điều kiện (Nhựa PP/PET)",
      action: "Đổ bỏ phần nước thừa, tráng sạch nước lọc, bỏ riêng ống hút vào thùng rác thường; phần ly sạch nộp tại Trạm EcoDrop.",
      gp: "15 GP / kg (nhóm nhựa sạch)",
      co2: "~2.2 kg CO₂ / kg nhựa",
      tip: "Mang bình cá nhân khi mua nước ở căn-tin để giảm rác nhựa dùng 1 lần."
    },
    {
      keywords: ["pin", "pin tiểu", "pin cũ", "ắc quy nhỏ"],
      title: "Pin cũ đã qua sử dụng",
      category: "Rác thải nguy hại – Thu gom riêng",
      action: "TUYỆT ĐỐI không bỏ vào thùng rác lớp hay đốt. Mang tới hộp thu gom pin an toàn tại Trạm Xanh THPT Thái Hòa để chuyển đơn vị xử lý chuẩn.",
      gp: "5 GP / viên pin",
      co2: "Ngăn ô nhiễm đất & nguồn nước ngầm",
      tip: "Ưu tiên pin sạc dùng nhiều lần cho máy tính cầm tay hoặc chuột máy tính."
    },
    {
      keywords: ["sgk", "sách giáo khoa", "sách lớp", "chân trời sáng tạo", "toán", "ngữ văn"],
      title: "Sách giáo khoa cũ còn nguyên vẹn",
      category: "Trao đổi trên Chợ Xanh EduSwap",
      action: "Xóa ghi chú bút chì nhẹ, lau sạch bìa và đăng lên Chợ Xanh EduSwap hoặc tặng trực tiếp vào Quỹ Sách Tiếp Sức.",
      gp: "35 – 60 GP / bộ hoặc cuốn (cộng thêm +15 GP thưởng đăng bài)",
      co2: "Tiết kiệm ~1.8 kg CO₂ sản xuất giấy mới / bộ",
      tip: "Bọc sách từ đầu năm giúp sách giữ được độ mới trên 90% cho khóa sau."
    },
    {
      keywords: ["hộp xốp", "xốp", "đựng cơm"],
      title: "Hộp xốp đựng thức ăn",
      category: "Rác thải khó tái chế (Rác thường)",
      action: "Hộp xốp dính dầu mỡ không thuộc diện thu mua tái chế tại Trạm EcoDrop. Hãy gạt sạch thức ăn thừa và bỏ vào thùng rác vô cơ.",
      gp: "0 GP (Không nhận tái chế)",
      co2: "Giảm rác khó phân hủy bằng cách hạn chế sử dụng",
      tip: "Mang hộp cơm cá nhân từ nhà giúp tiết kiệm tiền hộp và bảo vệ sức khỏe."
    },
    {
      keywords: ["giấy", "vở", "đề", "kiểm tra", "báo", "carton", "bìa"],
      title: "Giấy vở cũ, đề cương, bìa carton",
      category: "Tái chế loại 1 (Giấy sạch)",
      action: "Gỡ bỏ ghim bấm kim loại hoặc bìa nhựa cứng, buộc thành xấp gọn và cân tại Trạm EcoDrop giờ ra chơi.",
      gp: "10 GP / kg giấy",
      co2: "~1.5 kg CO₂ / kg giấy tái chế",
      tip: "Giữ lại các tờ giấy một mặt còn trắng để làm giấy nháp ôn thi."
    },
    {
      keywords: ["casio", "máy tính", "bút", "thước", "compa", "dụng cụ"],
      title: "Máy tính cầm tay & Dụng cụ học tập",
      category: "Trao đổi Chợ Xanh EduSwap",
      action: "Kiểm tra máy tính còn lên nguồn và rõ màn hình, lau sạch rồi đăng lên EduSwap để các bạn khối dưới đổi bằng Điểm Xanh.",
      gp: "40 – 120 GP tùy tình trạng",
      co2: "Kéo dài vòng đời thiết bị điện tử học đường",
      tip: "Nếu máy tính hỏng hẳn, mang tới điểm thu hồi rác điện tử chứ không vứt thùng rác."
    },
    {
      keywords: ["đồng phục", "áo dài", "áo thể dục", "quần tây", "áo trắng"],
      title: "Đồng phục & Áo dài học sinh",
      category: "Trao đổi Chợ Xanh EduSwap",
      action: "Giặt sạch, ủi phẳng và ghi rõ size/chiều cao phù hợp khi đăng lên Chợ Xanh hoặc gửi Ban Chấp hành Đoàn trường.",
      gp: "45 – 80 GP / bộ",
      co2: "Tiết kiệm ~3.5 kg CO₂ dệt may / bộ đồ",
      tip: "Cuối năm học lớp 12 là thời điểm lý tưởng nhất để tặng lại đồng phục cho khóa lớp 10."
    },
    {
      keywords: ["lon", "nhôm", "nước ngọt", "chai pet", "chai nhựa", "suối"],
      title: "Chai nhựa PET & Lon nhôm nước giải khát",
      category: "Tái chế giá trị cao",
      action: "Đổ hết nước, súc nhẹ và bóp dẹp chai/lon để tiết kiệm thể tích trước khi bỏ vào túi mang đến Trạm EcoDrop.",
      gp: "15 GP/kg (nhựa PET) • 25 GP/kg (lon nhôm)",
      co2: "2.2 – 4.5 kg CO₂ / kg vật liệu",
      tip: "Tích lũy chung cả tổ/lớp để cuối tuần nộp một lần sẽ tăng điểm Chi đoàn rất nhanh."
    }
  ];

  const REWARDS = [
    { id: "rw1", title: "Sổ tay giấy tái chế Thái Hòa", cost: 40, desc: "Bìa kraft thân thiện môi trường, 120 trang." },
    { id: "rw2", title: "Bút bi vỏ tre khắc tên", cost: 25, desc: "Giảm 80% nhựa so với bút bi thông thường." },
    { id: "rw3", title: "Túi vải Canvas GreenLoop", cost: 80, desc: "Đựng vừa sách vở A4 đi học thêm." },
    { id: "rw4", title: "Chứng nhận Đại sứ Xanh", cost: 60, desc: "Ghi nhận điểm rèn luyện tích cực Đoàn trường." }
  ];

  const DEFAULT_STATE = {
    student: { name: "Nguyễn Minh Anh", className: "11A2", gp: 180 },
    kpis: {
      itemsExchanged: 48,
      wasteKg: 126.5,
      co2Kg: 218.4,
      fundGp: 1200,
      fundTargetGp: 2000
    },
    wasteBreakdown: {
      paper: 68.5,
      pet: 36.0,
      alu: 14.5,
      battery: 7.5
    },
    items: [
      {
        id: "it1",
        title: "Bộ SGK Chân trời sáng tạo Lớp 11 (8 cuốn)",
        category: "SGK",
        grade: "Khối 11",
        condition: "Như mới 95%",
        gp: 65,
        owner: "Trần Gia Huy • 12A1",
        desc: "Đã bọc bìa nilon sạch sẽ, gần như không ghi chép vào sách.",
        claimed: false
      },
      {
        id: "it2",
        title: "Máy tính Casio fx-580VN X chính hãng",
        category: "Dụng cụ",
        grade: "Chung",
        condition: "Còn tốt 85%",
        gp: 110,
        owner: "Lê Bảo Trâm • 12A3",
        desc: "Còn nguyên nắp trượt, pin mới thay, hiển thị rõ nét.",
        claimed: false
      },
      {
        id: "it3",
        title: "Đồng phục thể dục THPT Thái Hòa (Size M)",
        category: "Đồng phục",
        grade: "Khối 10",
        condition: "Như mới 95%",
        gp: 50,
        owner: "Phạm Quốc Khánh • 11A5",
        desc: "Phù hợp bạn cao 1m60–1m68, mặc giữ kỹ không xù lông.",
        claimed: false
      },
      {
        id: "it4",
        title: "Bộ đề ôn thi Đánh giá năng lực ĐHQG TP.HCM",
        category: "Sách tham khảo",
        grade: "Khối 12",
        condition: "Còn tốt 85%",
        gp: 55,
        owner: "Võ Ngọc Hân • 12A1",
        desc: "Kèm đáp án giải chi tiết phần Tư duy định lượng & Ngôn ngữ.",
        claimed: false
      },
      {
        id: "it5",
        title: "SGK Toán – Lý – Hóa Lớp 10 (Chân trời sáng tạo)",
        category: "SGK",
        grade: "Khối 10",
        condition: "Còn tốt 85%",
        gp: 40,
        owner: "Nguyễn Minh Anh • 11A2",
        desc: "Đủ cả tập 1 và tập 2, tặng kèm 2 quyển vở mới chưa dùng.",
        claimed: false
      },
      {
        id: "it6",
        title: "Áo dài nữ sinh trắng (Size S – cao 1m55–1m62)",
        category: "Đồng phục",
        grade: "Chung",
        condition: "Như mới 95%",
        gp: 70,
        owner: "Đỗ Thảo Vy • 12A2",
        desc: "Vải lụa thoáng mát, may chuẩn mẫu đồng phục trường.",
        claimed: false
      },
      {
        id: "it7",
        title: "Tuyển tập 30 đề thi thử Tốt nghiệp THPT Môn Anh",
        category: "Sách tham khảo",
        grade: "Khối 12",
        condition: "Dùng ổn 70%",
        gp: 35,
        owner: "Hoàng Đức Mạnh • 12A4",
        desc: "Có highlight từ vựng trọng tâm cực hữu ích cho bạn thi khối D.",
        claimed: false
      },
      {
        id: "it8",
        title: "Bộ dụng cụ vẽ kỹ thuật & Compa kim loại",
        category: "Dụng cụ",
        grade: "Khối 10",
        condition: "Như mới 95%",
        gp: 30,
        owner: "Lý Thanh Tuấn • 11A1",
        desc: "Đầy đủ thước ê-ke, thước đo độ, compa hộp cứng.",
        claimed: false
      },
      {
        id: "it9",
        title: "Bộ SGK Ngữ văn 12 (Tập 1 & Tập 2)",
        category: "SGK",
        grade: "Khối 12",
        condition: "Còn tốt 85%",
        gp: 40,
        owner: "Bùi Thu Hà • 12A1",
        desc: "Giấy trắng sạch, không quăn góc.",
        claimed: false
      },
      {
        id: "it10",
        title: "Combo 10 cuốn vở 200 trang chưa viết",
        category: "Dụng cụ",
        grade: "Chung",
        condition: "Như mới 95%",
        gp: 45,
        owner: "Trương Hoàng Phúc • 10A1",
        desc: "Vở thừa từ cuối năm học, giấy định lượng 100gsm chống lem.",
        claimed: false
      }
    ],
    classes: [
      { name: "11A2", points: 920 },
      { name: "12A1", points: 865 },
      { name: "10A1", points: 740 },
      { name: "11A5", points: 650 },
      { name: "10A4", points: 590 },
      { name: "12A3", points: 515 }
    ],
    activities: [
      { text: "Lớp 11A2 nộp 4.5 kg giấy vở cũ tại Trạm EcoDrop", delta: "+45 GP", type: "plus" },
      { text: "Bạn Trần Gia Huy (12A1) đăng Bộ SGK Lớp 11 lên EduSwap", delta: "+15 GP", type: "plus" },
      { text: "Chi đoàn 12A1 quyên góp vào Quỹ Sách Tiếp Sức", delta: "+100 GP Quỹ", type: "plus" },
      { text: "Đổi thành công SGK Hóa 11 qua Trạm Xanh (GL-TH-1904)", delta: "-45 GP", type: "minus" }
    ]
  };

  function cloneDefault() {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneDefault();
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.student || !Array.isArray(parsed.items)) return cloneDefault();
      return parsed;
    } catch (_) {
      return cloneDefault();
    }
  }

  let state = loadState();
  let currentCategory = "Tất cả";

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore storage quota issues in restricted browsers
    }
  }

  function showToast(message, isError = false) {
    const container = document.getElementById("toastContainer");
    const el = document.createElement("div");
    el.className = "toast" + (isError ? " error" : "");
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3400);
  }

  function switchView(viewId) {
    document.querySelectorAll(".view-section").forEach((sec) => {
      sec.classList.toggle("active", sec.id === "view-" + viewId);
    });
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewId);
    });
  }

  function generateCode(prefix) {
    const num = Math.floor(1000 + Math.random() * 9000);
    return prefix + "-" + num;
  }

  function buildDeterministicQrSvg(seedText) {
    const size = 9;
    const cell = 14;
    let hash = 2166136261;
    for (let i = 0; i < seedText.length; i++) {
      hash ^= seedText.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    let rects = "";
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const isCorner =
          (r < 3 && c < 3) ||
          (r < 3 && c >= size - 3) ||
          (r >= size - 3 && c < 3);
        const bit = ((hash >>> ((r * size + c) % 28)) & 1) === 1;
        if (isCorner || bit) {
          const fill = isCorner ? "#064e3b" : "#0f172a";
          rects += `<rect x="${c * cell + 6}" y="${r * cell + 6}" width="${cell - 2}" height="${cell - 2}" rx="2" fill="${fill}" />`;
        }
      }
    }
    const dim = size * cell + 12;
    return `<svg width="${dim}" height="${dim}" viewBox="0 0 ${dim} ${dim}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Mã QR xác nhận ${seedText}">${rects}</svg>`;
  }

  function renderHeaderWallet() {
    document.getElementById("studentNameBadge").textContent =
      state.student.name + " • " + state.student.className;
    document.getElementById("walletBalance").textContent = state.student.gp + " GP";
  }

  function renderDashboard() {
    document.getElementById("kpiItems").textContent = state.kpis.itemsExchanged;
    document.getElementById("kpiWasteKg").textContent = state.kpis.wasteKg.toFixed(1) + " kg";
    document.getElementById("kpiCo2").textContent = state.kpis.co2Kg.toFixed(1) + " kg";

    const books = Math.floor(state.kpis.fundGp / 100);
    document.getElementById("kpiFundBooks").textContent = books + " bộ";
    document.getElementById("kpiFundPointsSub").textContent =
      `Đã góp ${state.kpis.fundGp.toLocaleString("vi-VN")} / ${state.kpis.fundTargetGp.toLocaleString("vi-VN")} GP mục tiêu`;

    // Render pure SVG horizontal bar chart
    const entries = [
      { key: "paper", label: "Giấy vở cũ", val: state.wasteBreakdown.paper, color: "#059669" },
      { key: "pet", label: "Nhựa PET sạch", val: state.wasteBreakdown.pet, color: "#10b981" },
      { key: "alu", label: "Lon nhôm", val: state.wasteBreakdown.alu, color: "#0284c7" },
      { key: "battery", label: "Pin cũ (quy đổi)", val: state.wasteBreakdown.battery, color: "#d97706" }
    ];
    const maxVal = Math.max(...entries.map((e) => e.val), 10);
    const rowsSvg = entries
      .map((item, idx) => {
        const y = idx * 46 + 10;
        const barWidth = Math.max(12, Math.round((item.val / maxVal) * 260));
        return `
          <text x="0" y="${y + 18}" font-size="13" font-weight="600" fill="#334155">${item.label}</text>
          <rect x="135" y="${y + 4}" width="260" height="20" rx="6" fill="#f1f5f9"></rect>
          <rect x="135" y="${y + 4}" width="${barWidth}" height="20" rx="6" fill="${item.color}"></rect>
          <text x="405" y="${y + 19}" font-size="13" font-weight="700" fill="#0f172a">${item.val.toFixed(1)} kg</text>
        `;
      })
      .join("");

    document.getElementById("wasteChartContainer").innerHTML = `
      <svg viewBox="0 0 470 195" width="100%" height="auto" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Biểu đồ cơ cấu rác tái chế">
        ${rowsSvg}
      </svg>
    `;

    // Activity feed
    const feedEl = document.getElementById("activityFeed");
    feedEl.innerHTML = state.activities
      .slice(0, 5)
      .map(
        (act) => `
        <li class="activity-item">
          <span>${escapeHtml(act.text)}</span>
          <span class="activity-badge ${act.type === "plus" ? "badge-plus" : "badge-minus"}">${escapeHtml(act.delta)}</span>
        </li>
      `
      )
      .join("");
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderMarketplace() {
    const query = document.getElementById("searchInput").value.trim().toLowerCase();
    const grade = document.getElementById("gradeFilter").value;
    const grid = document.getElementById("marketplaceGrid");

    const filtered = state.items.filter((item) => {
      const matchCat = currentCategory === "Tất cả" || item.category === currentCategory;
      const matchGrade = grade === "Tất cả" || item.grade === grade;
      const matchQuery =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.desc.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query);
      return matchCat && matchGrade && matchQuery;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="card" style="grid-column: 1 / -1; text-align:center; padding:32px;">
          <p style="margin:0;color:var(--slate-500);">Chưa tìm thấy vật phẩm phù hợp bộ lọc. Bạn có thể bấm <strong>Đặt lại demo</strong> hoặc đăng vật phẩm mới!</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered
      .map((item) => {
        const statusTag = item.claimed
          ? `<span class="tag tag-claimed">Đã đặt đổi (${escapeHtml(item.claimCode || "")})</span>`
          : `<span class="tag">${escapeHtml(item.condition)}</span>`;

        return `
          <article class="item-card">
            <div>
              <div class="item-meta-row">
                <span class="tag">${escapeHtml(item.category)}</span>
                <span class="tag tag-grade">${escapeHtml(item.grade)}</span>
                ${statusTag}
              </div>
              <h3 class="item-title">${escapeHtml(item.title)}</h3>
              <p class="item-desc">${escapeHtml(item.desc)}</p>
              <div class="item-owner">Người đăng: ${escapeHtml(item.owner)}</div>
            </div>
            <div class="item-footer">
              <span class="gp-price">${item.gp} GP</span>
              <button class="btn ${item.claimed ? "btn-outline" : "btn-primary"} btn-sm claim-item-btn" data-id="${item.id}" ${item.claimed ? "disabled" : ""}>
                ${item.claimed ? "Đã giữ chỗ" : "Đổi bằng Điểm Xanh"}
              </button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function handleClaimItem(itemId) {
    const item = state.items.find((x) => x.id === itemId);
    if (!item || item.claimed) return;

    if (state.student.gp < item.gp) {
      showToast(`Ví của bạn còn ${state.student.gp} GP, cần ${item.gp} GP. Hãy nộp thêm rác tại Trạm EcoDrop!`, true);
      return;
    }

    const code = generateCode("GL-TH");
    state.student.gp -= item.gp;
    item.claimed = true;
    item.claimCode = code;
    state.kpis.itemsExchanged += 1;
    state.activities.unshift({
      text: `${state.student.name} (${state.student.className}) đã đổi "${item.title}"`,
      delta: `-${item.gp} GP`,
      type: "minus"
    });
    saveState();
    renderAll();

    document.getElementById("claimModalBody").innerHTML = `
      <p style="color:var(--slate-600);margin:0 0 10px;">Bạn đã giữ thành công vật phẩm:</p>
      <p style="font-weight:700;color:var(--slate-900);margin:0 0 12px;">${escapeHtml(item.title)}</p>
      <div class="qr-frame">${buildDeterministicQrSvg(code)}</div>
      <div style="font-size:1.1rem;font-weight:800;color:var(--emerald-700);margin-bottom:8px;">Mã nhận đồ: ${code}</div>
      <p style="font-size:0.86rem;color:var(--slate-500);margin:0 0 14px;">
        Vui lòng đưa mã này cho Tình nguyện viên tại <strong>Trạm Xanh THPT Thái Hòa</strong> (giờ ra chơi Thứ 3 &amp; Thứ 6) để nhận đồ miễn phí.
      </p>
      <button class="btn btn-primary" onclick="document.getElementById('claimModal').classList.remove('open')">Đã hiểu</button>
    `;
    document.getElementById("claimModal").classList.add("open");
    showToast(`Đã đổi "${item.title}" (-${item.gp} GP)`);
  }

  function updateEcoDropPreview() {
    const type = document.getElementById("wasteType").value;
    const rate = WASTE_RATES[type];
    const amount = Math.max(0, parseFloat(document.getElementById("wasteAmount").value) || 0);
    document.getElementById("wasteAmountLabel").textContent =
      type === "battery" ? "Số lượng (viên pin)" : "Khối lượng (kg)";
    const gp = Math.round(amount * rate.gpPerUnit);
    const co2 = (amount * rate.co2PerUnit).toFixed(1);
    document.getElementById("previewGp").textContent = `+${gp} GP`;
    document.getElementById("previewCo2").textContent = `${co2} kg CO₂`;
  }

  function renderCommunity() {
    const sorted = [...state.classes].sort((a, b) => b.points - a.points);
    const maxPts = Math.max(...sorted.map((c) => c.points), 100);
    document.getElementById("leaderboardList").innerHTML = sorted
      .map((cls, idx) => {
        const rankClass = idx === 0 ? "rank-1" : idx === 1 ? "rank-2" : idx === 2 ? "rank-3" : "";
        const pct = Math.round((cls.points / maxPts) * 100);
        return `
          <div class="leaderboard-row">
            <div class="rank-badge ${rankClass}">${idx + 1}</div>
            <div style="flex:1;">
              <div style="display:flex;justify-content:space-between;font-weight:700;font-size:0.92rem;margin-bottom:5px;">
                <span>Chi đoàn ${escapeHtml(cls.name)}</span>
                <span style="color:var(--emerald-700);">${cls.points} điểm</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill" style="width:${pct}%;"></div>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    const books = Math.floor(state.kpis.fundGp / 100);
    const pct = Math.min(100, Math.round((state.kpis.fundGp / state.kpis.fundTargetGp) * 100));
    document.getElementById("fundProgressText").textContent =
      `${state.kpis.fundGp.toLocaleString("vi-VN")} / ${state.kpis.fundTargetGp.toLocaleString("vi-VN")} GP (${books}/20 bộ sách)`;
    document.getElementById("fundPercentText").textContent = pct + "%";
    document.getElementById("fundProgressBar").style.width = pct + "%";

    document.getElementById("rewardsGrid").innerHTML = REWARDS.map(
      (rw) => `
      <div class="reward-card">
        <div>
          <div style="font-weight:700;font-size:0.92rem;color:var(--slate-900);">${escapeHtml(rw.title)}</div>
          <div style="font-size:0.8rem;color:var(--slate-500);margin-top:3px;">${escapeHtml(rw.desc)}</div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong style="color:var(--emerald-700);">${rw.cost} GP</strong>
          <button class="btn btn-outline btn-sm redeem-reward-btn" data-id="${rw.id}">Đổi quà</button>
        </div>
      </div>
    `
    ).join("");
  }

  function runGreenAi(queryText) {
    const container = document.getElementById("aiResultContainer");
    const q = queryText.trim().toLowerCase();
    if (!q) {
      container.innerHTML = `<p style="color:var(--slate-500);margin-top:14px;">Hãy nhập tên món đồ hoặc bấm một gợi ý nhanh ở trên để GreenAI phân tích.</p>`;
      return;
    }

    const match = GREEN_AI_KB.find((entry) =>
      entry.keywords.some((kw) => q.includes(kw) || kw.includes(q))
    );

    if (!match) {
      container.innerHTML = `
        <div class="ai-result-card">
          <div style="font-weight:800;font-size:1.05rem;color:var(--slate-900);">Kết quả tra cứu: "${escapeHtml(queryText)}"</div>
          <p style="margin:8px 0 0;color:var(--slate-700);font-size:0.92rem;">
            Vật phẩm này chưa có trong bộ mẫu nhanh. Nguyên tắc chung của <strong>GreenLoop Thái Hòa</strong>:
          </p>
          <ul style="margin:8px 0 0;padding-left:18px;font-size:0.9rem;color:var(--slate-700);">
            <li>Nếu còn sử dụng được cho học tập (sách, vở mới, dụng cụ, đồng phục) → Đăng lên <strong>Chợ Xanh EduSwap</strong>.</li>
            <li>Nếu là giấy, chai nhựa sạch, lon kim loại, pin cũ → Mang tới <strong>Trạm EcoDrop</strong> để nhận Điểm Xanh.</li>
            <li>Nếu là rác ướt, thức ăn thừa hoặc hộp xốp dính dầu mỡ → Bỏ vào thùng rác đúng quy định của trường.</li>
          </ul>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="ai-result-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <strong style="font-size:1.08rem;color:var(--emerald-900);">${escapeHtml(match.title)}</strong>
          <span class="tag">${escapeHtml(match.category)}</span>
        </div>
        <div class="ai-result-grid">
          <div class="ai-info-tile">
            <strong>HƯỚNG DẪN XỬ LÝ TẠI TRƯỜNG</strong>
            <span>${escapeHtml(match.action)}</span>
          </div>
          <div class="ai-info-tile">
            <strong>ĐIỂM XANH ƯỚC TÍNH</strong>
            <span style="color:var(--emerald-700);font-weight:700;">${escapeHtml(match.gp)}</span>
          </div>
          <div class="ai-info-tile">
            <strong>TÁC ĐỘNG MÔI TRƯỜNG</strong>
            <span>${escapeHtml(match.co2)}</span>
          </div>
          <div class="ai-info-tile">
            <strong>MẸO XANH TỪ GREENLOOP</strong>
            <span>${escapeHtml(match.tip)}</span>
          </div>
        </div>
      </div>
    `;
  }

  function renderAll() {
    renderHeaderWallet();
    renderDashboard();
    renderMarketplace();
    renderCommunity();
  }

  // Event bindings
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  document.querySelectorAll("[data-jump]").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.jump));
  });

  document.getElementById("btnResetDemo").addEventListener("click", () => {
    state = cloneDefault();
    saveState();
    renderAll();
    document.getElementById("ecoReceiptArea").innerHTML = `
      <p style="color:var(--slate-500);margin:24px 0;">
        Chọn vật liệu bên trái và bấm <strong>Xác nhận</strong> để tạo mã QR đối soát với đội Tình nguyện viên Trạm Xanh.
      </p>`;
    showToast("Đã khôi phục dữ liệu mẫu ban đầu cho buổi thuyết trình!");
  });

  // Marketplace filters & claims
  document.getElementById("searchInput").addEventListener("input", renderMarketplace);
  document.getElementById("gradeFilter").addEventListener("change", renderMarketplace);

  document.getElementById("categoryFilters").addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-pill");
    if (!btn) return;
    currentCategory = btn.dataset.cat;
    document.querySelectorAll("#categoryFilters .filter-pill").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderMarketplace();
  });

  document.getElementById("marketplaceGrid").addEventListener("click", (e) => {
    const btn = e.target.closest(".claim-item-btn");
    if (btn) handleClaimItem(btn.dataset.id);
  });

  // Post item modal
  const postModal = document.getElementById("postModal");
  document.getElementById("btnOpenPostModal").addEventListener("click", () => {
    postModal.classList.add("open");
  });
  document.getElementById("btnClosePostModal").addEventListener("click", () => {
    postModal.classList.remove("open");
  });
  document.getElementById("btnCloseClaimModal").addEventListener("click", () => {
    document.getElementById("claimModal").classList.remove("open");
  });

  document.getElementById("itemCategoryInput").addEventListener("change", (e) => {
    const suggested = CATEGORY_SUGGESTED_GP[e.target.value] || 45;
    document.getElementById("itemPriceInput").value = suggested;
  });

  document.getElementById("postItemForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const title = document.getElementById("itemTitleInput").value.trim();
    const category = document.getElementById("itemCategoryInput").value;
    const grade = document.getElementById("itemGradeInput").value;
    const condition = document.getElementById("itemConditionInput").value;
    const gp = Math.max(10, parseInt(document.getElementById("itemPriceInput").value, 10) || 40);
    const desc =
      document.getElementById("itemDescInput").value.trim() ||
      "Đồ dùng sạch đẹp, sẵn sàng trao đổi tại Trạm Xanh.";

    if (!title) return;

    state.items.unshift({
      id: "it_" + Date.now(),
      title,
      category,
      grade,
      condition,
      gp,
      owner: `${state.student.name} • ${state.student.className}`,
      desc,
      claimed: false
    });
    state.student.gp += 15;
    state.activities.unshift({
      text: `${state.student.name} (${state.student.className}) đăng "${title}" lên Chợ Xanh`,
      delta: "+15 GP",
      type: "plus"
    });
    saveState();
    renderAll();
    e.target.reset();
    postModal.classList.remove("open");
    showToast(`Đăng vật phẩm thành công! Bạn nhận thưởng +15 GP.`);
  });

  // EcoDrop form
  document.getElementById("wasteType").addEventListener("change", updateEcoDropPreview);
  document.getElementById("wasteAmount").addEventListener("input", updateEcoDropPreview);

  document.getElementById("ecodropForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const type = document.getElementById("wasteType").value;
    const rate = WASTE_RATES[type];
    const amount = Math.max(0.5, parseFloat(document.getElementById("wasteAmount").value) || 1);
    const className = document.getElementById("wasteClass").value;

    const earnedGp = Math.max(1, Math.round(amount * rate.gpPerUnit));
    const savedCo2 = amount * rate.co2PerUnit;
    const weightEquivalentKg = type === "battery" ? amount * 0.03 : amount;

    state.student.gp += earnedGp;
    state.kpis.wasteKg += weightEquivalentKg;
    state.kpis.co2Kg += savedCo2;
    state.wasteBreakdown[type] += weightEquivalentKg;

    const targetClass = state.classes.find((c) => c.name === className);
    if (targetClass) targetClass.points += earnedGp;

    state.activities.unshift({
      text: `Chi đoàn ${className} nộp ${amount} ${rate.unit} ${rate.label.toLowerCase()}`,
      delta: `+${earnedGp} GP`,
      type: "plus"
    });

    const receiptCode = generateCode("ECO-TH");
    saveState();
    renderAll();

    document.getElementById("ecoReceiptArea").innerHTML = `
      <div style="font-weight:800;color:var(--emerald-900);font-size:1.05rem;">PHIẾU XÁC NHẬN TRẠM ECODROP</div>
      <div style="font-size:0.84rem;color:var(--slate-500);">Mã giao dịch: <strong>${receiptCode}</strong> • Lớp ${escapeHtml(className)}</div>
      <div class="qr-frame">${buildDeterministicQrSvg(receiptCode)}</div>
      <div style="font-size:0.92rem;color:var(--slate-800);margin-bottom:6px;">
        <strong>${escapeHtml(rate.label)}</strong>: ${amount} ${rate.unit}
      </div>
      <div style="font-size:1.05rem;font-weight:800;color:var(--emerald-700);">
        +${earnedGp} GP đã cộng vào ví &amp; BXH lớp • Giảm ${savedCo2.toFixed(1)} kg CO₂
      </div>
    `;
    showToast(`Ghi nhận thành công +${earnedGp} GP cho bạn và Chi đoàn ${className}!`);
  });

  // GreenAI events
  document.getElementById("btnAskAi").addEventListener("click", () => {
    runGreenAi(document.getElementById("aiQueryInput").value);
  });
  document.getElementById("aiQueryInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      runGreenAi(e.target.value);
    }
  });
  document.getElementById("aiQuickChips").addEventListener("click", (e) => {
    const chip = e.target.closest(".filter-pill");
    if (!chip) return;
    const q = chip.dataset.query;
    document.getElementById("aiQueryInput").value = q;
    runGreenAi(q);
  });

  // Fund donations & eco rewards
  document.querySelectorAll(".donate-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const amount = parseInt(btn.dataset.amount, 10);
      if (state.student.gp < amount) {
        showToast(`Số dư GP hiện tại (${state.student.gp} GP) chưa đủ để góp ${amount} GP.`, true);
        return;
      }
      state.student.gp -= amount;
      state.kpis.fundGp += amount;
      state.activities.unshift({
        text: `${state.student.name} (${state.student.className}) góp ${amount} GP vào Quỹ Sách Tiếp Sức`,
        delta: `+${amount} GP Quỹ`,
        type: "plus"
      });
      saveState();
      renderAll();
      showToast(`Cảm ơn bạn đã góp ${amount} GP vào Quỹ Sách Tiếp Sức!`);
    });
  });

  document.getElementById("rewardsGrid").addEventListener("click", (e) => {
    const btn = e.target.closest(".redeem-reward-btn");
    if (!btn) return;
    const rw = REWARDS.find((r) => r.id === btn.dataset.id);
    if (!rw) return;
    if (state.student.gp < rw.cost) {
      showToast(`Bạn cần ${rw.cost} GP để đổi "${rw.title}" (hiện có ${state.student.gp} GP).`, true);
      return;
    }
    state.student.gp -= rw.cost;
    const code = generateCode("GIFT");
    state.activities.unshift({
      text: `${state.student.name} đổi quà "${rw.title}" (Mã ${code})`,
      delta: `-${rw.cost} GP`,
      type: "minus"
    });
    saveState();
    renderAll();
    showToast(`Đổi quà "${rw.title}" thành công! Mã nhận tại Đoàn trường: ${code}`);
  });

  // Initial render
  updateEcoDropPreview();
  renderAll();
  runGreenAi("chai trà sữa");
})();
