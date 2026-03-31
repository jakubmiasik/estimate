const COEFFICIENTS = {
  ingestion: 0.5,
  transformation: 0.8,
  dims: 0.6,
  facts: 0.9,
  reports: 0.7,
};

const state = {
  ingestion: [],
  transformations: [],
  dimensions: [],
  facts: [],
  reports: [],
  calibration: 1,
};

const ids = {
  ingestionRows: document.getElementById('ingestionRows'),
  transformationRows: document.getElementById('transformationRows'),
  dimensionRows: document.getElementById('dimensionRows'),
  factRows: document.getElementById('factRows'),
  reportRows: document.getElementById('reportRows'),
  calibration: document.getElementById('calibration'),
  ingestionTotal: document.getElementById('ingestionTotal'),
  transformationTotal: document.getElementById('transformationTotal'),
  goldTotal: document.getElementById('goldTotal'),
  grandTotal: document.getElementById('grandTotal'),
  prgTotal: document.getElementById('prgTotal'),
};

function numberInput(value = 1, min = 0, step = '0.1') {
  const input = document.createElement('input');
  input.type = 'number';
  input.min = String(min);
  input.step = step;
  input.value = String(value);
  return input;
}

function textInput(value = '') {
  const input = document.createElement('input');
  input.type = 'text';
  input.value = value;
  return input;
}

function addRow(container, className, fields, collection) {
  const row = document.createElement('div');
  row.className = `data-row ${className}`;
  const model = {};

  fields.forEach((field) => {
    const input = field.type === 'text' ? textInput(field.value) : numberInput(field.value, field.min, field.step);
    row.appendChild(input);
    model[field.key] = input;
    input.addEventListener('input', calculate);
  });

  container.appendChild(row);
  collection.push(model);
  calculate();
}

function valueOf(input) {
  return Number(input?.value || 0);
}

function calculate() {
  state.calibration = Number(ids.calibration.value || 1);

  const ingestion = state.ingestion.reduce(
    (sum, row) => sum + valueOf(row.objects) * valueOf(row.complexity) * valueOf(row.quality) * COEFFICIENTS.ingestion,
    0,
  );

  const transformation = state.transformations.reduce(
    (sum, row) => sum + valueOf(row.count) * valueOf(row.complexity) * COEFFICIENTS.transformation,
    0,
  );

  const dims = state.dimensions.reduce(
    (sum, row) => sum + valueOf(row.objects) * valueOf(row.complexity) * COEFFICIENTS.dims,
    0,
  );

  const facts = state.facts.reduce(
    (sum, row) => sum + valueOf(row.objects) * valueOf(row.complexity) * COEFFICIENTS.facts,
    0,
  );

  const reports = state.reports.reduce(
    (sum, row) => sum + valueOf(row.reports) * valueOf(row.tabs) * valueOf(row.complexity) * COEFFICIENTS.reports,
    0,
  );

  const gold = dims + facts + reports;
  const total = ingestion + transformation + gold;
  const prg = total * state.calibration;

  ids.ingestionTotal.textContent = ingestion.toFixed(2);
  ids.transformationTotal.textContent = transformation.toFixed(2);
  ids.goldTotal.textContent = gold.toFixed(2);
  ids.grandTotal.textContent = total.toFixed(2);
  ids.prgTotal.textContent = prg.toFixed(2);
}

function attachActions() {
  document.getElementById('addIngestionSource').addEventListener('click', () => {
    addRow(
      ids.ingestionRows,
      'ingestion-grid',
      [
        { key: 'name', type: 'text', value: '' },
        { key: 'objects', value: 1, min: 0, step: '1' },
        { key: 'complexity', value: 1, min: 0, step: '0.1' },
        { key: 'quality', value: 1, min: 0, step: '0.1' },
      ],
      state.ingestion,
    );
  });

  document.getElementById('addTransformationSource').addEventListener('click', () => {
    addRow(
      ids.transformationRows,
      'transformation-grid',
      [
        { key: 'name', type: 'text', value: '' },
        { key: 'count', value: 1, min: 0, step: '1' },
        { key: 'complexity', value: 1, min: 0, step: '0.1' },
      ],
      state.transformations,
    );
  });

  document.getElementById('addDimension').addEventListener('click', () => {
    addRow(
      ids.dimensionRows,
      'dual-grid',
      [
        { key: 'objects', value: 1, min: 0, step: '1' },
        { key: 'complexity', value: 1, min: 0, step: '0.1' },
      ],
      state.dimensions,
    );
  });

  document.getElementById('addFact').addEventListener('click', () => {
    addRow(
      ids.factRows,
      'dual-grid',
      [
        { key: 'objects', value: 1, min: 0, step: '1' },
        { key: 'complexity', value: 1, min: 0, step: '0.1' },
      ],
      state.facts,
    );
  });

  document.getElementById('addReport').addEventListener('click', () => {
    addRow(
      ids.reportRows,
      'report-grid',
      [
        { key: 'reports', value: 1, min: 0, step: '1' },
        { key: 'tabs', value: 1, min: 0, step: '1' },
        { key: 'complexity', value: 1, min: 0, step: '0.1' },
      ],
      state.reports,
    );
  });

  ids.calibration.addEventListener('input', calculate);

  document.getElementById('jsonLoader').addEventListener('change', async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const payload = JSON.parse(await file.text());

    ids.calibration.value = payload.calibration ?? 1;

    const seed = (rows, clickId) => {
      rows.forEach(() => document.getElementById(clickId).click());
      return rows;
    };

    const ingestionRows = seed(payload.ingestion ?? [], 'addIngestionSource');
    ingestionRows.forEach((item, i) => {
      Object.assign(state.ingestion[i].name, { value: item.name ?? '' });
      Object.assign(state.ingestion[i].objects, { value: item.objects ?? 0 });
      Object.assign(state.ingestion[i].complexity, { value: item.complexity ?? 1 });
      Object.assign(state.ingestion[i].quality, { value: item.quality ?? 1 });
    });

    const transformationRows = seed(payload.transformations ?? [], 'addTransformationSource');
    transformationRows.forEach((item, i) => {
      Object.assign(state.transformations[i].name, { value: item.name ?? '' });
      Object.assign(state.transformations[i].count, { value: item.count ?? 0 });
      Object.assign(state.transformations[i].complexity, { value: item.complexity ?? 1 });
    });

    const dimRows = seed(payload.dimensions ?? [], 'addDimension');
    dimRows.forEach((item, i) => {
      Object.assign(state.dimensions[i].objects, { value: item.objects ?? 0 });
      Object.assign(state.dimensions[i].complexity, { value: item.complexity ?? 1 });
    });

    const factRows = seed(payload.facts ?? [], 'addFact');
    factRows.forEach((item, i) => {
      Object.assign(state.facts[i].objects, { value: item.objects ?? 0 });
      Object.assign(state.facts[i].complexity, { value: item.complexity ?? 1 });
    });

    const reportRows = seed(payload.reports ?? [], 'addReport');
    reportRows.forEach((item, i) => {
      Object.assign(state.reports[i].reports, { value: item.reports ?? 0 });
      Object.assign(state.reports[i].tabs, { value: item.tabs ?? 1 });
      Object.assign(state.reports[i].complexity, { value: item.complexity ?? 1 });
    });

    calculate();
  });
}

attachActions();
calculate();
