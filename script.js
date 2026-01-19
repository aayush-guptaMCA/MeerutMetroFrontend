 const API_BASE = 'http://localhost:3000';
    const fromSelect = document.getElementById('from');
    const toSelect = document.getElementById('to');
    const routeBtn = document.getElementById('routeBtn');
    const swapBtn = document.getElementById('swapBtn');
    const summaryDiv = document.getElementById('summary');
    const totalFareEl = document.getElementById('totalFare');
    const totalTimeEl = document.getElementById('totalTime');
    const totalDistanceEl = document.getElementById('totalDistance');
    const routeDetailsDiv = document.getElementById('routeDetails');
    const lineInfoDiv = document.getElementById('lineInfo');
    const stationListUl = document.getElementById('stationList');
    const errorMsgDiv = document.getElementById('errorMsg');

    async function loadStations() {
      try {
        const res = await fetch(`${API_BASE}/stations`);
        const stations = await res.json();
        stations.forEach(s => {
          fromSelect.innerHTML += `<option value="${s.code}">${s.name} (${s.systemm})</option>`;
          toSelect.innerHTML += `<option value="${s.code}">${s.name} (${s.systemm})</option>`;
        });
      } catch (e) { showError('Failed to load stations. Is API running?'); }
    }

    async function fetchRoute() {
      const from = fromSelect.value, to = toSelect.value;
      hideError(); 
      summaryDiv.classList.add('hidden'); 
      routeDetailsDiv.classList.add('hidden');
      
      if (!from || !to) return showError('Please select both stations.');
      if (from === to) return showError('From and To cannot be same.');
      
      try {
        const res = await fetch(`${API_BASE}/route?from=${from}&to=${to}`);
        const data = await res.json();
        if (data.error) return showError(data.error);
        renderRoute(data);
      } catch (e) { showError('Failed to fetch route. Check API.'); }
    }

    function renderRoute(data) {
      const { hops, totals } = data;
      
      // Show totals
      totalFareEl.textContent = `₹${totals.base_fare}`;
      totalTimeEl.textContent = `${totals.travel_time_min} min`;
      totalDistanceEl.textContent = `${totals.distance_km.toFixed(1)} km`;
      summaryDiv.classList.remove('hidden');

      // Line info
      const lineName = hops[0]?.line_name || 'Unknown';
      const isRapid = hops[0]?.is_rapid;
      lineInfoDiv.innerHTML = `<strong>${isRapid ? '↓ RRTS Rapid' : '↓ Metro'}</strong> • ${lineName} • Platform ${hops[0]?.platform_from || '-'}`;

      // Build station chain
      stationListUl.innerHTML = '';
      stationListUl.className = `station-list ${isRapid ? '' : 'metro'}`;

      const chain = [];
      hops.forEach((h, i) => {
        if (i === 0) chain.push({ name: h.from_name, platform: h.platform_from, isStart: true });
        const lineChanged = i > 0 && h.line_name !== hops[i-1].line_name;
        chain.push({ 
          name: h.to_name, 
          platform: h.platform_to, 
          distance: h.distance_km, 
          time: h.travel_time_min, 
          fare: h.base_fare, 
          lineChanged 
        });
      });

      chain.forEach(s => {
        const li = document.createElement('li');
        if (s.lineChanged) li.classList.add('interchange');
        li.innerHTML = `
          <span class="station-name">${s.name}${s.lineChanged ? '<span class="change-badge">Change</span>' : ''}</span>
          <div class="station-meta">
            ${s.isStart 
              ? `<span>🚉 Platform ${s.platform}</span><span>📍 Start Here</span>` 
              : `<span>🚉 Pf ${s.platform}</span><span>📏 ${s.distance} km</span><span>⏱ ${s.time} min</span><span>💰 ₹${s.fare}</span>`
            }
          </div>`;
        stationListUl.appendChild(li);
      });
      
      routeDetailsDiv.classList.remove('hidden');
    }

    function swapStations() { 
      [fromSelect.value, toSelect.value] = [toSelect.value, fromSelect.value]; 
    }
    
    function showError(msg) { 
      errorMsgDiv.textContent = msg; 
      errorMsgDiv.classList.remove('hidden'); 
    }
    
    function hideError() { 
      errorMsgDiv.classList.add('hidden'); 
    }

    routeBtn.addEventListener('click', fetchRoute);
    swapBtn.addEventListener('click', swapStations);
    loadStations();