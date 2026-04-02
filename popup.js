const defaultCities = [
  { name: "北京", lat: 39.9042, lon: 116.4074 },
  { name: "上海", lat: 31.2304, lon: 121.4737 },
  { name: "广州", lat: 23.1291, lon: 113.2644 },
  { name: "深圳", lat: 22.5431, lon: 114.0579 },
  { name: "成都", lat: 30.5728, lon: 104.0668 },
  { name: "杭州", lat: 30.2741, lon: 120.1551 },
  { name: "重庆", lat: 29.5630, lon: 106.5516 },
  { name: "西安", lat: 34.2658, lon: 108.9541 },
  { name: "武汉", lat: 30.5928, lon: 114.3055 },
  { name: "南京", lat: 32.0603, lon: 118.7969 },
  { name: "天津", lat: 39.3434, lon: 117.3616 },
  { name: "苏州", lat: 31.2989, lon: 120.5853 },
  { name: "长沙", lat: 28.2282, lon: 112.9388 },
  { name: "郑州", lat: 34.7466, lon: 113.6253 },
  { name: "青岛", lat: 36.0671, lon: 120.3826 }
];

const cityListEl = document.getElementById("cityList");
const addBtn = document.getElementById("addBtn");
const cityInput = document.getElementById("cityInput");
const refreshAllBtn = document.getElementById("refreshAll");
const locationBtn = document.getElementById("locationBtn");
const mainView = document.getElementById("mainView");
const detailView = document.getElementById("detailView");
const backBtn = document.getElementById("backBtn");
const detailCityName = document.getElementById("detailCityName");
const detailContent = document.getElementById("detailContent");

let draggedElement = null;
let draggedIndex = null;
let currentLocationCity = null;

function saveCities(cities){
  chrome.storage.local.set({cities});
}

function loadCities(){
  return new Promise((resolve)=>{
    chrome.storage.local.get(["cities"], (res)=>{
      if(res.cities && res.cities.length) resolve(res.cities);
      else resolve(defaultCities);
    });
  });
}

// 获取当前位置
async function getCurrentLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('浏览器不支持地理定位'));
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        
        try {
          // 反向地理编码获取城市名
          const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&accept-language=zh-CN`;
          const res = await fetch(url);
          const data = await res.json();
          
          let cityName = '当前位置';
          if (data.address) {
            cityName = data.address.city || data.address.county || data.address.town || data.address.village || '当前位置';
          }
          
          resolve({ name: cityName, lat: lat, lon: lon, isCurrentLocation: true });
        } catch (e) {
          resolve({ name: '当前位置', lat: lat, lon: lon, isCurrentLocation: true });
        }
      },
      (error) => {
        reject(new Error('无法获取位置信息'));
      },
      { timeout: 10000 }
    );
  });
}

async function geocodeCity(name){
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(name)}&limit=1`;
  const res = await fetch(url, { headers: { 'Accept-Language': 'zh-CN' }});
  const data = await res.json();
  if(data && data[0]) return { name: name, lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon) };
  throw new Error("未找到该城市");
}

async function fetchWeather(lat, lon){
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&timezone=auto`;
  const res = await fetch(url);
  if(!res.ok) throw new Error("获取天气失败");
  return await res.json();
}

async function fetchDetailedWeather(lat, lon){
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=temperature_2m,relativehumidity_2m,precipitation_probability,weathercode&daily=weathercode,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_sum&timezone=auto`;
  const res = await fetch(url);
  if(!res.ok) throw new Error("获取详细天气失败");
  return await res.json();
}

// 天气代码对应的中文描述和图标
function getWeatherDescription(code) {
  const weatherCodes = {
    0: { desc: "晴朗", icon: "☀️" },
    1: { desc: "晴", icon: "🌤️" },
    2: { desc: "多云", icon: "⛅" },
    3: { desc: "阴", icon: "☁️" },
    45: { desc: "雾", icon: "🌫️" },
    48: { desc: "雾凇", icon: "🌫️" },
    51: { desc: "小雨", icon: "🌦️" },
    53: { desc: "中雨", icon: "🌧️" },
    55: { desc: "大雨", icon: "🌧️" },
    56: { desc: "冻雨", icon: "🌧️" },
    57: { desc: "冻雨", icon: "🌧️" },
    61: { desc: "小雨", icon: "🌦️" },
    63: { desc: "中雨", icon: "🌧️" },
    65: { desc: "大雨", icon: "🌧️" },
    66: { desc: "冻雨", icon: "🌧️" },
    67: { desc: "冻雨", icon: "🌧️" },
    71: { desc: "小雪", icon: "🌨️" },
    73: { desc: "中雪", icon: "❄️" },
    75: { desc: "大雪", icon: "❄️" },
    77: { desc: "雪粒", icon: "🌨️" },
    80: { desc: "阵雨", icon: "🌦️" },
    81: { desc: "阵雨", icon: "🌧️" },
    82: { desc: "暴雨", icon: "⛈️" },
    85: { desc: "阵雪", icon: "🌨️" },
    86: { desc: "阵雪", icon: "❄️" },
    95: { desc: "雷暴", icon: "⛈️" },
    96: { desc: "雷暴冰雹", icon: "⛈️" },
    99: { desc: "雷暴冰雹", icon: "⛈️" }
  };
  return weatherCodes[code] || { desc: "未知", icon: "🌡️" };
}

