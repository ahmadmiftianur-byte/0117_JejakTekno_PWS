function positiveId(value) {
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  const text = String(value);
  if (!/^[1-9]\d*$/.test(text)) return null;
  const id = Number(text);
  return Number.isSafeInteger(id) ? id : null;
}

function isDateOnly(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function searchText(value) {
  if (value === undefined || value === null || value === '') return '';
  return typeof value === 'string' && value.trim().length <= 100 ? value.trim() : null;
}

function isForeignKeyConflict(error) {
  const code = error?.parent?.code || error?.original?.code;
  return error?.name === 'SequelizeForeignKeyConstraintError' || code === '23503' || code === '23001';
}

module.exports = { positiveId, isDateOnly, searchText, isForeignKeyConflict };
