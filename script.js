const statuses = ["available", "occupied", "maintenance"];
const statusLabel = {
  available: "可用",
  occupied: "已占用",
  maintenance: "维护中",
};

const zoneNames = ["A 区", "B 区", "C 区", "D 区"];

function buildStalls(total) {
  return Array.from({ length: total }, (_, index) => {
    const id = index + 1;
    const status = statuses[id % 7 === 0 ? 2 : id % 3 === 0 ? 1 : 0];
    const zone = zoneNames[Math.floor((id - 1) / 20)];
    const col = (id - 1) % 10;
    const row = Math.floor((id - 1) / 10);

    // 构建简化网格坐标，模拟真实车库布局。
    const x = 12 + col * 78;
    const y = 20 + row * 70;

    return {
      id: `S-${String(id).padStart(2, "0")}`,
      name: `车位 ${String(id).padStart(2, "0")}`,
      status,
      zone,
      size: id % 5 === 0 ? "大型车位 (3.3m x 6.0m)" : "标准车位 (2.8m x 5.5m)",
      updatedAt: `2026-07-${String((id % 27) + 1).padStart(2, "0")}`,
      contact: `管理员 ${String((id % 6) + 1).padStart(2, "0")}`,
      desc:
        "该车位已关联图片与文本信息，可替换为真实项目中的租赁信息、车主备注、出入限制等。",
      photos: [
        `https://picsum.photos/seed/garage-${id}-1/640/420`,
        `https://picsum.photos/seed/garage-${id}-2/640/420`,
        `https://picsum.photos/seed/garage-${id}-3/640/420`,
      ],
      x,
      y,
    };
  });
}

const stallData = buildStalls(80);

const mapEl = document.getElementById("garageMap");
const filterEl = document.getElementById("statusFilter");
const template = document.getElementById("stallButtonTemplate");

const titleEl = document.getElementById("stallTitle");
const metaEl = document.getElementById("stallMeta");
const descEl = document.getElementById("stallDesc");
const galleryEl = document.getElementById("stallGallery");
const sizeEl = document.getElementById("stallSize");
const zoneEl = document.getElementById("stallZone");
const updatedEl = document.getElementById("stallUpdated");
const contactEl = document.getElementById("stallContact");

const buttonMap = new Map();
let activeId = null;

function renderMap() {
  const fragment = document.createDocumentFragment();

  stallData.forEach((stall) => {
    const btn = template.content.firstElementChild.cloneNode(true);
    btn.style.left = `${stall.x}px`;
    btn.style.top = `${stall.y}px`;
    btn.dataset.id = stall.id;
    btn.dataset.status = stall.status;
    btn.setAttribute("aria-label", `${stall.name}，状态：${statusLabel[stall.status]}`);
    btn.querySelector(".stall-id").textContent = stall.id;

    btn.addEventListener("click", () => {
      activeId = stall.id;
      showDetails(stall);
      updateActiveState();
    });

    buttonMap.set(stall.id, btn);
    fragment.appendChild(btn);
  });

  mapEl.appendChild(fragment);
}

function updateActiveState() {
  buttonMap.forEach((btn, id) => {
    btn.classList.toggle("active", id === activeId);
  });
}

function showDetails(stall) {
  titleEl.textContent = `${stall.name}（${stall.id}）`;
  metaEl.textContent = `状态：${statusLabel[stall.status]} ｜ 区域：${stall.zone}`;
  descEl.textContent = stall.desc;
  sizeEl.textContent = stall.size;
  zoneEl.textContent = stall.zone;
  updatedEl.textContent = stall.updatedAt;
  contactEl.textContent = stall.contact;

  galleryEl.innerHTML = "";
  stall.photos.forEach((url, index) => {
    const img = document.createElement("img");
    img.loading = "lazy";
    img.src = url;
    img.alt = `${stall.name} 照片 ${index + 1}`;
    galleryEl.appendChild(img);
  });
}

function applyFilter(value) {
  buttonMap.forEach((btn) => {
    const isVisible = value === "all" || btn.dataset.status === value;
    btn.classList.toggle("hidden", !isVisible);
  });
}

filterEl.addEventListener("change", (event) => {
  applyFilter(event.target.value);
});

renderMap();
showDetails(stallData[0]);
activeId = stallData[0].id;
updateActiveState();