function createCityEl(city, weather, index){
  const li = document.createElement("li");
  li.className = "city";
  li.draggable = true;
  li.dataset.index = index;
  
  // 如果是当前位置，添加特殊标记
  if (city.isCurrentLocation) {
    li.style.background = 'linear-gradient(135deg, #ffeaa7 0%, #fdcb6e 100%)';
  }
  
  // 拖拽事件
  li.addEventListener('dragstart', (e) => {
    draggedElement = li;
    draggedIndex = index;
    li.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
  });
  
  li.addEventListener('dragend', (e) => {
    li.classList.remove('dragging');
    draggedElement = null;
  });
  
  li.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const afterElement = getDragAfterElement(cityListEl, e.clientY);
    if (afterElement == null) {
      cityListEl.appendChild(draggedElement);
    } else {
      cityListEl.insertBefore(draggedElement, afterElement);
    }
  });
  
  li.addEventListener('drop', async (e) => {
    e.preventDefault();
    const targetIndex = parseInt(li.dataset.index);
    if (draggedIndex !== targetIndex) {
      const cities = await loadCities();
      const [removed] = cities.splice(draggedIndex, 1);
      const newIndex = draggedIndex < targetIndex ? targetIndex - 1 : targetIndex;
      cities.splice(newIndex, 0, removed);
      saveCities(cities);
      render();
    }
  });
  
  const left = document.createElement("div");
  left.className = "left";
  
  const dragHandle = document.createElement("div");
  dragHandle.className = "drag-handle";
  dragHandle.innerHTML = "☰";
  dragHandle.title = "拖动排序";
  
  const cityInfo = document.createElement("div");
  const name = document.createElement("div");
  name.className = "name";
  name.textContent = city.isCurrentLocation ? `📍 ${city.name}` : city.name;
  const meta = document.createElement("div");
  meta.className = "small";
  meta.textContent = city.isCurrentLocation ? "当前位置 · " + city.lat.toFixed(4) + ", " + city.lon.toFixed(4) : city.lat.toFixed(4) + ", " + city.lon.toFixed(4);
  cityInfo.appendChild(name);
  cityInfo.appendChild(meta);
  
  left.appendChild(dragHandle);
  left.appendChild(cityInfo);

  const right = document.createElement("div");
  right.className = "right";
  if(weather && weather.current_weather){
    const weatherInfo = getWeatherDescription(weather.current_weather.weathercode);
    const tempDiv = document.createElement("div");
    tempDiv.className = "temperature";
    tempDiv.innerHTML = `${weatherInfo.icon} ${Math.round(weather.current_weather.temperature)}°C`;
    const descDiv = document.createElement("div");
    descDiv.className = "small";
    descDiv.textContent = `${weatherInfo.desc} · 风速 ${Math.round(weather.current_weather.windspeed)} km/h`;
    right.appendChild(tempDiv);
    right.appendChild(descDiv);
  } else {
    const na = document.createElement("div");
    na.className = "small";
    na.textContent = "加载中...";
    right.appendChild(na);
  }
  
  // 点击查看详情
  right.style.cursor = "pointer";
  right.onclick = () => showDetail(city);

  const actions = document.createElement("div");
  actions.className = "actions";
  const refresh = document.createElement("button");
  refresh.textContent = "↻";
  refresh.title = "刷新";
  refresh.onclick = async (e)=>{
    e.stopPropagation();
    refresh.textContent = "…";
    try{
      const w = await fetchWeather(city.lat, city.lon);
      li.replaceWith(createCityEl(city, w, index));
    }catch(e){
      alert("获取天气失败：" + e.message);
      refresh.textContent = "↻";
    }
  };

  // 如果不是当前位置，显示删除按钮；如果是当前位置，显示替换按钮
  if (city.isCurrentLocation) {
    const replace = document.createElement("button");
    replace.textContent = "🔄";
    replace.title = "重新定位";
    replace.onclick = async (e)=>{
      e.stopPropagation();
      replace.textContent = "…";
      try {
        const newLocation = await getCurrentLocation();
        const cities = await loadCities();
        // 找到并替换当前位置
        const idx = cities.findIndex(c => c.isCurrentLocation);
        if (idx !== -1) {
          cities[idx] = newLocation;
        } else {
          cities.unshift(newLocation);
        }
        saveCities(cities);
        render();
      } catch(e) {
        alert("重新定位失败：" + e.message);
        replace.textContent = "🔄";
      }
    };
    actions.appendChild(refresh);
    actions.appendChild(replace);
  } else {
    // 添加"设为当前"按钮
    const setCurrent = document.createElement("button");
    setCurrent.textContent = "📍";
    setCurrent.title = "设为当前位置";
    setCurrent.onclick = async (e)=>{
      e.stopPropagation();
      const cities = await loadCities();
      // 移除其他城市的当前位置标记
      cities.forEach(c => {
        if (c.isCurrentLocation) {
          delete c.isCurrentLocation;
        }
      });
      // 找到当前城市并标记为当前位置
      const targetCity = cities.find(c => c.lat === city.lat && c.lon === city.lon && c.name === city.name);
      if (targetCity) {
        targetCity.isCurrentLocation = true;
      }
      saveCities(cities);
      render();
    };
    
    const del = document.createElement("button");
    del.textContent = "✕";
    del.title = "删除";
    del.onclick = async (e)=>{
      e.stopPropagation();
      const cities = await loadCities();
      const filtered = cities.filter(c=>!(c.lat===city.lat && c.lon===city.lon && c.name===city.name));
      saveCities(filtered);
      render();
    };
    actions.appendChild(refresh);
    actions.appendChild(setCurrent);
    actions.appendChild(del);
  }
  li.appendChild(left);
  li.appendChild(right);
  li.appendChild(actions);
  return li;
}

