const stream = document.getElementById('eventStream');
const output = document.getElementById('outputPanel');
const liveClock = document.getElementById('liveClock');
const streamState = document.getElementById('streamState');

const kpiOpen = document.getElementById('kpiOpen');
const kpiResolved = document.getElementById('kpiResolved');
const kpiP95 = document.getElementById('kpiP95');
const kpiImpact = document.getElementById('kpiImpact');

const simulateSpike = document.getElementById('simulateSpike');

const triageForm = document.getElementById('triageForm');
const statusForm = document.getElementById('statusForm');
const triageError = document.getElementById('triageError');
const statusError = document.getElementById('statusError');

const state = {
  openIncidents: 1,
  resolvedToday: 5,
  p95Latency: 42,
  impact: 'Low',
  streamItems: [],
};

const streamTemplates = [
  { service: 'Checkout API', message: 'Retry queue spike detected', severity: 'Sev-2' },
  { service: 'Auth Gateway', message: 'Token refresh slowdown', severity: 'Sev-3' },
  { service: 'Payments', message: 'Card auth timeout over threshold', severity: 'Sev-1' },
  { service: 'Search', message: 'Cold cache causing delay', severity: 'Sev-3' },
];

function nowTime() {
  return new Date().toLocaleTimeString('en-US', { hour12: false });
}

function syncClock() {
  liveClock.textContent = nowTime();
}

function setKPIs() {
  kpiOpen.textContent = String(state.openIncidents);
  kpiResolved.textContent = String(state.resolvedToday);
  kpiP95.textContent = `${state.p95Latency} ms`;
  kpiImpact.textContent = state.impact;
}

function severityClass(severity) {
  if (severity === 'Sev-1') return 'sev-1';
  if (severity === 'Sev-2') return 'sev-2';
  return 'sev-3';
}

function appendStreamItem({ source, service, message, severity }) {
  const item = {
    at: nowTime(),
    source,
    service,
    message,
    severity,
  };

  state.streamItems.unshift(item);
  state.streamItems = state.streamItems.slice(0, 28);

  stream.innerHTML = '';
  state.streamItems.forEach((entry) => {
    const li = document.createElement('li');
    li.className = 'stream-item';
    li.innerHTML = `
      <div class="stream-row">
        <strong>${entry.service}</strong>
        <span>${entry.at}</span>
      </div>
      <div class="stream-row">
        <span>${entry.message}</span>
        <span class="badge ${severityClass(entry.severity)}">${entry.severity}</span>
      </div>
      <div class="stream-row tiny">
        <span>Source: ${entry.source}</span>
      </div>
    `;
    stream.appendChild(li);
  });
}

function renderOutput(title, payload) {
  output.textContent = `${title}\n${'-'.repeat(title.length)}\n${JSON.stringify(payload, null, 2)}`;
}

function randomInteger(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function emitAmbientEvent() {
  const template = streamTemplates[randomInteger(0, streamTemplates.length - 1)];
  appendStreamItem({
    source: 'live_stream',
    service: template.service,
    message: template.message,
    severity: template.severity,
  });

  const drift = randomInteger(-4, 6);
  state.p95Latency = Math.max(28, state.p95Latency + drift);
  if (state.p95Latency > 160) {
    state.impact = 'High';
  } else if (state.p95Latency > 80) {
    state.impact = 'Medium';
  } else {
    state.impact = 'Low';
  }
  setKPIs();
}

function raiseSpike() {
  state.p95Latency = Math.min(260, state.p95Latency + randomInteger(30, 60));
  state.openIncidents += 1;
  state.impact = 'High';
  setKPIs();
  appendStreamItem({
    source: 'manual_simulation',
    service: 'Edge Router',
    message: 'Traffic spike across multiple regions',
    severity: 'Sev-1',
  });
}

function triageIncident(service, severity, symptom, impact) {
  const incidentId = `INC-${Date.now().toString().slice(-6)}`;
  state.openIncidents += 1;
  state.impact = impact;

  if (severity === 'Sev-1') {
    state.p95Latency = Math.min(300, state.p95Latency + 22);
  } else if (severity === 'Sev-2') {
    state.p95Latency = Math.min(260, state.p95Latency + 10);
  }

  setKPIs();
  appendStreamItem({
    source: 'agent_tool',
    service,
    message: symptom,
    severity,
  });

  return {
    incidentId,
    status: 'Triaged',
    service,
    severity,
    impact,
    nextActions: [
      'Route to on-call owner',
      'Enable defensive rate limits',
      'Post customer-safe status update',
    ],
  };
}

function draftUpdate(audience, tone, facts) {
  const summary =
    tone === 'Technical'
      ? `Current telemetry shows: ${facts}. We are actively mitigating and will publish another update in 15 minutes.`
      : tone === 'Urgent'
        ? `We are currently investigating a live service issue. ${facts}. Teams are engaged and mitigation is underway.`
        : `We are monitoring an active issue. ${facts}. Our team is working on mitigation and will share the next update shortly.`;

  appendStreamItem({
    source: 'agent_tool',
    service: 'Comms Bridge',
    message: `Status drafted for ${audience}`,
    severity: 'Sev-3',
  });

  return {
    audience,
    tone,
    status: 'Draft ready',
    message: summary,
  };
}

triageForm.addEventListener('submit', (event) => {
  event.preventDefault();
  triageError.textContent = '';

  const service = document.getElementById('service').value;
  const severity = document.getElementById('severity').value;
  const symptom = document.getElementById('symptom').value.trim();
  const impact = document.getElementById('impact').value;

  const errors = [];
  if (symptom.length < 8) {
    errors.push({ field: 'symptom', message: 'Symptom must be at least 8 characters.' });
  }

  if (errors.length) {
    triageError.textContent = errors[0].message;
    if (event.agentInvoked) {
      event.respondWith(Promise.resolve(errors));
    }
    return;
  }

  const payload = triageIncident(service, severity, symptom, impact);
  renderOutput('triage_live_incident', payload);

  if (event.agentInvoked) {
    event.respondWith(Promise.resolve(payload));
  }
});

statusForm.addEventListener('submit', (event) => {
  event.preventDefault();
  statusError.textContent = '';

  const audience = document.getElementById('audience').value;
  const tone = document.getElementById('tone').value;
  const facts = document.getElementById('facts').value.trim();

  const errors = [];
  if (facts.length < 12) {
    errors.push({ field: 'facts', message: 'Facts must be at least 12 characters.' });
  }

  if (errors.length) {
    statusError.textContent = errors[0].message;
    if (event.agentInvoked) {
      event.respondWith(Promise.resolve(errors));
    }
    return;
  }

  const payload = draftUpdate(audience, tone, facts);
  renderOutput('broadcast_status_update', payload);

  if (event.agentInvoked) {
    event.respondWith(Promise.resolve(payload));
  }
});

window.addEventListener('toolactivated', (event) => {
  const toolName = event.toolName || 'unknown_tool';
  output.textContent = `Tool activated: ${toolName}\nWaiting for invocation...`;
});

simulateSpike.addEventListener('click', raiseSpike);

syncClock();
setKPIs();
appendStreamItem({
  source: 'system_boot',
  service: 'PulseOps Core',
  message: 'Realtime incident room connected',
  severity: 'Sev-3',
});

setInterval(syncClock, 1000);
setInterval(emitAmbientEvent, 2800);

streamState.textContent = 'LIVE';
