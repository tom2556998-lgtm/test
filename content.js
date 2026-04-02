// 创建右下角天气面板
function createWeatherPanel() {
  const container = document.createElement('div');
  container.id = 'weather-panel-container';
  
  // 容器样式 - 固定在右下角
  Object.assign(container.style, {
    position: 'fixed',
    right: '20px',
    bottom: '20px',
    zIndex: '999999',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end'
  });
  
  // 创建主面板
  const panel = document.createElement('div');
  panel.id = 'weather-main-panel';
  
  Object.assign(panel.style, {
    width: '0',
    height: '0',
    background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.95) 0%, rgba(118, 75, 162, 0.95) 100%)',
    backdropFilter: 'blur(10px)',
    borderRadius: '16px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
    overflow: 'hidden',
    transition: 'all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55)',
    display: 'flex',
    flexDirection: 'column',
    marginBottom: '10px',
    opacity: '0',
    transform: 'scale(0.8) translateY(20px)'
  });
  
  panel.innerHTML = `
    <div style="padding: 20px; background: linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.1) 100%); border-bottom: 1px solid rgba(255,255,255,0.3);">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
        <h3 style="margin: 0; font-size: 20px; font-weight: 700; color: white; text-shadow: 0 2px 4px rgba(0,0,0,0.2);">🌈 实时天气</h3>
        <div style="display: flex; gap: 8px;">
          <button id="weather-refresh-btn" style="background: rgba(255,255,255,0.3); border: none; color: white; width: 32px; height: 32px; border-radius: 50%; cursor: pointer; font-size: 18px; display: flex; align-items: center; justify-content: center; transition: all 0.3s;" title="刷新">↻</button>
          <button id="weather-minimize-btn" style="background: rgba(255,255,255,0.3); border: none; color: white; width: 32px; height: 32px; border-radius: 50%; cursor: pointer; font-size: 18px; display: flex; align-items: center; justify-content: center; transition: all 0.3s;" title="收起">−</button>
        </div>
      </div>
      <div style="font-size: 11px; color: rgba(255,255,255,0.8);">点击收起按钮可最小化</div>
    </div>
    <div id="weather-panel-content" style="flex: 1; overflow-y: auto; padding: 16px; max-height: 500px;">
      <div style="text-align: center; padding: 40px 20px; color: white;">加载中...</div>
    </div>
  `;
  
  // 创建浮动按钮（收起状态）
  const floatingBtn = document.createElement('div');
  floatingBtn.id = 'weather-floating-btn';
  
  Object.assign(floatingBtn.style, {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'grab',
    boxShadow: '0 8px 32px rgba(102, 126, 234, 0.4), 0 0 0 1px rgba(255,255,255,0.1)',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
    animation: 'rainbow-pulse 3s ease-in-out infinite',
    position: 'relative',
    padding: '6px',
    backdropFilter: 'blur(10px)',
    border: '2px solid rgba(255,255,255,0.2)'
  });
  
  floatingBtn.innerHTML = `
    <div id="float-weather-icon" style="font-size: 32px; margin-bottom: 4px; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.2));">🌤️</div>
    <div id="float-weather-temp" style="font-size: 18px; font-weight: 800; color: white; line-height: 1; text-shadow: 0 2px 8px rgba(0,0,0,0.3);">--°</div>
    <div id="float-weather-city" style="font-size: 10px; font-weight: 600; color: rgba(255,255,255,0.95); margin-top: 3px; letter-spacing: 0.5px; text-shadow: 0 1px 4px rgba(0,0,0,0.2);">加载中</div>
  `;
  
  container.appendChild(panel);
  container.appendChild(floatingBtn);
  document.body.appendChild(container);
  
  // 添加CSS动画
  addAnimationStyles();
  
  // 状态管理
  let isExpanded = false;
  
  // 展开面板
  function expandPanel() {
    isExpanded = true;
    floatingBtn.style.display = 'none';
    
    // 计算面板位置，确保不超出窗口
    const containerRect = container.getBoundingClientRect();
    const panelWidth = 380;
    const panelHeight = 600;
    
    // 检查右侧空间
    const spaceRight = containerRect.right;
    const spaceBottom = window.innerHeight - containerRect.bottom + 80; // 加上按钮高度
    const spaceTop = containerRect.top;
    
    // 如果底部空间不足，调整容器位置
    if (spaceBottom < panelHeight) {
      const newBottom = Math.max(10, window.innerHeight - panelHeight - 20);
      container.style.bottom = newBottom + 'px';
    }
    
    // 如果右侧空间不足，调整容器位置
    if (spaceRight < panelWidth) {
      const currentRight = parseInt(container.style.right) || 20;
      const newRight = Math.max(10, currentRight);
      container.style.right = newRight + 'px';
    }
    
    panel.style.width = '380px';
    panel.style.height = 'auto';
    panel.style.maxHeight = '600px';
    panel.style.opacity = '1';
    panel.style.transform = 'scale(1) translateY(0)';
    loadWeatherData();
  }
  
  // 收起面板
  function collapsePanel() {
    isExpanded = false;
    panel.style.width = '0';
    panel.style.height = '0';
    panel.style.opacity = '0';
    panel.style.transform = 'scale(0.8) translateY(20px)';
    setTimeout(() => {
      floatingBtn.style.display = 'flex';
      // 收起后更新浮动按钮的天气信息
      updateFloatingButton();
    }, 200);
  }
  
  // 浮动按钮点击事件已在makeDraggable中处理，这里不需要了
  
  // 浮动按钮悬停效果
  floatingBtn.addEventListener('mouseenter', () => {
    if (!floatingBtn.classList.contains('dragging')) {
      floatingBtn.style.transform = 'scale(1.08)';
      floatingBtn.style.boxShadow = '0 12px 40px rgba(102, 126, 234, 0.6), 0 0 0 1px rgba(255,255,255,0.2)';
    }
  });
  
  floatingBtn.addEventListener('mouseleave', () => {
    if (!floatingBtn.classList.contains('dragging')) {
      floatingBtn.style.transform = 'scale(1)';
      floatingBtn.style.boxShadow = '0 8px 32px rgba(102, 126, 234, 0.4), 0 0 0 1px rgba(255,255,255,0.1)';
    }
  });
  
  // 延迟绑定面板按钮事件
  setTimeout(() => {
    // 刷新按钮
    const refreshBtn = document.getElementById('weather-refresh-btn');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        refreshBtn.style.transform = 'rotate(360deg)';
        refreshBtn.style.transition = 'transform 0.6s ease';
        setTimeout(() => {
          refreshBtn.style.transform = 'rotate(0deg)';
          refreshBtn.style.transition = 'all 0.3s';
        }, 600);
        loadWeatherData();
      });
      
      refreshBtn.addEventListener('mouseenter', () => {
        refreshBtn.style.background = 'rgba(255,255,255,0.5)';
        refreshBtn.style.transform = 'scale(1.1)';
      });
      
      refreshBtn.addEventListener('mouseleave', () => {
        refreshBtn.style.background = 'rgba(255,255,255,0.3)';
        refreshBtn.style.transform = 'scale(1)';
      });
    }
    
    // 收起按钮
    const minimizeBtn = document.getElementById('weather-minimize-btn');
    if (minimizeBtn) {
      minimizeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        collapsePanel();
      });
      
      minimizeBtn.addEventListener('mouseenter', () => {
        minimizeBtn.style.background = 'rgba(255,255,255,0.5)';
        minimizeBtn.style.transform = 'scale(1.1)';
      });
      
      minimizeBtn.addEventListener('mouseleave', () => {
        minimizeBtn.style.background = 'rgba(255,255,255,0.3)';
        minimizeBtn.style.transform = 'scale(1)';
      });
    }
  }, 100);
  
  // 拖动功能
  makeDraggable(container);
  
  return container;
}