function getDragAfterElement(container, y) {
  const draggableElements = [...container.querySelectorAll('.city:not(.dragging)')];
  return draggableElements.reduce((closest, child) => {
    const box = child.getBoundingClientRect();
    const offset = y - box.top - box.height / 2;
    if (offset < 0 && offset > closest.offset) {
      return { offset: offset, element: child };
    } else {
      return closest;
    }
  }, { offset: Number.NEGATIVE_INFINITY }).element;
}

async function render(){
  cityListEl.innerHTML = "";
  const cities = await loadCities();
  for(let i = 0; i < cities.length; i++){
    const city = cities[i];
    const placeholder = createCityEl(city, null, i);
    cityListEl.appendChild(placeholder);
    fetchWeather(city.lat, city.lon)
      .then(w => {
        const newEl = createCityEl(city, w, i);
        cityListEl.replaceChild(newEl, placeholder);
      })
      .catch(err=>{
        placeholder.querySelector(".small").textContent = "获取天气失败";
      });
  }
}

async function showDetail(city) {
  mainView.style.display = "none";
  detailView.style.display = "block";
  detailCityName.textContent = city.name;
  detailContent.innerHTML = '<div class="loading">加载详细信息中...</div>';
  
  try {
    const data = await fetchDetailedWeather(city.lat, city.lon);
    renderDetailView(city, data);
  } catch(e) {
    detailContent.innerHTML = `<div class="error">获取详细信息失败：${e.message}</div>`;
  }
}

function renderDetailView(city, data) {
  const current = data.current_weather;
  const weatherInfo = getWeatherDescription(current.weathercode);
  
  let html = `
    <div class="current-weather-big">
      <div class="big-icon">${weatherInfo.icon}</div>
      <div class="big-temp">${Math.round(current.temperature)}°C</div>
      <div class="big-desc">${weatherInfo.desc}</div>
    </div>
    
    <div class="detail-section">
      <h3>当前状况</h3>
      <div class="detail-grid">
        <div class="detail-item">
          <div class="detail-label">🌡️ 温度</div>
          <div class="detail-value">${Math.round(current.temperature)}°C</div>
        </div>
        <div class="detail-item">
          <div class="detail-label">💨 风速</div>
          <div class="detail-value">${Math.round(current.windspeed)} km/h</div>
        </div>
        <div class="detail-item">
          <div class="detail-label">🧭 风向</div>
          <div class="detail-value">${current.winddirection}°</div>
        </div>
      </div>
    </div>
  `;
  
  // 未来7天预报
  if (data.daily) {
    html += `
      <div class="detail-section">
        <h3>未来7天预报</h3>
        <div class="daily-forecast">
    `;
    
    for (let i = 0; i < Math.min(7, data.daily.time.length); i++) {
      const date = new Date(data.daily.time[i]);
      const dayName = i === 0 ? '今天' : i === 1 ? '明天' : ['周日','周一','周二','周三','周四','周五','周六'][date.getDay()];
      const weatherCode = data.daily.weathercode[i];
      const weather = getWeatherDescription(weatherCode);
      
      html += `
        <div class="daily-item">
          <div class="daily-day">${dayName}</div>
          <div class="daily-date">${date.getMonth()+1}/${date.getDate()}</div>
          <div class="daily-icon">${weather.icon}</div>
          <div class="daily-temp">
            <span class="temp-max">${Math.round(data.daily.temperature_2m_max[i])}°</span>
            <span class="temp-min">${Math.round(data.daily.temperature_2m_min[i])}°</span>
          </div>
        </div>
      `;
    }
    
    html += `
        </div>
      </div>
    `;
  }
  
  // 24小时预报
  if (data.hourly) {
    html += `
      <div class="detail-section">
        <h3>24小时预报</h3>
        <div class="hourly-forecast">
    `;
    
    for (let i = 0; i < Math.min(24, data.hourly.time.length); i++) {
      const time = new Date(data.hourly.time[i]);
      const hour = time.getHours();
      const temp = Math.round(data.hourly.temperature_2m[i]);
      const humidity = data.hourly.relativehumidity_2m[i];
      const weatherCode = data.hourly.weathercode[i];
      const weather = getWeatherDescription(weatherCode);
      
      html += `
        <div class="hourly-item">
          <div class="hourly-time">${hour}:00</div>
          <div class="hourly-icon">${weather.icon}</div>
          <div class="hourly-temp">${temp}°C</div>
          <div class="hourly-humidity">💧${humidity}%</div>
        </div>
      `;
    }
    
    html += `
        </div>
      </div>
    `;
  }
  
  detailContent.innerHTML = html;
}

addBtn.onclick = async ()=>{
  const name = cityInput.value.trim();
  if(!name) return;
  addBtn.textContent = "…";
  try{
    const city = await geocodeCity(name);
    const cities = await loadCities();
    cities.push(city);
    saveCities(cities);
    cityInput.value = "";
    render();
  }catch(e){
    alert("未找到城市：" + e.message);
  }finally{
    addBtn.textContent = "添加";
  }
};

refreshAllBtn.onclick = async ()=>{
  render();
};

locationBtn.onclick = async ()=>{
  locationBtn.textContent = "定位中...";
  locationBtn.disabled = true;
  try {
    const location = await getCurrentLocation();
    const cities = await loadCities();
    
    // 检查是否已有当前位置
    const existingIdx = cities.findIndex(c => c.isCurrentLocation);
    if (existingIdx !== -1) {
      // 替换现有的当前位置
      cities[existingIdx] = location;
    } else {
      // 添加到列表开头
      cities.unshift(location);
    }
    
    saveCities(cities);
    render();
  } catch(e) {
    // 定位失败，提供选择现有城市的选项
    const cities = await loadCities();
    if (cities.length > 0) {
      const cityNames = cities.map((c, i) => `${i + 1}. ${c.name}`).join('\n');
      const message = `定位失败：${e.message}\n\n您可以从现有城市中选择一个作为当前位置：\n\n${cityNames}\n\n提示：也可以点击城市卡片上的📍按钮设为当前位置`;
      alert(message);
    } else {
      alert("定位失败：" + e.message + "\n\n请确保已允许浏览器访问位置信息，或先添加一些城市");
    }
  } finally {
    locationBtn.textContent = "📍 定位";
    locationBtn.disabled = false;
  }
};

backBtn.onclick = () => {
  detailView.style.display = "none";
  mainView.style.display = "block";
};

// 页面加载时自动定位
document.addEventListener("DOMContentLoaded", async ()=>{
  // 先渲染已有城市
  render();
  
  // 尝试自动定位
  try {
    const cities = await loadCities();
    // 如果没有当前位置，自动添加
    if (!cities.some(c => c.isCurrentLocation)) {
      const location = await getCurrentLocation();
      cities.unshift(location);
      saveCities(cities);
      render();
    }
  } catch(e) {
    // 自动定位失败不影响使用
    console.log("自动定位失败：", e.message);
  }
});