// 添加CSS动画样式
function addAnimationStyles() {
  if (document.getElementById('weather-animation-styles')) return;
  
  const style = document.createElement('style');
  style.id = 'weather-animation-styles';
  style.textContent = `
    @keyframes rainbow-pulse {
      0%, 100% {
        filter: brightness(1) saturate(1);
      }
      50% {
        filter: brightness(1.1) saturate(1.2);
      }
    }
    
    #weather-floating-btn.dragging {
      opacity: 0.9;
      transform: scale(1.05) !important;
      box-shadow: 0 16px 48px rgba(102, 126, 234, 0.8), 0 0 0 2px rgba(255,255,255,0.3) !important;
    }
    
    #weather-panel-content::-webkit-scrollbar {
      width: 8px;
    }
    
    #weather-panel-content::-webkit-scrollbar-track {
      background: rgba(255,255,255,0.1);
      border-radius: 4px;
    }
    
    #weather-panel-content::-webkit-scrollbar-thumb {
      background: rgba(255,255,255,0.3);
      border-radius: 4px;
    }
    
    #weather-panel-content::-webkit-scrollbar-thumb:hover {
      background: rgba(255,255,255,0.5);
    }
    
    .weather-city-card {
      background: linear-gradient(135deg, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0.15) 100%);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255,255,255,0.3);
      border-radius: 12px;
      padding: 16px;
      margin-bottom: 12px;
      transition: all 0.3s ease;
      cursor: pointer;
    }
    
    .weather-city-card:hover {
      transform: translateY(-4px);
      background: linear-gradient(135deg, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0.25) 100%);
      box-shadow: 0 8px 16px rgba(0,0,0,0.2);
    }
  `;
  document.head.appendChild(style);
}

// 拖动功能 - 改进版，支持直接拖动
function makeDraggable(container) {
  let isDragging = false;
  let dragStartTime = 0;
  let startX = 0;
  let startY = 0;
  let startLeft = 0;
  let startBottom = 0;
  let hasMoved = false;
  
  const floatingBtn = container.querySelector('#weather-floating-btn');
  
  floatingBtn.addEventListener('mousedown', (e) => {
    isDragging = true;
    dragStartTime = Date.now();
    hasMoved = false;
    startX = e.clientX;
    startY = e.clientY;
    
    const rect = container.getBoundingClientRect();
    startLeft = window.innerWidth - rect.right;
    startBottom = window.innerHeight - rect.bottom;
    
    floatingBtn.style.cursor = 'grabbing';
    floatingBtn.classList.add('dragging');
    floatingBtn.style.transition = 'none';
    e.preventDefault();
    e.stopPropagation();
  });
  
  document.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    
    const deltaX = startX - e.clientX;
    const deltaY = startY - e.clientY;
    
    // 如果移动超过5px，认为是拖动
    if (Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5) {
      hasMoved = true;
    }
    
    let newRight = startLeft + deltaX;
    let newBottom = startBottom + deltaY;
    
    // 限制在窗口范围内，确保按钮完全可见
    const minRight = 10;
    const maxRight = window.innerWidth - 100; // 留出按钮宽度
    const minBottom = 10;
    const maxBottom = window.innerHeight - 100; // 留出按钮高度
    
    newRight = Math.max(minRight, Math.min(newRight, maxRight));
    newBottom = Math.max(minBottom, Math.min(newBottom, maxBottom));
    
    container.style.right = newRight + 'px';
    container.style.bottom = newBottom + 'px';
  });
  
  document.addEventListener('mouseup', (e) => {
    if (isDragging) {
      isDragging = false;
      floatingBtn.style.cursor = 'grab';
      floatingBtn.classList.remove('dragging');
      floatingBtn.style.transition = 'transform 0.3s ease, box-shadow 0.3s ease';
      
      // 如果没有移动或移动很小，且时间很短，认为是点击
      const clickDuration = Date.now() - dragStartTime;
      if (!hasMoved && clickDuration < 300) {
        // 触发点击事件
        expandPanel();
      }
    }
  });
  
  // 保存位置到localStorage
  function savePosition() {
    const rect = container.getBoundingClientRect();
    const position = {
      right: window.innerWidth - rect.right,
      bottom: window.innerHeight - rect.bottom
    };
    try {
      localStorage.setItem('weather-panel-position', JSON.stringify(position));
    } catch (e) {
      console.log('保存位置失败:', e);
    }
  }
  
  // 加载保存的位置
  function loadPosition() {
    try {
      const saved = localStorage.getItem('weather-panel-position');
      if (saved) {
        const position = JSON.parse(saved);
        container.style.right = position.right + 'px';
        container.style.bottom = position.bottom + 'px';
      }
    } catch (e) {
      console.log('加载位置失败:', e);
    }
  }
  
  // 监听拖动结束，保存位置
  document.addEventListener('mouseup', () => {
    if (hasMoved) {
      savePosition();
    }
  });
  
  // 初始化时加载位置
  loadPosition();
  
  // 展开面板的函数
  function expandPanel() {
    const panel = document.getElementById('weather-main-panel');
    const floatingBtn = document.getElementById('weather-floating-btn');
    if (panel && floatingBtn) {
      floatingBtn.style.display = 'none';
      
      // 计算并调整位置
      const containerRect = container.getBoundingClientRect();
      const panelHeight = 600;
      const spaceBottom = window.innerHeight - containerRect.bottom + 80;
      
      if (spaceBottom < panelHeight) {
        const newBottom = Math.max(10, window.innerHeight - panelHeight - 20);
        container.style.bottom = newBottom + 'px';
      }
      
      panel.style.width = '380px';
      panel.style.height = 'auto';
      panel.style.maxHeight = Math.min(600, window.innerHeight - 40) + 'px';
      panel.style.opacity = '1';
      panel.style.transform = 'scale(1) translateY(0)';
      loadWeatherData();
    }
  }
}

// 加载天气数据
async function loadWeatherData() {
  const content = document.getElementById('weather-panel-content');
  if (!content) return;
  
  content.innerHTML = '<div style="text-align: center; padding: 40px 20px; color: white;">加载中...</div>';
  
  try {
    // 使用 chrome.runtime.sendMessage 与后台通信获取数据
    if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
      chrome.runtime.sendMessage({ action: 'getCities' }, async (response) => {
        if (chrome.runtime.lastError) {
          console.error('获取城市数据失败:', chrome.runtime.lastError);
          content.innerHTML = `
            <div style="text-align: center; padding: 40px 20px; color: white;">
              <div style="font-size: 48px; margin-bottom: 16px;">🌤️</div>
              <div style="font-size: 16px; margin-bottom: 8px;">暂无城市数据</div>
              <div style="font-size: 12px; opacity: 0.8;">请点击扩展图标添加城市</div>
            </div>
          `;
          return;
        }
        
        const cities = response?.cities || [];
        
        if (cities.length === 0) {
          content.innerHTML = `
            <div style="text-align: center; padding: 40px 20px; color: white;">
              <div style="font-size: 48px; margin-bottom: 16px;">🌤️</div>
              <div style="font-size: 16px; margin-bottom: 8px;">暂无城市数据</div>
              <div style="font-size: 12px; opacity: 0.8;">请点击扩展图标添加城市</div>
            </div>
          `;
          return;
        }
        
        let html = '';
        
        for (const city of cities) {
          try {
            const weather = await fetchWeather(city.lat, city.lon);
            html += renderCityCard(city, weather);
          } catch (e) {
            html += renderCityCard(city, null);
          }
        }
        
        content.innerHTML = html;
        
        // 加载完成后更新浮动按钮
        updateFloatingButton();
      });
    } else {
      content.innerHTML = `
        <div style="text-align: center; padding: 40px 20px; color: white;">
          <div style="font-size: 48px; margin-bottom: 16px;">🌤️</div>
          <div style="font-size: 16px; margin-bottom: 8px;">暂无城市数据</div>
          <div style="font-size: 12px; opacity: 0.8;">请点击扩展图标添加城市</div>
        </div>
      `;
    }
  } catch (e) {
    content.innerHTML = `
      <div style="text-align: center; padding: 40px 20px; color: white;">
        <div style="font-size: 48px; margin-bottom: 16px;">⚠️</div>
        <div>加载失败：${e.message}</div>
      </div>
    `;
  }
}

// 获取天气数据
async function fetchWeather(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&timezone=auto`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('获取天气失败');
  return await res.json();
}

// 天气代码描述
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
    61: { desc: "小雨", icon: "🌦️" },
    63: { desc: "中雨", icon: "🌧️" },
    65: { desc: "大雨", icon: "🌧️" },
    71: { desc: "小雪", icon: "🌨️" },
    73: { desc: "中雪", icon: "❄️" },
    75: { desc: "大雪", icon: "❄️" },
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

// 渲染城市卡片
function renderCityCard(city, weather) {
  if (!weather || !weather.current_weather) {
    return `
      <div class="weather-city-card">
        <div style="font-weight: 700; font-size: 18px; color: white; margin-bottom: 8px;">${city.name}</div>
        <div style="font-size: 14px; color: rgba(255,255,255,0.8);">加载中...</div>
      </div>
    `;
  }
  
  const weatherInfo = getWeatherDescription(weather.current_weather.weathercode);
  const temp = Math.round(weather.current_weather.temperature);
  const windspeed = Math.round(weather.current_weather.windspeed);
  
  return `
    <div class="weather-city-card">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
        <div style="font-weight: 700; font-size: 20px; color: white;">${city.name}</div>
        <div style="font-size: 42px;">${weatherInfo.icon}</div>
      </div>
      <div style="display: flex; justify-content: space-between; align-items: flex-end;">
        <div>
          <div style="font-size: 36px; font-weight: 700; color: white; line-height: 1;">${temp}°C</div>
          <div style="font-size: 14px; color: rgba(255,255,255,0.9); margin-top: 4px;">${weatherInfo.desc}</div>
        </div>
        <div style="text-align: right;">
          <div style="font-size: 12px; color: rgba(255,255,255,0.8);">💨 ${windspeed} km/h</div>
          <div style="font-size: 11px; color: rgba(255,255,255,0.7); margin-top: 2px;">风速</div>
        </div>
      </div>
    </div>
  `;
}

// 更新浮动按钮显示当前城市天气
async function updateFloatingButton() {
  try {
    if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
      chrome.runtime.sendMessage({ action: 'getCities' }, async (response) => {
        if (chrome.runtime.lastError || !response) {
          return;
        }
        
        const cities = response.cities || [];
        // 找到当前位置城市
        const currentCity = cities.find(c => c.isCurrentLocation) || cities[0];
        
        if (currentCity) {
          try {
            const weather = await fetchWeather(currentCity.lat, currentCity.lon);
            if (weather && weather.current_weather) {
              const weatherInfo = getWeatherDescription(weather.current_weather.weathercode);
              const temp = Math.round(weather.current_weather.temperature);
              
              const iconEl = document.getElementById('float-weather-icon');
              const tempEl = document.getElementById('float-weather-temp');
              const cityEl = document.getElementById('float-weather-city');
              
              if (iconEl) iconEl.textContent = weatherInfo.icon;
              if (tempEl) tempEl.textContent = temp + '°';
              if (cityEl) cityEl.textContent = currentCity.name;
            }
          } catch (e) {
            console.error('获取天气失败:', e);
          }
        }
      });
    }
  } catch (e) {
    console.error('更新浮动按钮失败:', e);
  }
}

// 初始化
function init() {
  // 检查是否已经创建
  if (document.getElementById('weather-panel-container')) {
    return;
  }
  
  createWeatherPanel();
  
  // 延迟加载浮动按钮的天气信息
  setTimeout(() => {
    updateFloatingButton();
  }, 1000);
  
  // 每5分钟自动更新一次
  setInterval(() => {
    updateFloatingButton();
  }, 5 * 60 * 1000);
}

// 页面加载完成后初始化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
